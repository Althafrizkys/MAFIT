/** Accepts '70.5' and '70,5' (decimal comma). Returns NaN when it is not a number. */
export function parseDecimal(input: string): number {
  const text = input.trim().replace(',', '.')
  if (text === '') return NaN
  return Number(text)
}

/** Display a stored number with at most one decimal and no trailing zero: 12.0 -> "12". */
export function formatAmount(value: number): string {
  return String(Number(value.toFixed(1)))
}

export type NumberRule = {
  min: number
  max: number
  /** Whole numbers only. */
  integer?: boolean
  /** An empty field is allowed and means "no value" (null). */
  optional?: boolean
}

export type ParsedNumber = { ok: true; value: number | null } | { ok: false }

/** Parses a typed number against a rule. Accepts a decimal comma. */
export function parseNumberInput(text: string, rule: NumberRule): ParsedNumber {
  const trimmed = text.trim()
  if (trimmed === '') return rule.optional ? { ok: true, value: null } : { ok: false }
  const value = parseDecimal(trimmed)
  if (!Number.isFinite(value) || value < rule.min || value > rule.max) return { ok: false }
  if (rule.integer && !Number.isInteger(value)) return { ok: false }
  return { ok: true, value }
}

/** Whole number with thousands separators: 4250 -> "4,250". */
export function formatInteger(value: number): string {
  return Math.round(value).toLocaleString('en-US')
}

/** Calories as whole kcal: 2104.6 -> "2105 kcal". */
export function formatKcal(value: number): string {
  return `${Math.round(value)} kcal`
}
