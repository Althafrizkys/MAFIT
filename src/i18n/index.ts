import { en } from './en.ts'
import type { Messages } from './en.ts'

type Locale = 'en'

// 'nav.home' | 'theme.label' | ... derived from the dictionary shape.
type Paths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${Paths<T[K]>}`
}[keyof T & string]

export type MessageKey = Paths<Messages>

const dictionaries: Record<Locale, Messages> = { en }
const currentLocale: Locale = 'en'

export function t(key: MessageKey): string {
  let node: unknown = dictionaries[currentLocale]
  for (const part of key.split('.')) {
    node = (node as Record<string, unknown>)[part]
  }
  return node as string
}
