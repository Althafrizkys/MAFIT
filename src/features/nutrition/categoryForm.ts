import type { CategoryInput } from '../../db/mealCategories.ts'
import type { MessageKey } from '../../i18n/index.ts'

export type CategoryForm = { name: string; time: string }

export type CategoryValidation =
  | { ok: true; value: CategoryInput }
  | { ok: false; errors: Partial<Record<keyof CategoryForm, MessageKey>> }

export function validateCategory(form: CategoryForm): CategoryValidation {
  const name = form.name.trim()
  const time = form.time.trim()
  const errors: Partial<Record<keyof CategoryForm, MessageKey>> = {}
  if (name === '') errors.name = 'categories.error.name'
  if (time !== '' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.time = 'categories.error.time'
  if (Object.keys(errors).length > 0) return { ok: false, errors }
  return { ok: true, value: { name, time: time === '' ? null : time } }
}
