import { describe, expect, it } from 'vitest'
import { EMPTY_FOOD_FORM, safeFoodReturnTo, validateFood, withFoodParam } from './foodForm.ts'

describe('validateFood', () => {
  it('accepts a valid label and parses decimal commas', () => {
    const result = validateFood({
      name: ' Telur rebus ',
      servingSize: '1',
      servingUnit: 'butir',
      calories: '77',
      protein: '6,3',
      carbs: '0,6',
      fat: '5,3',
    })
    expect(result).toEqual({
      ok: true,
      value: {
        name: 'Telur rebus',
        servingSize: 1,
        servingUnit: 'butir',
        calories: 77,
        protein: 6.3,
        carbs: 0.6,
        fat: 5.3,
      },
    })
  })

  it('allows zero macros but not a zero serving size', () => {
    const result = validateFood({
      ...EMPTY_FOOD_FORM,
      name: 'Air',
      servingSize: '0',
      servingUnit: 'ml',
      calories: '0',
      protein: '0',
      carbs: '0',
      fat: '0',
    })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(Object.keys(result.errors)).toEqual(['servingSize'])
  })

  it('reports every empty field', () => {
    const result = validateFood(EMPTY_FOOD_FORM)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(Object.keys(result.errors)).toHaveLength(7)
  })

  it('rejects a unit that is only a number', () => {
    const result = validateFood({
      name: 'Egg',
      servingSize: '1',
      servingUnit: '1',
      calories: '50',
      protein: '7',
      carbs: '0',
      fat: '5',
    })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors.servingUnit).toBe('foods.error.unitWord')
  })
})

describe('safeFoodReturnTo', () => {
  it('allows only the Add food screen', () => {
    expect(safeFoodReturnTo('/nutrition/add?date=2026-12-01&category=c1')).toBe('/nutrition/add?date=2026-12-01&category=c1')
    expect(safeFoodReturnTo('/nutrition/add')).toBe('/nutrition/add')
    expect(safeFoodReturnTo('/nutrition/additional')).toBeNull()
    expect(safeFoodReturnTo('//evil.example')).toBeNull()
    expect(safeFoodReturnTo('/progress')).toBeNull()
    expect(safeFoodReturnTo(null)).toBeNull()
  })
})

describe('withFoodParam', () => {
  it('adds or replaces the food parameter', () => {
    expect(withFoodParam('/nutrition/add?date=2026-12-01&category=c1', 'f1')).toBe(
      '/nutrition/add?date=2026-12-01&category=c1&food=f1',
    )
    expect(withFoodParam('/nutrition/add?food=old', 'f2')).toBe('/nutrition/add?food=f2')
    expect(withFoodParam('/nutrition/add', 'f3')).toBe('/nutrition/add?food=f3')
  })
})
