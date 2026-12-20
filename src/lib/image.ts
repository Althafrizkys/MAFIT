// Photo compression in the browser (docs/phase-5-plan.md, decision E). Uses a canvas,
// so no dependency. The image element applies the photo's EXIF rotation when drawing.

export const PHOTO_MAX_SIDE = 1600
export const THUMBNAIL_MAX_SIDE = 320
const JPEG_QUALITY = 0.8

/** Size that fits inside `max` × `max`, keeping the aspect ratio; never enlarged. */
export function fitWithin(width: number, height: number, max: number): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height))
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('This file could not be read as an image.'))
    }
    image.src = url
  })
}

/** The middle square of a picture. */
export function centerSquare(width: number, height: number): { x: number; y: number; side: number } {
  const side = Math.min(width, height)
  return { x: (width - side) / 2, y: (height - side) / 2, side }
}

function encode(
  image: HTMLImageElement,
  max: number,
  square = false,
): Promise<{ bytes: ArrayBuffer; width: number; height: number }> {
  const { naturalWidth, naturalHeight } = image
  const crop = centerSquare(naturalWidth, naturalHeight)
  const size = square ? fitWithin(crop.side, crop.side, max) : fitWithin(naturalWidth, naturalHeight, max)
  const canvas = document.createElement('canvas')
  canvas.width = size.width
  canvas.height = size.height
  const context = canvas.getContext('2d')
  if (!context) return Promise.reject(new Error('Canvas is not available.'))
  if (square) context.drawImage(image, crop.x, crop.y, crop.side, crop.side, 0, 0, size.width, size.height)
  else context.drawImage(image, 0, 0, size.width, size.height)
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('The photo could not be compressed.'))
          return
        }
        blob.arrayBuffer().then((bytes) => resolve({ bytes, ...size }), reject)
      },
      'image/jpeg',
      JPEG_QUALITY,
    )
  })
}

export type CompressedPhoto = { image: ArrayBuffer; thumbnail: ArrayBuffer; width: number; height: number }

/** A chosen photo as a JPEG of at most 1600 px plus a 320 px thumbnail. */
export async function compressPhoto(file: Blob): Promise<CompressedPhoto> {
  const image = await loadImage(file)
  const [full, thumb] = [await encode(image, PHOTO_MAX_SIDE), await encode(image, THUMBNAIL_MAX_SIDE)]
  return { image: full.bytes, thumbnail: thumb.bytes, width: full.width, height: full.height }
}

/** A chosen picture as a profile photo: its middle square, at most 320 px (PRD 13.29). */
export async function compressAvatar(file: Blob): Promise<ArrayBuffer> {
  return (await encode(await loadImage(file), THUMBNAIL_MAX_SIDE, true)).bytes
}

/** "350 KB", "12.4 MB". */
export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
