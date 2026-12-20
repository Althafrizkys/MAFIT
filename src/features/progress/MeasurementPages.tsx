import { useLiveQuery } from 'dexie-react-hooks'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { ConfirmButton } from '../../components/ui/ConfirmButton.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import {
  MEASUREMENT_FIELDS,
  deleteMeasurement,
  getMeasurementForDate,
  listMeasurements,
  logMeasurement,
  updateMeasurement,
} from '../../db/bodyMeasurements.ts'
import { db } from '../../db/db.ts'
import type { BodyMeasurement } from '../../db/types.ts'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { isValidDateString, todayString } from '../../lib/date.ts'
import { formatLongDate } from '../../lib/time.ts'
import { lengthUnitFor } from '../../lib/units.ts'
import type { LengthUnit } from '../../lib/units.ts'
import { useUnits } from '../../lib/unitsContext.ts'
import { fieldUnit, formatMeasurement } from './measurementFormat.ts'
import { measurementFormText, validateMeasurementForm } from './measurementForm.ts'
import type { MeasurementErrors, MeasurementForm } from './measurementForm.ts'

const BACK_TO = '/progress'
const HISTORY = '/progress/measurements'
const EMPTY_FORM: MeasurementForm = { bodyFatPercent: '', waistCm: '', chestCm: '', armCm: '', thighCm: '' }

function Alert({ message }: { message: MessageKey }) {
  return (
    <p role="alert" className="text-sm text-fg">
      ⚠ {t(message)}
    </p>
  )
}

function MeasurementFields({
  form,
  onChange,
  errors,
  unit,
}: {
  form: MeasurementForm
  onChange: (form: MeasurementForm) => void
  errors: MeasurementErrors
  unit: LengthUnit
}) {
  const id = useId()
  return (
    <>
      <p className="-mt-2 text-sm text-secondary">{t('measurement.hint')}</p>
      <div className="grid grid-cols-2 gap-4">
        {MEASUREMENT_FIELDS.map((field) => (
          <Field
            key={field}
            label={`${t(`measurement.field.${field}`)} (${fieldUnit(field, unit)})`}
            htmlFor={`${id}-${field}`}
            error={errors[field]}
          >
            <input
              id={`${id}-${field}`}
              inputMode="decimal"
              autoComplete="off"
              className={inputClass}
              value={form[field]}
              onChange={(e) => onChange({ ...form, [field]: e.target.value })}
            />
          </Field>
        ))}
      </div>
      {errors.form && <Alert message={errors.form} />}
    </>
  )
}

/** New record: today by default, or an earlier date (decision H). */
export function LogMeasurementPage() {
  const navigate = useNavigate()
  const id = useId()
  const unit = lengthUnitFor(useUnits().height)
  const [today] = useState(todayString)
  const [date, setDate] = useState(today)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState<MeasurementErrors>({})
  const [dateError, setDateError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const existing = useLiveQuery(
    async () => (isValidDateString(date) ? ((await getMeasurementForDate(date)) ?? null) : null),
    [date],
  )

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    const badDate = !isValidDateString(date) || date > today
    const result = validateMeasurementForm(form, unit)
    setDateError(badDate)
    setErrors(result.ok ? {} : result.errors)
    if (badDate || !result.ok) return
    setSaving(true)
    setFailed(false)
    try {
      await logMeasurement(date, result.value)
      navigate(BACK_TO, { replace: true })
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  return (
    <Page title={t('measurement.logTitle')} backTo={BACK_TO}>
      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="flex flex-col gap-5 pb-4">
        <Field label={t('measurement.date')} htmlFor={`${id}-date`} error={dateError ? 'weight.error.date' : undefined}>
          <input
            id={`${id}-date`}
            type="date"
            max={today}
            className={inputClass}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </Field>
        {existing && <p className="appear -mt-2 text-sm text-secondary">{t('measurement.existing')}</p>}
        <MeasurementFields form={form} onChange={setForm} errors={errors} unit={unit} />
        {failed && <Alert message="measurement.saveFailed" />}
        <Button type="submit" disabled={saving} className="min-h-12 disabled:opacity-60">
          {t('measurement.save')}
        </Button>
      </form>
    </Page>
  )
}

export function EditMeasurementPage() {
  const { measurementId } = useParams()
  const record = useLiveQuery(
    async () => (measurementId ? ((await db.bodyMeasurements.get(measurementId)) ?? null) : null),
    [measurementId],
  )
  if (record === undefined) return null
  if (record === null) return <Navigate to={HISTORY} replace />
  return <EditMeasurementView key={record.id} record={record} />
}

function EditMeasurementView({ record }: { record: BodyMeasurement }) {
  const navigate = useNavigate()
  const unit = lengthUnitFor(useUnits().height)
  const [initialText] = useState(() => measurementFormText(record, unit))
  const [form, setForm] = useState(initialText)
  const [errors, setErrors] = useState<MeasurementErrors>({})
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<MessageKey | null>(null)

  async function run(action: () => Promise<void>, failure: MessageKey) {
    setBusy(true)
    setFailed(null)
    try {
      await action()
      navigate(HISTORY, { replace: true })
    } catch {
      setFailed(failure)
      setBusy(false)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    const result = validateMeasurementForm(form, unit, { text: initialText, values: record })
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setErrors({})
    void run(() => updateMeasurement(record.id, result.value), 'measurement.saveFailed')
  }

  return (
    <Page title={t('measurement.editTitle')} backTo={HISTORY}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 pb-4">
        <div className="flex flex-col gap-1.5">
          <p className="text-sm font-semibold text-secondary">{t('measurement.date')}</p>
          <p className="font-semibold">{formatLongDate(record.date)}</p>
          <p className="text-sm text-secondary">{t('measurement.dateFixed')}</p>
        </div>
        <MeasurementFields form={form} onChange={setForm} errors={errors} unit={unit} />
        {failed && <Alert message={failed} />}
        <Button type="submit" disabled={busy} className="min-h-12 disabled:opacity-60">
          {t('measurement.save')}
        </Button>
        <ConfirmButton
          label={t('measurement.delete')}
          confirmLabel={t('measurement.confirmDelete')}
          disabled={busy}
          className="min-h-12"
          onConfirm={() => void run(() => deleteMeasurement(record.id), 'measurement.deleteFailed')}
        />
      </form>
    </Page>
  )
}

/** All records, newest first, each with the fields it has. */
export function MeasurementHistoryPage() {
  const unit = lengthUnitFor(useUnits().height)
  const records = useLiveQuery(listMeasurements)
  if (records === undefined) return null

  return (
    <Page title={t('measurement.history')} backTo={BACK_TO}>
      {records.length === 0 ? (
        <EmptyState title={t('measurement.empty')} description={t('measurement.emptyHint')} />
      ) : (
        <Card className="p-0!">
          <ul className="divide-y divide-border">
            {records.map((record) => (
              <li key={record.id}>
                <Link
                  to={`${HISTORY}/${record.id}`}
                  className="flex min-h-14 items-center justify-between gap-3 px-4 py-2"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="font-semibold">{formatLongDate(record.date)}</span>
                    <span className="text-sm text-secondary">
                      {MEASUREMENT_FIELDS.filter((field) => record[field] !== null)
                        .map((field) => `${t(`measurement.field.${field}`)} ${formatMeasurement(field, record[field]!, unit)}`)
                        .join(' · ')}
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-xl text-secondary">
                    ›
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </Page>
  )
}
