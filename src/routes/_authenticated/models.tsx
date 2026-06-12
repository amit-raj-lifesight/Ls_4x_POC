import { createFileRoute } from '@tanstack/react-router'
import ModelsPage from '@/components/ModelsPage'
import { queryClient } from '@/lib/queryClient'
import { modelsListQueryOptions } from '@/queries/models'

export const Route = createFileRoute('/_authenticated/models')({
  loader: () => queryClient.ensureQueryData(modelsListQueryOptions()),
  component: ModelsPage,
})
