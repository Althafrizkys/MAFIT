import { describe, expect, it } from 'vitest'
import { reportMailto } from './report.ts'

const TEXT = {
  subject: 'MAFIT: problem report',
  whatHappened: 'What happened',
  steps: 'Steps to repeat it',
  version: 'Version',
  device: 'Device',
  language: 'Language',
}

describe('reportMailto', () => {
  it('addresses the report and fills in the version, device and language', () => {
    const link = reportMailto(TEXT, { version: '2026.12.21 · a1cdf6c', device: 'iPhone', language: 'id' }, 'a@b.c')
    const url = new URL(link)
    expect(url.protocol).toBe('mailto:')
    expect(url.pathname).toBe('a@b.c')
    expect(url.searchParams.get('subject')).toBe('MAFIT: problem report')
    const body = url.searchParams.get('body')!
    expect(body).toContain('What happened:')
    expect(body).toContain('Version: 2026.12.21 · a1cdf6c')
    expect(body).toContain('Device: iPhone')
    expect(body).toContain('Language: id')
  })

  it('writes a dash for an unknown version', () => {
    const body = new URL(reportMailto(TEXT, { version: '', device: '', language: 'en' })).searchParams.get('body')!
    expect(body).toContain('Version: -')
  })
})
