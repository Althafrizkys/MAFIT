import { describe, expect, it } from 'vitest'
import { activeTabIndex } from './tabs.ts'

describe('activeTabIndex', () => {
  it('matches Home only on the exact root path', () => {
    expect(activeTabIndex('/')).toBe(0)
  })
  it('matches a tab and every screen under it', () => {
    expect(activeTabIndex('/nutrition')).toBe(1)
    expect(activeTabIndex('/nutrition/foods/3')).toBe(1)
    expect(activeTabIndex('/training/session')).toBe(2)
    expect(activeTabIndex('/progress/photos')).toBe(3)
    expect(activeTabIndex('/profile/edit')).toBe(4)
  })
  it('does not match a path that only starts with the same letters', () => {
    expect(activeTabIndex('/nutritionx')).toBe(-1)
  })
})
