import { useDeferredValue, useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import PageShell from '@/components/PageShell'
import CacheStatusPanel from '@/components/CacheStatusPanel'
import AddModelModal from '@/components/AddModelModal'
import {
  CATEGORIES,
  STATUSES,
  createModel,
  type Model,
  type ModelCategory,
  type ModelStatus,
} from '@/api/models'
import {
  DEFAULT_FILTERS,
  formatDuration,
  getPerformanceLabel,
  processModelsList,
  type ModelListFilters,
  type SortField,
} from '@/lib/modelsListOps'
import { modelKeys, modelsListQueryOptions } from '@/queries/models'

const PAGE_SIZES = [25, 50, 100, 200] as const

const statusColor: Record<ModelStatus, string> = {
  active: '#00bcbc',
  draft: '#f59e0b',
  archived: '#64748b',
}

const categoryColor: Record<ModelCategory, string> = {
  attribution: '#818cf8',
  forecast: '#22d3ee',
  mmm: '#a78bfa',
  incrementality: '#34d399',
}

export default function ModelsPage() {
  const queryClient = useQueryClient()
  const query = useQuery(modelsListQueryOptions())
  const models = query.data ?? []

  const [filters, setFilters] = useState<ModelListFilters>(DEFAULT_FILTERS)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<number>(50)
  const [modalOpen, setModalOpen] = useState(false)
  const [lastAddedId, setLastAddedId] = useState<number | null>(null)
  const [addNotice, setAddNotice] = useState<string | null>(null)

  const addModelMutation = useMutation({
    mutationFn: createModel,
    onSuccess: (newModel) => {
      queryClient.setQueryData<Model[]>(modelKeys.list(), current =>
        current ? [newModel, ...current] : [newModel],
      )

      setLastAddedId(newModel.id)
      setPage(1)
      setModalOpen(false)
      setAddNotice(`Model #${newModel.id} added — list cache updated via setQueryData (no refetch)`)
    },
  })

  const deferredSearch = useDeferredValue(filters.search)
  const deferredFilters = useMemo(
    () => ({ ...filters, search: deferredSearch }),
    [filters, deferredSearch],
  )

  const listResult = useMemo(
    () => processModelsList(models, deferredFilters, page, pageSize),
    [models, deferredFilters, page, pageSize],
  )

  const perf = getPerformanceLabel(listResult.durationMs)
  const isSearchPending = deferredSearch !== filters.search

  const updateFilter = <K extends keyof ModelListFilters>(key: K, value: ModelListFilters[K]) => {
    setFilters(current => ({ ...current, [key]: value }))
    setPage(1)
  }

  const visiblePages = useMemo(() => {
    const { page: current, totalPages } = listResult
    const pages: number[] = []
    const start = Math.max(1, current - 2)
    const end = Math.min(totalPages, current + 2)
    for (let i = start; i <= end; i++) pages.push(i)
    return pages
  }, [listResult])

  return (
    <PageShell
      breadcrumb="LAB / Models"
      title="Models"
      meta={`${models.length.toLocaleString()} records · FE search, filter & pagination · ${formatDuration(listResult.durationMs)} last transform`}
    >
      {addNotice && (
        <div className="success-banner">
          <span>{addNotice}</span>
          <button className="panel-btn" onClick={() => setAddNotice(null)}>Dismiss</button>
        </div>
      )}

      <AddModelModal
        open={modalOpen}
        isSubmitting={addModelMutation.isPending}
        onClose={() => setModalOpen(false)}
        onSubmit={input => addModelMutation.mutate(input)}
      />
      <CacheStatusPanel
        queryKey={modelKeys.list()}
        label="models list"
        isFetching={query.isFetching}
        isStale={query.isStale}
        dataUpdatedAt={query.dataUpdatedAt}
        status={query.status}
        fetchStatus={query.fetchStatus}
      />

      <div className="perf-panel">
        <div className="perf-row">
          <div>
            <div className="perf-label">Dataset</div>
            <div className="perf-value">{listResult.totalCount.toLocaleString()} models</div>
          </div>
          <div>
            <div className="perf-label">After filter</div>
            <div className="perf-value">{listResult.filteredCount.toLocaleString()}</div>
          </div>
          <div>
            <div className="perf-label">Transform time</div>
            <div className="perf-value" style={{ color: perf.color }}>
              {formatDuration(listResult.durationMs)}
            </div>
          </div>
          <div>
            <div className="perf-label">Perf</div>
            <div className="perf-value" style={{ color: perf.color }}>{perf.label}</div>
          </div>
          <div>
            <div className="perf-label">Rendering</div>
            <div className="perf-value">{listResult.items.length} rows / page</div>
          </div>
        </div>
        {isSearchPending && (
          <div className="perf-hint">Search debouncing via useDeferredValue…</div>
        )}
      </div>

      {query.isError && (
        <div className="error-banner">
          <span>{query.error instanceof Error ? query.error.message : 'Failed to load models'}</span>
        </div>
      )}

      <div className="toolbar">
        <input
          className="search-input"
          type="search"
          placeholder="Search title, body, id, user, category, status…"
          value={filters.search}
          onChange={event => updateFilter('search', event.target.value)}
        />
        <button className="add-btn" onClick={() => setModalOpen(true)}>
          + Add model
        </button>
        <select
          className="select-input"
          value={filters.sortField}
          onChange={event => updateFilter('sortField', event.target.value as SortField)}
        >
          <option value="id">Sort: ID</option>
          <option value="title">Sort: Title</option>
          <option value="userId">Sort: User</option>
        </select>
        <select
          className="select-input"
          value={filters.sortDirection}
          onChange={event => updateFilter('sortDirection', event.target.value as 'asc' | 'desc')}
        >
          <option value="asc">Asc</option>
          <option value="desc">Desc</option>
        </select>
        <select
          className="select-input"
          value={pageSize}
          onChange={event => {
            setPageSize(Number(event.target.value))
            setPage(1)
          }}
        >
          {PAGE_SIZES.map(size => (
            <option key={size} value={size}>{size} / page</option>
          ))}
        </select>
      </div>

      <div className="filter-bar">
        <button
          className={`filter-chip ${filters.category === 'all' ? 'active' : ''}`}
          onClick={() => updateFilter('category', 'all')}
        >
          All categories
        </button>
        {CATEGORIES.map(category => (
          <button
            key={category}
            className={`filter-chip ${filters.category === category ? 'active' : ''}`}
            onClick={() => updateFilter('category', category)}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="filter-bar">
        <button
          className={`filter-chip ${filters.status === 'all' ? 'active' : ''}`}
          onClick={() => updateFilter('status', 'all')}
        >
          All status
        </button>
        {STATUSES.map(status => (
          <button
            key={status}
            className={`filter-chip ${filters.status === status ? 'active' : ''}`}
            onClick={() => updateFilter('status', status)}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="filter-bar">
        <button
          className={`filter-chip ${filters.userId === 'all' ? 'active' : ''}`}
          onClick={() => updateFilter('userId', 'all')}
        >
          All users
        </button>
        {Array.from({ length: 10 }, (_, index) => index + 1).map(userId => (
          <button
            key={userId}
            className={`filter-chip ${filters.userId === userId ? 'active' : ''}`}
            onClick={() => updateFilter('userId', userId)}
          >
            User {userId}
          </button>
        ))}
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Attribution Models</span>
          <span style={{ fontSize: 13, color: '#334155' }}>
            Page {listResult.page} of {listResult.totalPages}
            {query.isFetching ? ' · Fetching…' : ''}
          </span>
        </div>

        {query.isPending ? (
          <div className="loading-text">Loading models…</div>
        ) : listResult.filteredCount === 0 ? (
          <div className="loading-text">No models match your filters</div>
        ) : (
          listResult.items.map(model => (
            <Link
              key={model.id}
              to="/model/$modelId"
              params={{ modelId: String(model.id) }}
              preload={false}
              className={`data-row ${model.id === lastAddedId ? 'data-row-new' : ''}`}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, color: '#e2e8f0', marginBottom: 4 }}>
                  {model.title}
                </div>
                <div style={{ fontSize: 13, color: '#475569' }}>
                  ID {model.id} · user {model.userId} · {model.body.slice(0, 64)}…
                </div>
              </div>
              <span
                className="status-pill"
                style={{
                  color: categoryColor[model.category],
                  background: `${categoryColor[model.category]}14`,
                  border: `1px solid ${categoryColor[model.category]}30`,
                }}
              >
                {model.category}
              </span>
              <span
                className="status-pill"
                style={{
                  color: statusColor[model.status],
                  background: `${statusColor[model.status]}14`,
                  border: `1px solid ${statusColor[model.status]}30`,
                }}
              >
                {model.status}
              </span>
            </Link>
          ))
        )}
      </div>

      {listResult.filteredCount > 0 && (
        <div className="pagination">
          <button
            className="page-btn"
            disabled={listResult.page <= 1}
            onClick={() => setPage(current => current - 1)}
          >
            Prev
          </button>
          {visiblePages.map(pageNumber => (
            <button
              key={pageNumber}
              className={`page-btn ${pageNumber === listResult.page ? 'active' : ''}`}
              onClick={() => setPage(pageNumber)}
            >
              {pageNumber}
            </button>
          ))}
          <button
            className="page-btn"
            disabled={listResult.page >= listResult.totalPages}
            onClick={() => setPage(current => current + 1)}
          >
            Next
          </button>
        </div>
      )}

      <style>{`
        .perf-panel {
          margin-bottom: 16px;
          padding: 14px 16px;
          border-radius: 10px;
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.06);
        }
        .perf-row {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 12px;
        }
        .perf-label {
          font-size: var(--text-xs);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #475569;
          margin-bottom: 4px;
        }
        .perf-value {
          font-size: var(--text-base);
          color: #e2e8f0;
        }
        .perf-hint {
          margin-top: 10px;
          font-size: var(--text-xs);
          color: #64748b;
        }
        .toolbar {
          display: flex;
          gap: 8px;
          margin-bottom: 12px;
          flex-wrap: wrap;
        }
        .add-btn {
          background: rgba(0,188,188,0.12);
          border: 1px solid rgba(0,188,188,0.3);
          border-radius: 8px;
          color: #00bcbc;
          
          font-size: var(--text-sm);
          padding: 10px 14px;
          cursor: pointer;
          white-space: nowrap;
        }
        .add-btn:hover {
          background: rgba(0,188,188,0.18);
        }
        .success-banner {
          padding: 12px 16px;
          margin-bottom: 16px;
          border-radius: 8px;
          background: rgba(0,188,188,0.08);
          border: 1px solid rgba(0,188,188,0.2);
          color: #00bcbc;
          font-size: var(--text-sm);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .data-row-new {
          background: rgba(0,188,188,0.08) !important;
          border-left: 2px solid #00bcbc;
        }
        .search-input,
        .select-input {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 8px;
          color: #e2e8f0;
          
          font-size: var(--text-sm);
          padding: 10px 12px;
        }
        .search-input {
          flex: 1;
          min-width: 240px;
        }
        .select-input {
          min-width: 120px;
        }
        .search-input:focus,
        .select-input:focus {
          outline: none;
          border-color: rgba(0,188,188,0.35);
        }
        .pagination {
          display: flex;
          gap: 8px;
          margin-top: 16px;
          flex-wrap: wrap;
        }
        .page-btn {
          min-width: 36px;
          padding: 8px 10px;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.02);
          color: #94a3b8;
          font-size: var(--text-sm);
          cursor: pointer;
          
        }
        .page-btn:hover:not(:disabled) {
          border-color: rgba(0,188,188,0.25);
          color: #00bcbc;
        }
        .page-btn.active {
          background: rgba(0,188,188,0.1);
          border-color: rgba(0,188,188,0.3);
          color: #00bcbc;
        }
        .page-btn:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }
      `}</style>
    </PageShell>
  )
}
