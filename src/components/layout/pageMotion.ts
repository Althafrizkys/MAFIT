import { TAB_PATHS, activeTabIndex } from './tabs.ts'

/** How a new screen comes in (PRD 13.26). The distances are in index.css. */
export type PageMotion = 'forward' | 'back' | 'next-tab' | 'previous-tab' | 'fade' | 'none'

/**
 * The path that identifies a screen. Add food keeps the chosen food in the query, so the
 * system Back gesture returns to the list; it looks like a deeper screen and counts as one.
 */
export function screenPath({ pathname, search }: { pathname: string; search: string }): string {
  return pathname === '/nutrition/add' && new URLSearchParams(search).has('food') ? `${pathname}/food` : pathname
}

/** Home ("/") is a main tab like "/nutrition", so both count as 1. */
const depth = (path: string) => Math.max(1, path.split('/').filter(Boolean).length)

/**
 * The motion from one screen to another. `historyMove` is a move through the browser
 * history: on iPhone that is the edge swipe, which iOS already animates itself.
 */
export function pageMotion(from: string, to: string, historyMove: boolean): PageMotion {
  if (historyMove) return 'none'
  const tabStep = activeTabIndex(to) - activeTabIndex(from)
  if (tabStep !== 0 && (TAB_PATHS as readonly string[]).includes(to)) return tabStep > 0 ? 'next-tab' : 'previous-tab'
  return depth(to) < depth(from) ? 'back' : 'forward'
}
