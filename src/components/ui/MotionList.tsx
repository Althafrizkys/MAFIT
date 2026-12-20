import { Component, createRef } from 'react'
import type { ReactNode, RefObject } from 'react'
import { MOTION_EASE, motionAllowed } from '../../lib/motion.ts'

const DURATION_MS = 260
const LEAVE_MS = 160
const ANIMATION_ID = 'motion-list'

type Props = {
  as?: 'div' | 'ul'
  className?: string
  /** Hide what does not fit yet while the box grows or shrinks: for panels that open and close. */
  clip?: boolean
  children: ReactNode
}

type Before = { height: number; tops: Map<HTMLElement, number> } | null

/**
 * A box whose direct children animate when they are added, removed or reordered: new ones
 * fade in, removed ones fade out, the others glide to their new place and everything
 * below follows. Children need stable keys. Nothing animates when the box first appears.
 *
 * A class because only getSnapshotBeforeUpdate can measure right before React changes the
 * page; positions remembered from an earlier render could be out of date.
 */
export class MotionList extends Component<Props, object, Before> {
  private readonly box = createRef<HTMLElement>()

  private items(): HTMLElement[] {
    return [...(this.box.current?.children ?? [])].filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el.dataset.leaving === undefined,
    )
  }

  getSnapshotBeforeUpdate(): Before {
    const box = this.box.current
    if (!box || !motionAllowed()) return null
    const { top, height } = box.getBoundingClientRect()
    return { height, tops: new Map(this.items().map((el) => [el, el.getBoundingClientRect().top - top])) }
  }

  componentDidUpdate(_props: Props, _state: object, before: Before): void {
    const box = this.box.current
    if (!box || !before) return
    const items = this.items()
    const old = [...before.tops.keys()]
    if (items.length === old.length && items.every((el, i) => el === old[i])) return

    // Measure the final layout, without what is still moving from the previous change.
    for (const el of [box, ...items]) {
      for (const animation of el.getAnimations()) if (animation.id === ANIMATION_ID) animation.cancel()
    }
    const { top, height } = box.getBoundingClientRect()
    const places = items.map((el) => el.getBoundingClientRect().top - top)
    const options = { id: ANIMATION_ID, duration: DURATION_MS, easing: MOTION_EASE }

    items.forEach((el, i) => {
      const oldTop = before.tops.get(el)
      if (oldTop === undefined) {
        el.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], options)
      } else if (Math.abs(oldTop - places[i]!) > 0.5) {
        el.animate([{ transform: `translateY(${oldTop - places[i]!}px)` }, { transform: 'none' }], options)
      }
    })

    for (const el of old) {
      if (el.isConnected) continue
      // React is done with this element: show it once more, out of the flow, while it fades.
      el.dataset.leaving = ''
      el.inert = true
      Object.assign(el.style, { position: 'absolute', top: `${before.tops.get(el)!}px`, left: '0', width: '100%' })
      box.append(el)
      const fade = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: LEAVE_MS, easing: 'ease-out', fill: 'forwards' })
      fade.onfinish = () => el.remove()
    }

    if (Math.abs(before.height - height) > 0.5) {
      const resize = box.animate([{ height: `${before.height}px` }, { height: `${height}px` }], options)
      if (this.props.clip) {
        box.style.overflow = 'clip'
        resize.onfinish = () => box.style.removeProperty('overflow')
      }
    }
  }

  render(): ReactNode {
    const { as = 'div', className = '', children } = this.props
    const classes = `motion-list relative ${className}`
    if (as === 'ul') {
      return (
        <ul ref={this.box as RefObject<HTMLUListElement | null>} className={classes}>
          {children}
        </ul>
      )
    }
    return (
      <div ref={this.box as RefObject<HTMLDivElement | null>} className={classes}>
        {children}
      </div>
    )
  }
}
