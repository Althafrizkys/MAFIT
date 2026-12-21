import { describe, expect, it } from 'vitest'
import { clearAuthRedirect, isAuthRedirect } from './authRedirect.ts'

describe('the link from a confirmation email', () => {
  it('is recognised in the # or the ?', () => {
    expect(isAuthRedirect({ hash: '#access_token=a&type=signup', search: '' })).toBe(true)
    expect(isAuthRedirect({ hash: '#error=access_denied&error_code=otp_expired', search: '' })).toBe(true)
    expect(isAuthRedirect({ hash: '', search: '?code=abc' })).toBe(true)
    expect(isAuthRedirect({ hash: '#/profile/settings', search: '' })).toBe(false)
    expect(isAuthRedirect({ hash: '', search: '' })).toBe(false)
  })

  it('is replaced by Home, and app links are left alone', () => {
    const calls: string[] = []
    const history = { replaceState: (_: unknown, __: string, url?: string | URL | null) => void calls.push(String(url)) }
    clearAuthRedirect({ hash: '#access_token=a', search: '', pathname: '/' }, history)
    clearAuthRedirect({ hash: '#/training', search: '', pathname: '/' }, history)
    expect(calls).toEqual(['/#/'])
  })
})
