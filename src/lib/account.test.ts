import { describe, expect, it } from 'vitest'
import { createAccountStore, isEmail, isResetCode } from './account.ts'
import type { AccountProblem, AccountUser, AuthBackend } from './account.ts'

/** A server in memory: accounts by email, and the signed-in user as supabase-js would keep it. */
function setup(options: { confirm?: boolean; offline?: boolean } = {}) {
  const data = new Map<string, string>()
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  }
  const accounts = new Map<string, { password: string; confirmed: boolean }>()
  /** The reset code last sent to each email. */
  const codes = new Map<string, string>()
  let current: AccountUser | null = null
  const calls: string[] = []
  const offline = { problem: 'offline' as AccountProblem }
  const backend: AuthBackend = {
    currentUser: () => current,
    async signUp(email, password) {
      calls.push(`signUp ${email}`)
      if (options.offline) return offline
      if (accounts.has(email)) return { problem: 'exists' }
      accounts.set(email, { password, confirmed: !options.confirm })
      if (options.confirm) return { confirmEmail: true }
      current = { email, createdAt: 5 }
      return { confirmEmail: false }
    },
    async signIn(email, password) {
      calls.push(`signIn ${email}`)
      if (options.offline) return offline
      const found = accounts.get(email)
      if (!found || found.password !== password) return { problem: 'wrong' }
      if (!found.confirmed) return { problem: 'unconfirmed' }
      current = { email, createdAt: 5 }
      return { ok: true }
    },
    async signOut() {
      calls.push('signOut')
      current = null
    },
    async deleteAccount() {
      calls.push('deleteAccount')
      if (options.offline) return offline
      if (current) accounts.delete(current.email)
      return { ok: true }
    },
    async sendPasswordReset(email) {
      calls.push(`sendPasswordReset ${email}`)
      if (options.offline) return offline
      if (accounts.has(email)) codes.set(email, '123456')
      return { ok: true }
    },
    async resetPassword(email, code, password) {
      calls.push(`resetPassword ${email} ${code}`)
      if (options.offline) return offline
      const found = accounts.get(email)
      if (!found || codes.get(email) !== code) return { problem: 'code' }
      codes.delete(email)
      found.password = password
      found.confirmed = true
      current = { email, createdAt: 5 }
      return { ok: true }
    },
  }
  return {
    data,
    accounts,
    calls,
    open: () => createAccountStore(storage, backend),
    confirmAll: () => accounts.forEach((a) => (a.confirmed = true)),
  }
}
const PASSWORD = 'kata sandi uji'

