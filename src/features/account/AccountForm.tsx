import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../components/ui/Button.tsx'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import { Segmented } from '../../components/ui/Segmented.tsx'
import { t } from '../../i18n/index.ts'
import type { AccountProblem } from '../../lib/account.ts'
import { account } from '../../lib/useAccount.ts'
import { ResetPasswordForm } from './ResetPasswordForm.tsx'

type Mode = 'signIn' | 'register'

/** Sign in or register, with one switch between them (PRD 13.32). */
export function AccountForm({ initialMode }: { initialMode: Mode }) {
  const id = useId()
  const [mode, setMode] = useState<Mode>(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [problem, setProblem] = useState<AccountProblem | null>(null)
  const [busy, setBusy] = useState(false)
  // Registered; the email has to be confirmed before signing in.
  const [confirmSent, setConfirmSent] = useState(false)

  function choose(next: Mode) {
    setMode(next)
    setProblem(null)
    setConfirmSent(false)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setProblem(null)
    const result = await (mode === 'register' ? account.register(email, password) : account.signIn(email, password))
    // On success the screen around the form changes by itself.
    if (!result.ok) setProblem(result.problem)
    else if (result.confirmEmail) {
      setConfirmSent(true)
      setPassword('')
      setMode('signIn')
    }
    setBusy(false)
  }

  if (resetting) {
    return (
      <ResetPasswordForm
        initialEmail={email}
        onBack={() => {
          setResetting(false)
          setProblem(null)
        }}
      />
    )
  }

  const general = problem === 'email' || problem === 'password' ? null : problem
  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <Segmented
        label={t('account.title')}
        options={[
          { value: 'signIn', label: t('account.signIn') },
          { value: 'register', label: t('account.register') },
        ]}
        value={mode}
        onChange={choose}
      />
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
      <Field
        label={t('account.password')}
        htmlFor={`${id}-password`}
        error={problem === 'password' ? 'account.error.password' : undefined}
      >
        <div className="relative">
          <input
            id={`${id}-password`}
            type={visible ? 'text' : 'password'}
            name="password"
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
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
        {mode === 'register' && <p className="text-sm text-secondary">{t('account.passwordNote')}</p>}
      </Field>

      {confirmSent && (
        <p role="status" className="-mt-2 text-sm text-fg">
          ✓ {t('account.confirmSent')}
        </p>
      )}
      {general && (
        <p role="alert" className="-mt-2 text-sm text-fg">
          ⚠ {t(`account.error.${general}`)}
        </p>
      )}
      <Button type="submit" disabled={busy} className="min-h-12 disabled:opacity-60">
        {busy ? t('account.busy') : mode === 'register' ? t('account.createAccount') : t('account.signIn')}
      </Button>

      {mode === 'signIn' && (
        <button
          type="button"
          onClick={() => {
            setResetting(true)
            setConfirmSent(false)
          }}
          className="-mt-2 min-h-11 self-start font-semibold text-accent-ink"
        >
          {t('account.forgot')}
        </button>
      )}
      <p className="text-sm text-secondary">{t('account.deviceNote')}</p>
    </form>
  )
}
