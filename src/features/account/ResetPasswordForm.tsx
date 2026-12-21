import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../components/ui/Button.tsx'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import { t } from '../../i18n/index.ts'
import type { AccountProblem } from '../../lib/account.ts'
import { account } from '../../lib/useAccount.ts'

/**
 * A forgotten password (PRD 13.35): a code is emailed, then typed here with a new
 * password. Everything stays in the app, so it works from the Home Screen on iPhone.
 * On success the device is signed in and the screen around the form changes by itself.
 */
export function ResetPasswordForm({ initialEmail, onBack }: { initialEmail: string; onBack: () => void }) {
  const id = useId()
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState(initialEmail)
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [problem, setProblem] = useState<AccountProblem | null>(null)
  const [busy, setBusy] = useState(false)
  const [resent, setResent] = useState(false)

  async function run(action: () => Promise<{ ok: true } | { ok: false; problem: AccountProblem }>) {
    if (busy) return null
    setBusy(true)
    setProblem(null)
    setResent(false)
    const result = await action()
    if (!result.ok) setProblem(result.problem)
    setBusy(false)
    return result.ok
  }

  async function sendCode(event: FormEvent) {
    event.preventDefault()
    if (await run(() => account.requestPasswordReset(email))) setStep('code')
  }

  async function resendCode() {
    if (await run(() => account.requestPasswordReset(email))) setResent(true)
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    await run(() => account.resetPassword(email, code, password))
  }

  const general = problem === 'email' || problem === 'code' || problem === 'password' ? null : problem
  const notes = (
    <>
      {resent && (
        <p role="status" className="-mt-2 text-sm text-fg">
          ✓ {t('account.codeResent')}
        </p>
      )}
      {general && (
        <p role="alert" className="-mt-2 text-sm text-fg">
          ⚠ {t(`account.error.${general}`)}
        </p>
      )}
    </>
  )
  const back = (
    <button type="button" onClick={onBack} className="min-h-11 self-start font-semibold text-accent-ink">
      {t('account.backToSignIn')}
    </button>
  )

  if (step === 'email') {
    return (
      <form onSubmit={sendCode} noValidate className="appear flex flex-col gap-5">
        <div>
          <h2 className="text-xl font-bold">{t('account.resetTitle')}</h2>
          <p className="mt-1 text-sm text-secondary">{t('account.resetIntro')}</p>
        </div>
        <Field
          label={t('account.email')}
          htmlFor={`${id}-email`}
          error={problem === 'email' ? 'account.error.email' : undefined}
        >
          <input
            id={`${id}-email`}
            type="email"
            name="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            className={inputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        {notes}
        <Button type="submit" disabled={busy} className="min-h-12 disabled:opacity-60">
          {busy ? t('account.busy') : t('account.sendCode')}
        </Button>
        {back}
      </form>
    )
  }

  return (
    <form onSubmit={save} noValidate className="appear flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-bold">{t('account.resetTitle')}</h2>
        <p role="status" className="mt-1 text-sm text-secondary">
          {t('account.codeSent')}
        </p>
        <p className="mt-1 text-sm font-semibold break-all text-fg">{email}</p>
      </div>
      {/* Lets the password manager save the new password for this email. */}
      <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
      <Field
        label={t('account.code')}
        htmlFor={`${id}-code`}
        error={problem === 'code' ? 'account.error.code' : undefined}
      >
        <input
          id={`${id}-code`}
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          className={`${inputClass} tracking-[0.3em]`}
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
      </Field>
      <Field
        label={t('account.newPassword')}
        htmlFor={`${id}-password`}
        error={problem === 'password' ? 'account.error.password' : undefined}
      >
        <div className="relative">
          <input
            id={`${id}-password`}
            type={visible ? 'text' : 'password'}
            name="password"
            autoComplete="new-password"
            autoCapitalize="none"
            spellCheck={false}
            className={`${inputClass} pr-28`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            aria-pressed={visible}
            onClick={() => setVisible((v) => !v)}
            className="absolute inset-y-0 right-0 px-4 text-sm font-semibold text-accent-ink"
          >
            {visible ? t('account.hide') : t('account.show')}
          </button>
        </div>
        <p className="text-sm text-secondary">{t('account.passwordNote')}</p>
      </Field>
      {notes}
      <Button type="submit" disabled={busy} className="min-h-12 disabled:opacity-60">
        {busy ? t('account.busy') : t('account.savePassword')}
      </Button>
      <div className="-mt-2 flex flex-wrap gap-x-6">
        <button
          type="button"
          disabled={busy}
          onClick={resendCode}
          className="min-h-11 font-semibold text-accent-ink disabled:opacity-60"
        >
          {t('account.resendCode')}
        </button>
        {back}
      </div>
    </form>
  )
}
