import type { FitnessGoal } from '../../db/types.ts'
import { calculateAgeYears } from '../../domain/body.ts'
import { ACTIVITY_FACTORS } from '../../domain/nutrition.ts'
import type { ActivityLevel, Sex } from '../../domain/nutrition.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { isValidDateString } from '../../lib/date.ts'

// Plausible-range limits: assumptions of the developer, not PRD rules. Change freely.
export const LIMITS = {
  age: { min: 13, max: 100 },
  heightCm: { min: 100, max: 250 },
  weightKg: { min: 20, max: 400 },
} as const

export type OnboardingForm = {
  name: string
  sex: Sex | ''
  dateOfBirth: string
  height: string
  weight: string
  activityLevel: ActivityLevel | ''
  fitnessGoal: FitnessGoal | ''
}

export type FieldName = keyof OnboardingForm

export type ValidOnboarding = {
  name: string
  sex: Sex
  dateOfBirth: string
  heightCm: number
  weightKg: number
  activityLevel: ActivityLevel
  fitnessGoal: FitnessGoal
}

export type ValidationResult =
  | { ok: true; value: ValidOnboarding }
  | { ok: false; errors: Partial<Record<FieldName, MessageKey>> }

/** Accepts '70.5' and '70,5' (decimal comma). Returns NaN when it is not a number. */
export function parseDecimal(input: string): number {
  const text = input.trim().replace(',', '.')
  if (text === '') return NaN
  return Number(text)
}

const GOALS: FitnessGoal[] = ['cutting', 'maintenance', 'bulking', 'custom']

export function validateOnboarding(form: OnboardingForm, today: Date): ValidationResult {
  const errors: Partial<Record<FieldName, MessageKey>> = {}

  const name = form.name.trim()
  if (name === '') errors.name = 'onboarding.error.name'

  if (form.sex === '') errors.sex = 'onboarding.error.sex'

  if (!isValidDateString(form.dateOfBirth)) {
    errors.dateOfBirth = 'onboarding.error.dateOfBirth'
  } else {
    const age = calculateAgeYears(form.dateOfBirth, today)
    if (age < LIMITS.age.min || age > LIMITS.age.max) {
      errors.dateOfBirth = 'onboarding.error.dateOfBirthRange'
    }
  }

  const heightCm = parseDecimal(form.height)
  if (!(heightCm >= LIMITS.heightCm.min && heightCm <= LIMITS.heightCm.max)) {
    errors.height = 'onboarding.error.height'
  }

  const weightKg = parseDecimal(form.weight)
  if (!(weightKg >= LIMITS.weightKg.min && weightKg <= LIMITS.weightKg.max)) {
    errors.weight = 'onboarding.error.weight'
  }

  if (form.activityLevel === '' || !(form.activityLevel in ACTIVITY_FACTORS)) {
    errors.activityLevel = 'onboarding.error.activityLevel'
  }

  if (form.fitnessGoal === '' || !GOALS.includes(form.fitnessGoal)) {
    errors.fitnessGoal = 'onboarding.error.fitnessGoal'
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors }

  return {
    ok: true,
    value: {
      name,
      sex: form.sex as Sex,
      dateOfBirth: form.dateOfBirth,
      heightCm,
      weightKg,
      activityLevel: form.activityLevel as ActivityLevel,
      fitnessGoal: form.fitnessGoal as FitnessGoal,
    },
  }
}
