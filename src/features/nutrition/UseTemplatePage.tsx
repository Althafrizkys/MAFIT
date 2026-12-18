import { useLiveQuery } from 'dexie-react-hooks'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import { foodCatalog } from '../../data/foodCatalog.ts'
import { db } from '../../db/db.ts'
import { addEntries } from '../../db/foodEntries.ts'
import { listActiveFoods } from '../../db/foods.ts'
import { listActiveCategories } from '../../db/mealCategories.ts'
import type { MealCategory } from '../../db/types.ts'
import { getLocale, t } from '../../i18n/index.ts'
import { todayString } from '../../lib/date.ts'
import { resolveDateParam } from '../../lib/dateNav.ts'
import { nutritionDayPath } from './entryForm.ts'
import { TemplateRowsFields } from './TemplateRowsFields.tsx'
import { readRows, templateRows } from './templateRows.ts'
import type { TemplateRow } from './templateRows.ts'

/** Logs a whole template. Amounts can be changed first; the template itself stays as it is. */
export function UseTemplatePage() {
  const { templateId } = useParams()
  const data = useLiveQuery(async () => {
    const [template, ownFoods, categories] = await Promise.all([
      templateId ? db.mealTemplates.get(templateId) : undefined,
      listActiveFoods(),
      listActiveCategories(),
    ])
    if (!template || categories.length === 0) return null
    return { template, categories, rows: templateRows(template.items, foodCatalog(ownFoods, getLocale())) }
  }, [templateId])

  if (data === undefined) return null
  if (data === null) return <Navigate to="/nutrition/add" replace />
  return (
    <UseTemplateView
      key={data.template.id}
      name={data.template.name}
      initialRows={data.rows}
      categories={data.categories}
    />
  )
}

function UseTemplateView({
  name,
  initialRows,
  categories,
}: {
  name: string
  initialRows: TemplateRow[]
  categories: MealCategory[]
}) {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const id = useId()
  const today = todayString()
  const date = resolveDateParam(params.get('date'), today)
  const [categoryId, setCategoryId] = useState(params.get('category') ?? '')
  const [rows, setRows] = useState(initialRows)
  const [showError, setShowError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  // Fall back to the first category when the URL has none or a deleted one.
  const selectedCategory = categories.some((c) => c.id === categoryId) ? categoryId : categories[0]!.id
  const listPath = `/nutrition/add?${new URLSearchParams({ date, category: selectedCategory }).toString()}`

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    const items = readRows(rows)
    if (items === null) {
      setShowError(true)
      return
    }
    setSaving(true)
    setFailed(false)
    try {
      await addEntries({ date, categoryId: selectedCategory, items })
      navigate(nutritionDayPath(date, today), { replace: true })
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  return (
    <Page title={name} backTo={listPath}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 pb-4">
        <TemplateRowsFields rows={rows} onChange={setRows} showError={showError} />
        <Field label={t('entry.category')} htmlFor={`${id}-category`}>
          <select
            id={`${id}-category`}
            className={inputClass}
            value={selectedCategory}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>
        {failed && (
          <p role="alert" className="text-sm text-fg">
            ⚠ {t('entry.saveFailed')}
          </p>
        )}
        <Button type="submit" disabled={saving} className="min-h-12 disabled:opacity-60">
          {t('templates.addAll')}
        </Button>
        <p className="-mt-2 text-sm text-secondary">{t('templates.useNote')}</p>
      </form>
    </Page>
  )
}
