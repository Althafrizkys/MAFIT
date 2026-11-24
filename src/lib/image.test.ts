import { describe, expect, it } from 'vitest'
import { fitWithin, formatBytes } from './image.ts'

describe('fitWithin', () => {
  it('shrinks the longest side to the limit and keeps the shape', () => {
    expect(fitWithin(4032, 3024, 1600)).toEqual({ width: 1600, height: 1200 })
    expect(fitWithin(3024, 4032, 320)).toEqual({ width: 240, height: 320 })
  })
  it('never enlarges a small photo', () => {
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 })
  })
})

describe('formatBytes', () => {
  it('uses KB below 1 MB and MB above', () => {
    expect(formatBytes(350 * 1024)).toBe('350 KB')
    expect(formatBytes(100)).toBe('1 KB')
    expect(formatBytes(13 * 1024 * 1024)).toBe('13.0 MB')
  })
})
