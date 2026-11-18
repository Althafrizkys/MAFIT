import { Page } from '../../components/layout/Page.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { t } from '../../i18n/index.ts'

export function ProgressPage() {
  return (
    <Page title={t('progress.title')}>
      <EmptyState
        title={t('progress.emptyTitle')}
        description={t('progress.emptyDescription')}
      />
    </Page>
  )
}
