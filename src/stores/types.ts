/**
 * Shared store primitives — keeps each domain store consistent as the app grows.
 * Each feature store owns its slice; this file only defines reusable shapes.
 */

export interface AsyncSlice {
  isLoading: boolean
  error: string | null
}

export const initialAsyncSlice = (): AsyncSlice => ({
  isLoading: false,
  error: null,
})
