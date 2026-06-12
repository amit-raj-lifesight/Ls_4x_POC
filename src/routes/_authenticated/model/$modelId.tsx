import { createFileRoute } from '@tanstack/react-router'
import ModelDetailPage from '@/components/ModelDetailPage'

export const Route = createFileRoute('/_authenticated/model/$modelId')({
  preload: false,
  component: ModelDetailRoute,
})

function ModelDetailRoute() {
  const { modelId } = Route.useParams()
  return <ModelDetailPage modelId={modelId} />
}
