/**
 * __root.tsx — Root Route
 *
 * FILE-BASED ROUTING (TanStack Router):
 * ──────────────────────────────────────
 * This file is automatically discovered by the Vite plugin.
 * No manual route registration. No central routes config file.
 * Each file in /routes/ IS a route. Nested folders = nested routes.
 *
 * Compare to React Router v6 + Redux:
 *   • createBrowserRouter([...]) in a separate config file
 *   • Manual imports of every page component
 *   • loader functions duplicated or wired through Redux Saga
 *
 * Here: drop a file, get a route. Type-safe by default.
 */

import { createRootRoute, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/router-devtools'

export const Route = createRootRoute({
  component: () => (
    <>
      <Outlet />
      {import.meta.env.DEV && <TanStackRouterDevtools />}
    </>
  ),
})
