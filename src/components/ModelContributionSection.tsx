import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { ContributionTableRow, DateRange } from '@/api/modelAnalytics'
import { formatCompactCurrency, formatNumber, formatPercent } from '@/lib/formatMetrics'
import { contributionTableQueryOptions } from '@/queries/modelAnalytics'

interface ModelContributionSectionProps {
  modelId: string
  dateRange: DateRange
  currency?: string
}

const TABLE_COLUMNS: { key: keyof ContributionTableRow | 'spendDisplay'; label: string; align?: 'left' | 'right' }[] = [
  { key: 'category', label: 'Category', align: 'left' },
  { key: 'spend', label: 'Spend', align: 'right' },
  { key: 'iRevenue', label: 'iRevenue', align: 'right' },
  { key: 'iOrders', label: 'iOrders (Computed)', align: 'right' },
  { key: 'iRoas', label: 'iROAS', align: 'right' },
  { key: 'iCpa', label: 'iCPA', align: 'right' },
  { key: 'contributionPct', label: 'Contribution (%)', align: 'right' },
  { key: 'confidenceInterval', label: '95% CI', align: 'right' },
  { key: 'miRoas', label: 'miROAS', align: 'right' },
  { key: 'mcRoas', label: 'mcROAS', align: 'right' },
  { key: 'iProfit', label: 'iProfit', align: 'right' },
  { key: 'iPoas', label: 'iPOAS', align: 'right' },
  { key: 'iProfitMargin', label: 'iProfit Margin', align: 'right' },
  { key: 'causal', label: 'Causal', align: 'right' },
]

function StatCard({ label, value, negative }: { label: string; value: string; negative?: boolean }) {
  return (
    <div className="contrib-stat-card">
      <div className="contrib-stat-label">{label}</div>
      <div className={`contrib-stat-value ${negative ? 'negative' : ''}`}>{value}</div>
    </div>
  )
}

function formatCell(row: ContributionTableRow, key: (typeof TABLE_COLUMNS)[number]['key'], currency: string) {
  switch (key) {
    case 'category':
      return row.category
    case 'spend':
      return row.spend == null ? '—' : formatCompactCurrency(row.spend, currency)
    case 'iRevenue':
      return formatCompactCurrency(row.iRevenue, currency)
    case 'iOrders':
      return row.iOrders == null ? '—' : row.iOrders.toLocaleString()
    case 'iRoas':
      return formatNumber(row.iRoas)
    case 'iCpa':
      return row.iCpa == null ? '—' : formatCompactCurrency(row.iCpa, currency)
    case 'contributionPct':
      return formatNumber(row.contributionPct)
    case 'confidenceInterval':
      return row.confidenceInterval ?? '—'
    case 'miRoas':
      return formatNumber(row.miRoas)
    case 'mcRoas':
      return formatNumber(row.mcRoas)
    case 'iProfit':
      return row.iProfit == null ? '—' : formatCompactCurrency(row.iProfit, currency)
    case 'iPoas':
      return formatNumber(row.iPoas)
    case 'iProfitMargin':
      return row.iProfitMargin == null ? '—' : formatPercent(row.iProfitMargin)
    case 'causal':
      return row.causal ?? '—'
    default:
      return '—'
  }
}

