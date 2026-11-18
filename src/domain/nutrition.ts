// Nutrition formulas (PRD section 11). Pure functions: no UI, no database.
// Targets per goal (deficit/surplus size) are NOT here: PRD open question #4.

export type Sex = 'male' | 'female'

export const ACTIVITY_FACTORS = {
  sedentary: 1.2,
  lightlyActive: 1.375,
  moderatelyActive: 1.55,
  veryActive: 1.725,
  extraActive: 1.9,
} as const

export type ActivityLevel = keyof typeof ACTIVITY_FACTORS

export const KCAL_PER_GRAM = {
  protein: 4,
  carbs: 4,
  fat: 9,
} as const

function assertPositive(name: string, value: number): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive number, got ${value}`)
  }
}

/** Mifflin-St Jeor BMR in kcal/day. Weight in kg, height in cm, age in years. */
export function calculateBmr(input: {
  sex: Sex
  weightKg: number
  heightCm: number
  ageYears: number
}): number {
  const { sex, weightKg, heightCm, ageYears } = input
  assertPositive('weightKg', weightKg)
  assertPositive('heightCm', heightCm)
  assertPositive('ageYears', ageYears)
  const base = 10 * weightKg + 6.25 * heightCm - 5 * ageYears
  return sex === 'male' ? base + 5 : base - 161
}

/** Estimated TDEE in kcal/day. An estimate, not an exact figure. */
export function calculateTdee(bmr: number, activity: ActivityLevel): number {
  assertPositive('bmr', bmr)
  return bmr * ACTIVITY_FACTORS[activity]
}

/** Energy in kcal for given gram amounts of each macronutrient. */
export function macroCalories(grams: { protein: number; carbs: number; fat: number }): number {
  return (
    grams.protein * KCAL_PER_GRAM.protein +
    grams.carbs * KCAL_PER_GRAM.carbs +
    grams.fat * KCAL_PER_GRAM.fat
  )
}

/**
 * Carbs fill the calories left after protein and fat:
 * carbGrams = (calorieTarget - proteinKcal - fatKcal) / 4.
 * If protein + fat already exceed the target, carbGrams is 0 and
 * overBudgetKcal reports by how much, so the UI can warn instead of
 * silently accepting an impossible split.
 */
export function calculateCarbGrams(input: {
  calorieTarget: number
  proteinGrams: number
  fatGrams: number
}): { carbGrams: number; overBudgetKcal: number } {
  const { calorieTarget, proteinGrams, fatGrams } = input
  assertPositive('calorieTarget', calorieTarget)
  if (proteinGrams < 0 || fatGrams < 0) {
    throw new RangeError('proteinGrams and fatGrams must not be negative')
  }
  const remaining =
    calorieTarget - proteinGrams * KCAL_PER_GRAM.protein - fatGrams * KCAL_PER_GRAM.fat
  return remaining >= 0
    ? { carbGrams: remaining / KCAL_PER_GRAM.carbs, overBudgetKcal: 0 }
    : { carbGrams: 0, overBudgetKcal: -remaining }
}
