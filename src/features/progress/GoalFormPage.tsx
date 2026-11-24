import { useLiveQuery } from 'dexie-react-hooks'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import { db } from '../../db/db.ts'
import type { BodyWeightLog, WeightGoal } from '../../db/types.ts'
import { getWeightGoalForDate, saveWeightGoal } from '../../db/weightGoals.ts'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { todayString } from '../../lib/date.ts'
import { formatWeight } from '../../lib/units.ts'
import { useUnits } from '../../lib/unitsContext.ts'
import { validateGoalForm } from './goalForm.ts'

const BACK_TO = '/progress'

/** Set or change the target weight (docs/phase-5-plan.md, S1–S3). */
export function GoalFormPage() {
  const [today] = useState(todayString)
  const data = useLiveQuery(async () => {
    const [latest, goal] = await Promise.all([db.bodyWeightLogs.orderBy('date').last(), getWeightGoalForDate(today)])
    return { latest: latest ?? null, goal: goal ?? null }
  }, [today])

  if (data === undefined) return null
  if (!data.latest) {
    return (
      <Page title={t('weightGoal.title')} backTo={BACK_TO}>
        <EmptyState title={t('weightGoal.emptyTitle')} description={t('weightGoal.noWeight')} />
      </Page>
    )
  }
  return <GoalFormView latest={data.latest} goal={data.goal} today={today} />
}

function GoalFormView({ latest, goal, today }: { latest: BodyWeightLog; goal: WeightGoal | null; today: string }) {
  const navigate = useNavigate()
  const id = useId()
  const unit = useUnits().weight
  const [text, setText] = useState('')
  const [error, setError] = useState<MessageKey | undefined>()
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    const result = validateGoalForm(text, latest.weightKg, unit)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setError(undefined)
    setSaving(true)
    setFailed(false)
    try {
      await saveWeightGoal(result.targetWeightKg, today)
      navigate(BACK_TO, { replace: true })
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  return (
    <Page title={t('weightGoal.title')} backTo={BACK_TO}>
      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="flex flex-col gap-5 pb-4">
        <div className="flex flex-col gap-1 text-sm text-secondary">
          <p>
            {t('weightGoal.startNote')} <span className="font-semibold text-fg">{formatWeight(latest.weightKg, unit)}</span>
          </p>
          {goal && (
            <p>
              {t('weightGoal.currentTarget')}{' '}
              <span className="font-semibold text-fg">{formatWeight(goal.targetWeightKg, unit)}</span>
            </p>
          )}
        </div>
        <Field label={`${t('weightGoal.title')} (${unit})`} htmlFor={`${id}-target`} error={error}>
          <input
            id={`${id}-target`}
            inputMode="decimal"
            autoComplete="off"
            className={inputClass}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </Field>
        {failed && (
          <p role="alert" className="text-sm text-fg">
            ⚠ {t('weightGoal.saveFailed')}
          </p>
        )}
        <Button type="submit" disabled={saving} className="min-h-12 disabled:opacity-60">
          {t('weightGoal.save')}
        </Button>
        <p className="-mt-2 text-sm text-secondary">{t('weightGoal.historyNote')}</p>
      </form>
    </Page>
  )
}
