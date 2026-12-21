import { useState } from 'react'
import { Page } from '../../components/layout/Page.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { versionLabel } from '../../lib/buildInfo.ts'
import { SETTINGS } from './paths.ts'

const FEATURES: MessageKey[] = ['about.nutrition', 'about.workout', 'about.library', 'about.progress']
const FACTS: MessageKey[] = ['about.local', 'about.noTracking', 'about.offline']

type Check = 'idle' | 'checking' | 'upToDate' | 'updating' | 'noWorker' | 'failed'

/**
 * Looks for a new version now. When one is found, the service worker installs it and
 * autoUpdate.ts reloads the app once it takes over.
 */
async function checkForUpdate(): Promise<Exclude<Check, 'idle' | 'checking'>> {
  const registration = await navigator.serviceWorker?.getRegistration()
  if (!registration) return 'noWorker'
  await registration.update()
  return registration.installing || registration.waiting ? 'updating' : 'upToDate'
}

/** Settings › About MAFIT (PRD 13.34): what the app is, its version and an update check. */
export function AboutPage() {
  const [check, setCheck] = useState<Check>('idle')
  const version = versionLabel()

  return (
    <Page title={t('about.title')} backTo={SETTINGS}>
      <Card className="flex flex-col gap-2">
        <p className="text-2xl font-bold tracking-tight">MAFIT</p>
        {/* The slogan is the brand line, the same in every language (PRD, title). */}
        <p className="font-semibold text-accent-ink">Track your nutrition. Train with purpose. Measure your progress.</p>
        <p className="text-sm text-secondary">{t('about.description')}</p>
      </Card>

      <List title={t('about.features')} items={FEATURES} />
      <List title={t('about.facts')} items={FACTS} />

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold text-secondary">{t('about.version')}</h2>
        <Card className="flex flex-col gap-3">
          <p className="font-semibold">{version || t('about.unknown')}</p>
          <Button
            variant="secondary"
            className="min-h-12 disabled:opacity-60"
            disabled={check === 'checking'}
            onClick={() => {
              setCheck('checking')
              checkForUpdate()
                .then(setCheck)
                .catch(() => setCheck('failed'))
            }}
          >
            {check === 'checking' ? t('about.checking') : t('about.checkUpdate')}
          </Button>
          {check !== 'idle' && check !== 'checking' && (
            <p role="status" className="text-sm text-secondary">
              {t(`about.${check}`)}
            </p>
          )}
        </Card>
      </section>
    </Page>
  )
}

function List({ title, items }: { title: string; items: MessageKey[] }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold text-secondary">{title}</h2>
      <Card>
        <ul className="flex flex-col gap-2 text-sm">
          {items.map((key) => (
            <li key={key} className="flex gap-2">
              <span aria-hidden="true" className="text-accent-ink">
                ✓
              </span>
              <span>{t(key)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  )
}
