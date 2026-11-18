// Body metrics (PRD sections 8.2 and 9.1). Pure functions.

/** BMI = kg / m^2. Computed from the latest weight and height, never entered by hand. */
export function calculateBmi(weightKg: number, heightCm: number): number {
  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    throw new RangeError(`weightKg must be a positive number, got ${weightKg}`)
  }
  if (!Number.isFinite(heightCm) || heightCm <= 0) {
    throw new RangeError(`heightCm must be a positive number, got ${heightCm}`)
  }
  const meters = heightCm / 100
  return weightKg / (meters * meters)
}

/**
 * Age in whole years from a 'YYYY-MM-DD' date of birth, using the local
 * calendar date of `today`. The birthday counts on its own day.
 */
export function calculateAgeYears(dateOfBirth: string, today: Date): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOfBirth)
  if (!match) throw new RangeError(`dateOfBirth must be YYYY-MM-DD, got "${dateOfBirth}"`)
  const [birthYear, birthMonth, birthDay] = [Number(match[1]), Number(match[2]), Number(match[3])]
  let age = today.getFullYear() - birthYear
  const monthDiff = today.getMonth() + 1 - birthMonth
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDay)) age -= 1
  return age
}
