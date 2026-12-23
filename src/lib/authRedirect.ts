// A link in an email from the server leads back to the app with the result after a # or a ?
// (for example #access_token=…&type=recovery or ?error=…). The app uses #/ for its own
// screens, so that part is taken out of the address before the router reads it. Only a
// password reset uses it; a confirmed email is followed by signing in with the password.
import type { ResetLink } from './account.ts'

const AUTH_KEYS = ['access_token', 'refresh_token', 'error', 'error_code', 'error_description', 'code', 'type']

/** reset: choose a new password. invalid: the link was used already or is too old. */
export type EmailLink = { kind: 'reset'; link: ResetLink } | { kind: 'invalid' }

/** Reads the email link in the address, if there is one, and puts Home in its place. */
export function takeEmailLink(
  location: Pick<Location, 'hash' | 'search' | 'pathname'>,
  history: Pick<History, 'replaceState'>,
): EmailLink | null {
  const hash = new URLSearchParams(location.hash.replace(/^#/, ''))
  const search = new URLSearchParams(location.search)
  if (!AUTH_KEYS.some((key) => hash.has(key) || search.has(key))) return null
  history.replaceState(null, '', `${location.pathname}#/`)

  if (hash.has('error') || search.has('error')) return { kind: 'invalid' }
  if (hash.get('type') !== 'recovery') return null
  const accessToken = hash.get('access_token')
  const refreshToken = hash.get('refresh_token')
  return accessToken && refreshToken ? { kind: 'reset', link: { accessToken, refreshToken } } : { kind: 'invalid' }
}
