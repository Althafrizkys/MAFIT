import { Page } from '../../components/layout/Page.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { t } from '../../i18n/index.ts'

export function TrainingPage() {
  return (
    <Page title={t('training.title')}>
      <EmptyState
        title={t('training.emptyTitle')}
        description={t('training.emptyDescription')}
      />
    </Page>
  )
}
