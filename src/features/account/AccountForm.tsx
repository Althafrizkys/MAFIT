import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../components/ui/Button.tsx'
import { ConfirmButton } from '../../components/ui/ConfirmButton.tsx'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import { Segmented } from '../../components/ui/Segmented.tsx'
import { t } from '../../i18n/index.ts'
import type { AccountProblem } from '../../lib/account.ts'
import { account, useAccount } from '../../lib/useAccount.ts'

type Mode = 'signIn' | 'register'

/** Sign in or register, with one switch between them (PRD 13.32). */
export function AccountForm({ initialMode }: { initialMode: Mode }) {
  const id = useId()
  const known = useAccount().account
  const [mode, setMode] = useState<Mode>(initialMode)
  const [email, setEmail] = useState(known?.email ?? '')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [forgot, setForgot] = useState(false)
  const [problem, setProblem] = useState<AccountProblem | null>(null)
  const [busy, setBusy] = useState(false)

  function choose(next: Mode) {
    setMode(next)
    setProblem(null)
    setForgot(false)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setProblem(null)
    const result = await (mode === 'register' ? account.register(email, password) : account.signIn(email, password))
    // On success the screen around the form changes by itself.
    if (!result.ok) setProblem(result.problem)
    setBusy(false)
  }

  const general = problem === 'exists' || problem === 'wrong' || problem === 'failed' ? problem : null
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

      {general && (
        <p role="alert" className="-mt-2 text-sm text-fg">
          ⚠ {t(`account.error.${general}`)}
        </p>
      )}
      <Button type="submit" disabled={busy} className="min-h-12 disabled:opacity-60">
        {busy ? t('account.busy') : mode === 'register' ? t('account.createAccount') : t('account.signIn')}
      </Button>

      {mode === 'signIn' && known && (
        <div>
          <button
            type="button"
            aria-expanded={forgot}
            onClick={() => setForgot((v) => !v)}
            className="min-h-11 font-semibold text-accent-ink"
          >
            {t('account.forgot')}
          </button>
          {forgot && (
            <div className="appear flex flex-col gap-3 pt-1">
              <p className="text-sm text-secondary">{t('account.forgotNote')}</p>
              <ConfirmButton
                label={t('account.remove')}
                confirmLabel={t('account.confirmRemove')}
                onConfirm={() => {
                  account.removeAccount()
                  setPassword('')
                  choose('register')
                }}
              />
            </div>
          )}
        </div>
      )}
      <p className="text-sm text-secondary">{t('account.deviceNote')}</p>
    </form>
  )
}
