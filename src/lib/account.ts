// The MAFIT account (PRD 13.32, 13.35). Registering and signing in go to the server
// (Supabase, docs/server-plan.md); the app itself keeps working without an account and
// offline. Screens use only the functions below. The server part is an `AuthBackend`, so
// this file is tested without a network.
//
// Which choice was made (guest, signed out) is kept in localStorage and not in the
// database, so it never ends up in a backup file.

/**
 * undecided: never chose (first launch). guest: uses the app without an account.
 * signedOut: signed out, shown the sign-in screen.
 */
export type Session = 'undecided' | 'guest' | 'signedIn' | 'signedOut'
export type AccountUser = { email: string; createdAt: number }
export type AccountState = {
  session: Session
  account: AccountUser | null
  /** An account from before the server existed was found: it has to be registered again. */
  moved: boolean
}

/** code: the reset code is wrong or expired. limit: too many emails asked for, wait a minute. */
export type AccountProblem =
  | 'email'
  | 'password'
  | 'exists'
  | 'wrong'
  | 'unconfirmed'
  | 'code'
  | 'limit'
  | 'offline'
  | 'failed'
/** `confirmEmail`: registered, but the email has to be confirmed before signing in. */
export type AccountResult = { ok: true; confirmEmail?: boolean } | { ok: false; problem: AccountProblem }

/** The server. Every call resolves; a failure is a problem, never a thrown error. */
export type AuthBackend = {
  /** The signed-in user as stored on this device, read without the network. */
  currentUser(): AccountUser | null
  signUp(email: string, password: string): Promise<{ confirmEmail: boolean } | { problem: AccountProblem }>
  signIn(email: string, password: string): Promise<{ ok: true } | { problem: AccountProblem }>
  /** Signs out on this device, also when offline. */
  signOut(): Promise<void>
  /** Deletes the account and its online backups. */
  deleteAccount(): Promise<{ ok: true } | { problem: AccountProblem }>
  /** Emails a reset code. Answers the same for an email without an account. */
  sendPasswordReset(email: string): Promise<{ ok: true } | { problem: AccountProblem }>
  /** Checks the code and sets the new password; signed in on success, signed out otherwise. */
  resetPassword(email: string, code: string, password: string): Promise<{ ok: true } | { problem: AccountProblem }>
}

export const MIN_PASSWORD_LENGTH = 8
const SESSION_KEY = 'mafit.session'
/** The account kept only on this device before v1.31 (PRD 13.32). */
const LEGACY_ACCOUNT_KEY = 'mafit.account'
const MOVED_KEY = 'mafit.accountMoved'

type DeviceStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** The code from the reset email, without spaces. Supabase sends 6 to 10 digits. */
export function normalizeCode(code: string): string {
  return code.replace(/\s/g, '')
}

export function isResetCode(code: string): boolean {
  return /^\d{6,10}$/.test(normalizeCode(code))
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

/** Something before the @, and a domain with a dot. Whether it exists only a mail can tell. */
export function isEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(normalizeEmail(email))
}

export function createAccountStore(storage: DeviceStorage, backend: AuthBackend) {
  const listeners = new Set<() => void>()

  // The device-only account is not kept: its password could not be moved to the server.
  // Its owner is asked to sign in again and register once (PRD 13.35).
  try {
    if (storage.getItem(LEGACY_ACCOUNT_KEY) !== null) {
      storage.removeItem(LEGACY_ACCOUNT_KEY)
      storage.setItem(MOVED_KEY, '1')
      if (storage.getItem(SESSION_KEY) === 'signedIn') storage.setItem(SESSION_KEY, 'signedOut')
    }
  } catch {
    // Storage unavailable: handled by read().
  }

  function read(): AccountState {
    try {
      const user = backend.currentUser()
      const saved = storage.getItem(SESSION_KEY)
      const moved = storage.getItem(MOVED_KEY) === '1'
      if (user) return { session: 'signedIn', account: user, moved: false }
      // "signedIn" without a stored user: the server session ended, so sign in again.
      const session: Session =
        saved === 'guest' || saved === 'signedOut' ? saved : saved === 'signedIn' ? 'signedOut' : 'undecided'
      return { session, account: null, moved }
    } catch {
      // Storage unavailable: the app works as without an account.
      return { session: 'guest', account: null, moved: false }
    }
  }

  let state = read()

  function update(session?: Session) {
    try {
      if (session) storage.setItem(SESSION_KEY, session)
      if (session === 'signedIn') storage.removeItem(MOVED_KEY)
    } catch {
      // Storage unavailable: nothing to remember.
    }
    state = read()
    for (const listener of listeners) listener()
  }

  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    /** Reads the stored user again, after the server signed this device in or out. */
    refresh: () => update(),

    async register(email: string, password: string): Promise<AccountResult> {
      if (!isEmail(email)) return { ok: false, problem: 'email' }
      if (password.length < MIN_PASSWORD_LENGTH) return { ok: false, problem: 'password' }
      const result = await backend.signUp(normalizeEmail(email), password)
      if ('problem' in result) return { ok: false, problem: result.problem }
      // Not signed in until the email is confirmed; the screen stays where it was.
      if (result.confirmEmail) return { ok: true, confirmEmail: true }
      update('signedIn')
      return { ok: true }
    },

    /** One answer for a wrong email and a wrong password. */
    async signIn(email: string, password: string): Promise<AccountResult> {
      if (!isEmail(email) || password === '') return { ok: false, problem: 'wrong' }
      const result = await backend.signIn(normalizeEmail(email), password)
      if ('problem' in result) return { ok: false, problem: result.problem }
      update('signedIn')
      return { ok: true }
    },

    /** Step 1 of a forgotten password: a code is sent to the email (PRD 13.35). */
    async requestPasswordReset(email: string): Promise<AccountResult> {
      if (!isEmail(email)) return { ok: false, problem: 'email' }
      const result = await backend.sendPasswordReset(normalizeEmail(email))
      return 'problem' in result ? { ok: false, problem: result.problem } : { ok: true }
    },

    /** Step 2: the code and a new password. Signs in on success. */
    async resetPassword(email: string, code: string, password: string): Promise<AccountResult> {
      if (!isEmail(email)) return { ok: false, problem: 'email' }
      if (!isResetCode(code)) return { ok: false, problem: 'code' }
      if (password.length < MIN_PASSWORD_LENGTH) return { ok: false, problem: 'password' }
      const result = await backend.resetPassword(normalizeEmail(email), normalizeCode(code), password)
      if ('problem' in result) return { ok: false, problem: result.problem }
      update('signedIn')
      return { ok: true }
    },

    async signOut() {
      await backend.signOut()
      update('signedOut')
    },

    continueAsGuest: () => update('guest'),

    /** Deletes the account on the server. Workouts, food and everything on the device stay. */
    async removeAccount(): Promise<AccountResult> {
      const result = await backend.deleteAccount()
      if ('problem' in result) return { ok: false, problem: result.problem }
      await backend.signOut()
      update('guest')
      return { ok: true }
    },

    /** Back to the first launch, together with "Delete all data". The account stays on the server. */
    async reset() {
      await backend.signOut()
      try {
        storage.removeItem(MOVED_KEY)
      } catch {
        // Nothing stored.
      }
      update('undecided')
    },
  }
}
