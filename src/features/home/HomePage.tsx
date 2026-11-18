import { Page } from '../../components/layout/Page.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { t } from '../../i18n/index.ts'

export function HomePage() {
  return (
    <Page title={t('home.title')}>
      <EmptyState
        title={t('home.emptyTitle')}
        description={t('home.emptyDescription')}
      />
    </Page>
  )
}
