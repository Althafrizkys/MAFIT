import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { t } from '../../i18n/index.ts'
import { isPushOn, pushSupportHere, sendTestPush, turnOffPush, turnOnPush } from '../../lib/push.ts'
import type { PushProblem } from '../../lib/push.ts'
import { useAccount } from '../../lib/useAccount.ts'
import { SETTINGS } from './paths.ts'

/**
 * Settings › Notifications (docs/notifications-plan.md). Step 1: turn notifications on for
 * this phone and send one test. The reminders themselves come once this works on iPhone.
 */
export function NotificationsPage() {
  const signedIn = useAccount().session === 'signedIn'
  const support = pushSupportHere()
  return (
    <Page title={t('notifications.title')} backTo={SETTINGS}>
      <p className="text-secondary">{t('notifications.intro')}</p>
      {support !== 'ready' ? (
        <Card>
          <p className="text-sm">{t(support === 'install' ? 'notifications.install' : 'notifications.unsupported')}</p>
        </Card>
      ) : !signedIn ? (
        <Card className="flex flex-col gap-3">
          <p className="text-sm text-secondary">{t('notifications.signInNote')}</p>
          <Link
            to={`${SETTINGS}/account`}
            className="glass flex min-h-11 items-center justify-center rounded-control px-4 font-semibold text-fg"
          >
            {t('account.signInOrRegister')}
          </Link>
        </Card>
      ) : (
        <DeviceCard />
      )}
    </Page>
  )
}

function DeviceCard() {
  const [on, setOn] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [problem, setProblem] = useState<PushProblem | null>(null)

  useEffect(() => {
    let active = true
    isPushOn()
      .catch(() => false)
      .then((value) => active && setOn(value))
    return () => {
      active = false
    }
  }, [])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setSent(false)
    setProblem(null)
    await action()
    setBusy(false)
  }

  const turnOn = () =>
    run(async () => {
      const result = await turnOnPush()
      if (result.ok) setOn(true)
      else setProblem(result.problem)
    })

  const test = () =>
    run(async () => {
      const result = await sendTestPush()
      if (result.ok) setSent(true)
      else setProblem(result.problem)
      if (!result.ok && result.problem === 'gone') setOn(false)
    })

  const turnOff = () =>
    run(async () => {
      await turnOffPush()
      setOn(false)
    })

  if (on === null) return null
  return (
    <Card className="flex flex-col gap-3">
      <p className="font-semibold">{t(on ? 'notifications.on' : 'notifications.off')}</p>
      {on ? (
        <>
          <Button disabled={busy} className="min-h-12 disabled:opacity-60" onClick={() => void test()}>
            {t(busy ? 'notifications.busy' : 'notifications.sendTest')}
          </Button>
          <Button
            variant="secondary"
            disabled={busy}
            className="min-h-12 disabled:opacity-60"
            onClick={() => void turnOff()}
          >
            {t('notifications.turnOff')}
          </Button>
        </>
      ) : (
        <Button disabled={busy} className="min-h-12 disabled:opacity-60" onClick={() => void turnOn()}>
          {t(busy ? 'notifications.busy' : 'notifications.turnOn')}
        </Button>
      )}
      {sent && (
        <p role="status" className="text-sm text-secondary">
          ✓ {t('notifications.sent')}
        </p>
      )}
      {problem && (
        <p role="alert" className="text-sm text-fg">
          ⚠ {t(`notifications.problem.${problem}`)}
        </p>
      )}
      <p className="text-sm text-secondary">{t('notifications.privacyNote')}</p>
    </Card>
  )
}
