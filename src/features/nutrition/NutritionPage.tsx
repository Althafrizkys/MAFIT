import { Page } from '../../components/layout/Page.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'

export function NutritionPage() {
  return (
    <Page title="Nutrition">
      <EmptyState
        title="Nothing logged yet"
        description="Food tracking and the food database arrive in Phase 1."
      />
    </Page>
  )
}
