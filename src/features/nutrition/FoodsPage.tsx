import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { inputClass } from '../../components/ui/Field.tsx'
import { listActiveFoods } from '../../db/foods.ts'
import { t } from '../../i18n/index.ts'
import { formatAmount } from '../../lib/number.ts'

export function FoodsPage() {
  const foods = useLiveQuery(listActiveFoods)
  const [query, setQuery] = useState('')

  if (foods === undefined) return null

  const needle = query.trim().toLowerCase()
  const visible = needle ? foods.filter((f) => f.name.toLowerCase().includes(needle)) : foods

  return (
    <Page
      title={t('foods.title')}
      backTo="/nutrition"
      action={
        <Link
          to="/nutrition/foods/new"
          className="inline-flex min-h-11 items-center rounded-control bg-accent px-4 font-semibold text-accent-fg"
        >
          + {t('foods.new')}
        </Link>
      }
    >
      {foods.length === 0 ? (
        <EmptyState title={t('foods.emptyTitle')} description={t('foods.emptyDescription')} />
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
                {visible.map((food) => (
                  <li key={food.id}>
                    <Link
                      to={`/nutrition/foods/${food.id}`}
                      className="flex min-h-14 items-center justify-between gap-3 px-4 py-2"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">{food.name}</span>
                        <span className="block text-sm text-secondary">
                          {formatAmount(food.servingSize)} {food.servingUnit} · P{' '}
                          {formatAmount(food.protein)} g · C {formatAmount(food.carbs)} g · F{' '}
                          {formatAmount(food.fat)} g
                        </span>
                      </span>
                      <span className="shrink-0 font-semibold">
                        {formatAmount(food.calories)} kcal
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      )}
    </Page>
  )
}
