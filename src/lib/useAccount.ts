import { useSyncExternalStore } from 'react'
import { createAccountStore } from './account.ts'
import type { AccountState } from './account.ts'
import { createSupabaseAuth } from './supabaseAuth.ts'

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

const storage = deviceStorage()
export const account = createAccountStore(
  storage,
  createSupabaseAuth({
    storage,
    onAuthChange: () => account.refresh(),
    // Loaded only when an account is deleted.
    deleteBackups: () => import('./onlineBackup.ts').then((m) => m.deleteAllOnlineBackups()),
    stopNotifications: () => import('./push.ts').then((m) => m.turnOffPush()),
  }),
)

export function useAccount(): AccountState {
  return useSyncExternalStore(account.subscribe, account.getState)
}
