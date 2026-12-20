import { describe, expect, it } from 'vitest'
import { PLATES, loadPlates } from './plates.ts'

/** The closest total by trying every combination (up to 3 of each small plate). */
function closest(target: number, bar: number, plates: readonly number[]): number {
  let sums = new Set([0])
  const limit = (target - bar) / 2 + 1e-9
  for (const plate of plates) {
    const next = new Set(sums)
    for (const sum of sums) for (let s = sum + plate; s <= limit; s += plate) next.add(s)
    sums = next
  }
  return bar + 2 * Math.max(...sums)
}

describe('loadPlates', () => {
  it('fills each side from heavy to light', () => {
    expect(loadPlates(100, 20, PLATES.kg)).toEqual({ perSide: [25, 15], total: 100 })
    expect(loadPlates(62.5, 20, PLATES.kg)).toEqual({ perSide: [20, 1.25], total: 62.5 })
    expect(loadPlates(225, 45, PLATES.lb)).toEqual({ perSide: [45, 45], total: 225 })
  })

  it('stays below a weight that cannot be made', () => {
    expect(loadPlates(61, 20, PLATES.kg)).toEqual({ perSide: [20], total: 60 })
  })

  it('is an empty bar at the bar weight and nothing below it', () => {
    expect(loadPlates(20, 20, PLATES.kg)).toEqual({ perSide: [], total: 20 })
    expect(loadPlates(19, 20, PLATES.kg)).toBeNull()
  })

  it('always finds the closest total', () => {
    for (let target = 20; target <= 140; target += 0.5) {
      expect(loadPlates(target, 20, PLATES.kg)!.total, `${target} kg`).toBeCloseTo(closest(target, 20, PLATES.kg))
    }
    for (let target = 45; target <= 300; target += 1) {
      expect(loadPlates(target, 45, PLATES.lb)!.total, `${target} lb`).toBeCloseTo(closest(target, 45, PLATES.lb))
    }
  })
})
