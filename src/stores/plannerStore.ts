import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { initialAsyncSlice, type AsyncSlice } from './types'

export interface Scenario {
  id: string
  name: string
  budget: number
  channels: string[]
  status: 'draft' | 'ready' | 'archived'
  updatedAt: string
}

interface PlannerState extends AsyncSlice {
  scenarios: Scenario[]
  selectedScenarioId: string | null

  fetchScenarios: () => Promise<void>
  selectScenario: (id: string | null) => void
  createScenario: (name: string) => Promise<void>
  clearError: () => void
}

const mockFetchScenarios = async (): Promise<Scenario[]> => {
  await new Promise(resolve => setTimeout(resolve, 800))
  return [
    { id: 'sc-1', name: 'Q3 CTV Push', budget: 420000, channels: ['CTV', 'Meta'], status: 'ready', updatedAt: '2h ago' },
    { id: 'sc-2', name: 'Holiday Bundle', budget: 180000, channels: ['Search', 'Email'], status: 'draft', updatedAt: '1d ago' },
    { id: 'sc-3', name: 'Brand Lift Test', budget: 95000, channels: ['YouTube', 'Display'], status: 'archived', updatedAt: '5d ago' },
  ]
}

export const usePlannerStore = create<PlannerState>()(
  devtools(
    (set, get) => ({
      ...initialAsyncSlice(),
      scenarios: [],
      selectedScenarioId: null,

      fetchScenarios: async () => {
        set({ isLoading: true, error: null })
        try {
          const scenarios = await mockFetchScenarios()
          const selectedScenarioId = get().selectedScenarioId ?? scenarios[0]?.id ?? null
          set({ scenarios, selectedScenarioId, isLoading: false })
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : 'Failed to load scenarios',
            isLoading: false,
          })
        }
      },

      selectScenario: (id) => set({ selectedScenarioId: id }),

      createScenario: async (name) => {
        set({ isLoading: true, error: null })
        try {
          await new Promise(resolve => setTimeout(resolve, 600))
          const scenario: Scenario = {
            id: `sc-${Date.now()}`,
            name,
            budget: 50000,
            channels: ['Meta'],
            status: 'draft',
            updatedAt: 'just now',
          }
          set(state => ({
            scenarios: [scenario, ...state.scenarios],
            selectedScenarioId: scenario.id,
            isLoading: false,
          }))
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : 'Failed to create scenario',
            isLoading: false,
          })
        }
      },

      clearError: () => set({ error: null }),
    }),
    { name: 'PlannerStore' }
  )
)

export const selectSelectedScenario = (state: PlannerState) =>
  state.scenarios.find(s => s.id === state.selectedScenarioId) ?? null
