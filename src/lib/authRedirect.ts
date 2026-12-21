// A link in a confirmation email leads back to the app with the result after a # or a ?
// (for example #access_token=… or ?error=…). The app uses #/ for its own screens, so that
// part is removed before the router reads it. Signing in is always done with the password.
const AUTH_KEYS = ['access_token', 'refresh_token', 'error', 'error_code', 'error_description', 'code', 'type']

export function isAuthRedirect(location: Pick<Location, 'hash' | 'search'>): boolean {
  const hash = new URLSearchParams(location.hash.replace(/^#/, ''))
  const search = new URLSearchParams(location.search)
  return AUTH_KEYS.some((key) => hash.has(key) || search.has(key))
}

export function clearAuthRedirect(
  location: Pick<Location, 'hash' | 'search' | 'pathname'>,
  history: Pick<History, 'replaceState'>,
): void {
  if (isAuthRedirect(location)) history.replaceState(null, '', `${location.pathname}#/`)
}
