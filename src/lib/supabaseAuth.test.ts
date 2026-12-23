import { describe, expect, it } from 'vitest'
import { problemOf, storedUser } from './supabaseAuth.ts'

describe('Supabase answers', () => {
  it('become the problems the account screens know', () => {
    expect(problemOf({ code: 'invalid_credentials' })).toBe('wrong')
    expect(problemOf({ code: 'email_not_confirmed' })).toBe('unconfirmed')
    expect(problemOf({ code: 'user_already_exists' })).toBe('exists')
    expect(problemOf({ code: 'email_exists' })).toBe('exists')
    expect(problemOf({ code: 'weak_password' })).toBe('password')
    expect(problemOf({ code: 'email_address_invalid' })).toBe('email')
    expect(problemOf({ name: 'AuthRetryableFetchError', status: 0 })).toBe('offline')
    expect(problemOf({ code: 'over_email_send_rate_limit' })).toBe('limit')
    expect(problemOf({ code: 'otp_expired' })).toBe('link')
    expect(problemOf({ code: 'session_not_found' })).toBe('link')
    expect(problemOf({ code: 'something_new' })).toBe('failed')
    expect(problemOf(null)).toBe('failed')
  })

  it('the stored session gives the user without loading the library', () => {
    const raw = JSON.stringify({ access_token: 'x', user: { id: 'u1', email: 'mars@example.com', created_at: '2026-12-21T04:00:00Z' } })
    expect(storedUser(raw)).toEqual({ email: 'mars@example.com', createdAt: Date.parse('2026-12-21T04:00:00Z') })
    expect(storedUser(null)).toBeNull()
    expect(storedUser('{oops')).toBeNull()
    expect(storedUser(JSON.stringify({ user: {} }))).toBeNull()
    expect(storedUser(JSON.stringify({ user: { email: 'a@b.co' } }))).toEqual({ email: 'a@b.co', createdAt: 0 })
  })
})
