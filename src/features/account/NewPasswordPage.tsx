import { useState } from 'react'
import type { FormEvent } from 'react'
import { GlassBackdrop } from '../../components/layout/GlassBackdrop.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { t } from '../../i18n/index.ts'
import type { AccountProblem } from '../../lib/account.ts'
import type { EmailLink } from '../../lib/authRedirect.ts'
import { account } from '../../lib/useAccount.ts'
import { PasswordField } from './PasswordField.tsx'

/**
 * Opened by the link in a reset email (PRD 13.35), in place of the app. On iPhone this is
 * Safari and not the Home Screen app, so nobody is signed in here; it only saves the
 * password and points back to MAFIT.
 */
export function NewPasswordPage({ emailLink }: { emailLink: EmailLink }) {
  const [password, setPassword] = useState('')
  const [problem, setProblem] = useState<AccountProblem | null>(null)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  // A link that turns out to be too old while saving ends on the same message.
  const invalid = emailLink.kind === 'invalid' || problem === 'link'

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (busy || emailLink.kind !== 'reset') return
    setBusy(true)
    setProblem(null)
    const result = await account.setNewPassword(emailLink.link, password)
    if (result.ok) setSaved(true)
    else setProblem(result.problem)
    setBusy(false)
  }

  const [title, note] = saved
    ? (['account.passwordSaved', 'account.passwordSavedNote'] as const)
    : invalid
      ? (['account.linkInvalid', 'account.linkInvalidNote'] as const)
      : (['account.newPassword', 'account.newPasswordNote'] as const)
  return (
    <div className="fixed inset-0 overflow-y-auto overscroll-contain">
      <GlassBackdrop />
      <main className="appear mx-auto flex max-w-md flex-col gap-6 px-5 pt-[calc(var(--page-top)+2rem)] pb-[calc(env(safe-area-inset-bottom)+2rem)]">
        <div role={saved || invalid ? 'status' : undefined}>
          <p className="text-lg font-extrabold tracking-wide text-accent-ink">MAFIT</p>
          <h1 className="mt-2 text-[2.125rem] leading-tight font-bold tracking-tight">{t(title)}</h1>
          <p className="mt-2 text-secondary">{t(note)}</p>
        </div>
        {saved || invalid ? (
          // The email link is out of the address by now, so this opens the app itself.
          <Button variant="secondary" className="min-h-12" onClick={() => location.reload()}>
            {t('account.continueHere')}
          </Button>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <PasswordField
              label={t('account.newPassword')}
              value={password}
              onChange={setPassword}
              isNew
              invalid={problem === 'password'}
            />
            {problem && problem !== 'password' && (
              <p role="alert" className="-mt-2 text-sm text-fg">
                ⚠ {t(`account.error.${problem}`)}
              </p>
            )}
            <Button type="submit" disabled={busy} className="min-h-12 disabled:opacity-60">
              {busy ? t('account.busy') : t('account.savePassword')}
            </Button>
          </form>
        )}
      </main>
    </div>
  )
}
