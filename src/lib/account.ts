// The account on THIS device (PRD 13.32). There is no server yet: registering and signing in
// work here only, and nothing is sent anywhere. Screens use only the functions below, so a
// server can take over register, signIn and removeAccount later without changing them.
//
// Kept in localStorage and not in the database, so it never ends up in a backup file.
import { base64ToBytes, bytesToBase64 } from './base64.ts'

type Stored = {
  email: string
  createdAt: number
  /** The password itself is never kept, only a salted PBKDF2 hash. */
  salt: string
  hash: string
  iterations: number
}

/**
 * undecided: never chose (first launch). guest: uses the app without an account.
 * signedOut: signed out, shown the sign-in screen.
 */
export type Session = 'undecided' | 'guest' | 'signedIn' | 'signedOut'
export type AccountState = { session: Session; account: { email: string; createdAt: number } | null }

export type AccountProblem = 'email' | 'password' | 'exists' | 'wrong' | 'failed'
export type AccountResult = { ok: true } | { ok: false; problem: AccountProblem }

export const MIN_PASSWORD_LENGTH = 8
const ITERATIONS = 600_000
const ACCOUNT_KEY = 'mafit.account'
const SESSION_KEY = 'mafit.session'

type DeviceStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

/** Something before the @, and a domain with a dot. Whether it exists only a mail can tell. */
export function isEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(normalizeEmail(email))
}

async function hashPassword(password: string, salt: ArrayBuffer, iterations: number): Promise<string> {
  // NFKC: the same password typed on another keyboard gives the same bytes.
  const bytes = new TextEncoder().encode(password.normalize('NFKC'))
  const key = await crypto.subtle.importKey('raw', bytes, 'PBKDF2', false, ['deriveBits'])
  return bytesToBase64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256))
}

export function createAccountStore(storage: DeviceStorage, iterations = ITERATIONS) {
  const listeners = new Set<() => void>()

  function stored(): Stored | null {
    try {
      return JSON.parse(storage.getItem(ACCOUNT_KEY) ?? 'null') as Stored | null
    } catch {
      return null
    }
  }

  function read(): AccountState {
    try {
      const saved = storage.getItem(SESSION_KEY)
      const found = stored()
      const account = found && { email: found.email, createdAt: found.createdAt }
      // Signed in or out only makes sense while there is an account to sign in to.
      const known = saved === 'guest' || (account !== null && (saved === 'signedIn' || saved === 'signedOut'))
      return { session: known ? saved : 'undecided', account }
    } catch {
      // Storage unavailable: the app works as without an account.
      return { session: 'guest', account: null }
    }
  }

  let state = read()

  function setSession(session: Session) {
    storage.setItem(SESSION_KEY, session)
    state = read()
    for (const listener of listeners) listener()
  }

  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },

    async register(email: string, password: string, now = Date.now()): Promise<AccountResult> {
      if (!isEmail(email)) return { ok: false, problem: 'email' }
      if (password.length < MIN_PASSWORD_LENGTH) return { ok: false, problem: 'password' }
      if (stored()) return { ok: false, problem: 'exists' }
      try {
        const salt = crypto.getRandomValues(new Uint8Array(16)).buffer
        const hash = await hashPassword(password, salt, iterations)
        const account: Stored = {
          email: normalizeEmail(email),
          createdAt: now,
          salt: bytesToBase64(salt),
          hash,
          iterations,
        }
        storage.setItem(ACCOUNT_KEY, JSON.stringify(account))
        setSession('signedIn')
        return { ok: true }
      } catch {
        return { ok: false, problem: 'failed' }
      }
    },

    /** One answer for a wrong email and a wrong password, as a server should give. */
    async signIn(email: string, password: string): Promise<AccountResult> {
      const account = stored()
      if (!account) return { ok: false, problem: 'wrong' }
      try {
        const hash = await hashPassword(password, base64ToBytes(account.salt), account.iterations)
        if (normalizeEmail(email) !== account.email || hash !== account.hash) return { ok: false, problem: 'wrong' }
        setSession('signedIn')
        return { ok: true }
      } catch {
        return { ok: false, problem: 'failed' }
      }
    },

    signOut: () => setSession('signedOut'),
    continueAsGuest: () => setSession('guest'),

    /** Forgets the account. Workouts, food and everything else stay on the device. */
    removeAccount() {
      storage.removeItem(ACCOUNT_KEY)
      setSession('guest')
    },

    /** Back to the first launch, together with "Delete all data". */
    reset() {
      storage.removeItem(ACCOUNT_KEY)
      setSession('undecided')
    },
  }
}
