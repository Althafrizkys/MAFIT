// When and from which commit this copy of the app was built (vite.config.ts `define`).
// Shown in Settings › About MAFIT (PRD 13.34).

declare const __BUILD_TIME__: string
declare const __BUILD_COMMIT__: string

export const BUILD_TIME: string = typeof __BUILD_TIME__ === 'string' ? __BUILD_TIME__ : ''
export const BUILD_COMMIT: string = typeof __BUILD_COMMIT__ === 'string' ? __BUILD_COMMIT__ : ''

/** "2026.12.21 · a1cdf6c": the build date (UTC) and commit, or "" when unknown. */
export function versionLabel(time: string = BUILD_TIME, commit: string = BUILD_COMMIT): string {
  const date = /^\d{4}-\d{2}-\d{2}/.test(time) ? time.slice(0, 10).replaceAll('-', '.') : ''
  return [date, commit].filter(Boolean).join(' · ')
}
