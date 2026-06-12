# Lifesight — React SPA Starter

> Built with **Vite** · **TanStack Router** · **Zustand** · **TypeScript**

---

## Stack Decision

| Concern | This Project | Redux Way | Why We Win |
|---|---|---|---|
| **State** | Zustand ~3KB | Redux + RTK ~15KB | 5x smaller, zero boilerplate |
| **Async** | Plain `async/await` | Redux Saga generators | No generators, no watchers, no effects |
| **Routing** | TanStack Router (file-based) | React Router + manual config | Type-safe, auto code-split |
| **Auth guard** | `beforeLoad` + folder structure | `<PrivateRoute>` HOC | File location = protection scope |

---

## Structure

```
src/
├── routes/                       ← FILE-BASED ROUTING
│   ├── __root.tsx                → App shell
│   ├── index.tsx                 → / redirect
│   ├── login.tsx                 → /login (public)
│   ├── _authenticated.tsx        → Auth guard layout
│   └── _authenticated/
│       └── dashboard.tsx         → /dashboard (protected)
├── stores/
│   └── authStore.ts              ← Replaces: reducer + saga + slice + store
└── components/
    ├── LoginPage.tsx
    ├── DashboardLayout.tsx
    └── DashboardPage.tsx
```

---

## Why Zustand > Redux Saga

Redux needs 4+ files. Zustand needs 1:

```typescript
export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  login: async (email, password) => {   // just async/await
    set({ isLoading: true })
    const user = await api.login(email, password)
    set({ user })
  }
}))
```

No action types. No dispatch. No generators. No `put()`/`call()`. No `rootSaga`.

---

## Why File-Based Routing Wins

Drop a file → get a route. Nest under `_authenticated/` → it's protected.

```
_authenticated.tsx               ← ONE guard for everything inside
_authenticated/
  dashboard.tsx                  ← protected (zero extra code)
  settings.tsx                   ← protected (zero extra code)
```

Auto-benefits: code splitting, type-safe `<Link to>`, devtools, prefetching.

---

## Run

```bash
npm install && npm run dev
```

Login: any email + password (6+ chars). Mock auth, 1.2s delay.
