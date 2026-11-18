import { Link } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'

const LINKS: { to: string; title: MessageKey; description: MessageKey }[] = [
  { to: '/nutrition/foods', title: 'nutrition.myFoods', description: 'nutrition.myFoodsDescription' },
  {
    to: '/nutrition/categories',
    title: 'nutrition.categories',
    description: 'nutrition.categoriesDescription',
  },
]

export function NutritionPage() {
  return (
    <Page title={t('nutrition.title')}>
      <EmptyState
        title={t('nutrition.emptyTitle')}
        description={t('nutrition.emptyDescription')}
      />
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
