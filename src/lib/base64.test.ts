import { describe, expect, it } from 'vitest'
import { base64ToBytes, bytesToBase64, isBase64 } from './base64.ts'

describe('base64', () => {
  it('round-trips bytes, also more than one chunk', () => {
    const bytes = new Uint8Array(100_000).map((_, i) => (i * 7) % 256)
    const text = bytesToBase64(bytes.buffer)
    expect(isBase64(text)).toBe(true)
    expect(new Uint8Array(base64ToBytes(text))).toEqual(bytes)
  })
  it('recognises base64 text', () => {
    expect(isBase64('aGVsbG8=')).toBe(true)
    expect(isBase64('not base64!')).toBe(false)
    expect(isBase64('abc')).toBe(false)
  })
})
