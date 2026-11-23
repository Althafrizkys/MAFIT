import { useLiveQuery } from 'dexie-react-hooks'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import { Segmented } from '../../components/ui/Segmented.tsx'
import { db } from '../../db/db.ts'
import { updateProfile } from '../../db/profile.ts'
import type { Profile } from '../../db/types.ts'
import { ACTIVITY_FACTORS } from '../../domain/nutrition.ts'
import type { ActivityLevel, Sex } from '../../domain/nutrition.ts'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { validateProfile } from '../onboarding/validate.ts'
import type { ProfileForm } from '../onboarding/validate.ts'

const BACK_TO = '/profile'
const ACTIVITY_LEVELS = Object.keys(ACTIVITY_FACTORS) as ActivityLevel[]
const SEX_OPTIONS: { value: Sex; label: string }[] = [
  { value: 'male', label: t('onboarding.male') },
  { value: 'female', label: t('onboarding.female') },
]
const linkClass = 'font-semibold text-accent-ink'

// docs/phase-3-plan.md, decision Q: weight and goal are not edited here.
export function EditProfilePage() {
  const profile = useLiveQuery(async () => (await db.profile.get('me')) ?? null)
  if (profile === undefined) return null
  if (profile === null) return <Navigate to={BACK_TO} replace />
  return <EditProfileForm profile={profile} />
}

function EditProfileForm({ profile }: { profile: Profile }) {
  const navigate = useNavigate()
  const id = useId()
  const [form, setForm] = useState<ProfileForm>({
    name: profile.name,
    sex: profile.sex,
    dateOfBirth: profile.dateOfBirth,
    height: String(profile.heightCm),
    activityLevel: profile.activityLevel,
  })
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileForm, MessageKey>>>({})
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  function update<K extends keyof ProfileForm>(field: K, value: ProfileForm[K]) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    const result = validateProfile(form, new Date())
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setErrors({})
    setFailed(false)
    setSaving(true)
    try {
      await updateProfile(result.value)
      navigate(BACK_TO, { replace: true })
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  return (
    <Page title={t('editProfile.title')} backTo={BACK_TO}>
      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="flex flex-col gap-5 pb-4">
        <Field label={t('onboarding.name')} htmlFor={`${id}-name`} error={errors.name}>
          <input
            id={`${id}-name`}
            className={inputClass}
            autoComplete="given-name"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
          />
        </Field>

        <Field label={t('onboarding.sex')} error={errors.sex}>
          <Segmented
            label={t('onboarding.sex')}
            options={SEX_OPTIONS}
            value={form.sex}
            onChange={(v) => update('sex', v)}
          />
        </Field>

        <Field label={t('onboarding.dateOfBirth')} htmlFor={`${id}-dob`} error={errors.dateOfBirth}>
          <input
            id={`${id}-dob`}
            type="date"
            className={inputClass}
            value={form.dateOfBirth}
            onChange={(e) => update('dateOfBirth', e.target.value)}
          />
        </Field>

        <Field label={t('onboarding.height')} htmlFor={`${id}-height`} error={errors.height}>
          <input
            id={`${id}-height`}
            inputMode="decimal"
            className={inputClass}
            value={form.height}
            onChange={(e) => update('height', e.target.value)}
          />
        </Field>

        <Field label={t('onboarding.activityLevel')} htmlFor={`${id}-activity`} error={errors.activityLevel}>
          <select
            id={`${id}-activity`}
            className={inputClass}
            value={form.activityLevel}
            onChange={(e) => update('activityLevel', e.target.value as ActivityLevel)}
          >
            {ACTIVITY_LEVELS.map((level) => (
              <option key={level} value={level}>
                {t(`activity.${level}`)}
              </option>
            ))}
          </select>
        </Field>

        <div className="flex flex-col gap-2 text-sm text-secondary">
          <p>
            {t('editProfile.weightNote')}{' '}
            <Link to="/progress" className={linkClass}>
              {t('nav.progress')}
            </Link>
          </p>
          <p>
            {t('editProfile.goalNote')}{' '}
            <Link to="/nutrition/targets" className={linkClass}>
              {t('nutrition.targets')}
            </Link>
          </p>
        </div>

        {failed && (
          <p role="alert" className="text-sm text-fg">
            ⚠ {t('onboarding.saveFailed')}
          </p>
        )}

        <Button type="submit" disabled={saving} className="min-h-12 disabled:opacity-60">
          {t('editProfile.save')}
        </Button>
      </form>
    </Page>
  )
}
