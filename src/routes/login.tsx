/**
 * routes/login.tsx → /login
 *
 * Route is defined by the filename. No registration needed.
 * beforeLoad guard redirects authenticated users away from login.
 */

import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useAuthStore, selectIsAuthenticated } from '@/stores/authStore'
import LoginPage from '@/components/LoginPage'

export const Route = createFileRoute('/login')({
  // Route-level guard — runs before component mounts
  // In Redux world this would be saga watcher + HOC or middleware
  beforeLoad: () => {
    const isAuthenticated = selectIsAuthenticated(useAuthStore.getState())
    if (isAuthenticated) {
      throw redirect({ to: '/dashboard' })
    }
  },
  component: LoginRoute,
})

function LoginRoute() {
  const navigate = useNavigate()

  const handleLoginSuccess = () => {
    navigate({ to: '/dashboard' })
  }

  return <LoginPage onSuccess={handleLoginSuccess} />
}
