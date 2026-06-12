import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore, selectIsAuthenticated } from '@/stores/authStore'

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    const isAuthenticated = selectIsAuthenticated(useAuthStore.getState())
    throw redirect({ to: isAuthenticated ? '/dashboard' : '/login' })
  },
  component: () => null,
})
