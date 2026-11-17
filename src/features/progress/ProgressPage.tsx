import { Page } from '../../components/layout/Page.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'

export function ProgressPage() {
  return (
    <Page title="Progress">
      <EmptyState
        title="No measurements yet"
        description="Body weight logging arrives in Phase 3, analytics in Phase 4."
      />
    </Page>
  )
}
