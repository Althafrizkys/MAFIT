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
