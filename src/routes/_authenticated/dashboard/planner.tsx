/**
 * Route-level data loading via loader — no saga, no useEffect in the page.
 * Store is prefetched before the component mounts.
 */

import { createFileRoute } from '@tanstack/react-router'
import PlannerPage from '@/components/PlannerPage'
import { usePlannerStore } from '@/stores/plannerStore'

export const Route = createFileRoute('/_authenticated/dashboard/planner')({
  loader: async () => {
    const { scenarios, isLoading, fetchScenarios } = usePlannerStore.getState()
    if (scenarios.length === 0 && !isLoading) {
      await fetchScenarios()
    }
  },
  component: PlannerPage,
})
