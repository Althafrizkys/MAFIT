import { useLiveQuery } from 'dexie-react-hooks'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { ConfirmButton } from '../../components/ui/ConfirmButton.tsx'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import { foodCatalog } from '../../data/foodCatalog.ts'
import type { CatalogFood } from '../../data/foodCatalog.ts'
import { db } from '../../db/db.ts'
import { listActiveFoods } from '../../db/foods.ts'
import { deleteTemplate, updateTemplate } from '../../db/mealTemplates.ts'
import type { MealTemplate } from '../../db/types.ts'
import { getLocale, t } from '../../i18n/index.ts'
import { FoodPicker } from './FoodPicker.tsx'
import { TemplateRowsFields } from './TemplateRowsFields.tsx'
import { newTemplateRow, readRows, rowsToItems, templateRows } from './templateRows.ts'
import type { TemplateRow } from './templateRows.ts'

const LIST_PATH = '/nutrition/templates'

export function EditTemplatePage() {
  const { templateId } = useParams()
  const data = useLiveQuery(async () => {
    const [template, ownFoods] = await Promise.all([
      templateId ? db.mealTemplates.get(templateId) : undefined,
      listActiveFoods(),
    ])
    const foods = foodCatalog(ownFoods, getLocale())
    return template ? { template, foods, rows: templateRows(template.items, foods) } : null
  }, [templateId])

  if (data === undefined) return null
  if (data === null) return <Navigate to={LIST_PATH} replace />
  return (
    <EditTemplateView key={data.template.id} template={data.template} foods={data.foods} initialRows={data.rows} />
  )
}

function EditTemplateView({
  template,
  foods,
  initialRows,
}: {
  template: MealTemplate
  foods: CatalogFood[]
  initialRows: TemplateRow[]
}) {
  const navigate = useNavigate()
  const id = useId()
  const [name, setName] = useState(template.name)
  const [rows, setRows] = useState(initialRows)
  const [picking, setPicking] = useState(false)
  const [showError, setShowError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  async function run(action: () => Promise<unknown>) {
    setSaving(true)
    setFailed(false)
    try {
      await action()
      navigate(LIST_PATH, { replace: true })
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    const read = readRows(rows)
    if (read === null || name.trim() === '') {
      setShowError(true)
      return
    }
    void run(() => updateTemplate(template.id, { name: name.trim(), items: rowsToItems(read) }))
  }

  return (
    <Page title={t('templates.editTitle')} backTo={LIST_PATH}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 pb-4">
        <Field
          label={t('templates.name')}
          htmlFor={`${id}-name`}
          error={showError && name.trim() === '' ? 'templates.error.name' : undefined}
        >
          <input id={`${id}-name`} className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <TemplateRowsFields rows={rows} onChange={setRows} showError={showError} />
        <Button variant="secondary" className="min-h-12" onClick={() => setPicking(true)}>
          + {t('templates.addFood')}
        </Button>
        {failed && (
          <p role="alert" className="text-sm text-fg">
            ⚠ {t('entry.saveFailed')}
          </p>
        )}
        <Button type="submit" disabled={saving} className="min-h-12 disabled:opacity-60">
          {t('entry.save')}
        </Button>
        <ConfirmButton
          label={t('templates.delete')}
          confirmLabel={t('templates.confirmDelete')}
          note={t('templates.deleteNote')}
          disabled={saving}
          onConfirm={() => void run(() => deleteTemplate(template.id))}
          className="min-h-12"
        />
      </form>
      {picking && (
        <FoodPicker
          foods={foods}
          onClose={() => setPicking(false)}
          onPick={(food) => {
            setPicking(false)
            setRows((current) => [...current, newTemplateRow(food)])
          }}
        />
      )}
    </Page>
  )
}
