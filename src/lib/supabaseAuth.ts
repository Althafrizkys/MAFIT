// The account backend on Supabase (PRD 13.35). See account.ts for what the screens use.
import type { AccountProblem, AccountUser, AuthBackend } from './account.ts'
import { APP_URL, SESSION_STORAGE_KEY, createResetClient, getSupabase } from './supabaseClient.ts'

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
    case 'bad_jwt':
    case 'invalid_jwt':
    case 'session_expired':
    case 'session_not_found':
    case 'refresh_token_not_found':
    case 'refresh_token_already_used':
    case 'user_not_found':
      return 'link'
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
  /** Stops this device's notifications, so the next person here does not get them. */
  stopNotifications: () => Promise<void>
}): AuthBackend {
  const supabase = () => getSupabase(options.onAuthChange)
  const fail = (error: unknown) => ({ problem: problemOf(error as ErrorLike) })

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
      try {
        // Needs the session, so before it ends; never holds up signing out for long.
        await Promise.race([
          options.stopNotifications().catch(() => {}),
          new Promise((resolve) => setTimeout(resolve, 3000)),
        ])
        await (await supabase()).auth.signOut({ scope: 'local' })
      } catch {
        // Offline or the library failed to load: forget the session here anyway.
      }
      options.storage.removeItem(SESSION_STORAGE_KEY)
    },

    async sendPasswordReset(email) {
      try {
        const { error } = await (await supabase()).auth.resetPasswordForEmail(email, { redirectTo: APP_URL })
        return error ? fail(error) : { ok: true as const }
      } catch (error) {
        return fail(error)
      }
    },

    async setNewPassword(link, password) {
      try {
        const { auth } = await createResetClient()
        const opened = await auth.setSession({ access_token: link.accessToken, refresh_token: link.refreshToken })
        if (opened.error) return fail(opened.error)
        const { error } = await auth.updateUser({ password })
        // The same password as before is still the account's password: nothing went wrong.
        if (error && error.code !== 'same_password') return fail(error)
        // The link's session has done its job. If ending it fails, the password is still saved.
        await auth.signOut({ scope: 'local' }).catch(() => {})
        return { ok: true as const }
      } catch (error) {
        return fail(error)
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
