import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { foodCatalog } from '../../data/foodCatalog.ts'
import { listActiveFoods } from '../../db/foods.ts'
import { listTemplates } from '../../db/mealTemplates.ts'
import { getLocale, t } from '../../i18n/index.ts'
import { formatKcal } from '../../lib/number.ts'
import { foodCountLabel, rowsTotals, templateRows } from './templateRows.ts'

export function TemplatesPage() {
  const data = useLiveQuery(async () => {
    const [templates, ownFoods] = await Promise.all([listTemplates(), listActiveFoods()])
    return { templates, foods: foodCatalog(ownFoods, getLocale()) }
  })
  if (data === undefined) return null
  const { templates, foods } = data

  return (
    <Page title={t('templates.title')} backTo="/nutrition">
      {templates.length === 0 ? (
        <EmptyState title={t('templates.emptyTitle')} description={t('templates.emptyDescription')} />
      ) : (
        <>
          <Card className="p-0!">
            <ul className="divide-y divide-border">
              {templates.map((template) => (
                <li key={template.id}>
                  <Link
                    to={`/nutrition/templates/${template.id}`}
                    className="flex min-h-14 items-center justify-between gap-3 px-4 py-2"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{template.name}</span>
                      <span className="block text-sm text-secondary">{foodCountLabel(template.items.length)}</span>
                    </span>
                    <span className="shrink-0 font-semibold">
                      {formatKcal(rowsTotals(templateRows(template.items, foods)).calories)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
          <p className="text-sm text-secondary">{t('templates.howTo')}</p>
        </>
      )}
    </Page>
  )
}
