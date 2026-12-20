import { useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { MOTION_EASE, motionAllowed } from './motion.ts'

/**
 * Slides the element in when `value` changes: from the right for a later value, from the
 * left for an earlier one (dates as 'YYYY-MM-DD'). Nothing moves the first time.
 */
export function useSlideOnChange(ref: RefObject<HTMLElement | null>, value: string | undefined): void {
  const previous = useRef<string | undefined>(undefined)
  useLayoutEffect(() => {
    const from = previous.current
    previous.current = value
    if (from === undefined || value === undefined || from === value || !motionAllowed()) return
    const x = value > from ? 32 : -32
    ref.current?.animate([{ opacity: 0, transform: `translateX(${x}px)` }, { opacity: 1, transform: 'none' }], {
      duration: 280,
      easing: MOTION_EASE,
    })
  }, [ref, value])
}
