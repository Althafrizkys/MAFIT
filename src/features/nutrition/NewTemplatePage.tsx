import { useLiveQuery } from 'dexie-react-hooks'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import { listEntriesForDate } from '../../db/foodEntries.ts'
import { createTemplate } from '../../db/mealTemplates.ts'
import { entryTotals, sumTotals } from '../../domain/dailyTotals.ts'
import { t } from '../../i18n/index.ts'
import { todayString } from '../../lib/date.ts'
import { resolveDateParam } from '../../lib/dateNav.ts'
import { formatKcal } from '../../lib/number.ts'
import { entryAmountLabel, nutritionDayPath, totalsText } from './entryForm.ts'

/** Names a logged meal (one category on one day) and saves it as a template. */
export function NewTemplatePage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const id = useId()
  const today = todayString()
  const date = resolveDateParam(params.get('date'), today)
  const categoryId = params.get('category') ?? ''
  const backTo = nutritionDayPath(date, today)
  const entries = useLiveQuery(
    async () => (await listEntriesForDate(date)).filter((e) => e.categoryId === categoryId),
    [date, categoryId],
  )
  const [name, setName] = useState('')
  const [showError, setShowError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  if (entries === undefined) return null
  if (entries.length === 0) return <Navigate to={backTo} replace />

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving || !entries) return
    if (name.trim() === '') {
      setShowError(true)
      return
    }
    setSaving(true)
    setFailed(false)
    try {
      await createTemplate(name.trim(), entries)
      navigate(backTo, { replace: true })
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  return (
    <Page title={t('templates.newTitle')} backTo={backTo}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 pb-4">
        <Field
          label={t('templates.name')}
          htmlFor={`${id}-name`}
          error={showError && name.trim() === '' ? 'templates.error.name' : undefined}
        >
          <input
            id={`${id}-name`}
            className={inputClass}
            placeholder={t('templates.namePlaceholder')}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Card className="p-0!">
          <ul className="divide-y divide-border">
            {entries.map((entry) => (
              <li key={entry.id} className="flex min-h-14 items-center justify-between gap-3 px-4 py-2">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{entry.snapshot.foodName}</span>
                  <span className="block text-sm text-secondary">
                    {entryAmountLabel(entry.servings, entry.snapshot)}
                  </span>
                </span>
                <span className="shrink-0 font-semibold">{formatKcal(entryTotals(entry).calories)}</span>
              </li>
            ))}
          </ul>
        </Card>
        <p className="text-sm text-secondary">
          {t('templates.total')}: {totalsText(sumTotals(entries))}
        </p>
        {failed && (
          <p role="alert" className="text-sm text-fg">
            ⚠ {t('entry.saveFailed')}
          </p>
        )}
        <Button type="submit" disabled={saving} className="min-h-12 disabled:opacity-60">
          {t('templates.save')}
        </Button>
      </form>
    </Page>
  )
}
