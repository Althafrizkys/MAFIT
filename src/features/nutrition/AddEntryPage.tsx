import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { inputClass } from '../../components/ui/Field.tsx'
import { addEntry } from '../../db/foodEntries.ts'
import { listActiveFoods } from '../../db/foods.ts'
import { listActiveCategories } from '../../db/mealCategories.ts'
import type { Food } from '../../db/types.ts'
import { t } from '../../i18n/index.ts'
import { todayString } from '../../lib/date.ts'
import { resolveDateParam } from '../../lib/dateNav.ts'
import { formatAmount } from '../../lib/number.ts'
import { EntryFields } from './EntryFields.tsx'
import { nutritionDayPath, parseServings } from './entryForm.ts'

export function AddEntryPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const today = todayString()
  const date = resolveDateParam(params.get('date'), today)
  const backTo = nutritionDayPath(date, today)

  const data = useLiveQuery(async () => {
    const [foods, categories] = await Promise.all([listActiveFoods(), listActiveCategories()])
    return { foods, categories }
  })
  const [query, setQuery] = useState('')
  const [food, setFood] = useState<Food | null>(null)
  const [servings, setServings] = useState('1')
  const [categoryId, setCategoryId] = useState(params.get('category') ?? '')
  const [showError, setShowError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  if (data === undefined) return null
  const { foods, categories } = data
  // Fall back to the first category when the URL has none or a deleted one.
  const selectedCategory = categories.some((c) => c.id === categoryId)
    ? categoryId
    : (categories[0]?.id ?? '')

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!food || saving) return
    const parsed = parseServings(servings)
    if (parsed === null || selectedCategory === '') {
      setShowError(true)
      return
    }
    setSaving(true)
    setFailed(false)
    try {
      await addEntry({ date, categoryId: selectedCategory, food, servings: parsed })
      navigate(backTo, { replace: true })
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  if (categories.length === 0) {
    return (
      <Page title={t('entry.addTitle')} backTo={backTo}>
        <EmptyState title={t('entry.noCategoriesTitle')} description={t('entry.noCategoriesDescription')} />
        <Link to="/nutrition/categories/new" className="font-semibold text-accent-ink">
          + {t('categories.newTitle')}
        </Link>
      </Page>
    )
  }

  if (food) {
    return (
      <Page title={food.name} backTo={backTo}>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 pb-4">
          <EntryFields
            nutrition={food}
            servings={servings}
            onServingsChange={setServings}
            categoryId={selectedCategory}
            onCategoryChange={setCategoryId}
            categories={categories}
            showError={showError}
          />
          {failed && (
            <p role="alert" className="text-sm text-fg">
              ⚠ {t('entry.saveFailed')}
            </p>
          )}
          <Button type="submit" disabled={saving} className="min-h-12 disabled:opacity-60">
            {t('entry.add')}
          </Button>
          <Button variant="secondary" onClick={() => setFood(null)} className="min-h-12">
            {t('entry.chooseOther')}
          </Button>
        </form>
      </Page>
    )
  }

  const needle = query.trim().toLowerCase()
  const visible = needle ? foods.filter((f) => f.name.toLowerCase().includes(needle)) : foods

  return (
    <Page title={t('entry.addTitle')} backTo={backTo}>
      {foods.length === 0 ? (
        <>
          <EmptyState title={t('foods.emptyTitle')} description={t('foods.emptyDescription')} />
          <Link to="/nutrition/foods/new" className="font-semibold text-accent-ink">
            + {t('foods.newTitle')}
          </Link>
        </>
      ) : (
        <>
          <input
            type="search"
            aria-label={t('foods.search')}
            placeholder={t('foods.search')}
            className={inputClass}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {visible.length === 0 ? (
            <p className="text-center text-secondary">{t('foods.noMatch')}</p>
          ) : (
            <Card className="p-0!">
              <ul className="divide-y divide-border">
                {visible.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setFood(item)}
                      className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2 text-left"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">{item.name}</span>
                        <span className="block text-sm text-secondary">
                          {formatAmount(item.servingSize)} {item.servingUnit}
                        </span>
                      </span>
                      <span className="shrink-0 font-semibold">
                        {formatAmount(item.calories)} kcal
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          <Link to="/nutrition/foods/new" className="font-semibold text-accent-ink">
            + {t('foods.newTitle')}
          </Link>
        </>
      )}
    </Page>
  )
}
