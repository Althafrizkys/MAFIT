import { afterEach, describe, expect, it } from 'vitest'
import { en } from './en.ts'
import { id } from './id.ts'
import { dateLocale, getLocale, isLocale, setLocale, t } from './index.ts'

afterEach(() => setLocale('en'))

/** Every key path of a dictionary, e.g. "nav.home". */
function keys(node: object, prefix = ''): string[] {
  return Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'string' ? [`${prefix}${key}`] : keys(value as object, `${prefix}${key}.`),
  )
}

describe('i18n', () => {
  it('Indonesian has exactly the English keys, none empty', () => {
    expect(keys(id).sort()).toEqual(keys(en).sort())
    for (const key of keys(id)) expect(t(key as never)).not.toBe('')
  })

  it('switches the language of t() and of dates', () => {
    expect(t('nav.home')).toBe('Home')
    expect(dateLocale()).toBe('en-GB')
    setLocale('id')
    expect(getLocale()).toBe('id')
    expect(t('nav.home')).toBe('Beranda')
    expect(dateLocale()).toBe('id-ID')
  })

  it('recognises only supported languages', () => {
    expect(isLocale('id')).toBe(true)
    expect(isLocale('fr')).toBe(false)
    expect(isLocale(undefined)).toBe(false)
  })
})
