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

// ---- Unit preferences (PRD 9.4; docs/phase-3-plan.md, decision R) ----
// Stored values stay kg and cm, never rounded. Only what is shown and typed changes.

export type WeightUnit = 'kg' | 'lb'
export type HeightUnit = 'cm' | 'ftin'
export type Units = { weight: WeightUnit; height: HeightUnit }
export const DEFAULT_UNITS: Units = { weight: 'kg', height: 'cm' }

const oneDecimal = (value: number) => Number(value.toFixed(1))

/** A stored kg value in the chosen unit. lb is rounded to 1 decimal; kg is shown as stored. */
export function displayWeight(kg: number, unit: WeightUnit): number {
  return unit === 'kg' ? kg : oneDecimal(kgToLb(kg))
}

/** A number typed in the chosen unit, back to kg (not rounded). */
export function toKg(value: number, unit: WeightUnit): number {
  return unit === 'kg' ? value : lbToKg(value)
}

/** "72.4" / "159.6": the number only, at most 1 decimal. */
export function formatWeightValue(kg: number, unit: WeightUnit): string {
  return String(oneDecimal(displayWeight(kg, unit)))
}

/** "72.4 kg" / "159.6 lb". */
export function formatWeight(kg: number, unit: WeightUnit): string {
  return `${formatWeightValue(kg, unit)} ${unit}`
}

/** Training volume: whole numbers with thousands separators, "4,250 kg" / "9,370 lb". */
export function formatVolume(kg: number, unit: WeightUnit): string {
  const value = unit === 'kg' ? kg : kgToLb(kg)
  return `${Math.round(value).toLocaleString('en-US')} ${unit}`
}

/** Whole feet and inches, the inches rounded and never 12: 175 cm -> 5 ft 9 in. */
export function toFeetInches(cm: number): { feet: number; inches: number } {
  const total = Math.round(cmToInches(cm))
  return { feet: Math.floor(total / 12), inches: total % 12 }
}

/** "175 cm" / "5 ft 9 in". */
export function formatHeight(cm: number, unit: HeightUnit): string {
  if (unit === 'cm') return `${oneDecimal(cm)} cm`
  const { feet, inches } = toFeetInches(cm)
  return `${feet} ft ${inches} in`
}

/** Body circumferences follow the height unit: cm, or inches with ft/in (decision I, Phase 4). */
export type LengthUnit = 'cm' | 'in'

export function lengthUnitFor(height: HeightUnit): LengthUnit {
  return height === 'cm' ? 'cm' : 'in'
}

/** A stored cm value in the chosen unit; inches rounded to 1 decimal. */
export function displayLength(cm: number, unit: LengthUnit): number {
  return unit === 'cm' ? cm : oneDecimal(cmToInches(cm))
}

/** "82.5 cm" / "32.5 in". */
export function formatLength(cm: number, unit: LengthUnit): string {
  return `${oneDecimal(displayLength(cm, unit))} ${unit}`
}

/** A number typed in the chosen unit, back to cm (not rounded). */
export function toCm(value: number, unit: LengthUnit): number {
  return unit === 'cm' ? value : inchesToCm(value)
}
