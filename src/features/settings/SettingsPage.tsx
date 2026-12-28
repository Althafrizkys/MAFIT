import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Segmented } from '../../components/ui/Segmented.tsx'
import { ThemeSwitcher } from '../../components/ui/ThemeSwitcher.tsx'
import {
  BACKUP_REMINDER_CHOICES,
  REST_CHOICES,
  SETTING_WORKOUT_WAKE_LOCK,
  getBackupReminderDays,
  getDefaultRestSeconds,
  getSetting,
  setBackupReminderDays,
  setDefaultRestSeconds,
  setSetting,
} from '../../db/settings.ts'
import { getLocale, t } from '../../i18n/index.ts'
import { versionLabel } from '../../lib/buildInfo.ts'
import { reportMailto } from '../../lib/report.ts'
import { formatCountdown } from '../../lib/time.ts'
import { useAccount } from '../../lib/useAccount.ts'
import { isWakeLockSupported } from '../../lib/wakeLock.ts'
import { DataSection } from './DataSection.tsx'
import { LanguageSection } from './LanguageSection.tsx'
import { OnlineBackupSection } from './OnlineBackupSection.tsx'
import { UnitsSection } from './UnitsSection.tsx'

import { SETTINGS } from './paths.ts'

const APP_URL = 'https://mafit.althafrizkys.workers.dev'

/** Settings (PRD 9.3, 13.34): everything that is not the profile itself. */
export function SettingsPage() {
  const { session, account } = useAccount()
  const signedIn = session === 'signedIn' ? account : null
  const data = useLiveQuery(async () => ({
    rest: await getDefaultRestSeconds(),
    reminderDays: await getBackupReminderDays(),
    wakeLock: (await getSetting(SETTING_WORKOUT_WAKE_LOCK)) !== 'off',
  }))
  if (data === undefined) return null

  return (
    <Page title={t('settings.title')} backTo="/profile">
      <Section title={t('settings.account')}>
        <Rows>
          <LinkRow
            to={`${SETTINGS}/account`}
            title={signedIn ? signedIn.email : t('account.signInOrRegister')}
            description={signedIn ? t('account.manage') : t('account.guestNow')}
          />
        </Rows>
      </Section>

      <LanguageSection />
      <Section title={t('theme.label')}>
        <ThemeSwitcher />
      </Section>
      <UnitsSection />

      <Section title={t('settings.workout')}>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm">{t('settings.defaultRest')}</span>
          <Segmented
            label={t('settings.defaultRest')}
            options={REST_CHOICES.map((seconds) => ({ value: String(seconds), label: formatCountdown(seconds * 1000) }))}
            value={String(data.rest)}
            onChange={(value) => void setDefaultRestSeconds(Number(value))}
          />
          <p className="text-sm text-secondary">{t('settings.defaultRestNote')}</p>
        </div>
        {isWakeLockSupported() && (
          <div className="flex flex-col gap-1.5">
            <span className="text-sm">{t('settings.keepScreenOn')}</span>
            <Segmented
              label={t('settings.keepScreenOn')}
              options={[
                { value: 'on', label: t('settings.on') },
                { value: 'off', label: t('settings.off') },
              ]}
              value={data.wakeLock ? 'on' : 'off'}
              onChange={(value) => void setSetting(SETTING_WORKOUT_WAKE_LOCK, value)}
            />
            <p className="text-sm text-secondary">{t('session.keepScreenOnNote')}</p>
          </div>
        )}
      </Section>

      <Section title={t('notifications.title')}>
        <Rows>
          <LinkRow
            to={`${SETTINGS}/notifications`}
            title={t('notifications.link')}
            description={t('notifications.linkDescription')}
          />
        </Rows>
      </Section>

      <OnlineBackupSection />

      <DataSection
        beforeDelete={
          <div className="flex flex-col gap-1.5">
            <span className="text-sm">{t('settings.backupReminder')}</span>
            <Segmented
              label={t('settings.backupReminder')}
              options={[
                ...BACKUP_REMINDER_CHOICES.map((days) => ({ value: String(days), label: `${days} ${t('settings.days')}` })),
                { value: 'off', label: t('settings.off') },
              ]}
              value={data.reminderDays === null ? 'off' : String(data.reminderDays)}
              onChange={(value) => void setBackupReminderDays(value === 'off' ? null : Number(value))}
            />
            <p className="text-sm text-secondary">{t('settings.backupReminderNote')}</p>
          </div>
        }
      />

      <Section title={t('settings.support')}>
        <Rows>
          <LinkRow to={`${SETTINGS}/help`} title={t('settings.help')} description={t('settings.helpDescription')} />
          <ReportRow />
          <ShareRow />
        </Rows>
      </Section>

      <Section title={t('settings.about')}>
        <Rows>
          <LinkRow to={`${SETTINGS}/about`} title={t('settings.aboutApp')} description={t('settings.aboutDescription')} />
          <LinkRow to={`${SETTINGS}/privacy`} title={t('settings.privacy')} description={t('settings.privacyDescription')} />
          <LinkRow to={`${SETTINGS}/credits`} title={t('credits.title')} description={t('credits.linkDescription')} />
        </Rows>
      </Section>

      <p className="pb-2 text-center text-sm text-secondary">
        MAFIT{versionLabel() && ` · ${t('settings.version')} ${versionLabel()}`}
      </p>
    </Page>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold text-secondary">{title}</h2>
      {children}
    </section>
  )
}

