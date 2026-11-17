import { Page } from '../../components/layout/Page.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'

export function TrainingPage() {
  return (
    <Page title="Training">
      <EmptyState
        title="No workouts yet"
        description="Routines, workout sessions and the exercise library arrive in Phase 2."
      />
    </Page>
  )
}
