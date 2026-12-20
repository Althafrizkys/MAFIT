// Supersets (docs/drop-set-superset-plan.md, section 4): neighbours in a routine day or a
// workout that share a `supersetId` are done in turns. Pure functions for both lists.

type Row = { id: string; supersetId: string | null }

/** Same length runs of neighbours with one id; a row without one is a run of its own. */
function runs<T extends Row>(items: readonly T[]): T[][] {
  const result: T[][] = []
  for (const item of items) {
    const last = result.at(-1)
    if (last && item.supersetId !== null && last[0]!.supersetId === item.supersetId) last.push(item)
    else result.push([item])
  }
  return result
}

/**
 * A superset is at least two neighbours. After a move or a removal: a row left alone is
 * released, and a part that got separated from its superset becomes one of its own.
 */
export function normalizeSupersets<T extends Row>(items: readonly T[]): T[] {
  const used = new Set<string>()
  return runs(items).flatMap((run) => {
    let id = run[0]!.supersetId
    if (id !== null && run.length === 1) id = null
    while (id !== null && used.has(id)) id = `${id}+`
    if (id !== null) used.add(id)
    return run.map((item) => (item.supersetId === id ? item : { ...item, supersetId: id }))
  })
}

/** Joins a row with the one below it, together with the supersets they are already in. */
export function joinWithNext<T extends Row>(items: readonly T[], id: string, newSupersetId: string): T[] {
  const index = items.findIndex((item) => item.id === id)
  const item = items[index]
  const next = items[index + 1]
  if (!item || !next) return [...items]
  const supersetId = item.supersetId ?? next.supersetId ?? newSupersetId
  const joins = (row: T) =>
    row === item || row === next || (next.supersetId !== null && row.supersetId === next.supersetId)
  return normalizeSupersets(items.map((row) => (joins(row) ? { ...row, supersetId } : row)))
}

/** Takes one row out of its superset; it stays where it is. */
export function leaveSuperset<T extends Row>(items: readonly T[], id: string): T[] {
  return normalizeSupersets(items.map((item) => (item.id === id ? { ...item, supersetId: null } : item)))
}

/**
 * Moves a row one place. A superset it does not belong to is jumped over as a whole, so a
 * passing exercise never breaks it apart. Moving a row out of its own superset releases it.
 */
export function moveInSupersets<T extends Row>(items: readonly T[], id: string, direction: -1 | 1): T[] {
  const from = items.findIndex((item) => item.id === id)
  const item = items[from]
  const neighbour = items[from + direction]
  if (!item || !neighbour) return [...items]
  const inOtherSuperset = neighbour.supersetId !== null && neighbour.supersetId !== item.supersetId
  const steps = inOtherSuperset ? items.filter((row) => row.supersetId === neighbour.supersetId).length : 1
  const rest = items.filter((row) => row !== item)
  const to = from + direction * steps
  return normalizeSupersets([...rest.slice(0, to), item, ...rest.slice(to)])
}

/** "A1", "A2", "B1"… for the rows that are in a superset, by row id. */
export function supersetLabels(items: readonly Row[]): Map<string, string> {
  const labels = new Map<string, string>()
  let letter = 0
  for (const run of runs(items)) {
    if (run[0]!.supersetId === null || run.length < 2) continue
    const name = String.fromCharCode(65 + (letter % 26))
    letter += 1
    run.forEach((item, i) => labels.set(item.id, `${name}${i + 1}`))
  }
  return labels
}

type TurnRow = Row & { sets: readonly { done: boolean; isWarmup: boolean; isDrop?: boolean }[] }

/**
 * Whose turn it is in a superset: the exercise that is behind the others. Null when all
 * are level (a round is complete: time to rest) or nobody behind has a set left.
 * Warm-ups and drops do not count as rounds.
 */
export function supersetTurn<T extends TurnRow>(items: readonly T[], supersetId: string | null): T | null {
  if (supersetId === null) return null
  const members = items
    .filter((item) => item.supersetId === supersetId)
    .map((item) => {
      const rounds = item.sets.filter((set) => !set.isWarmup && !set.isDrop)
      return { item, done: rounds.filter((set) => set.done).length, total: rounds.length }
    })
  const ahead = Math.max(0, ...members.map((m) => m.done))
  const behind = members.filter((m) => m.done < ahead && m.done < m.total)
  behind.sort((a, b) => a.done - b.done)
  return behind[0]?.item ?? null
}
