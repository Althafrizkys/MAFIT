// Progress photos (PRD 8.3; docs/phase-5-plan.md, decisions D–G).
import { db } from './db.ts'
import type { PhotoLabel, ProgressPhoto } from './types.ts'

export type NewPhoto = {
  date: string
  label: PhotoLabel | null
  image: ArrayBuffer
  thumbnail: ArrayBuffer
  width: number
  height: number
}

/** Newest date first; photos of one date in the order they were added. */
export async function listPhotos(): Promise<ProgressPhoto[]> {
  const photos = await db.progressPhotos.toArray()
  return photos.sort((a, b) => (a.date === b.date ? a.createdAt - b.createdAt : a.date < b.date ? 1 : -1))
}

export async function addPhoto(photo: NewPhoto, now: Date = new Date()): Promise<string> {
  const id = crypto.randomUUID()
  await db.progressPhotos.add({ ...photo, id, createdAt: now.getTime() })
  return id
}

export async function deletePhoto(id: string): Promise<void> {
  await db.progressPhotos.delete(id)
}

/** Bytes used by all photos and thumbnails (shown on the Photos screen, plan risk 1). */
export function photosSize(photos: readonly Pick<ProgressPhoto, 'image' | 'thumbnail'>[]): number {
  return photos.reduce((sum, p) => sum + p.image.byteLength + p.thumbnail.byteLength, 0)
}
