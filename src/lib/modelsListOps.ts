import type { Model, ModelCategory, ModelStatus } from '@/api/models'

export type SortField = 'id' | 'title' | 'userId'
export type SortDirection = 'asc' | 'desc'

export interface ModelListFilters {
  search: string
  category: ModelCategory | 'all'
  status: ModelStatus | 'all'
  userId: number | 'all'
  sortField: SortField
  sortDirection: SortDirection
}

export interface ModelListResult {
  items: Model[]
  totalCount: number
  filteredCount: number
  totalPages: number
  page: number
  pageSize: number
  durationMs: number
}

export const DEFAULT_FILTERS: ModelListFilters = {
  search: '',
  category: 'all',
  status: 'all',
  userId: 'all',
  sortField: 'id',
  sortDirection: 'asc',
}

function normalizeSearch(value: string) {
  return value.trim().toLowerCase()
}

function matchesSearch(model: Model, search: string) {
  if (!search) return true
  return (
    model.title.toLowerCase().includes(search) ||
    model.body.toLowerCase().includes(search) ||
    String(model.id).includes(search) ||
    String(model.userId).includes(search) ||
    model.category.includes(search) ||
    model.status.includes(search)
  )
}

function compareModels(a: Model, b: Model, field: SortField, direction: SortDirection) {
  let result = 0
  if (field === 'title') {
    result = a.title.localeCompare(b.title)
  } else {
    result = a[field] - b[field]
  }
  return direction === 'asc' ? result : -result
}

export function processModelsList(
  models: Model[],
  filters: ModelListFilters,
  page: number,
  pageSize: number,
): ModelListResult {
  const start = performance.now()
  const search = normalizeSearch(filters.search)

  const filtered = models.filter(model => {
    if (filters.category !== 'all' && model.category !== filters.category) return false
    if (filters.status !== 'all' && model.status !== filters.status) return false
    if (filters.userId !== 'all' && model.userId !== filters.userId) return false
    if (!matchesSearch(model, search)) return false
    return true
  })

  filtered.sort((a, b) =>
    compareModels(a, b, filters.sortField, filters.sortDirection),
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const startIndex = (safePage - 1) * pageSize
  const items = filtered.slice(startIndex, startIndex + pageSize)

  return {
    items,
    totalCount: models.length,
    filteredCount: filtered.length,
    totalPages,
    page: safePage,
    pageSize,
    durationMs: performance.now() - start,
  }
}

export function getPerformanceLabel(durationMs: number) {
  if (durationMs < 5) return { label: 'fast', color: '#00bcbc' }
  if (durationMs < 20) return { label: 'ok', color: '#84cc16' }
  if (durationMs < 50) return { label: 'warm', color: '#f59e0b' }
  return { label: 'slow', color: '#ef4444' }
}

export function formatDuration(durationMs: number) {
  return durationMs < 1 ? '<1 ms' : `${durationMs.toFixed(2)} ms`
}