export default function ModelContributionSection({
  modelId,
  dateRange,
  currency = 'EUR',
}: ModelContributionSectionProps) {
  const [expandedPaid, setExpandedPaid] = useState(true)
  const query = useQuery(contributionTableQueryOptions(modelId, dateRange))

  const visibleRows = useMemo(() => {
    if (!query.data) return []
    return query.data.rows.filter(row => {
      if (row.parentId === 'paid') return expandedPaid
      return row.parentId == null
    })
  }, [query.data, expandedPaid])

  const dataSourceLabel = query.isFetching
    ? 'Fetching from API…'
    : query.fetchStatus === 'idle' && query.dataUpdatedAt
      ? `Loaded from cache · updated ${new Date(query.dataUpdatedAt).toLocaleTimeString()}`
      : 'Waiting for data…'

  return (
    <div className="contrib-section">
      <div className="contrib-section-header">
        <span className="panel-title">Contribution overview</span>
        <span className="contrib-data-source">{dataSourceLabel}</span>
      </div>

      {query.isPending && !query.data ? (
        <div className="loading-text">Loading contribution data…</div>
      ) : query.isError ? (
        <div className="error-banner">
          {query.error instanceof Error ? query.error.message : 'Failed to load contribution data'}
        </div>
      ) : query.data ? (
        <>
          <div className="contrib-stats-grid">
            <StatCard label="iRevenue (Paid)" value={formatCompactCurrency(query.data.stats.iRevenuePaid, currency)} />
            <StatCard label="iROAS" value={formatNumber(query.data.stats.iRoas)} />
            <StatCard label="Baseline Revenue" value={formatCompactCurrency(query.data.stats.baselineRevenue, currency)} />
            <StatCard label="iProfit" value={formatCompactCurrency(query.data.stats.iProfit, currency)} negative />
            <StatCard label="iPOAS" value={formatNumber(query.data.stats.iPoas)} negative />
            <StatCard
              label="iProfit Margin"
              value={formatPercent(query.data.stats.iProfitMargin)}
              negative
            />
          </div>

          <div className="contrib-table-panel">
            <div className="contrib-table-header">
              <span className="contrib-table-title">Contribution</span>
              <span className="contrib-table-meta">
                {dateRange.startDate} → {dateRange.endDate} · {visibleRows.length} rows shown
              </span>
            </div>

            <div className="contrib-table-scroll">
              <table className="contrib-table">
                <thead>
                  <tr>
                    {TABLE_COLUMNS.map(col => (
                      <th key={col.label} className={col.align === 'right' ? 'align-right' : 'align-left'}>
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map(row => {
                    const isPaidParent = row.id === 'paid'
                    const isChild = row.parentId === 'paid'
                    const isTotal = row.id === 'total'

                    return (
                      <tr
                        key={row.id}
                        className={`${isTotal ? 'row-total' : ''} ${isChild ? 'row-child' : ''}`}
                      >
                        {TABLE_COLUMNS.map(col => {
                          if (col.key !== 'category') {
                            const value = formatCell(row, col.key, currency)
                            const isNegative =
                              (col.key === 'iProfit' || col.key === 'iPoas' || col.key === 'iProfitMargin') &&
                              row[col.key as keyof ContributionTableRow] != null &&
                              Number(row[col.key as keyof ContributionTableRow]) < 0

                            return (
                              <td key={col.label} className={`align-right ${isNegative ? 'negative' : ''}`}>
                                {value}
                              </td>
                            )
                          }

                          return (
                            <td key={col.label} className="align-left category-cell">
                              {isPaidParent ? (
                                <button
                                  type="button"
                                  className="expand-btn"
                                  onClick={() => setExpandedPaid(prev => !prev)}
                                  aria-expanded={expandedPaid}
                                >
                                  <span className="expand-icon">{expandedPaid ? '▾' : '▸'}</span>
                                  {row.category}
                                </button>
                              ) : (
                                <>
                                  {isChild && <span className="child-indent" />}
                                  {row.category}
                                </>
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}

      <style>{`
        .contrib-section {
          margin-bottom: 16px;
        }
        .contrib-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 12px;
          flex-wrap: wrap;
        }
        .contrib-data-source {
          font-size: var(--text-xs);
          color: #64748b;
          
        }
        .contrib-stats-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 16px;
        }
        .contrib-stat-card {
          padding: 14px 16px;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.08);
        }
        .contrib-stat-label {
          font-size: var(--text-sm);
          color: #94a3b8;
          margin-bottom: 8px;
        }
        .contrib-stat-value {
          font-size: var(--text-2xl);
          font-weight: 600;
          color: #f8fafc;
          font-family: var(--font-display);
        }
        .contrib-stat-value.negative {
          color: #f87171;
        }
        .contrib-table-panel {
          border-radius: 10px;
          border: 1px solid rgba(139, 92, 246, 0.35);
          background: rgba(139, 92, 246, 0.04);
          overflow: hidden;
        }
        .contrib-table-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          border-bottom: 1px solid rgba(139, 92, 246, 0.2);
        }
        .contrib-table-title {
          font-size: var(--text-md);
          font-weight: 600;
          color: #e2e8f0;
        }
        .contrib-table-meta {
          font-size: var(--text-xs);
          color: #64748b;
          
        }
        .contrib-table-scroll {
          overflow-x: auto;
        }
        .contrib-table {
          width: 100%;
          border-collapse: collapse;
          font-size: var(--text-sm);
        }
        .contrib-table th {
          padding: 12px 14px;
          text-align: left;
          font-size: var(--text-xs);
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #64748b;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
          white-space: nowrap;
          background: rgba(0, 0, 0, 0.15);
        }
        .contrib-table td {
          padding: 12px 14px;
          color: #e2e8f0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.04);
          white-space: nowrap;
        }
        .contrib-table .align-right {
          text-align: right;
        }
        .contrib-table .align-left {
          text-align: left;
        }
        .contrib-table .negative {
          color: #f87171;
        }
        .contrib-table .row-total td {
          font-weight: 600;
          color: #f8fafc;
          background: rgba(255, 255, 255, 0.03);
        }
        .contrib-table .row-child td {
          color: #94a3b8;
        }
        .category-cell {
          min-width: 140px;
        }
        .expand-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          color: inherit;
          cursor: pointer;
          padding: 0;
          font: inherit;
        }
        .expand-icon {
          color: #64748b;
          font-size: var(--text-xs);
        }
        .child-indent {
          display: inline-block;
          width: 18px;
        }
      `}</style>
    </div>
  )
}
