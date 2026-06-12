/**
 * routes/_authenticated.tsx — Layout Route (Pathless)
 *
 * The underscore prefix makes this a "layout route" — it wraps child
 * routes without adding a path segment.
 *
 * FILE-BASED ROUTING BENEFIT:
 * ───────────────────────────
 * All routes inside _authenticated/ are automatically protected.
 * No PrivateRoute component wrappers. No HOCs. No Redux middleware.
 * Auth check happens once here via beforeLoad, propagates to all children.
 *
 * Folder structure communicates protection:
 *   routes/
 *     _authenticated/        ← everything here needs auth
 *       dashboard.tsx        → /dashboard (protected)
 *       settings.tsx         → /settings (protected)
 *     login.tsx              → /login (public)
 */

import { createFileRoute, redirect, Outlet } from '@tanstack/react-router'
import { useAuthStore, selectIsAuthenticated } from '@/stores/authStore'
import DashboardLayout from '@/components/DashboardLayout'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: () => {
    const isAuthenticated = selectIsAuthenticated(useAuthStore.getState())
    if (!isAuthenticated) {
      throw redirect({ to: '/login' })
    }
  },
  component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
  return (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  )
}
