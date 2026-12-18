import { describe, expect, it } from 'vitest'
import { EMPTY_TARGET_FORM, editTargetForm, targetToForm, validateTarget } from './targetForm.ts'

describe('editTargetForm', () => {
  // 2123 - 158*4 - 50*9 = 1041 kcal -> 260 g carbs
  const form = targetToForm({ calorieTarget: 2123, proteinGrams: 158, fatGrams: 50 })

  it('starts with the carbs that fill the calories', () => {
    expect(form).toEqual({ calories: '2123', protein: '158', carbs: '260', fat: '50', follows: 'carbs' })
  })
  it('changing carbs moves only the calories', () => {
    expect(editTargetForm(form, 'carbs', '300')).toMatchObject({ calories: '2282', protein: '158', carbs: '300', fat: '50' })
  })
  it('changing calories, protein or fat moves only the carbs', () => {
    expect(editTargetForm(form, 'calories', '2523')).toEqual({ ...form, calories: '2523', carbs: '360' })
    expect(editTargetForm(form, 'protein', '148')).toEqual({ ...form, protein: '148', carbs: '270' })
    expect(editTargetForm(form, 'fat', '70')).toEqual({ ...form, fat: '70', carbs: '215' })
  })
  it('moves nothing else while a number is empty', () => {
    expect(editTargetForm(form, 'carbs', '')).toMatchObject({ calories: '2123', protein: '158', carbs: '', fat: '50' })
    expect(editTargetForm(form, 'protein', '')).toEqual({ ...form, protein: '' })
    expect(editTargetForm(form, 'calories', '')).toEqual({ ...form, calories: '' })
  })

  /** Types each value one key at a time, as on the phone. */
  const typeAll = (steps: [Parameters<typeof editTargetForm>[1], string][]) =>
    steps.reduce(
      (f, [field, text]) => [...text].reduce((g, _, i) => editTargetForm(g, field, text.slice(0, i + 1)), f),
      EMPTY_TARGET_FORM,
    )

  it('from empty: protein, carbs and fat add up to the calories and stay as typed', () => {
    expect(typeAll([['protein', '150'], ['carbs', '200'], ['fat', '60']])).toMatchObject({
      calories: '1940', protein: '150', carbs: '200', fat: '60',
    })
  })
  it('from empty: calories, protein and fat leave the rest for carbs', () => {
    expect(typeAll([['calories', '2000'], ['protein', '150'], ['fat', '60']])).toMatchObject({
      calories: '2000', protein: '150', carbs: '215', fat: '60',
    })
  })
  it('keeps hand-typed carbs when protein changes afterwards', () => {
    const typed = editTargetForm(form, 'carbs', '300')
    expect(editTargetForm(typed, 'protein', '150')).toMatchObject({ calories: '2250', protein: '150', carbs: '300' })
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
