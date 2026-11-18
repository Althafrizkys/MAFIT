import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import type { ReactNode } from 'react'
import { Button } from '../../components/ui/Button.tsx'
import { Segmented } from '../../components/ui/Segmented.tsx'
import { saveOnboarding } from '../../db/onboarding.ts'
import type { FitnessGoal } from '../../db/types.ts'
import { ACTIVITY_FACTORS } from '../../domain/nutrition.ts'
import type { ActivityLevel, Sex } from '../../domain/nutrition.ts'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { validateOnboarding } from './validate.ts'
import type { FieldName, OnboardingForm } from './validate.ts'

const EMPTY: OnboardingForm = {
  name: '',
  sex: '',
  dateOfBirth: '',
  height: '',
  weight: '',
  activityLevel: '',
  fitnessGoal: '',
}

const inputClass =
  'min-h-11 w-full rounded-control border border-border bg-surface px-3 text-fg placeholder:text-muted'

const SEX_OPTIONS: { value: Sex; label: string }[] = [
  { value: 'male', label: t('onboarding.male') },
  { value: 'female', label: t('onboarding.female') },
]

const GOAL_OPTIONS: { value: FitnessGoal; label: string }[] = [
  { value: 'cutting', label: t('goal.cutting') },
  { value: 'maintenance', label: t('goal.maintenance') },
  { value: 'bulking', label: t('goal.bulking') },
  { value: 'custom', label: t('goal.custom') },
]

const ACTIVITY_LEVELS = Object.keys(ACTIVITY_FACTORS) as ActivityLevel[]

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string
  htmlFor?: string
  error?: MessageKey
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-secondary">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-sm text-fg">
          ⚠ {t(error)}
        </p>
      )}
    </div>
  )
}

export function OnboardingPage() {
  const [form, setForm] = useState<OnboardingForm>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<FieldName, MessageKey>>>({})
  const [saving, setSaving] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const id = useId()

  function update<K extends FieldName>(field: K, value: OnboardingForm[K]) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    const result = validateOnboarding(form, new Date())
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setErrors({})
    setSaveFailed(false)
    setSaving(true)
    try {
      await saveOnboarding(result.value)
      // The app switches to the main screens on its own once the profile exists.
    } catch {
      setSaveFailed(true)
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-x-0 top-0 overflow-y-auto overscroll-contain"
      style={{ height: 'var(--app-height, 100%)' }}
    >
      <main className="mx-auto max-w-md px-5 pt-[calc(env(safe-area-inset-top)+1.25rem)] pb-[calc(env(safe-area-inset-bottom)+2rem)]">
        <h1 className="mb-2 text-2xl font-bold">{t('onboarding.title')}</h1>
        <p className="mb-6 text-secondary">{t('onboarding.intro')}</p>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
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

          <Field label={t('onboarding.weight')} htmlFor={`${id}-weight`} error={errors.weight}>
            <input
              id={`${id}-weight`}
              inputMode="decimal"
              className={inputClass}
              value={form.weight}
              onChange={(e) => update('weight', e.target.value)}
            />
          </Field>

          <Field
            label={t('onboarding.activityLevel')}
            htmlFor={`${id}-activity`}
            error={errors.activityLevel}
          >
            <select
              id={`${id}-activity`}
              className={inputClass}
              value={form.activityLevel}
              onChange={(e) => update('activityLevel', e.target.value as ActivityLevel | '')}
            >
              <option value="">{t('onboarding.chooseActivity')}</option>
              {ACTIVITY_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {t(`activity.${level}`)}
                </option>
              ))}
            </select>
          </Field>

          <Field label={t('onboarding.goal')} error={errors.fitnessGoal}>
            <Segmented
              label={t('onboarding.goal')}
              options={GOAL_OPTIONS}
              value={form.fitnessGoal}
              onChange={(v) => update('fitnessGoal', v)}
            />
          </Field>

          {saveFailed && (
            <p role="alert" className="text-sm text-fg">
              ⚠ {t('onboarding.saveFailed')}
            </p>
          )}

          <Button type="submit" disabled={saving} className="min-h-12 disabled:opacity-60">
            {saving ? t('onboarding.saving') : t('onboarding.submit')}
          </Button>
        </form>
      </main>
    </div>
  )
}
