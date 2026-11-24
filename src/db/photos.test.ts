import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db.ts'
import { addPhoto, deletePhoto, listPhotos, photosSize } from './photos.ts'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

const bytes = (n: number) => new Uint8Array(n).buffer

describe('progress photos', () => {
  it('lists newest date first, a date in adding order, and deletes', async () => {
    const photo = { label: null, image: bytes(10), thumbnail: bytes(2), width: 3, height: 4 }
    await addPhoto({ ...photo, date: '2026-11-01' }, new Date(1))
    const front = await addPhoto({ ...photo, date: '2026-11-20', label: 'front' }, new Date(2))
    await addPhoto({ ...photo, date: '2026-11-20', label: 'side' }, new Date(3))
    const list = await listPhotos()
    expect(list.map((p) => `${p.date}:${p.label}`)).toEqual(['2026-11-20:front', '2026-11-20:side', '2026-11-01:null'])
    expect(photosSize(list)).toBe(36)
    await deletePhoto(front)
    expect(await db.progressPhotos.count()).toBe(2)
  })
})
