import type { FitnessGoal } from '../../db/types.ts'
import { calculateAgeYears } from '../../domain/body.ts'
import { ACTIVITY_FACTORS } from '../../domain/nutrition.ts'
import type { ActivityLevel, Sex } from '../../domain/nutrition.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { isValidDateString } from '../../lib/date.ts'
import { parseDecimal } from '../../lib/number.ts'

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

export { parseDecimal }

const GOALS: FitnessGoal[] = ['cutting', 'maintenance', 'bulking', 'custom']

export type ProfileForm = Pick<OnboardingForm, 'name' | 'sex' | 'dateOfBirth' | 'height' | 'activityLevel'>
export type ValidProfile = Pick<ValidOnboarding, 'name' | 'sex' | 'dateOfBirth' | 'heightCm' | 'activityLevel'>
export type ProfileResult =
  | { ok: true; value: ValidProfile }
  | { ok: false; errors: Partial<Record<keyof ProfileForm, MessageKey>> }

/** The profile fields shared by onboarding and Edit profile (weight and goal live elsewhere). */
export function validateProfile(form: ProfileForm, today: Date): ProfileResult {
  const errors: Partial<Record<keyof ProfileForm, MessageKey>> = {}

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

  if (form.activityLevel === '' || !(form.activityLevel in ACTIVITY_FACTORS)) {
    errors.activityLevel = 'onboarding.error.activityLevel'
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors }

  return {
    ok: true,
    value: {
      name,
      sex: form.sex as Sex,
      dateOfBirth: form.dateOfBirth,
      heightCm,
      activityLevel: form.activityLevel as ActivityLevel,
    },
  }
}

export function validateOnboarding(form: OnboardingForm, today: Date): ValidationResult {
  const profile = validateProfile(form, today)
  const errors: Partial<Record<FieldName, MessageKey>> = profile.ok ? {} : { ...profile.errors }

  const weightKg = parseDecimal(form.weight)
  if (!(weightKg >= LIMITS.weightKg.min && weightKg <= LIMITS.weightKg.max)) {
    errors.weight = 'onboarding.error.weight'
  }

  if (form.fitnessGoal === '' || !GOALS.includes(form.fitnessGoal)) {
    errors.fitnessGoal = 'onboarding.error.fitnessGoal'
  }

  if (!profile.ok || Object.keys(errors).length > 0) return { ok: false, errors }

  return {
    ok: true,
    value: { ...profile.value, weightKg, fitnessGoal: form.fitnessGoal as FitnessGoal },
  }
}