/** A card with one tappable row per item, like LinkList, for links, mail and buttons alike. */
function Rows({ children }: { children: ReactNode }) {
  return (
    <Card className="p-0!">
      <ul className="divide-y divide-border">{children}</ul>
    </Card>
  )
}

const ROW_CLASS = 'flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2 text-left'

function RowText({ title, description }: { title: string; description?: string }) {
  return (
    <>
      <span className="min-w-0">
        <span className="block font-semibold break-words">{title}</span>
        {description && <span className="block text-sm text-secondary">{description}</span>}
      </span>
      <span aria-hidden="true" className="text-xl text-secondary">
        ›
      </span>
    </>
  )
}

function LinkRow({ to, title, description }: { to: string; title: string; description?: string }) {
  return (
    <li>
      <Link to={to} className={ROW_CLASS}>
        <RowText title={title} description={description} />
      </Link>
    </li>
  )
}

/** Opens the mail app with a report to fill in (PRD 13.34). */
function ReportRow() {
  const href = reportMailto(
    {
      subject: t('report.subject'),
      whatHappened: t('report.whatHappened'),
      steps: t('report.steps'),
      version: t('report.version'),
      device: t('report.device'),
      language: t('report.language'),
    },
    { version: versionLabel(), device: navigator.userAgent, language: getLocale() },
  )
  return (
    <li>
      <a href={href} className={ROW_CLASS}>
        <RowText title={t('settings.report')} description={t('settings.reportDescription')} />
      </a>
    </li>
  )
}

/** The iPhone share menu with the app link; where there is none, the link is copied. */
function ShareRow() {
  const [note, setNote] = useState<string | null>(null)

  async function share() {
    setNote(null)
    try {
      if (navigator.share) {
        await navigator.share({ title: 'MAFIT', text: t('about.description'), url: APP_URL })
        return
      }
      await navigator.clipboard.writeText(APP_URL)
      setNote(t('settings.shareCopied'))
    } catch (error) {
      // Closing the share menu is not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return
      setNote(t('settings.shareFailed'))
    }
  }

  return (
    <li>
      <button type="button" onClick={() => void share()} className={ROW_CLASS}>
        <RowText title={t('settings.share')} description={note ?? t('settings.shareDescription')} />
      </button>
    </li>
  )
}
