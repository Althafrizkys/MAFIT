import { describe, expect, it } from 'vitest'
import { pageMotion, screenPath } from './pageMotion.ts'

describe('pageMotion', () => {
  it.each([
    ['/', '/nutrition', 'next-tab'],
    ['/profile', '/training', 'previous-tab'],
    ['/nutrition', '/', 'previous-tab'],
    // Tapping another tab from a deep screen follows the tab bar, not the depth.
    ['/nutrition/foods/new', '/progress', 'next-tab'],
    ['/nutrition', '/nutrition/targets', 'forward'],
    ['/nutrition/targets', '/nutrition', 'back'],
    ['/training/exercises/a/edit', '/training/exercises/a', 'back'],
    // A shortcut into another tab goes deeper.
    ['/', '/nutrition/add', 'forward'],
    ['/profile/edit', '/nutrition/targets', 'forward'],
    // An alternative exercise: same depth, another item.
    ['/training/exercises/a', '/training/exercises/b', 'forward'],
  ])('%s to %s is %s', (from, to, motion) => {
    expect(pageMotion(from, to, false)).toBe(motion)
  })

  it('leaves moves through the browser history alone (iOS animates its own swipe)', () => {
    expect(pageMotion('/nutrition/targets', '/nutrition', true)).toBe('none')
  })
})

describe('screenPath', () => {
  it('treats the chosen food in Add food as a deeper screen', () => {
    const list = screenPath({ pathname: '/nutrition/add', search: '?date=2026-12-20' })
    const food = screenPath({ pathname: '/nutrition/add', search: '?date=2026-12-20&food=f1' })
    expect(pageMotion(list, food, false)).toBe('forward')
    expect(pageMotion(food, list, false)).toBe('back')
  })

  it('ignores other queries, so changing the date is not a new screen', () => {
    expect(screenPath({ pathname: '/nutrition', search: '?date=2026-12-19' })).toBe('/nutrition')
  })
})
