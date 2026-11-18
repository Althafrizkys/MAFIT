import { useLiveQuery } from 'dexie-react-hooks'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import { db } from '../../db/db.ts'
import { createCategory, deleteCategory, updateCategory } from '../../db/mealCategories.ts'
import type { MealCategory } from '../../db/types.ts'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { validateCategory } from './categoryForm.ts'
import type { CategoryForm } from './categoryForm.ts'

export function CategoryFormPage() {
  const { categoryId } = useParams()
  const category = useLiveQuery(
    async () => (categoryId ? ((await db.mealCategories.get(categoryId)) ?? null) : null),
    [categoryId],
  )

  if (category === undefined) return null
  if (categoryId && (category === null || category.deletedAt !== null)) {
    return <Navigate to="/nutrition/categories" replace />
  }
  return <CategoryFormView key={categoryId ?? 'new'} category={category} />
}

function CategoryFormView({ category }: { category: MealCategory | null }) {
  const navigate = useNavigate()
  const id = useId()
  const [form, setForm] = useState<CategoryForm>({
    name: category?.name ?? '',
    time: category?.time ?? '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof CategoryForm, MessageKey>>>({})
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  async function run(action: () => Promise<unknown>) {
    setSaving(true)
    setFailed(false)
    try {
      await action()
      navigate('/nutrition/categories', { replace: true })
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    const result = validateCategory(form)
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setErrors({})
    void run(() =>
      category ? updateCategory(category.id, result.value) : createCategory(result.value),
    )
  }

  return (
    <Page
      title={category ? t('categories.editTitle') : t('categories.newTitle')}
      backTo="/nutrition/categories"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 pb-4">
        <Field label={t('categories.name')} htmlFor={`${id}-name`} error={errors.name}>
          <input
            id={`${id}-name`}
            className={inputClass}
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </Field>

        <Field label={t('categories.time')} htmlFor={`${id}-time`} error={errors.time}>
          <input
            id={`${id}-time`}
            type="time"
            className={inputClass}
            value={form.time}
            onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
          />
        </Field>
        {form.time !== '' && (
          <Button
            variant="secondary"
            onClick={() => setForm((f) => ({ ...f, time: '' }))}
            className="-mt-3 self-start"
          >
            {t('categories.clearTime')}
          </Button>
        )}

        {failed && (
          <p role="alert" className="text-sm text-fg">
            ⚠ {t('categories.saveFailed')}
          </p>
        )}

        <Button type="submit" disabled={saving} className="min-h-12 disabled:opacity-60">
          {t('categories.save')}
        </Button>

        {category && (
          <Button
            variant="secondary"
            disabled={saving}
            onClick={() =>
              confirmDelete ? void run(() => deleteCategory(category.id)) : setConfirmDelete(true)
            }
            className="min-h-12 disabled:opacity-60"
          >
            {confirmDelete ? t('categories.confirmDelete') : t('categories.delete')}
          </Button>
        )}
        {category && confirmDelete && (
          <p className="-mt-2 text-sm text-secondary">{t('categories.deleteNote')}</p>
        )}
      </form>
    </Page>
  )
}
