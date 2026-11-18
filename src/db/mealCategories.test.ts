import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db.ts'
import {
  createCategory,
  deleteCategory,
  listActiveCategories,
  moveCategory,
  updateCategory,
} from './mealCategories.ts'

const names = async () => (await listActiveCategories()).map((c) => c.name)

beforeEach(async () => {
  await db.delete()
  await db.open()
})

describe('meal categories', () => {
  it('creates the four defaults once', async () => {
    expect(await names()).toEqual(['Breakfast', 'Lunch', 'Dinner', 'Snack'])
    db.close()
    await db.open()
    expect(await db.mealCategories.count()).toBe(4)
  })

  it('adds new categories at the end and renames them', async () => {
    const id = await createCategory({ name: 'Pre workout', time: '16:30' })
    await updateCategory(id, { name: 'Pre-workout', time: null })
    expect(await names()).toEqual(['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Pre-workout'])
    expect((await db.mealCategories.get(id))?.time).toBeNull()
  })

  it('moves up and down, ignoring moves past the ends', async () => {
    const [breakfast, lunch] = await listActiveCategories()
    await moveCategory(lunch!.id, -1)
    expect(await names()).toEqual(['Lunch', 'Breakfast', 'Dinner', 'Snack'])
    await moveCategory(lunch!.id, -1)
    await moveCategory(breakfast!.id, 1)
    expect(await names()).toEqual(['Lunch', 'Dinner', 'Breakfast', 'Snack'])
  })

  it('delete is soft and is not re-seeded', async () => {
    for (const category of await listActiveCategories()) await deleteCategory(category.id)
    db.close()
    await db.open()
    expect(await names()).toEqual([])
    expect(await db.mealCategories.count()).toBe(4)
  })
})
