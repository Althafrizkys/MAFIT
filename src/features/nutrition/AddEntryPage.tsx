import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { foodCatalog, matchesFood } from '../../data/foodCatalog.ts'
import type { CatalogFood } from '../../data/foodCatalog.ts'
import { inputClass } from '../../components/ui/Field.tsx'
import { addEntry, listEntriesSince } from '../../db/foodEntries.ts'
import { listActiveFoods } from '../../db/foods.ts'
import { listActiveCategories } from '../../db/mealCategories.ts'
import { listTemplates } from '../../db/mealTemplates.ts'
import { entryTotals } from '../../domain/dailyTotals.ts'
import { getLocale, t } from '../../i18n/index.ts'
import { todayString } from '../../lib/date.ts'
import { addDays, resolveDateParam } from '../../lib/dateNav.ts'
import { formatAmount, formatKcal } from '../../lib/number.ts'
import { EntryFields } from './EntryFields.tsx'
import { amountText, entryAmountLabel, nutritionDayPath, parseAmount } from './entryForm.ts'
import { RECENT_DAYS, recentFoods } from './recentFoods.ts'
import { foodCountLabel, rowsTotals, templateRows, templateUsePath } from './templateRows.ts'

const ADD_PATH = '/nutrition/add'

/**
 * Add food. The chosen food lives in the URL (`food`), so Back on the amount form returns
 * to the list and a food created from here can open straight away (batch 2, finding 8).
 */
export function AddEntryPage() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const today = todayString()
  const date = resolveDateParam(params.get('date'), today)
  const backTo = nutritionDayPath(date, today)
  const foodId = params.get('food')

  const data = useLiveQuery(async () => {
    const [ownFoods, categories, entries, templates] = await Promise.all([
      listActiveFoods(),
      listActiveCategories(),
      listEntriesSince(addDays(today, -RECENT_DAYS)),
      listTemplates(),
    ])
    // Own and built-in foods in one list (docs/phase-6-plan.md, G6).
    const foods = foodCatalog(ownFoods, getLocale())
    return { foods, categories, templates, recent: recentFoods(entries, foods) }
  }, [today])
  const [query, setQuery] = useState('')
  // The typed amount belongs to one food; another food starts from its own default.
  const [amount, setAmount] = useState<{ foodId: string; text: string } | null>(null)
  const [categoryId, setCategoryId] = useState(params.get('category') ?? '')
  const [showError, setShowError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  if (data === undefined) return null
  const { foods, categories, templates, recent } = data
  // Fall back to the first category when the URL has none or a deleted one.
  const selectedCategory = categories.some((c) => c.id === categoryId)
    ? categoryId
    : (categories[0]?.id ?? '')
  const food = foodId ? (foods.find((f) => f.id === foodId) ?? null) : null
  const listPath = `${ADD_PATH}?${new URLSearchParams({ date, category: selectedCategory }).toString()}`

  function choose(item: CatalogFood, servings = 1) {
    setAmount({ foodId: item.id, text: amountText(servings, item) })
    setShowError(false)
    setFailed(false)
    // A new history entry, so the system Back gesture also returns to the list.
    setParams({ date, category: selectedCategory, food: item.id })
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
    const text = amount?.foodId === food.id ? amount.text : amountText(1, food)

    const handleSubmit = async (event: FormEvent) => {
      event.preventDefault()
      if (!food || saving) return
      const servings = parseAmount(text, food)
      if (servings === null || selectedCategory === '') {
        setShowError(true)
        return
      }
      setSaving(true)
      setFailed(false)
      try {
        await addEntry({ date, categoryId: selectedCategory, food, servings })
        navigate(backTo, { replace: true })
      } catch {
        setFailed(true)
        setSaving(false)
      }
    }

    return (
      <Page title={food.name} backTo={listPath}>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 pb-4">
          <EntryFields
            nutrition={food}
            amount={text}
            onAmountChange={(value) => setAmount({ foodId: food.id, text: value })}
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
          <Button variant="secondary" onClick={() => navigate(listPath)} className="min-h-12">
            {t('entry.chooseOther')}
          </Button>
        </form>
      </Page>
    )
  }

  const searching = query.trim() !== ''
  const visible = foods.filter((f) => matchesFood(f, query))
  const showRecent = !searching && recent.length > 0
  const showTemplates = !searching && templates.length > 0

  return (
    <Page
      title={t('entry.addTitle')}
      backTo={backTo}
      action={
        <Link
          to={`/nutrition/foods/new?returnTo=${encodeURIComponent(listPath)}`}
          className="inline-flex min-h-11 shrink-0 items-center rounded-control bg-accent px-4 font-semibold text-accent-fg"
        >
          + {t('foods.new')}
        </Link>
      }
    >
      <input
        type="search"
        aria-label={t('foods.search')}
        placeholder={t('foods.search')}
        className={inputClass}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {showTemplates && (
        <section className="appear flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-secondary">{t('templates.title')}</h2>
          <Card className="p-0!">
            <ul className="divide-y divide-border">
              {templates.map((template) => (
                <li key={template.id}>
                  <FoodRow
                    name={template.name}
                    detail={foodCountLabel(template.items.length)}
                    calories={formatKcal(rowsTotals(templateRows(template.items, foods)).calories)}
                    onClick={() => navigate(templateUsePath(template.id, date, selectedCategory))}
                  />
                </li>
              ))}
            </ul>
          </Card>
        </section>
      )}
      {showRecent && (
        <section className="appear flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-secondary">{t('entry.recent')}</h2>
          <Card className="p-0!">
            <ul className="divide-y divide-border">
              {recent.map(({ food: item, servings }) => (
                <li key={item.id}>
                  <FoodRow
                    name={item.name}
                    detail={entryAmountLabel(servings, item)}
                    calories={formatKcal(entryTotals({ servings, snapshot: item }).calories)}
                    onClick={() => choose(item, servings)}
                  />
                </li>
              ))}
            </ul>
          </Card>
        </section>
      )}
      {visible.length === 0 ? (
        <p className="text-center text-secondary">{t('foods.noMatch')}</p>
      ) : (
        <section className="flex flex-col gap-2">
          {(showRecent || showTemplates) && <h2 className="text-sm font-semibold text-secondary">{t('entry.allFoods')}</h2>}
          <Card className="p-0!">
            <ul className="divide-y divide-border">
              {visible.map((item) => (
                <li key={item.id}>
                  <FoodRow
                    name={item.name}
                    detail={`${formatAmount(item.servingSize)} ${item.servingUnit}`}
                    builtIn={item.builtIn}
                    calories={`${formatAmount(item.calories)} kcal`}
                    onClick={() => choose(item)}
                  />
                </li>
              ))}
            </ul>
          </Card>
        </section>
      )}
      <p className="text-xs text-secondary">{t('foods.builtInSource')}</p>
    </Page>
  )
}

function FoodRow({
  name,
  detail,
  calories,
  builtIn = false,
  onClick,
}: {
  name: string
  detail: string
  calories: string
  builtIn?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2 text-left"
    >
      <span className="min-w-0">
        <span className="block truncate font-semibold">{name}</span>
        <span className="block text-sm text-secondary">
          {detail}
          {builtIn && (
            <span className="ml-2 rounded-full border border-border px-1.5 py-0.5 text-xs">{t('foods.builtIn')}</span>
          )}
        </span>
      </span>
      <span className="shrink-0 font-semibold">{calories}</span>
    </button>
  )
}
