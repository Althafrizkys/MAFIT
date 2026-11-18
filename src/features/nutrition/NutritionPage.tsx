import { Page } from '../../components/layout/Page.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { t } from '../../i18n/index.ts'

export function NutritionPage() {
  return (
    <Page title={t('nutrition.title')}>
      <EmptyState
        title={t('nutrition.emptyTitle')}
        description={t('nutrition.emptyDescription')}
      />
    </Page>
  )
}
