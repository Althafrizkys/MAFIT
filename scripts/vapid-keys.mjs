// Makes the key pair that signs MAFIT's notifications and copies it to the clipboard, to be
// pasted in the Supabase dashboard as the Edge Function secret VAPID_KEYS. The key is never
// printed or saved in a file.
//
// Run once. A new pair makes every phone turn notifications on again.
//   node scripts/vapid-keys.mjs
import { spawnSync } from 'node:child_process'
import { webcrypto } from 'node:crypto'

const { subtle } = webcrypto
const pair = await subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])
const text = JSON.stringify({
  publicKey: await subtle.exportKey('jwk', pair.publicKey),
  privateKey: await subtle.exportKey('jwk', pair.privateKey),
})

const [command, ...args] =
  process.platform === 'win32' ? ['clip'] : process.platform === 'darwin' ? ['pbcopy'] : ['xclip', '-selection', 'clipboard']
const result = spawnSync(command, args, { input: text })
if (result.status !== 0) {
  console.error('Gagal menyalin ke clipboard. Tidak ada kunci yang dibuat.')
  process.exit(1)
}
console.log('Kunci sudah disalin ke clipboard. Tempel di Supabase sebagai nilai secret VAPID_KEYS.')
