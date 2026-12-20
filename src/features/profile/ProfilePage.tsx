import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { LinkList } from '../../components/ui/LinkList.tsx'
import { ThemeSwitcher } from '../../components/ui/ThemeSwitcher.tsx'
import { db } from '../../db/db.ts'
import { calculateAgeYears, calculateBmi } from '../../domain/body.ts'
import { calculateBmr, calculateTdee } from '../../domain/nutrition.ts'
import { t } from '../../i18n/index.ts'
import { formatHeight, formatWeight } from '../../lib/units.ts'
import { useUnits } from '../../lib/unitsContext.ts'
import { useAccount } from '../../lib/useAccount.ts'
import { DataSection } from './DataSection.tsx'
import { LanguageSection } from './LanguageSection.tsx'
import { Avatar } from './ProfilePhoto.tsx'
import { UnitsSection } from './UnitsSection.tsx'

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5">
      <dt className="text-secondary">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  )
}

export function ProfilePage() {
  const units = useUnits()
  const { session, account } = useAccount()
  const signedIn = session === 'signedIn' ? account : null
  // Everything that depends on "now" is computed inside the query, not during render.
  const data = useLiveQuery(async () => {
    const profile = await db.profile.get('me')
    const weight = await db.bodyWeightLogs.orderBy('date').last()
    if (!profile || !weight) return { profile, weight, summary: null }

    const age = calculateAgeYears(profile.dateOfBirth, new Date())
    const bmr = calculateBmr({
      sex: profile.sex,
      weightKg: weight.weightKg,
      heightCm: profile.heightCm,
      ageYears: age,
    })
    return {
      profile,
      weight,
      summary: {
        age,
        bmi: calculateBmi(weight.weightKg, profile.heightCm),
        tdee: calculateTdee(bmr, profile.activityLevel),
      },
    }
  })

  // Wait for the first database read: rendering an empty page first and then the
  // card makes the title and content jump (visible flicker when switching tabs).
  if (data === undefined) return null

  const profile = data?.profile
  const weight = data?.weight
  const summary = data?.summary

  return (
    <Page
      title={profile?.name ? `${t('profile.title')}: ${profile.name}` : t('profile.title')}
      action={
        profile && (
          <Link to="/profile/edit" aria-label={t('photo.change')} className="press shrink-0 rounded-full">
            <Avatar name={profile.name} photo={profile.photo} className="size-16 text-2xl" />
          </Link>
        )
      }
    >
      {profile && weight && summary && (
        <section>
          <h2 className="mb-2 text-sm font-semibold text-secondary">{t('profile.summary')}</h2>
          <Card>
            <dl className="divide-y divide-border">
              <Row label={t('profile.age')} value={`${summary.age} ${t('profile.years')}`} />
              <Row label={t('profile.height')} value={formatHeight(profile.heightCm, units.height)} />
              <Row label={t('profile.weight')} value={formatWeight(weight.weightKg, units.weight)} />
              <Row label={t('profile.bmi')} value={summary.bmi.toFixed(1)} />
              <Row
                label={t('profile.tdee')}
                value={`${Math.round(summary.tdee)} ${t('profile.kcalPerDay')}`}
              />
            </dl>
            <p className="mt-3 text-sm text-secondary">{t('profile.tdeeNote')}</p>
            <Link
              to="/profile/edit"
              className="mt-3 flex min-h-11 items-center justify-center rounded-control border border-border font-semibold"
            >
              {t('profile.edit')}
            </Link>
          </Card>
        </section>
      )}
      <section>
        <h2 className="mb-2 text-sm font-semibold text-secondary">{t('account.title')}</h2>
        <LinkList
          items={[
            signedIn
              ? { to: '/profile/account', title: signedIn.email, description: t('account.manage') }
              : { to: '/profile/account', title: t('account.signInOrRegister'), description: t('account.guestNow') },
          ]}
        />
      </section>
      <LanguageSection />
      <UnitsSection />
      <section>
        <h2 className="mb-2 text-sm font-semibold text-secondary">{t('theme.label')}</h2>
        <ThemeSwitcher />
      </section>
      <DataSection />
      <section>
        <h2 className="mb-2 text-sm font-semibold text-secondary">{t('credits.sectionLabel')}</h2>
        <LinkList items={[{ to: '/profile/credits', title: t('credits.title'), description: t('credits.linkDescription') }]} />
      </section>
    </Page>
  )
}
