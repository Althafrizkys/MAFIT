import { describe, expect, it } from 'vitest'
import { createAccountStore, isEmail } from './account.ts'

function setup() {
  const data = new Map<string, string>()
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  }
  return { data, open: () => createAccountStore(storage, 10) }
}
const PASSWORD = 'kata sandi uji'

describe('account on this device', () => {
  it('registers, signs in again after a restart and keeps the session', async () => {
    const { open } = setup()
    const store = open()
    expect(store.getState()).toEqual({ session: 'undecided', account: null })
    expect(await store.register('  Mars@Example.com ', PASSWORD, 5)).toEqual({ ok: true })
    expect(store.getState()).toEqual({ session: 'signedIn', account: { email: 'mars@example.com', createdAt: 5 } })
    expect(open().getState().session).toBe('signedIn')

    store.signOut()
    expect(open().getState().session).toBe('signedOut')
    expect(await open().signIn('MARS@example.com', PASSWORD)).toEqual({ ok: true })
    expect(open().getState().session).toBe('signedIn')
  })

  it('never stores the password', async () => {
    const { data, open } = setup()
    await open().register('mars@example.com', PASSWORD)
    expect([...data.values()].join()).not.toContain(PASSWORD)
  })

  it('refuses a wrong email or password with the same answer', async () => {
    const store = setup().open()
    expect(await store.signIn('mars@example.com', PASSWORD)).toEqual({ ok: false, problem: 'wrong' })
    await store.register('mars@example.com', PASSWORD)
    store.signOut()
    expect(await store.signIn('mars@example.com', 'salah sekali')).toEqual({ ok: false, problem: 'wrong' })
    expect(await store.signIn('venus@example.com', PASSWORD)).toEqual({ ok: false, problem: 'wrong' })
    expect(store.getState().session).toBe('signedOut')
  })

  it('checks the form and never replaces an account', async () => {
    const store = setup().open()
    expect(await store.register('mars@', PASSWORD)).toEqual({ ok: false, problem: 'email' })
    expect(await store.register('mars@example.com', 'pendek')).toEqual({ ok: false, problem: 'password' })
    await store.register('mars@example.com', PASSWORD)
    expect(await store.register('venus@example.com', PASSWORD)).toEqual({ ok: false, problem: 'exists' })
    expect(store.getState().account?.email).toBe('mars@example.com')
  })

  it('works without an account, and after removing one', async () => {
    const store = setup().open()
    let calls = 0
    store.subscribe(() => (calls += 1))
    store.continueAsGuest()
    expect(store.getState().session).toBe('guest')
    await store.register('mars@example.com', PASSWORD)
    store.removeAccount()
    expect(store.getState()).toEqual({ session: 'guest', account: null })
    store.reset()
    expect(store.getState().session).toBe('undecided')
    expect(calls).toBe(4)
  })

  it('never locks anyone out when the stored data is damaged or blocked', () => {
    const { data, open } = setup()
    data.set('mafit.account', '{oops')
    for (const session of ['signedIn', 'signedOut']) {
      data.set('mafit.session', session)
      expect(open().getState()).toEqual({ session: 'undecided', account: null })
    }
    const blocked = () => {
      throw new Error('blocked')
    }
    const store = createAccountStore({ getItem: blocked, setItem: blocked, removeItem: blocked })
    expect(store.getState()).toEqual({ session: 'guest', account: null })
  })

  it('isEmail', () => {
    for (const good of ['a@b.co', 'a.b+c@mail.example.id']) expect(isEmail(good), good).toBe(true)
    for (const bad of ['', 'a', 'a@b', 'a b@c.id', '@b.id', 'a@.id', 'a@b..id']) expect(isEmail(bad), bad).toBe(false)
  })
})
