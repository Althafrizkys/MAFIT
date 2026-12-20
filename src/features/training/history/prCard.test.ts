import { expect, it } from 'vitest'
import { formatPlates } from '../plates/formatPlates.ts'
import { exercisesThatFit } from './prCard.ts'

it('the card shows as many exercises as fit', () => {
  const exercise = (records: number) => ({ name: 'x', records: Array.from({ length: records }, () => ({ label: 'a', value: 'b' })) })
  expect(exercisesThatFit([exercise(1)])).toBe(1)
  expect(exercisesThatFit([exercise(3), exercise(3)])).toBe(2)
  expect(exercisesThatFit(Array.from({ length: 8 }, () => exercise(3)))).toBe(2)
  expect(exercisesThatFit(Array.from({ length: 8 }, () => exercise(1)))).toBe(3)
})

it('plates of the same weight are counted', () => {
  expect(formatPlates([20, 10, 10, 2.5])).toBe('20 + 2 × 10 + 2.5')
})
