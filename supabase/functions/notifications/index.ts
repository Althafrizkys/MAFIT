// Sends notifications (docs/notifications-plan.md). Deployed to the "mafit" Supabase project
// as the Edge Function "notifications".
//
// For now only what the test on Settings › Notifications needs:
//   { action: 'key' }             the public key the phone subscribes with
//   { action: 'test', endpoint }  one test notification to one of the caller's own phones
//
// Runs as the caller: the database rules decide which phones they can reach. The secret
// VAPID_KEYS (scripts/vapid-keys.mjs) is set in the Supabase dashboard, never in the repo.
import { createClient } from 'npm:@supabase/supabase-js@2'
import * as webpush from 'jsr:@negrel/webpush@0.5.0'

const APP_URL = 'https://mafit.althafrizkys.workers.dev'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const TEST_TEXT = {
  id: { title: 'Notifikasi MAFIT berhasil', body: 'Pengingat bisa sampai ke HP ini.' },
  en: { title: 'MAFIT notifications work', body: 'Reminders can reach this phone.' },
}

function answer(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })
}

async function readKeys(): Promise<CryptoKeyPair | null> {
  const stored = Deno.env.get('VAPID_KEYS')
  if (!stored) return null
  try {
    return await webpush.importVapidKeys(JSON.parse(stored))
  } catch {
    // Not logged: the message could contain part of the secret.
    console.error('VAPID_KEYS is set but is not a valid key pair')
    return null
  }
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { headers: CORS })
  if (request.method !== 'POST') return answer({ problem: 'request' }, 405)

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, request.headers.get('apikey') ?? '', {
    global: { headers: { Authorization: request.headers.get('Authorization') ?? '' } },
    auth: { persistSession: false },
  })
  const token = (request.headers.get('Authorization') ?? '').replace(/^Bearer /i, '')
  const { data: caller } = await supabase.auth.getUser(token)
  if (!caller?.user) return answer({ problem: 'signIn' }, 401)

  const body = await request.json().catch(() => null)
  const keys = await readKeys()
  if (!keys) return answer({ problem: 'setup' })

  if (body?.action === 'key') return answer({ key: await webpush.exportApplicationServerKey(keys) })

  if (body?.action === 'test' && typeof body.endpoint === 'string') {
    const { data: device, error } = await supabase
      .from('push_devices')
      .select('endpoint, p256dh, auth, language')
      .eq('endpoint', body.endpoint)
      .maybeSingle()
    if (error) return answer({ problem: 'failed' }, 500)
    if (!device) return answer({ problem: 'gone' })

    const server = await webpush.ApplicationServer.new({ contactInformation: APP_URL, vapidKeys: keys })
    const text = TEST_TEXT[device.language as 'id' | 'en']
    try {
      await server
        .subscribe({ endpoint: device.endpoint, keys: { p256dh: device.p256dh, auth: device.auth } })
        .pushTextMessage(JSON.stringify({ ...text, tag: 'test', path: '/profile/settings/notifications' }), {
          urgency: webpush.Urgency.High,
          ttl: 600,
        })
      return answer({ sent: true })
    } catch (error) {
      if (!(error instanceof webpush.PushMessageError)) {
        console.error('Sending failed', error)
        return answer({ problem: 'failed' }, 500)
      }
      const { status } = error.response
      // 404 and 410: the phone's address no longer exists.
      if (status === 404 || status === 410) {
        await supabase.from('push_devices').delete().eq('endpoint', device.endpoint)
        return answer({ problem: 'gone' })
      }
      console.error('Push service refused', status, await error.response.text().catch(() => ''))
      return answer({ problem: 'refused', status })
    }
  }

  return answer({ problem: 'request' }, 400)
})
