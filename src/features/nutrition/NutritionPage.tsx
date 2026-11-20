import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { ProgressBar, ProgressRing } from '../../components/ui/ProgressRing.tsx'
import { db } from '../../db/db.ts'
import { listEntriesForDate } from '../../db/foodEntries.ts'
import { listActiveCategories } from '../../db/mealCategories.ts'
import { ensureInitialTarget, getTargetForDate } from '../../db/nutritionTargets.ts'
import type { FoodEntry, MealCategory } from '../../db/types.ts'
import { entryTotals, sumTotals } from '../../domain/dailyTotals.ts'
import { calculateCarbGrams } from '../../domain/nutrition.ts'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { todayString } from '../../lib/date.ts'
import { addDays, parseLocalDate, resolveDateParam } from '../../lib/dateNav.ts'
import { formatAmount } from '../../lib/number.ts'

const LINKS: { to: string; title: MessageKey; description: MessageKey }[] = [
  { to: '/nutrition/targets', title: 'nutrition.targets', description: 'nutrition.targetsDescription' },
  { to: '/nutrition/foods', title: 'nutrition.myFoods', description: 'nutrition.myFoodsDescription' },
  {
    to: '/nutrition/categories',
    title: 'nutrition.categories',
    description: 'nutrition.categoriesDescription',
  },
]

