import { useMemo } from 'react'
import { bytesToBase64 } from './base64.ts'

/**
 * An image URL for stored JPEG bytes. A data URL needs no cleanup, unlike an object URL,
 * so nothing leaks when screens open and close (or React runs effects twice in dev).
 */
export function useJpegUrl(bytes: ArrayBuffer | null | undefined): string | null {
  return useMemo(() => (bytes ? `data:image/jpeg;base64,${bytesToBase64(bytes)}` : null), [bytes])
}
