import { useQuery, useQueryClient } from '@tanstack/react-query'
import { modelAnalyticsFetchCounts, type DateRange } from '@/api/modelAnalytics'
import {
  actualPredictedQueryOptions,
  contributionTableQueryOptions,
  modelAnalyticsKeys,
  spendTrendQueryOptions,
} from '@/queries/modelAnalytics'

interface ModelAnalyticsCachePanelProps {
  modelId: string
  dateRange: DateRange
}

function formatTime(timestamp: number) {
  if (!timestamp) return '—'
  return new Date(timestamp).toLocaleTimeString()
}

export default function ModelAnalyticsCachePanel({ modelId, dateRange }: ModelAnalyticsCachePanelProps) {
  const queryClient = useQueryClient()
  const contribution = useQuery(contributionTableQueryOptions(modelId, dateRange))
  const actualPredicted = useQuery(actualPredictedQueryOptions(modelId, dateRange))
  const spendTrend = useQuery(spendTrendQueryOptions(modelId, dateRange))

  const queries = [
    {
      label: 'Contribution table',
      key: modelAnalyticsKeys.contribution(modelId, dateRange),
      query: contribution,
      networkCount: modelAnalyticsFetchCounts.contribution,
      rowCount: contribution.data?.rows.length,
    },
    {
      label: 'Actual vs predicted',
      key: modelAnalyticsKeys.actualPredicted(modelId, dateRange),
      query: actualPredicted,
      networkCount: modelAnalyticsFetchCounts.actualPredicted,
      rowCount: actualPredicted.data?.points.length,
    },
    {
      label: 'Spend trend',
      key: modelAnalyticsKeys.spendTrend(modelId, dateRange),
      query: spendTrend,
      networkCount: modelAnalyticsFetchCounts.spendTrend,
      rowCount: spendTrend.data?.points.length,
    },
  ] as const

  return (
    <div className="analytics-cache-section">
      <div className="analytics-cache-summary">
        <span className="panel-title">Date-filtered API cache (POC)</span>
        <span className="analytics-network-totals">
          Network calls — contribution: {modelAnalyticsFetchCounts.contribution} · actual/predicted:{' '}
          {modelAnalyticsFetchCounts.actualPredicted} · spend trend: {modelAnalyticsFetchCounts.spendTrend}
        </span>
      </div>

      <div className="analytics-cache-grid">
        {queries.map(item => (
          <div key={item.label} className="analytics-cache-card">
            <div className="analytics-cache-card-header">
              <span>{item.label}</span>
              <span className={`cache-badge ${item.query.isStale ? 'stale' : 'fresh'}`}>
                {item.query.isStale ? 'stale' : 'fresh'}
              </span>
            </div>
            <div className="analytics-cache-meta">
              <div>Status: {item.query.status} / {item.query.fetchStatus}{item.query.isFetching ? ' (fetching)' : ''}</div>
              <div>Rows: {item.rowCount ?? '—'} · API calls: {item.networkCount}</div>
              <div>Last updated: {formatTime(item.query.dataUpdatedAt)}</div>
              <div>Endpoint: {item.query.data?._meta.requestUrl ?? '—'}</div>
              <div>Cache key: {dateRange.startDate} → {dateRange.endDate}</div>
            </div>
            <div className="analytics-cache-actions">
              <button className="panel-btn" onClick={() => queryClient.invalidateQueries({ queryKey: item.key })}>
                Invalidate
              </button>
              <button className="panel-btn" onClick={() => queryClient.refetchQueries({ queryKey: item.key })}>
                Refetch
              </button>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .analytics-cache-section {
          margin-bottom: 16px;
        }
        .analytics-cache-summary {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 12px;
          flex-wrap: wrap;
        }
        .analytics-network-totals {
          font-size: var(--text-xs);
          color: #64748b;
          
        }
        .analytics-cache-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 12px;
        }
        .analytics-cache-card {
          padding: 12px 14px;
          border-radius: 10px;
          background: rgba(0, 188, 188, 0.04);
          border: 1px solid rgba(0, 188, 188, 0.12);
        }
        .analytics-cache-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
          font-size: var(--text-sm);
          color: #e2e8f0;
        }
        .analytics-cache-meta {
          font-size: var(--text-xs);
          color: #94a3b8;
          line-height: 1.7;
        }
        .analytics-cache-actions {
          display: flex;
          gap: 8px;
          margin-top: 10px;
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
      `}</style>
    </div>
  )
}
