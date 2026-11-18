import { Link } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { t } from '../../i18n/index.ts'

export function NutritionPage() {
  return (
    <Page title={t('nutrition.title')}>
      <EmptyState
        title={t('nutrition.emptyTitle')}
        description={t('nutrition.emptyDescription')}
      />
      <Link to="/nutrition/foods">
        <Card className="flex min-h-14 items-center justify-between">
          <span>
            <span className="block font-semibold">{t('nutrition.myFoods')}</span>
            <span className="block text-sm text-secondary">{t('nutrition.myFoodsDescription')}</span>
          </span>
          <span aria-hidden="true" className="text-xl text-secondary">›</span>
        </Card>
      </Link>
    </Page>
  )
}
