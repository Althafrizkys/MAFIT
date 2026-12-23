import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../components/ui/Button.tsx'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import { t } from '../../i18n/index.ts'
import type { AccountProblem } from '../../lib/account.ts'
import { account } from '../../lib/useAccount.ts'

/**
 * A forgotten password (PRD 13.35): asks for a link by email. The link opens
 * NewPasswordPage, on iPhone in Safari; after that this person signs in here again.
 */
export function ResetPasswordForm({
  initialEmail,
  onBack,
}: {
  initialEmail: string
  onBack: (email: string) => void
}) {
  const id = useId()
  const [email, setEmail] = useState(initialEmail)
  const [sent, setSent] = useState<'no' | 'once' | 'again'>('no')
  const [problem, setProblem] = useState<AccountProblem | null>(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setProblem(null)
    const result = await account.requestPasswordReset(email)
    if (result.ok) setSent(sent === 'no' ? 'once' : 'again')
    else setProblem(result.problem)
    setBusy(false)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="appear flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-bold">{t('account.resetTitle')}</h2>
        {sent === 'no' ? (
          <p className="mt-1 text-sm text-secondary">{t('account.resetIntro')}</p>
        ) : (
          <div role="status" className="mt-1 flex flex-col gap-2 text-sm">
            <p className="font-semibold break-all">{email}</p>
            <p>✓ {t(sent === 'once' ? 'account.linkSent' : 'account.linkResent')}</p>
            <p className="text-secondary">{t('account.linkSteps')}</p>
          </div>
        )}
      </div>
      {sent === 'no' && (
        <Field label={t('account.email')} htmlFor={id} error={problem === 'email' ? 'account.error.email' : undefined}>
          <input
            id={id}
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
      )}
      {problem && problem !== 'email' && (
        <p role="alert" className="-mt-2 text-sm text-fg">
          ⚠ {t(`account.error.${problem}`)}
        </p>
      )}
      <Button
        type="submit"
        variant={sent === 'no' ? 'primary' : 'secondary'}
        disabled={busy}
        className="min-h-12 disabled:opacity-60"
      >
        {busy ? t('account.busy') : t(sent === 'no' ? 'account.sendLink' : 'account.resendLink')}
      </Button>
      <button
        type="button"
        onClick={() => onBack(email)}
        className="-mt-2 min-h-11 self-start font-semibold text-accent-ink"
      >
        {t('account.backToSignIn')}
      </button>
    </form>
  )
}
