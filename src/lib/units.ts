// Unit conversions (PRD section 9.4). Exact definitions, no rounding:
// rounding is the display layer's job. Stored values stay in kg and cm.

const KG_PER_LB = 0.45359237
const CM_PER_INCH = 2.54

export const kgToLb = (kg: number): number => kg / KG_PER_LB
export const lbToKg = (lb: number): number => lb * KG_PER_LB

export const cmToInches = (cm: number): number => cm / CM_PER_INCH
export const inchesToCm = (inches: number): number => inches * CM_PER_INCH

/** Splits centimeters into whole feet and the remaining inches (not rounded). */
export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = cmToInches(cm)
  const feet = Math.floor(totalInches / 12)
  return { feet, inches: totalInches - feet * 12 }
}

export const feetInchesToCm = (feet: number, inches: number): number =>
  inchesToCm(feet * 12 + inches)
