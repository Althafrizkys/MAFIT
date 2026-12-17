import { describe, expect, it } from 'vitest'
import { amountText, entryAmountLabel, isMeasuredFood, nutritionDayPath, parseAmount, parseServings } from './entryForm.ts'

describe('parseServings', () => {
  it('accepts decimals with a comma', () => {
    expect(parseServings('1,5')).toBe(1.5)
  })
  it('rejects zero, negatives, empty and absurd values', () => {
    expect(parseServings('0')).toBeNull()
    expect(parseServings('-1')).toBeNull()
    expect(parseServings('')).toBeNull()
    expect(parseServings('500')).toBeNull()
  })
})

describe('nutritionDayPath', () => {
  it('omits the date for today', () => {
    expect(nutritionDayPath('2026-11-20', '2026-11-20')).toBe('/nutrition')
    expect(nutritionDayPath('2026-11-19', '2026-11-20')).toBe('/nutrition?date=2026-11-19')
  })
})

const oats = { servingSize: 100, servingUnit: 'g' }
const milk = { servingSize: 250, servingUnit: 'ml' }
const egg = { servingSize: 1, servingUnit: 'egg' }

describe('isMeasuredFood', () => {
  it('is true for g and ml only', () => {
    expect(isMeasuredFood(oats)).toBe(true)
    expect(isMeasuredFood(milk)).toBe(true)
    expect(isMeasuredFood({ servingSize: 30, servingUnit: ' G ' })).toBe(true)
    expect(isMeasuredFood(egg)).toBe(false)
    expect(isMeasuredFood({ servingSize: 1, servingUnit: 'scoop' })).toBe(false)
  })
})

describe('parseAmount', () => {
  it('turns grams into servings', () => {
    expect(parseAmount('60', oats)).toBeCloseTo(0.6)
    expect(parseAmount('125,5', milk)).toBeCloseTo(0.502)
  })
  it('keeps servings for counted foods', () => {
    expect(parseAmount('2', egg)).toBe(2)
  })
  it('rejects empty, zero and more than 100 servings', () => {
    expect(parseAmount('', oats)).toBeNull()
    expect(parseAmount('0', oats)).toBeNull()
    expect(parseAmount('-5', oats)).toBeNull()
    expect(parseAmount('10000', oats)).toBe(100)
    expect(parseAmount('10001', oats)).toBeNull()
  })
})

describe('amountText and entryAmountLabel', () => {
  it('shows grams for measured foods', () => {
    expect(amountText(0.6, oats)).toBe('60')
    expect(entryAmountLabel(0.6, oats)).toBe('60 g')
    expect(entryAmountLabel(1.5, milk)).toBe('375 ml')
  })
  it('round-trips a typed amount', () => {
    const odd = { servingSize: 30, servingUnit: 'g' }
    expect(amountText(parseAmount('40', odd)!, odd)).toBe('40')
  })
  it('shows servings for counted foods', () => {
    expect(amountText(2, egg)).toBe('2')
    expect(entryAmountLabel(2, egg)).toBe('2 × 1 egg')
  })
})
