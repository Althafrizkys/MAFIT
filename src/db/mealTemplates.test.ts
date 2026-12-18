import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db.ts'
import { addEntries, listEntriesForDate } from './foodEntries.ts'
import { createTemplate, deleteTemplate, listTemplates, updateTemplate } from './mealTemplates.ts'

const food = (id: string, name: string) => ({
  id,
  name,
  servingSize: 100,
  servingUnit: 'g',
  calories: 100,
  protein: 10,
  carbs: 5,
  fat: 2,
})

beforeEach(async () => {
  await db.delete()
  await db.open()
})

describe('addEntries', () => {
  it('logs every food as its own entry, in order', async () => {
    const items = ['Oat', 'Susu', 'Pisang', 'Telur'].map((name, i) => ({ food: food(`f${i}`, name), servings: i + 1 }))
    await addEntries({ date: '2026-12-18', categoryId: 'c1', items })
    const entries = await listEntriesForDate('2026-12-18')
    expect(entries.map((e) => [e.snapshot.foodName, e.servings, e.categoryId])).toEqual([
      ['Oat', 1, 'c1'],
      ['Susu', 2, 'c1'],
      ['Pisang', 3, 'c1'],
      ['Telur', 4, 'c1'],
    ])
  })

  it('logs nothing when one of the foods cannot be saved', async () => {
    // A function cannot be stored in IndexedDB, so the second entry fails.
    const broken = { ...food('f2', 'Rusak'), calories: (() => 1) as unknown as number }
    const items = [
      { food: food('f1', 'Oat'), servings: 1 },
      { food: broken, servings: 1 },
    ]
    await expect(addEntries({ date: '2026-12-18', categoryId: 'c1', items })).rejects.toThrow()
    expect(await db.foodEntries.count()).toBe(0)
  })
})

describe('meal templates', () => {
  it('saves, edits and deletes a template without changing logged entries', async () => {
    await addEntries({
      date: '2026-12-18',
      categoryId: 'c1',
      items: [
        { food: food('f1', 'Oat'), servings: 0.6 },
        { food: food('f2', 'Susu'), servings: 2 },
      ],
    })
    const logged = await listEntriesForDate('2026-12-18')
    const id = await createTemplate('Sarapan', logged)
    await createTemplate('bekal', logged)

    const [first, second] = await listTemplates()
    expect([first?.name, second?.name]).toEqual(['bekal', 'Sarapan'])
    expect(second?.items.map((i) => [i.foodId, i.servings, i.snapshot.foodName])).toEqual([
      ['f1', 0.6, 'Oat'],
      ['f2', 2, 'Susu'],
    ])

    await updateTemplate(id, { name: 'Sarapan biasa', items: [{ ...second!.items[0]!, servings: 1 }] })
    expect(await db.mealTemplates.get(id)).toMatchObject({ name: 'Sarapan biasa', items: [{ foodId: 'f1', servings: 1 }] })

    await deleteTemplate(id)
    expect((await listTemplates()).map((t) => t.name)).toEqual(['bekal'])
    expect(await listEntriesForDate('2026-12-18')).toEqual(logged)
  })
})
