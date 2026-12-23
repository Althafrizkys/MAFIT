import { describe, expect, it } from 'vitest'
import { takeEmailLink } from './authRedirect.ts'

function open(hash: string, search = '') {
  const urls: string[] = []
  const history = { replaceState: (_: unknown, __: string, url?: string | URL | null) => void urls.push(String(url)) }
  return { link: takeEmailLink({ hash, search, pathname: '/' }, history), urls }
}

describe('a link from an email', () => {
  it('to reset the password gives its tokens and leaves the address clean', () => {
    expect(open('#access_token=a.b.c&expires_in=3600&refresh_token=r&token_type=bearer&type=recovery')).toEqual({
      link: { kind: 'reset', link: { accessToken: 'a.b.c', refreshToken: 'r' } },
      urls: ['/#/'],
    })
  })

  it('that is used or too old is invalid', () => {
    const invalid = { link: { kind: 'invalid' }, urls: ['/#/'] }
    expect(open('#error=access_denied&error_code=otp_expired&sb=')).toEqual(invalid)
    expect(open('', '?error=access_denied')).toEqual(invalid)
    expect(open('#type=recovery&access_token=a')).toEqual(invalid)
  })

  it('that confirmed an email opens the app as usual', () => {
    expect(open('#access_token=a&refresh_token=r&type=signup')).toEqual({ link: null, urls: ['/#/'] })
    expect(open('', '?code=abc')).toEqual({ link: null, urls: ['/#/'] })
  })

  it('is not mistaken for a screen of the app', () => {
    expect(open('#/training')).toEqual({ link: null, urls: [] })
    expect(open('')).toEqual({ link: null, urls: [] })
  })
})
