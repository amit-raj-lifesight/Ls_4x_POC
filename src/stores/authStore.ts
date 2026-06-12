/**
 * Auth Store — Zustand
 *
 * WHY ZUSTAND OVER REDUX + REDUX SAGA:
 * ─────────────────────────────────────
 * Redux approach would require:
 *   • authReducer.ts      (actions, reducers, selectors)
 *   • authSaga.ts         (watchers, workers, effects)
 *   • store.ts            (combineReducers, sagaMiddleware, configureStore)
 *   • authSlice.ts        (RTK boilerplate)
 *
 * Zustand replaces ALL of that with this single file.
 * No boilerplate. No middleware. No generators. Just state + actions.
 *
 * Async side effects are plain async functions — no sagas, no thunks.
 * Bundle size: Zustand ~3KB vs Redux + Redux Saga ~25KB+
 */

import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

export interface User {
  id: string
  email: string
  name: string
  role: 'admin' | 'viewer'
  workspace: string
}

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  error: string | null

  // Actions — colocated with state (impossible in Redux without extra files)
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  clearError: () => void
}

// Simulated API call — in real app, replace with fetch/axios
const mockLogin = async (email: string, password: string): Promise<{ user: User; token: string }> => {
  await new Promise(resolve => setTimeout(resolve, 1200))

  if (password.length < 6) {
    throw new Error('Invalid credentials')
  }

  return {
    token: 'mock-jwt-token-' + Date.now(),
    user: {
      id: '1',
      email,
      name: email.split('@')[0].replace('.', ' ').replace(/\b\w/g, c => c.toUpperCase()),
      role: 'admin',
      workspace: 'Lifesight',
    },
  }
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        user: null,
        token: null,
        isLoading: false,
        error: null,

        login: async (email, password) => {
          set({ isLoading: true, error: null })
          try {
            const { user, token } = await mockLogin(email, password)
            set({ user, token, isLoading: false })
          } catch (err) {
            set({
              error: err instanceof Error ? err.message : 'Login failed',
              isLoading: false,
            })
          }
        },

        logout: () => {
          set({ user: null, token: null, error: null })
        },

        clearError: () => set({ error: null }),
      }),
      {
        name: 'lifesight-auth',
        // Only persist token + user, not loading/error states
        partialize: (state) => ({ user: state.user, token: state.token }),
      }
    ),
    { name: 'AuthStore' }
  )
)

// Selectors — simple derived values, no reselect needed
export const selectIsAuthenticated = (state: AuthState) => !!state.token && !!state.user
export const selectUser = (state: AuthState) => state.user
