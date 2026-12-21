// The account backend on Supabase (PRD 13.35). See account.ts for what the screens use.
import type { AccountProblem, AccountUser, AuthBackend } from './account.ts'
import { APP_URL, SESSION_STORAGE_KEY, getSupabase } from './supabaseClient.ts'

type ErrorLike = { name?: string; code?: string; status?: number; message?: string } | null

/** Supabase errors as the problems the account screens know. */
export function problemOf(error: ErrorLike): AccountProblem {
  if (!error) return 'failed'
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) return 'offline'
  switch (error.code) {
    case 'invalid_credentials':
      return 'wrong'
    case 'email_not_confirmed':
      return 'unconfirmed'
    case 'user_already_exists':
    case 'email_exists':
      return 'exists'
    case 'weak_password':
      return 'password'
    case 'email_address_invalid':
    case 'validation_failed':
      return 'email'
    case 'otp_expired':
      return 'code'
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'limit'
    default:
      return typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'failed'
  }
}

/** The user stored by supabase-js, read without loading it. */
export function storedUser(raw: string | null): AccountUser | null {
  if (!raw) return null
  try {
    const user = (JSON.parse(raw) as { user?: { email?: unknown; created_at?: unknown } }).user
    if (!user || typeof user.email !== 'string') return null
    const createdAt = typeof user.created_at === 'string' ? Date.parse(user.created_at) : NaN
    return { email: user.email, createdAt: Number.isFinite(createdAt) ? createdAt : 0 }
  } catch {
    return null
  }
}

export function createSupabaseAuth(options: {
  storage: Pick<Storage, 'getItem' | 'removeItem'>
  onAuthChange: () => void
  deleteBackups: () => Promise<void>
}): AuthBackend {
  // While a reset is under way the screens are not told: the code signs in before the new
  // password is saved, and they should change only once both worked.
  let quiet = false
  const notify = () => {
    if (!quiet) options.onAuthChange()
  }
  const supabase = () => getSupabase(notify)
  const fail = (error: unknown) => ({ problem: problemOf(error as ErrorLike) })

  async function signOutHere() {
    try {
      await (await supabase()).auth.signOut({ scope: 'local' })
    } catch {
      // Offline or the library failed to load: forget the session here anyway.
    }
    options.storage.removeItem(SESSION_STORAGE_KEY)
  }

  return {
    currentUser: () => storedUser(options.storage.getItem(SESSION_STORAGE_KEY)),

    async signUp(email, password) {
      try {
        const { data, error } = await (await supabase()).auth.signUp({
          email,
          password,
          options: { emailRedirectTo: APP_URL },
        })
        if (error) return fail(error)
        // With email confirmation on, an existing email answers with a user without identities.
        if (data.user && data.user.identities?.length === 0) return { problem: 'exists' as const }
        return { confirmEmail: data.session === null }
      } catch (error) {
        return fail(error)
      }
    },

    async signIn(email, password) {
      try {
        const { error } = await (await supabase()).auth.signInWithPassword({ email, password })
        return error ? fail(error) : { ok: true as const }
      } catch (error) {
        return fail(error)
      }
    },

    async signOut() {
      await signOutHere()
    },

    async sendPasswordReset(email) {
      try {
        const { error } = await (await supabase()).auth.resetPasswordForEmail(email, { redirectTo: APP_URL })
        return error ? fail(error) : { ok: true as const }
      } catch (error) {
        return fail(error)
      }
    },

    async resetPassword(email, code, password) {
      quiet = true
      try {
        const client = await supabase()
        const verified = await client.auth.verifyOtp({ email, token: code, type: 'recovery' })
        if (verified.error) return fail(verified.error)
        const { error } = await client.auth.updateUser({ password })
        // The same password as before: it is still the account's password, so stay signed in.
        if (!error || (error as ErrorLike)?.code === 'same_password') return { ok: true as const }
        await signOutHere()
        return fail(error)
      } catch (error) {
        await signOutHere()
        return fail(error)
      } finally {
        quiet = false
      }
    },

    async deleteAccount() {
      try {
        await options.deleteBackups()
        const { error } = await (await supabase()).rpc('delete_my_account')
        return error ? fail(error) : { ok: true as const }
      } catch (error) {
        return fail(error)
      }
    },
  }
}
