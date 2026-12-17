import { useLiveQuery } from 'dexie-react-hooks'

/**
 * Loads one record by id and follows its changes. When the id changes, useLiveQuery keeps
 * returning the previous id's result until the new query is done; that stale "not found"
 * once sent a form straight back to its list (batch 4, finding 17). Here a result counts
 * only when it belongs to the current id: until then the value is undefined (loading).
 * Returns null when there is no id or no record.
 */
export function useLiveRecord<T>(
  id: string | undefined,
  load: (id: string) => Promise<T | undefined>,
): T | null | undefined {
  const result = useLiveQuery(async () => ({ id, value: id ? ((await load(id)) ?? null) : null }), [id])
  return result !== undefined && result.id === id ? result.value : undefined
}
