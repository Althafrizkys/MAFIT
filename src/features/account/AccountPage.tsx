import { Page } from '../../components/layout/Page.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { ConfirmButton } from '../../components/ui/ConfirmButton.tsx'
import { t } from '../../i18n/index.ts'
import { toLocalDateString } from '../../lib/date.ts'
import { useState } from 'react'
import { formatLongDate } from '../../lib/time.ts'
import { account, useAccount } from '../../lib/useAccount.ts'
import { AccountForm } from './AccountForm.tsx'

/** Settings › Account: the form for a guest, the account itself when signed in. */
export function AccountPage() {
  const state = useAccount()
  const [removeFailed, setRemoveFailed] = useState(false)

  async function remove() {
    setRemoveFailed(false)
    const result = await account.removeAccount()
    if (!result.ok) setRemoveFailed(true)
  }
  return (
    <Page title={t('account.title')} backTo="/profile/settings">
      {state.session === 'signedIn' && state.account ? (
        <>
          <Card className="flex flex-col gap-1">
            <p className="text-sm text-secondary">{t('account.signedInAs')}</p>
            <p className="text-lg font-bold break-all">{state.account.email}</p>
            <p className="text-sm text-secondary">
              {t('account.since')} {formatLongDate(toLocalDateString(new Date(state.account.createdAt)))}
            </p>
          </Card>
          <p className="text-sm text-secondary">{t('account.deviceNote')}</p>
          <Button variant="secondary" className="min-h-12" onClick={() => void account.signOut()}>
            {t('account.signOut')}
          </Button>
          <ConfirmButton
            label={t('account.remove')}
            confirmLabel={t('account.confirmRemove')}
            note={t('account.removeNote')}
            onConfirm={() => void remove()}
            className="min-h-12"
          />
          {removeFailed && (
            <p role="alert" className="text-sm text-fg">
              ⚠ {t('account.removeFailed')}
            </p>
          )}
        </>
      ) : (
        <AccountForm initialMode={state.moved ? 'register' : 'signIn'} />
      )}
    </Page>
  )
}
