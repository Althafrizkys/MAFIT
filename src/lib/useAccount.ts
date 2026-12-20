import { useSyncExternalStore } from 'react'
import { createAccountStore } from './account.ts'
import type { AccountState } from './account.ts'

// Reading localStorage itself can throw when storage is blocked.
const unavailable = () => {
  throw new Error('Storage is not available.')
}
function deviceStorage() {
  try {
    return localStorage
  } catch {
    return { getItem: unavailable, setItem: unavailable, removeItem: unavailable }
  }
}

export const account = createAccountStore(deviceStorage())

export function useAccount(): AccountState {
  return useSyncExternalStore(account.subscribe, account.getState)
}
