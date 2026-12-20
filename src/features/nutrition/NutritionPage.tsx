import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { db } from '../../db/db.ts'
import { listEntriesForDate } from '../../db/foodEntries.ts'
import { listActiveCategories } from '../../db/mealCategories.ts'
import { ensureInitialTarget, getTargetForDate } from '../../db/nutritionTargets.ts'
import type { FoodEntry, MealCategory } from '../../db/types.ts'
import { entryTotals, sumTotals } from '../../domain/dailyTotals.ts'
import { dateLocale, t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { todayString } from '../../lib/date.ts'
import { addDays, parseLocalDate, resolveDateParam } from '../../lib/dateNav.ts'
import { formatKcal } from '../../lib/number.ts'
import { useSlideOnChange } from '../../lib/useSlideOnChange.ts'
import { entryAmountLabel } from './entryForm.ts'
import { CaloriesChart } from './CaloriesChart.tsx'
import { NutritionSummary } from './NutritionSummary.tsx'
import { templateNewPath } from './templateRows.ts'

const LINKS: { to: string; title: MessageKey; description: MessageKey }[] = [
  { to: '/nutrition/targets', title: 'nutrition.targets', description: 'nutrition.targetsDescription' },
  { to: '/nutrition/foods', title: 'nutrition.myFoods', description: 'nutrition.myFoodsDescription' },
  { to: '/nutrition/templates', title: 'templates.title', description: 'templates.description' },
  {
    to: '/nutrition/categories',
    title: 'nutrition.categories',
    description: 'nutrition.categoriesDescription',
  },
]

function dateLabel(date: string, today: string): string {
  if (date === today) return t('nutrition.today')
  if (date === addDays(today, -1)) return t('nutrition.yesterday')
  return parseLocalDate(date).toLocaleDateString(dateLocale(), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}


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
    return { date, entries, categories: [...active, ...deleted], target }
  }, [date])

  // Another day slides in once its data is here (the old day shows until then).
  const dayRef = useRef<HTMLDivElement>(null)
  useSlideOnChange(dayRef, data?.date)

  if (data === undefined) return null
  const { entries, categories, target } = data
  const totals = sumTotals(entries)

  function goTo(next: string) {
    setParams(next === today ? {} : { date: next }, { replace: true })
  }

  return (
    <Page title={t('nutrition.title')}>
      <div className="flex gap-2">
        <div className="flex flex-1 items-center justify-between glass rounded-control">
          <button
            type="button"
            aria-label={t('nutrition.previousDay')}
            onClick={() => goTo(addDays(date, -1))}
            className="flex size-11 items-center justify-center text-xl"
          >
            ‹
          </button>
          {/* Tapping the date opens the system date picker (batch 2, Q3). */}
          <label className="relative flex min-h-11 flex-1 items-center justify-center">
            <span aria-hidden="true" className="font-semibold">
              {dateLabel(date, today)}
            </span>
            <input
              type="date"
              value={date}
              max={today}
              aria-label={`${t('nutrition.pickDate')}: ${dateLabel(date, today)}`}
              onClick={(e) => e.currentTarget.showPicker?.()}
              onChange={(e) => {
                const picked = e.target.value
                if (picked) goTo(picked > today ? today : picked)
              }}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
          </label>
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
        {date !== today && (
          <button
            type="button"
            onClick={() => goTo(today)}
            className="appear min-h-11 shrink-0 glass rounded-control px-3 font-semibold"
          >
            {t('nutrition.today')}
          </button>
        )}
      </div>

      <div ref={dayRef} className="flex flex-col gap-4">
        <Card className="flex flex-col gap-4">
          <NutritionSummary totals={totals} target={target} />
        </Card>

        {categories.map((category) => (
          <CategorySection
            key={category.id}
            category={category}
            entries={entries.filter((e) => e.categoryId === category.id)}
            date={date}
          />
        ))}
      </div>

      <CaloriesChart />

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
          <span className="ml-2 text-sm font-normal text-secondary">{formatKcal(subtotal)}</span>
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
                      {entryAmountLabel(entry.servings, entry.snapshot)}
                    </span>
                  </span>
                  <span className="shrink-0 font-semibold">{formatKcal(entryTotals(entry).calories)}</span>
                </Link>
              </li>
            ))}
            <li>
              <Link
                to={templateNewPath(date, category.id)}
                aria-label={`${t('templates.saveAs')}: ${category.name}`}
                className="flex min-h-11 items-center px-4 text-sm font-semibold text-accent-ink"
              >
                {t('templates.saveAs')}
              </Link>
            </li>
          </ul>
        </Card>
      )}
    </section>
  )
}
