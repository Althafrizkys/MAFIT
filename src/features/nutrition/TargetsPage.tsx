import { useLiveQuery } from 'dexie-react-hooks'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import { Segmented } from '../../components/ui/Segmented.tsx'
import {
  applyTarget,
  getMaintenanceEstimate,
  getRecommendation,
  getTargetForDate,
} from '../../db/nutritionTargets.ts'
import { getMaintenanceBasis, setMaintenanceBasis } from '../../db/settings.ts'
import type { MaintenanceBasis } from '../../db/settings.ts'
import type { NutritionTarget } from '../../db/types.ts'
import type { MaintenanceEstimate } from '../../domain/maintenance.ts'
import { checkTarget, recommendTarget } from '../../domain/targets.ts'
import type { TargetGoal } from '../../domain/targets.ts'
import { dateLocale, t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { todayString } from '../../lib/date.ts'
import { parseLocalDate } from '../../lib/dateNav.ts'
import { MaintenanceCard } from './MaintenanceCard.tsx'
import { EMPTY_TARGET_FORM, editTargetForm, targetToForm, validateTarget } from './targetForm.ts'
import type { TargetField, TargetForm } from './targetForm.ts'

type Recommendation = NonNullable<Awaited<ReturnType<typeof getRecommendation>>>

const GOAL_OPTIONS = (): { value: TargetGoal; label: string }[] => [
  { value: 'cutting', label: t('goal.cutting') },
  { value: 'maintenance', label: t('goal.maintenance') },
  { value: 'bulking', label: t('goal.bulking') },
  { value: 'custom', label: t('goal.custom') },
]

const GOAL_NOTES: Record<TargetGoal, MessageKey> = {
  cutting: 'targets.note.cutting',
  maintenance: 'targets.note.maintenance',
  bulking: 'targets.note.bulking',
  custom: 'targets.note.custom',
}

export function TargetsPage() {
  const today = todayString()
  const data = useLiveQuery(async () => {
    const [current, recommendation] = await Promise.all([
      getTargetForDate(today),
      getRecommendation(),
    ])
    const [estimate, basis] = await Promise.all([
      recommendation && getMaintenanceEstimate(today, recommendation.bmr),
      getMaintenanceBasis(),
    ])
    return { current: current ?? null, recommendation, estimate, basis }
  }, [today])

  if (data === undefined) return null
  if (!data.recommendation || !data.estimate) {
    return (
      <Page title={t('targets.title')} backTo="/nutrition">
        <EmptyState title={t('targets.noProfileTitle')} description={t('targets.noProfileDescription')} />
      </Page>
    )
  }
  return (
    <TargetsView
      key={data.current?.id ?? 'none'}
      current={data.current}
      recommendation={data.recommendation}
      estimate={data.estimate}
      savedBasis={data.basis}
      today={today}
    />
  )
}

function TargetsView({
  current,
  recommendation,
  estimate,
  savedBasis,
  today,
}: {
  current: NutritionTarget | null
  recommendation: Recommendation
  estimate: MaintenanceEstimate
  savedBasis: MaintenanceBasis
  today: string
}) {
  const navigate = useNavigate()
  const id = useId()
  const [chosenBasis, setChosenBasis] = useState(savedBasis)
  // The logs can only be the basis while they are enough for an estimate.
  const basis = estimate.status === 'ready' ? chosenBasis : 'formula'
  const tdeeFor = (b: MaintenanceBasis) =>
    b === 'logs' && estimate.status === 'ready' ? estimate.kcal : recommendation.tdee
  const presetForm = (next: TargetGoal, b: MaintenanceBasis) =>
    targetToForm(recommendTarget({ tdee: tdeeFor(b), weightKg: recommendation.weightKg, goal: next }))
  const [goal, setGoal] = useState<TargetGoal>(current?.goal ?? recommendation.goal)
  const [form, setForm] = useState<TargetForm>(targetToForm(current ?? recommendation))
  const [errors, setErrors] = useState<Partial<Record<TargetField, MessageKey>>>({})
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  function chooseGoal(next: TargetGoal) {
    // Tapping Custom again must not wipe the numbers typed so far.
    if (next === 'custom' && goal === 'custom') return
    setGoal(next)
    // A preset goal fills in its recommendation; Custom starts empty.
    setForm(next === 'custom' ? EMPTY_TARGET_FORM : presetForm(next, basis))
    setErrors({})
  }

  function chooseBasis(next: MaintenanceBasis) {
    setChosenBasis(next)
    void setMaintenanceBasis(next)
    // Numbers the user typed stay; a preset goal follows the new maintenance.
    if (goal !== 'custom') setForm(presetForm(goal, next))
  }

  function edit(field: TargetField, value: string) {
    setForm((f) => editTargetForm(f, field, value))
    setGoal('custom')
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    const result = validateTarget(form)
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setErrors({})
    setSaving(true)
    setFailed(false)
    try {
      await applyTarget({ ...result.value, goal }, today)
      navigate('/nutrition', { replace: true })
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  const parsed = validateTarget(form)
  const check = parsed.ok ? checkTarget(parsed.value, recommendation.bmr) : null

  return (
    <Page title={t('targets.title')} backTo="/nutrition">
      {current && (
        <Card>
          <p className="text-sm text-secondary">
            {t('targets.currentSince')}{' '}
            {parseLocalDate(current.effectiveDate).toLocaleDateString(dateLocale(), {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>
          <p className="mt-1 text-xl font-bold">{current.calorieTarget} kcal</p>
          <p className="text-sm text-secondary">
            {t(`goal.${current.goal}`)} · P {current.proteinGrams} g · F {current.fatGrams} g · C{' '}
            {Math.round(checkTarget(current, recommendation.bmr).carbGrams)} g
          </p>
        </Card>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 pb-4">
        <Field label={t('targets.goal')}>
          <Segmented label={t('targets.goal')} options={GOAL_OPTIONS()} value={goal} onChange={chooseGoal} columns={2} />
        </Field>
        <p className="-mt-3 text-sm text-secondary">
          {t(GOAL_NOTES[goal])} {t('targets.maintenanceIs')} {Math.round(tdeeFor(basis))} kcal.
        </p>

        <MaintenanceCard estimate={estimate} formulaKcal={recommendation.tdee} basis={basis} onChange={chooseBasis} />

        <Field label={t('targets.calories')} htmlFor={`${id}-kcal`} error={errors.calories}>
          <input
            id={`${id}-kcal`}
            inputMode="numeric"
            placeholder="0"
            className={inputClass}
            value={form.calories}
            onChange={(e) => edit('calories', e.target.value)}
          />
        </Field>
        <div className="grid grid-cols-3 gap-3">
          {(['protein', 'carbs', 'fat'] as const).map((field) => (
            <Field key={field} label={t(`targets.${field}`)} htmlFor={`${id}-${field}`} error={errors[field]}>
              <input
                id={`${id}-${field}`}
                inputMode="numeric"
                placeholder="0"
                className={inputClass}
                value={form[field]}
                onChange={(e) => edit(field, e.target.value)}
              />
            </Field>
          ))}
        </div>
        <p className="-mt-3 text-sm text-secondary">{t('targets.carbsNote')}</p>

        {check && (check.belowBmr || check.overBudgetKcal > 0) && (
          <div className="-mt-2 flex flex-col gap-2 text-sm">
            {check.belowBmr && (
              <p role="alert" className="glass rounded-control p-3 text-fg">
                ⚠ {t('targets.warning.belowBmr')} ({Math.round(recommendation.bmr)} kcal)
              </p>
            )}
            {check.overBudgetKcal > 0 && (
              <p role="alert" className="glass rounded-control p-3 text-fg">
                ⚠ {t('targets.warning.overBudget')} {Math.round(check.overBudgetKcal)} kcal.
              </p>
            )}
          </div>
        )}

        {failed && (
          <p role="alert" className="text-sm text-fg">
            ⚠ {t('targets.saveFailed')}
          </p>
        )}
        <Button type="submit" disabled={saving} className="min-h-12 disabled:opacity-60">
          {t('targets.save')}
        </Button>
        <p className="-mt-2 text-sm text-secondary">{t('targets.saveNote')}</p>
      </form>
    </Page>
  )
}
