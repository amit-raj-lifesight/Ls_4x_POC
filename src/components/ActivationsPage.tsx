import PageShell from '@/components/PageShell'
import {
  useActivationsStore,
  selectFilteredActivations,
  type ActivationFilter,
} from '@/stores/activationsStore'

const statusColor: Record<string, string> = {
  pending: '#f59e0b',
  active: '#00bcbc',
  paused: '#64748b',
  completed: '#475569',
}

const filters: { label: string; value: ActivationFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Active', value: 'active' },
  { label: 'Paused', value: 'paused' },
  { label: 'Completed', value: 'completed' },
]

export default function ActivationsPage() {
  const { filter, isLoading, error, setFilter, approveActivation, clearError } = useActivationsStore()
  const activations = useActivationsStore(selectFilteredActivations)

  return (
    <PageShell
      breadcrumb="ACTION / Activations"
      title="Activations"
      meta={`${activations.length} shown · filter: ${filter}`}
    >
      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button className="panel-btn" onClick={clearError}>Dismiss</button>
        </div>
      )}

      <div className="filter-bar">
        {filters.map(f => (
          <button
            key={f.value}
            className={`filter-chip ${filter === f.value ? 'active' : ''}`}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Campaign Activations</span>
          <span style={{ fontSize: 13, color: '#334155' }}>
            {isLoading ? 'Syncing…' : 'Live from ActivationsStore'}
          </span>
        </div>

        {isLoading && activations.length === 0 ? (
          <div className="loading-text">Loading activations…</div>
        ) : activations.length === 0 ? (
          <div className="loading-text">No activations match this filter</div>
        ) : (
          activations.map(activation => (
            <div key={activation.id} className="data-row" style={{ cursor: 'default' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, color: '#e2e8f0', marginBottom: 4 }}>{activation.name}</div>
                <div style={{ fontSize: 13, color: '#475569' }}>
                  {activation.agent} · {activation.channel} · ${activation.spend.toLocaleString()} · {activation.startedAt}
                </div>
              </div>
              <span
                className="status-pill"
                style={{
                  color: statusColor[activation.status],
                  background: `${statusColor[activation.status]}14`,
                  border: `1px solid ${statusColor[activation.status]}30`,
                }}
              >
                {activation.status}
              </span>
              {activation.status === 'pending' && (
                <button
                  className="panel-btn"
                  onClick={() => approveActivation(activation.id)}
                  disabled={isLoading}
                  style={{ marginLeft: 8 }}
                >
                  Approve
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </PageShell>
  )
}
