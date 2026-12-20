type Row = { supersetId: string | null }

/** Two neighbours that are done in turns. */
export const linked = (a: Row | undefined, b: Row | undefined): boolean =>
  a !== undefined && b !== undefined && a.supersetId !== null && a.supersetId === b.supersetId

/** Cards of one superset sit close together, with nearly square corners where they meet. */
export function supersetCardClass(items: readonly Row[], index: number): string {
  const above = linked(items[index - 1], items[index])
  const below = linked(items[index], items[index + 1])
  return `${above ? '-mt-2 rounded-t-lg' : ''} ${below ? 'rounded-b-lg' : ''}`
}
