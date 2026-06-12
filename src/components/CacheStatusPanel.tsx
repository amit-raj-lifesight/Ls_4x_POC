import { useQueryClient } from '@tanstack/react-query'
import { apiFetchCounts } from '@/api/models'

interface CacheStatusPanelProps {
  queryKey: readonly unknown[]
  label: string
  isFetching: boolean
  isStale: boolean
  dataUpdatedAt: number
  status: string
  fetchStatus: string
}

function formatTime(timestamp: number) {
  if (!timestamp) return '—'
  return new Date(timestamp).toLocaleTimeString()
}

export default function CacheStatusPanel({
  queryKey,
  label,
  isFetching,
  isStale,
  dataUpdatedAt,
  status,
  fetchStatus,
}: CacheStatusPanelProps) {
  const queryClient = useQueryClient()
  const cacheState = isStale ? 'stale' : 'fresh'

  return (
    <div className="cache-panel">
      <div className="cache-panel-header">
        <span className="panel-title">React Query cache — {label}</span>
        <span className={`cache-badge ${cacheState}`}>{cacheState}</span>
      </div>
      <div className="cache-grid">
        <div>
          <div className="cache-label">Query status</div>
          <div className="cache-value">{status}</div>
        </div>
        <div>
          <div className="cache-label">Fetch status</div>
          <div className="cache-value">{fetchStatus}{isFetching ? ' (in flight)' : ''}</div>
        </div>
        <div>
          <div className="cache-label">Last updated</div>
          <div className="cache-value">{formatTime(dataUpdatedAt)}</div>
        </div>
        <div>
          <div className="cache-label">Network requests</div>
          <div className="cache-value">list: {apiFetchCounts.list} · detail: {apiFetchCounts.detail}</div>
        </div>
      </div>
      <div className="cache-actions">
        <button
          className="panel-btn"
          onClick={() => queryClient.invalidateQueries({ queryKey })}
        >
          Invalidate
        </button>
        <button
          className="panel-btn"
          onClick={() => queryClient.refetchQueries({ queryKey })}
        >
          Refetch
        </button>
      </div>
      <style>{`
        .cache-panel {
          margin-bottom: 16px;
          background: rgba(0, 188, 188, 0.04);
          border: 1px solid rgba(0, 188, 188, 0.15);
          border-radius: 10px;
          overflow: hidden;
        }
        .cache-panel-header {
          padding: 12px 16px;
          border-bottom: 1px solid rgba(0, 188, 188, 0.1);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .cache-badge {
          font-size: var(--text-xs);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          padding: 2px 8px;
          border-radius: 4px;
          font-weight: 600;
        }
        .cache-badge.fresh {
          color: #00bcbc;
          background: rgba(0, 188, 188, 0.12);
          border: 1px solid rgba(0, 188, 188, 0.25);
        }
        .cache-badge.stale {
          color: #f59e0b;
          background: rgba(245, 158, 11, 0.12);
          border: 1px solid rgba(245, 158, 11, 0.25);
        }
        .cache-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          padding: 14px 16px;
        }
        .cache-label {
          font-size: var(--text-xs);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #475569;
          margin-bottom: 4px;
        }
        .cache-value {
          font-size: var(--text-sm);
          color: #cbd5e1;
        }
        .cache-actions {
          padding: 0 16px 14px;
          display: flex;
          gap: 12px;
        }
      `}</style>
    </div>
  )
}
