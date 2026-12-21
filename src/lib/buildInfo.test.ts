import { describe, expect, it } from 'vitest'
import { versionLabel } from './buildInfo.ts'

describe('versionLabel', () => {
  it('joins the build date and the commit', () => {
    expect(versionLabel('2026-12-21T05:00:00.000Z', 'a1cdf6c')).toBe('2026.12.21 · a1cdf6c')
    expect(versionLabel('2026-12-21T05:00:00.000Z', '')).toBe('2026.12.21')
    expect(versionLabel('', '')).toBe('')
  })
})
