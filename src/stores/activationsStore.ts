import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { initialAsyncSlice, type AsyncSlice } from './types'

export type ActivationStatus = 'pending' | 'active' | 'paused' | 'completed'
export type ActivationFilter = 'all' | ActivationStatus

export interface Activation {
  id: string
  name: string
  channel: string
  spend: number
  status: ActivationStatus
  agent: string
  startedAt: string
}

interface ActivationsState extends AsyncSlice {
  activations: Activation[]
  filter: ActivationFilter

  fetchActivations: () => Promise<void>
  setFilter: (filter: ActivationFilter) => void
  approveActivation: (id: string) => Promise<void>
  clearError: () => void
}

const mockFetchActivations = async (): Promise<Activation[]> => {
  await new Promise(resolve => setTimeout(resolve, 900))
  return [
    { id: 'act-1', name: 'Meta Retargeting Wave 2', channel: 'Meta', spend: 45000, status: 'pending', agent: 'MediaAgent', startedAt: '12m ago' },
    { id: 'act-2', name: 'CTV Prime Time', channel: 'CTV', spend: 120000, status: 'active', agent: 'MediaAgent', startedAt: '3h ago' },
    { id: 'act-3', name: 'Search Brand Defense', channel: 'Search', spend: 22000, status: 'active', agent: 'PriceBot', startedAt: '1d ago' },
    { id: 'act-4', name: 'Email Win-back', channel: 'Email', spend: 8000, status: 'paused', agent: 'PromoBot', startedAt: '2d ago' },
    { id: 'act-5', name: 'YouTube Awareness', channel: 'YouTube', spend: 67000, status: 'completed', agent: 'AttributionAI', startedAt: '5d ago' },
  ]
}

export const useActivationsStore = create<ActivationsState>()(
  devtools(
    (set, get) => ({
      ...initialAsyncSlice(),
      activations: [],
      filter: 'all',

      fetchActivations: async () => {
        set({ isLoading: true, error: null })
        try {
          const activations = await mockFetchActivations()
          set({ activations, isLoading: false })
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : 'Failed to load activations',
            isLoading: false,
          })
        }
      },

      setFilter: (filter) => set({ filter }),

      approveActivation: async (id) => {
        const activation = get().activations.find(a => a.id === id)
        if (!activation || activation.status !== 'pending') return

        set({ isLoading: true, error: null })
        try {
          await new Promise(resolve => setTimeout(resolve, 500))
          set(state => ({
            activations: state.activations.map(a =>
              a.id === id ? { ...a, status: 'active' as const } : a
            ),
            isLoading: false,
          }))
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : 'Failed to approve activation',
            isLoading: false,
          })
        }
      },

      clearError: () => set({ error: null }),
    }),
    { name: 'ActivationsStore' }
  )
)

export const selectFilteredActivations = (state: ActivationsState) =>
  state.filter === 'all'
    ? state.activations
    : state.activations.filter(a => a.status === state.filter)