describe('account', () => {
  it('registers, stays signed in after a restart, signs out and in again', async () => {
    const { open } = setup()
    const store = open()
    expect(store.getState()).toEqual({ session: 'undecided', account: null, moved: false })
    expect(await store.register('  Mars@Example.com ', PASSWORD)).toEqual({ ok: true })
    expect(store.getState()).toEqual({ session: 'signedIn', account: { email: 'mars@example.com', createdAt: 5 }, moved: false })
    expect(open().getState().session).toBe('signedIn')

    await store.signOut()
    expect(open().getState()).toEqual({ session: 'signedOut', account: null, moved: false })
    expect(await open().signIn('MARS@example.com', PASSWORD)).toEqual({ ok: true })
    expect(open().getState().session).toBe('signedIn')
  })

  it('asks to confirm the email first, and keeps the screen where it was', async () => {
    const { open, confirmAll } = setup({ confirm: true })
    const store = open()
    store.continueAsGuest()
    expect(await store.register('mars@example.com', PASSWORD)).toEqual({ ok: true, confirmEmail: true })
    expect(store.getState().session).toBe('guest')
    expect(await store.signIn('mars@example.com', PASSWORD)).toEqual({ ok: false, problem: 'unconfirmed' })
    confirmAll()
    expect(await store.signIn('mars@example.com', PASSWORD)).toEqual({ ok: true })
  })

  it('never stores the password on the device', async () => {
    const { data, open } = setup()
    await open().register('mars@example.com', PASSWORD)
    expect([...data.values()].join()).not.toContain(PASSWORD)
  })

  it('checks the form before asking the server, and passes its answers on', async () => {
    const { open, calls } = setup()
    const store = open()
    expect(await store.register('mars@', PASSWORD)).toEqual({ ok: false, problem: 'email' })
    expect(await store.register('mars@example.com', 'pendek')).toEqual({ ok: false, problem: 'password' })
    expect(await store.signIn('mars@', PASSWORD)).toEqual({ ok: false, problem: 'wrong' })
    expect(calls).toEqual([])
    await store.register('mars@example.com', PASSWORD)
    await store.signOut()
    expect(await store.register('mars@example.com', PASSWORD)).toEqual({ ok: false, problem: 'exists' })
    expect(await store.signIn('mars@example.com', 'salah sekali')).toEqual({ ok: false, problem: 'wrong' })
    expect(store.getState().session).toBe('signedOut')
  })

  it('says when there is no internet, and changes nothing', async () => {
    const store = setup({ offline: true }).open()
    store.continueAsGuest()
    expect(await store.register('mars@example.com', PASSWORD)).toEqual({ ok: false, problem: 'offline' })
    expect(await store.signIn('mars@example.com', PASSWORD)).toEqual({ ok: false, problem: 'offline' })
    expect(store.getState().session).toBe('guest')
  })

  it('deletes the account on the server and goes on without one', async () => {
    const { open, accounts, calls } = setup()
    const store = open()
    let changes = 0
    store.subscribe(() => (changes += 1))
    await store.register('mars@example.com', PASSWORD)
    expect(await store.removeAccount()).toEqual({ ok: true })
    expect(accounts.size).toBe(0)
    expect(calls).toContain('deleteAccount')
    expect(store.getState()).toEqual({ session: 'guest', account: null, moved: false })
    await store.reset()
    expect(store.getState().session).toBe('undecided')
    expect(changes).toBe(3)
  })

  it('keeps the account when deleting it fails', async () => {
    const { open } = setup({ offline: true })
    const store = open()
    expect(await store.removeAccount()).toEqual({ ok: false, problem: 'offline' })
  })

  it('a server session that ended means signing in again', () => {
    const { data, open } = setup()
    data.set('mafit.session', 'signedIn')
    expect(open().getState()).toEqual({ session: 'signedOut', account: null, moved: false })
  })

  it('an account from before the server is let go once, with a note to register again', async () => {
    const { data, open } = setup()
    data.set('mafit.account', JSON.stringify({ email: 'mars@example.com', hash: 'x', salt: 'y' }))
    data.set('mafit.session', 'signedIn')
    const store = open()
    expect(data.has('mafit.account')).toBe(false)
    expect(store.getState()).toEqual({ session: 'signedOut', account: null, moved: true })
    expect(open().getState().moved).toBe(true)
    await store.register('mars@example.com', PASSWORD)
    expect(open().getState().moved).toBe(false)
  })

  it('a guest with an old account stays a guest', () => {
    const { data, open } = setup()
    data.set('mafit.account', '{oops')
    data.set('mafit.session', 'guest')
    expect(open().getState()).toEqual({ session: 'guest', account: null, moved: true })
  })

  it('never locks anyone out when storage is blocked', () => {
    const blocked = () => {
      throw new Error('blocked')
    }
    const store = createAccountStore(
      { getItem: blocked, setItem: blocked, removeItem: blocked },
      {
        currentUser: blocked,
        signUp: async () => ({ problem: 'failed' }),
        signIn: async () => ({ problem: 'failed' }),
        signOut: async () => {},
        deleteAccount: async () => ({ problem: 'failed' }),
        sendPasswordReset: async () => ({ problem: 'failed' }),
        resetPassword: async () => ({ problem: 'failed' }),
      },
    )
    expect(store.getState()).toEqual({ session: 'guest', account: null, moved: false })
    store.continueAsGuest()
    expect(store.getState().session).toBe('guest')
  })

  it('a forgotten password is reset with the code from the email, and signs in', async () => {
    const { open, calls } = setup()
    const first = open()
    await first.register('mars@example.com', PASSWORD)
    await first.signOut()

    const store = open()
    expect(await store.requestPasswordReset('nope')).toEqual({ ok: false, problem: 'email' })
    expect(await store.requestPasswordReset(' Mars@Example.com ')).toEqual({ ok: true })
    // An email without an account gets the same answer.
    expect(await store.requestPasswordReset('venus@example.com')).toEqual({ ok: true })

    expect(await store.resetPassword('mars@example.com', '12', 'baru sekali')).toEqual({ ok: false, problem: 'code' })
    expect(await store.resetPassword('mars@example.com', '123456', 'pendek')).toEqual({ ok: false, problem: 'password' })
    expect(await store.resetPassword('mars@example.com', '654321', 'baru sekali')).toEqual({ ok: false, problem: 'code' })
    expect(store.getState().session).toBe('signedOut')
    expect(await store.resetPassword('MARS@example.com', ' 123 456 ', 'baru sekali')).toEqual({ ok: true })
    expect(store.getState()).toEqual({ session: 'signedIn', account: { email: 'mars@example.com', createdAt: 5 }, moved: false })
    expect(calls).toContain('resetPassword mars@example.com 123456')

    await store.signOut()
    expect(await open().signIn('mars@example.com', PASSWORD)).toEqual({ ok: false, problem: 'wrong' })
    expect(await open().signIn('mars@example.com', 'baru sekali')).toEqual({ ok: true })
  })

  it('a reset offline says so and stays signed out', async () => {
    const { open } = setup({ offline: true })
    const store = open()
    expect(await store.requestPasswordReset('mars@example.com')).toEqual({ ok: false, problem: 'offline' })
    expect(await store.resetPassword('mars@example.com', '123456', 'baru sekali')).toEqual({ ok: false, problem: 'offline' })
    expect(store.getState().session).toBe('undecided')
  })

  it('isResetCode', () => {
    for (const good of ['123456', '12345678', ' 123 456 ', '1234567890']) expect(isResetCode(good), good).toBe(true)
    for (const bad of ['', '12345', '12345a', '12345678901']) expect(isResetCode(bad), bad).toBe(false)
  })

  it('isEmail', () => {
    for (const good of ['a@b.co', 'a.b+c@mail.example.id']) expect(isEmail(good), good).toBe(true)
    for (const bad of ['', 'a', 'a@b', 'a b@c.id', '@b.id', 'a@.id', 'a@b..id']) expect(isEmail(bad), bad).toBe(false)
  })
})
