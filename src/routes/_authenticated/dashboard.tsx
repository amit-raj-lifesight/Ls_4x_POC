/**
 * routes/_authenticated/dashboard.tsx — Dashboard segment layout
 *
 * Nested routes live under dashboard/:
 *   index.tsx       → /dashboard
 *   planner.tsx     → /dashboard/planner
 *   activations.tsx → /dashboard/activations
 *
 * Adding a route = add a file + nav entry. No central registry.
 */

import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/dashboard')({
  component: () => <Outlet />,
})
