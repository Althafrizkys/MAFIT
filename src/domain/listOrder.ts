/** Moves the item with `id` one place up (-1) or down (+1). Unchanged at the ends. */
export function moveItem<T extends { id: string }>(items: readonly T[], id: string, direction: -1 | 1): T[] {
  const from = items.findIndex((item) => item.id === id)
  const to = from + direction
  if (from < 0 || to < 0 || to >= items.length) return [...items]
  const next = [...items]
  const moved = next[from]!
  next[from] = next[to]!
  next[to] = moved
  return next
}
