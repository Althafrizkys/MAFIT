import { describe, expect, it } from 'vitest'
import { editTargetForm, targetToForm, validateTarget } from './targetForm.ts'

describe('editTargetForm', () => {
  // 2123 - 158*4 - 50*9 = 1041 kcal -> 260 g carbs
  const form = targetToForm({ calorieTarget: 2123, proteinGrams: 158, fatGrams: 50 })

  it('starts with the carbs that fill the calories', () => {
    expect(form).toEqual({ calories: '2123', protein: '158', carbs: '260', fat: '50' })
  })
  it('changing carbs moves only the calories', () => {
    expect(editTargetForm(form, 'carbs', '300')).toEqual({ calories: '2282', protein: '158', carbs: '300', fat: '50' })
  })
  it('changing calories, protein or fat moves only the carbs', () => {
    expect(editTargetForm(form, 'calories', '2523')).toEqual({ ...form, calories: '2523', carbs: '360' })
    expect(editTargetForm(form, 'protein', '148')).toEqual({ ...form, protein: '148', carbs: '270' })
    expect(editTargetForm(form, 'fat', '70')).toEqual({ ...form, fat: '70', carbs: '215' })
  })
  it('moves nothing else while a number is empty', () => {
    expect(editTargetForm(form, 'carbs', '')).toEqual({ ...form, carbs: '' })
    expect(editTargetForm(form, 'protein', '')).toEqual({ ...form, protein: '' })
    expect(editTargetForm(form, 'calories', '')).toEqual({ ...form, calories: '' })
  })
})

describe('validateTarget', () => {
  it('rounds to whole kcal and grams', () => {
    expect(validateTarget({ calories: '2123,6', protein: '144', carbs: '257', fat: '57,6' })).toEqual({
      ok: true,
      value: { calorieTarget: 2124, proteinGrams: 144, fatGrams: 58 },
    })
  })
  it('rejects empty, zero and absurd values', () => {
    const result = validateTarget({ calories: '0', protein: '', carbs: '', fat: '5000' })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(Object.keys(result.errors).sort()).toEqual(['calories', 'carbs', 'fat', 'protein'])
  })
})
