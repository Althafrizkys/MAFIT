import { en } from './en.ts'
import type { Messages } from './en.ts'
import { id } from './id.ts'

export type Locale = 'en' | 'id'
export const LOCALES: readonly Locale[] = ['en', 'id']

// 'nav.home' | 'theme.label' | ... derived from the dictionary shape.
type Paths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${Paths<T[K]>}`
}[keyof T & string]

export type MessageKey = Paths<Messages>

const dictionaries: Record<Locale, Messages> = { en, id }
let currentLocale: Locale = 'en'

export function isLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'id'
}

/**
 * Sets the language for every later t() call. App calls it before rendering and
 * re-mounts the screens when it changes (docs/phase-5-plan.md, decision B).
 */
export function setLocale(locale: Locale): void {
  currentLocale = locale
}

export function getLocale(): Locale {
  return currentLocale
}

/** Indonesian on an Indonesian device, English otherwise (decision C). */
export function deviceLocale(): Locale {
  const language = typeof navigator === 'undefined' ? '' : navigator.language.toLowerCase()
  return language === 'id' || language.startsWith('id-') ? 'id' : 'en'
}

/** The locale used for dates and times (decision C, Q4). */
export function dateLocale(): string {
  return currentLocale === 'id' ? 'id-ID' : 'en-GB'
}

export function t(key: MessageKey): string {
  let node: unknown = dictionaries[currentLocale]
  for (const part of key.split('.')) {
    node = (node as Record<string, unknown>)[part]
  }
  return node as string
}
