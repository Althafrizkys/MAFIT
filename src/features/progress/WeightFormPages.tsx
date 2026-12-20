import { useLiveQuery } from 'dexie-react-hooks'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { ConfirmButton } from '../../components/ui/ConfirmButton.tsx'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import { deleteWeight, getWeightLogForDate, listWeightLogs, logWeight, updateWeight } from '../../db/bodyWeight.ts'
import { db } from '../../db/db.ts'
import type { BodyWeightLog } from '../../db/types.ts'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { isValidDateString, todayString } from '../../lib/date.ts'
import { formatWeight, formatWeightValue } from '../../lib/units.ts'
import { useUnits } from '../../lib/unitsContext.ts'
import { formatLongDate } from '../../lib/time.ts'
import { WEIGHT_HISTORY, WeightList } from './WeightList.tsx'
import { parseWeightKg, validateWeightForm, weightErrorKey } from './weightForm.ts'
import type { WeightFormErrors } from './weightForm.ts'

const BACK_TO = '/progress'

function Alert({ message }: { message: MessageKey }) {
  return (
    <p role="alert" className="text-sm text-fg">
      ⚠ {t(message)}
    </p>
  )
}

/** New log: today by default, or an earlier date (decision B). */
export function LogWeightPage() {
  const navigate = useNavigate()
  const unit = useUnits().weight
  const id = useId()
  const [today] = useState(todayString)
  const [date, setDate] = useState(today)
  const [weight, setWeight] = useState('')
  const [errors, setErrors] = useState<WeightFormErrors>({})
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  // null = this date has no log yet.
  const existing = useLiveQuery(
    async () => (isValidDateString(date) ? ((await getWeightLogForDate(date)) ?? null) : null),
    [date],
  )

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    const result = validateWeightForm({ date, weight }, today, unit)
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setErrors({})
    setSaving(true)
    setFailed(false)
    try {
      await logWeight(result.value)
      navigate(BACK_TO, { replace: true })
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  return (
    <Page title={t('weight.logTitle')} backTo={BACK_TO}>
      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="flex flex-col gap-5 pb-4">
        <Field label={t('weight.date')} htmlFor={`${id}-date`} error={errors.date}>
          <input
            id={`${id}-date`}
            type="date"
            max={today}
            className={inputClass}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </Field>
        <Field label={`${t('weight.weight')} (${unit})`} htmlFor={`${id}-weight`} error={errors.weight}>
          <input
            id={`${id}-weight`}
            inputMode="decimal"
            autoComplete="off"
            className={inputClass}
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </Field>
        {existing && (
          <p className="appear -mt-2 text-sm text-secondary">
            {t('weight.existing')} <span className="font-semibold text-fg">{formatWeight(existing.weightKg, unit)}</span>.{' '}
            {t('weight.replaces')}
          </p>
        )}
        {failed && <Alert message="weight.saveFailed" />}
        <Button type="submit" disabled={saving} className="min-h-12 disabled:opacity-60">
          {t('weight.save')}
        </Button>
      </form>
    </Page>
  )
}

/** Edit: the weight only, the date stays (decision C). */
/** Every weight log, newest first (batch 2, Q5: Progress shows only the latest few). */
export function WeightHistoryPage() {
  const logs = useLiveQuery(listWeightLogs)
  if (logs === undefined) return null
  return (
    <Page title={t('progress.history')} backTo={BACK_TO}>
      {logs.length === 0 ? (
        <EmptyState title={t('progress.emptyTitle')} description={t('progress.emptyDescription')} />
      ) : (
        <WeightList logs={logs} fromHistory />
      )}
    </Page>
  )
}

export function EditWeightPage() {
  const { logId } = useParams()
  // Opened from the full history: go back there, not to Progress.
  const backTo = useSearchParams()[0].get('from') === 'history' ? WEIGHT_HISTORY : BACK_TO
  const data = useLiveQuery(async () => {
    const log = logId ? await db.bodyWeightLogs.get(logId) : undefined
    return log ? { log, count: await db.bodyWeightLogs.count() } : null
  }, [logId])

  if (data === undefined) return null
  if (data === null) return <Navigate to={backTo} replace />
  return <EditWeightView key={data.log.id} log={data.log} isOnlyLog={data.count <= 1} backTo={backTo} />
}

function EditWeightView({ log, isOnlyLog, backTo }: { log: BodyWeightLog; isOnlyLog: boolean; backTo: string }) {
  const navigate = useNavigate()
  const id = useId()
  const unit = useUnits().weight
  // lb is shown rounded; saving that rounded text unchanged must not alter the stored kg.
  const [initialText] = useState(() => (unit === 'kg' ? String(log.weightKg) : formatWeightValue(log.weightKg, unit)))
  const [weight, setWeight] = useState(initialText)
  const [showError, setShowError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<MessageKey | null>(null)

  async function run(action: () => Promise<boolean>, failure: MessageKey) {
    setBusy(true)
    setFailed(null)
    try {
      if (await action()) {
        navigate(backTo, { replace: true })
        return
      }
    } catch {
      // Reported below.
    }
    setFailed(failure)
    setBusy(false)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    const weightKg = weight.trim() === initialText ? log.weightKg : parseWeightKg(weight, unit)
    if (weightKg === null) {
      setShowError(true)
      return
    }
    void run(async () => {
      await updateWeight(log.id, weightKg)
      return true
    }, 'weight.saveFailed')
  }

  return (
    <Page title={t('weight.editTitle')} backTo={backTo}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 pb-4">
        <div className="flex flex-col gap-1.5">
          <p className="text-sm font-semibold text-secondary">{t('weight.date')}</p>
          <p className="font-semibold">{formatLongDate(log.date)}</p>
          <p className="text-sm text-secondary">{t('weight.dateFixed')}</p>
        </div>
        <Field
          label={`${t('weight.weight')} (${unit})`}
          htmlFor={`${id}-weight`}
          error={showError ? weightErrorKey(unit) : undefined}
        >
          <input
            id={`${id}-weight`}
            inputMode="decimal"
            autoComplete="off"
            className={inputClass}
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </Field>
        {failed && <Alert message={failed} />}
        <Button type="submit" disabled={busy} className="min-h-12 disabled:opacity-60">
          {t('weight.save')}
        </Button>
        {isOnlyLog ? (
          <p className="text-sm text-secondary">{t('weight.onlyLog')}</p>
        ) : (
          <ConfirmButton
            label={t('weight.delete')}
            confirmLabel={t('weight.confirmDelete')}
            disabled={busy}
            className="min-h-12"
            onConfirm={() => void run(() => deleteWeight(log.id), 'weight.deleteFailed')}
          />
        )}
      </form>
    </Page>
  )
}
