import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { MotionList } from '../../components/ui/MotionList.tsx'
import { listActiveCategories, moveCategory } from '../../db/mealCategories.ts'
import { t } from '../../i18n/index.ts'

const moveButton =
  'flex size-11 items-center justify-center rounded-control text-lg text-secondary disabled:opacity-30'

export function CategoriesPage() {
  const categories = useLiveQuery(listActiveCategories)
  if (categories === undefined) return null

  return (
    <Page
      title={t('categories.title')}
      backTo="/nutrition"
      action={
        <Link
          to="/nutrition/categories/new"
          className="inline-flex min-h-11 items-center rounded-control bg-accent px-4 font-semibold text-accent-fg"
        >
          + {t('categories.new')}
        </Link>
      }
    >
      {categories.length === 0 ? (
        <EmptyState title={t('categories.emptyTitle')} description={t('categories.emptyDescription')} />
      ) : (
        <Card className="p-0!">
          <MotionList as="ul" className="divide-y divide-border">
            {categories.map((category, index) => (
              <li key={category.id} className="flex items-center gap-1 pr-2">
                <Link
                  to={`/nutrition/categories/${category.id}`}
                  className="flex min-h-14 min-w-0 flex-1 flex-col justify-center px-4 py-2"
                >
                  <span className="truncate font-semibold">{category.name}</span>
                  {category.time && (
                    <span className="text-sm text-secondary">{category.time}</span>
                  )}
                </Link>
                <button
                  type="button"
                  aria-label={`${t('categories.moveUp')}: ${category.name}`}
                  disabled={index === 0}
                  onClick={() => void moveCategory(category.id, -1)}
                  className={moveButton}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`${t('categories.moveDown')}: ${category.name}`}
                  disabled={index === categories.length - 1}
                  onClick={() => void moveCategory(category.id, 1)}
                  className={moveButton}
                >
                  ↓
                </button>
              </li>
            ))}
          </MotionList>
        </Card>
      )}
    </Page>
  )
}
