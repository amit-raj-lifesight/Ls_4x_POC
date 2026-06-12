import { createFileRoute } from '@tanstack/react-router'
import AttributionPage from '@/components/AttributionPage'

export const Route = createFileRoute('/_authenticated/attribution')({
  component: AttributionPage,
})
