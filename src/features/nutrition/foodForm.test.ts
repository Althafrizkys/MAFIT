import { describe, expect, it } from 'vitest'
import { EMPTY_FOOD_FORM, validateFood } from './foodForm.ts'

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
