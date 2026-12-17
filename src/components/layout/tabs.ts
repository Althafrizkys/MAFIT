/** The five main tabs (PRD 3), in tab bar order. */
export const TAB_PATHS = ['/', '/nutrition', '/training', '/progress', '/profile'] as const

/**
 * Which tab a screen belongs to, for the tab bar's sliding lens. Home matches only "/";
 * other tabs match their path and every screen under it. -1 when none matches.
 */
export function activeTabIndex(pathname: string): number {
  return TAB_PATHS.findIndex((path) =>
    path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(`${path}/`),
  )
}
