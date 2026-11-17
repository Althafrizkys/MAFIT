import { Page } from '../../components/layout/Page.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'

export function HomePage() {
  return (
    <Page title="Home">
      <EmptyState
        title="Your dashboard will appear here"
        description="Calories, today's workout and your latest weight arrive in Phase 3."
      />
    </Page>
  )
}
