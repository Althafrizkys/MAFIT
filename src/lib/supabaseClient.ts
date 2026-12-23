// The MAFIT Supabase project (docs/server-plan.md). The URL and the publishable key are
// meant to be in the app: what each person may read or change is enforced on the server
// (supabase/migrations). The secret key never belongs here.
import type { SupabaseClient } from '@supabase/supabase-js'

export const SUPABASE_URL = 'https://bzyoxkpnbpvcxuryzpdv.supabase.co'
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_lvGmJrGLKKGiHp43puOsgg_RGfAxrNr'
/** Where supabase-js keeps the session in localStorage. Read directly by supabaseAuth.ts. */
export const SESSION_STORAGE_KEY = 'mafit.supabase'
/** Where the links in emails lead back to. */
export const APP_URL = 'https://mafit.althafrizkys.workers.dev'

let client: Promise<SupabaseClient> | null = null

/**
 * The client, loaded the first time it is needed, so people without an account never
 * download it. Calls `onAuthChange` when the server signs this device in or out.
 */
export function getSupabase(onAuthChange?: () => void): Promise<SupabaseClient> {
  client ??= import('@supabase/supabase-js').then(({ createClient }) => {
    const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        storageKey: SESSION_STORAGE_KEY,
        persistSession: true,
        autoRefreshToken: true,
        // The app uses hash routes; a confirmation link must not be read as a session.
        detectSessionInUrl: false,
      },
    })
    supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') onAuthChange?.()
    })
    return supabase
  })
  return client
}

/**
 * A client for one password reset. Its session stays in memory, so opening a reset link
 * never signs this browser in, and never replaces the account signed in here.
 */
export async function createResetClient(): Promise<SupabaseClient> {
  const { createClient } = await import('@supabase/supabase-js')
  return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      storageKey: `${SESSION_STORAGE_KEY}.reset`,
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
}
