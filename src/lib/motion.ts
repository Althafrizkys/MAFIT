// Shared values for animations started from code (PRD 13.27). The CSS ones are in index.css.

export const MOTION_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

/** False when the user asked iOS or the browser for less motion. */
export function motionAllowed(): boolean {
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
