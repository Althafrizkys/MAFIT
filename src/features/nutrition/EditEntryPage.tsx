import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { db } from '../../db/db.ts'
import { deleteEntry, updateEntry } from '../../db/foodEntries.ts'
import { listActiveCategories } from '../../db/mealCategories.ts'
import type { FoodEntry, MealCategory } from '../../db/types.ts'
import { t } from '../../i18n/index.ts'
import { todayString } from '../../lib/date.ts'
import { EntryFields } from './EntryFields.tsx'
import { amountText, nutritionDayPath, parseAmount } from './entryForm.ts'

export function EditEntryPage() {
  const { entryId } = useParams()
  const data = useLiveQuery(async () => {
    const entry = entryId ? await db.foodEntries.get(entryId) : undefined
    if (!entry) return null
    const categories = await listActiveCategories()
    // Keep the entry's own category selectable even if it was deleted.
    if (!categories.some((c) => c.id === entry.categoryId)) {
      const own = await db.mealCategories.get(entry.categoryId)
      if (own) categories.push(own)
    }
    return { entry, categories }
  }, [entryId])

  if (data === undefined) return null
  if (data === null) return <Navigate to="/nutrition" replace />
  return <EditEntryView key={data.entry.id} entry={data.entry} categories={data.categories} />
}

function EditEntryView({ entry, categories }: { entry: FoodEntry; categories: MealCategory[] }) {
  const navigate = useNavigate()
  const backTo = nutritionDayPath(entry.date, todayString())
  const [initialAmount] = useState(() => amountText(entry.servings, entry.snapshot))
  const [amount, setAmount] = useState(initialAmount)
  const [categoryId, setCategoryId] = useState(entry.categoryId)
  const [showError, setShowError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  async function run(action: () => Promise<unknown>) {
    setSaving(true)
    setFailed(false)
    try {
      await action()
      navigate(backTo, { replace: true })
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    // Unchanged text keeps the stored servings exactly (the shown amount is rounded).
    const parsed = amount.trim() === initialAmount ? entry.servings : parseAmount(amount, entry.snapshot)
    if (parsed === null) {
      setShowError(true)
      return
    }
    void run(() => updateEntry(entry.id, { servings: parsed, categoryId }))
  }

  return (
    <Page title={entry.snapshot.foodName} backTo={backTo}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 pb-4">
        <EntryFields
          nutrition={entry.snapshot}
          amount={amount}
          onAmountChange={setAmount}
          categoryId={categoryId}
          onCategoryChange={setCategoryId}
          categories={categories}
          showError={showError}
        />
        <p className="-mt-3 text-sm text-secondary">{t('entry.snapshotNote')}</p>
        {failed && (
          <p role="alert" className="text-sm text-fg">
            ⚠ {t('entry.saveFailed')}
          </p>
        )}
        <Button type="submit" disabled={saving} className="min-h-12 disabled:opacity-60">
          {t('entry.save')}
        </Button>
        <Button
          variant="secondary"
          disabled={saving}
          onClick={() => (confirmDelete ? void run(() => deleteEntry(entry.id)) : setConfirmDelete(true))}
          className="min-h-12 disabled:opacity-60"
        >
          {confirmDelete ? t('entry.confirmDelete') : t('entry.delete')}
        </Button>
      </form>
    </Page>
  )
}
