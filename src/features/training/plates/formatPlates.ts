/** "20 + 10 + 10 + 2.5" → "20 + 2 × 10 + 2.5". */
export function formatPlates(perSide: readonly number[]): string {
  return [...new Set(perSide)]
    .map((plate) => {
      const count = perSide.filter((p) => p === plate).length
      return count > 1 ? `${count} × ${plate}` : String(plate)
    })
    .join(' + ')
}
