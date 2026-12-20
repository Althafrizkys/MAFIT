import { describe, expect, it } from 'vitest'
import { newTemplateRow, readRows, rowsToItems, rowsTotals, templateRows } from './templateRows.ts'

const nutrition = { servingSize: 100, servingUnit: 'g', calories: 380, protein: 13, carbs: 67, fat: 7 }
const oat = { id: 'oat', name: 'Oat', ...nutrition }
const item = (over = {}) => ({
  id: 'i1',
  foodId: 'oat',
  servings: 0.6,
  snapshot: { foodName: 'Oat', ...nutrition },
  ...over,
})

describe('templateRows', () => {
  it('uses the nutrition of the food as it is now', () => {
    const rows = templateRows([item()], [{ ...oat, name: 'Oat instan', calories: 400 }])
    expect(rows).toMatchObject([{ text: '60', food: { name: 'Oat instan', calories: 400 } }])
    expect(rowsTotals(rows).calories).toBeCloseTo(240)
  })

  it('keeps 60 g when the serving size was edited', () => {
    expect(templateRows([item()], [{ ...oat, servingSize: 40, calories: 152 }])).toMatchObject([
      { servings: 1.5, text: '60' },
    ])
  })

  it('falls back to the saved copy when the food was deleted', () => {
    expect(templateRows([item()], [])).toMatchObject([
      { servings: 0.6, text: '60', food: { id: 'oat', name: 'Oat', calories: 380 } },
    ])
  })
})

it('a food added to a template starts with one serving', () => {
  const row = newTemplateRow(oat)
  expect(row).toMatchObject({ servings: 1, text: '100', food: oat })
  expect(rowsToItems(readRows([row])!)).toEqual([item({ id: row.id, servings: 1 })])
})

describe('readRows', () => {
  it('reads typed amounts and keeps an untouched amount exact', () => {
    const [exact, typed] = templateRows([item({ servings: 1 / 3 }), item({ id: 'i2' })], [oat])
    const read = readRows([exact!, { ...typed!, text: '80,5' }])
    expect(read?.map((r) => r.servings)).toEqual([1 / 3, 0.805])
  })

  it('rejects the whole meal when one amount is invalid', () => {
    const [a, b] = templateRows([item(), item({ id: 'i2' })], [oat])
    for (const text of ['', '0', '-5', 'abc', '10001']) expect(readRows([a!, { ...b!, text }]), text).toBeNull()
  })

  it('writes the current food back into the template', () => {
    const rows = readRows(templateRows([item()], [{ ...oat, name: 'Oat instan' }]))
    expect(rowsToItems(rows!)).toEqual([item({ snapshot: { foodName: 'Oat instan', ...nutrition } })])
  })
})