function dateLabel(date: string, today: string): string {
  if (date === today) return t('nutrition.today')
  if (date === addDays(today, -1)) return t('nutrition.yesterday')
  return parseLocalDate(date).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

const kcal = (value: number) => `${Math.round(value)} kcal`

export function NutritionPage() {
  const [params, setParams] = useSearchParams()
  const today = todayString()
  const date = resolveDateParam(params.get('date'), today)

  useEffect(() => {
    void ensureInitialTarget(today)
  }, [today])

  const data = useLiveQuery(async () => {
    const [entries, active, target] = await Promise.all([
      listEntriesForDate(date),
      listActiveCategories(),
      getTargetForDate(date),
    ])
    // Deleted categories still show when this day has entries in them.
    const activeIds = new Set(active.map((c) => c.id))
    const missingIds = [...new Set(entries.map((e) => e.categoryId))].filter((id) => !activeIds.has(id))
    const deleted = (await db.mealCategories.bulkGet(missingIds)).filter(
      (c): c is MealCategory => c !== undefined,
    )
    return { entries, categories: [...active, ...deleted], target }
  }, [date])

  if (data === undefined) return null
  const { entries, categories, target } = data
  const totals = sumTotals(entries)
  const carbTarget = target
    ? calculateCarbGrams({
        calorieTarget: target.calorieTarget,
        proteinGrams: target.proteinGrams,
        fatGrams: target.fatGrams,
      }).carbGrams
    : 0

  function goTo(next: string) {
    setParams(next === today ? {} : { date: next }, { replace: true })
  }

  const remaining = target ? target.calorieTarget - totals.calories : 0
  const macros: { label: MessageKey; value: number; max: number }[] = [
    { label: 'nutrition.protein', value: totals.protein, max: target?.proteinGrams ?? 0 },
    { label: 'nutrition.carbs', value: totals.carbs, max: carbTarget },
    { label: 'nutrition.fat', value: totals.fat, max: target?.fatGrams ?? 0 },
  ]

  return (
    <Page title={t('nutrition.title')}>
      <div className="flex items-center justify-between rounded-control border border-border bg-surface">
        <button
          type="button"
          aria-label={t('nutrition.previousDay')}
          onClick={() => goTo(addDays(date, -1))}
          className="flex size-11 items-center justify-center text-xl"
        >
          ‹
        </button>
        <span className="font-semibold">{dateLabel(date, today)}</span>
        <button
          type="button"
          aria-label={t('nutrition.nextDay')}
          disabled={date >= today}
          onClick={() => goTo(addDays(date, 1))}
          className="flex size-11 items-center justify-center text-xl disabled:opacity-30"
        >
          ›
        </button>
      </div>

      <Card className="flex flex-col gap-4">
        {target ? (
          <div className="flex items-center gap-4">
            <ProgressRing value={totals.calories} max={target.calorieTarget}>
              <span className="text-xl font-bold">{Math.round(Math.abs(remaining))}</span>
              <span className="text-xs text-secondary">
                {remaining >= 0 ? t('nutrition.kcalLeft') : t('nutrition.kcalOver')}
              </span>
            </ProgressRing>
            <dl className="flex flex-col gap-1 text-sm">
              <div>
                <dt className="text-secondary">{t('nutrition.eaten')}</dt>
                <dd className="font-semibold">{kcal(totals.calories)}</dd>
              </div>
              <div>
                <dt className="text-secondary">{t('nutrition.target')}</dt>
                <dd className="font-semibold">{kcal(target.calorieTarget)}</dd>
              </div>
            </dl>
          </div>
        ) : (
          <div>
            <p className="font-semibold">{kcal(totals.calories)}</p>
            <p className="text-sm text-secondary">{t('nutrition.noTarget')}</p>
          </div>
        )}
        <div className="flex flex-col gap-3">
          {macros.map((macro) => (
            <div key={macro.label} className="flex flex-col gap-1">
              <div className="flex justify-between text-sm">
                <span className="text-secondary">{t(macro.label)}</span>
                <span className="font-semibold">
                  {formatAmount(macro.value)}
                  {target ? ` / ${Math.round(macro.max)}` : ''} g
                </span>
              </div>
              {target && <ProgressBar value={macro.value} max={macro.max} />}
            </div>
          ))}
        </div>
      </Card>

      {categories.map((category) => (
        <CategorySection
          key={category.id}
          category={category}
          entries={entries.filter((e) => e.categoryId === category.id)}
          date={date}
        />
      ))}

      <Card className="p-0!">
        <ul className="divide-y divide-border">
          {LINKS.map((link) => (
            <li key={link.to}>
              <Link to={link.to} className="flex min-h-14 items-center justify-between gap-3 px-4 py-2">
                <span>
                  <span className="block font-semibold">{t(link.title)}</span>
                  <span className="block text-sm text-secondary">{t(link.description)}</span>
                </span>
                <span aria-hidden="true" className="text-xl text-secondary">
                  ›
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </Page>
  )
}

function CategorySection({
  category,
  entries,
  date,
}: {
  category: MealCategory
  entries: FoodEntry[]
  date: string
}) {
  const subtotal = sumTotals(entries).calories
  const deleted = category.deletedAt !== null
  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="font-semibold">
          {category.name}
          <span className="ml-2 text-sm font-normal text-secondary">{kcal(subtotal)}</span>
        </h2>
        {!deleted && (
          <Link
            to={`/nutrition/add?date=${date}&category=${category.id}`}
            aria-label={`${t('nutrition.addTo')} ${category.name}`}
            className="inline-flex min-h-11 items-center rounded-control px-3 font-semibold text-accent-ink"
          >
            + {t('nutrition.add')}
          </Link>
        )}
      </div>
      {entries.length > 0 && (
        <Card className="p-0!">
          <ul className="divide-y divide-border">
            {entries.map((entry) => (
              <li key={entry.id}>
                <Link
                  to={`/nutrition/entries/${entry.id}`}
                  className="flex min-h-14 items-center justify-between gap-3 px-4 py-2"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{entry.snapshot.foodName}</span>
                    <span className="block text-sm text-secondary">
                      {formatAmount(entry.servings)} × {formatAmount(entry.snapshot.servingSize)}{' '}
                      {entry.snapshot.servingUnit}
                    </span>
                  </span>
                  <span className="shrink-0 font-semibold">{kcal(entryTotals(entry).calories)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </section>
  )
}
