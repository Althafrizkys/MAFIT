import { GlassBackdrop } from '../../components/layout/GlassBackdrop.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { t } from '../../i18n/index.ts'
import { account, useAccount } from '../../lib/useAccount.ts'
import { AccountForm } from './AccountForm.tsx'

/** Before the app: at the first launch and after signing out. An account stays optional. */
export function WelcomePage() {
  const { session, moved } = useAccount()
  const back = session === 'signedOut' && !moved
  return (
    <div className="fixed inset-0 overflow-y-auto overscroll-contain">
      <GlassBackdrop />
      <main className="appear mx-auto flex max-w-md flex-col gap-6 px-5 pt-[calc(var(--page-top)+2rem)] pb-[calc(env(safe-area-inset-bottom)+2rem)]">
        <div>
          <p className="text-lg font-extrabold tracking-wide text-accent-ink">MAFIT</p>
          <h1 className="mt-2 text-[2.125rem] leading-tight font-bold tracking-tight">
            {t(moved ? 'account.moved' : back ? 'account.welcomeBack' : 'account.welcome')}
          </h1>
          <p className="mt-2 text-secondary">{t(back ? 'account.welcomeBackNote' : 'account.welcomeNote')}</p>
        </div>
        {moved && (
          <p role="status" className="glass rounded-card p-4 text-sm">
            {t('account.movedNote')}
          </p>
        )}
        <AccountForm initialMode={back ? 'signIn' : 'register'} />
        <Button variant="secondary" className="min-h-12" onClick={account.continueAsGuest}>
          {t('account.continueAsGuest')}
        </Button>
      </main>
    </div>
  )
}
