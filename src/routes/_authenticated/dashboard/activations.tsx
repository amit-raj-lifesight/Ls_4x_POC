import { createFileRoute } from '@tanstack/react-router'
import ActivationsPage from '@/components/ActivationsPage'
import { useActivationsStore } from '@/stores/activationsStore'

export const Route = createFileRoute('/_authenticated/dashboard/activations')({
  loader: async () => {
    const { activations, isLoading, fetchActivations } = useActivationsStore.getState()
    if (activations.length === 0 && !isLoading) {
      await fetchActivations()
    }
  },
  component: ActivationsPage,
})
