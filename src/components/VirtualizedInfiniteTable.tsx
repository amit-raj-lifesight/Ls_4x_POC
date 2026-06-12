import { useEffect, useMemo, useRef } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import { useVirtualizer } from '@tanstack/react-virtual'
import {
  ATTRIBUTION_PAGE_SIZE,
  ATTRIBUTION_TOTAL,
  attributionFetchCounts,
  type AttributionTab,
} from '@/api/attribution'
import { attributionInfiniteQueryOptions } from '@/queries/attribution'

const ROW_HEIGHT = 44

export interface TableColumn<T> {
  key: string
  header: string
  width: string
  align?: 'left' | 'right'
  render: (row: T) => React.ReactNode
}

interface VirtualizedInfiniteTableProps<T> {
  tab: AttributionTab
  columns: TableColumn<T>[]
  emptyMessage?: string
}

function formatMoney(value: number) {
  return `$${value.toLocaleString()}`
}

export function moneyCell(value: number) {
  return formatMoney(value)
}

export function percentCell(value: number) {
  return `${value.toFixed(1)}%`
}

export default function VirtualizedInfiniteTable<T extends { id: number }>({
  tab,
  columns,
  emptyMessage = 'No rows loaded yet',
}: VirtualizedInfiniteTableProps<T>) {
  const parentRef = useRef<HTMLDivElement>(null)
  const query = useInfiniteQuery(attributionInfiniteQueryOptions(tab))

  const rows = useMemo(
    () => query.data?.pages.flatMap(page => page.rows as T[]) ?? [],
    [query.data],
  )

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  })

  const virtualItems = rowVirtualizer.getVirtualItems()

  useEffect(() => {
    const lastItem = virtualItems[virtualItems.length - 1]
    if (!lastItem) return
    if (
      lastItem.index >= rows.length - 8 &&
      query.hasNextPage &&
      !query.isFetchingNextPage
    ) {
      void query.fetchNextPage()
    }
  }, [
    virtualItems,
    rows.length,
    query.hasNextPage,
    query.isFetchingNextPage,
    query.fetchNextPage,
  ])

  const totalAvailable = query.data?.pages[0]?.total ?? ATTRIBUTION_TOTAL
  const loadedPercent = totalAvailable
    ? Math.round((rows.length / totalAvailable) * 100)
    : 0

  return (
    <div className="vtable-wrap">
      <div className="vtable-stats">
        <div>
          <div className="vtable-stat-label">Loaded</div>
          <div className="vtable-stat-value">{rows.length.toLocaleString()} / {totalAvailable.toLocaleString()}</div>
        </div>
        <div>
          <div className="vtable-stat-label">DOM rows</div>
          <div className="vtable-stat-value">{virtualItems.length} virtualized</div>
        </div>
        <div>
          <div className="vtable-stat-label">Chunk requests</div>
          <div className="vtable-stat-value">{attributionFetchCounts[tab]}</div>
        </div>
        <div>
          <div className="vtable-stat-label">Chunk size</div>
          <div className="vtable-stat-value">{ATTRIBUTION_PAGE_SIZE} rows</div>
        </div>
        <div>
          <div className="vtable-stat-label">Scroll progress</div>
          <div className="vtable-stat-value">{loadedPercent}%</div>
        </div>
        <div>
          <div className="vtable-stat-label">Status</div>
          <div className="vtable-stat-value">
            {query.isFetchingNextPage ? 'Loading more…' : query.hasNextPage ? 'Infinite scroll active' : 'All rows loaded'}
          </div>
        </div>
      </div>

      <div className="vtable-shell">
        <div className="vtable-header">
          {columns.map(column => (
            <div
              key={column.key}
              className="vtable-cell vtable-head-cell"
              style={{ width: column.width, textAlign: column.align ?? 'left' }}
            >
              {column.header}
            </div>
          ))}
        </div>

        <div ref={parentRef} className="vtable-scroll">
          {query.isPending ? (
            <div className="vtable-empty">Loading first chunk…</div>
          ) : rows.length === 0 ? (
            <div className="vtable-empty">{emptyMessage}</div>
          ) : (
            <div
              className="vtable-body"
              style={{ height: `${rowVirtualizer.getTotalSize()}px` }}
            >
              {virtualItems.map(virtualRow => {
                const row = rows[virtualRow.index]
                if (!row) return null

                return (
                  <div
                    key={row.id}
                    className="vtable-row"
                    style={{
                      height: `${virtualRow.size}px`,
                      transform: `translateY(${virtualRow.start}px)`,
                    }}
                  >
                    {columns.map(column => (
                      <div
                        key={column.key}
                        className="vtable-cell"
                        style={{ width: column.width, textAlign: column.align ?? 'left' }}
                      >
                        {column.render(row)}
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .vtable-wrap { display: flex; flex-direction: column; gap: 12px; }
        .vtable-stats {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 10px;
          padding: 12px 14px;
          border-radius: 10px;
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.06);
        }
        .vtable-stat-label {
          font-size: var(--text-xs);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #475569;
          margin-bottom: 4px;
        }
        .vtable-stat-value {
          font-size: var(--text-sm);
          color: #e2e8f0;
        }
        .vtable-shell {
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 10px;
          overflow: hidden;
          background: rgba(255,255,255,0.02);
        }
        .vtable-header,
        .vtable-row {
          display: flex;
          align-items: center;
          min-width: max-content;
        }
        .vtable-header {
          border-bottom: 1px solid rgba(255,255,255,0.06);
          background: rgba(255,255,255,0.02);
        }
        .vtable-scroll {
          height: min(62vh, 640px);
          overflow: auto;
          position: relative;
        }
        .vtable-body {
          position: relative;
          width: 100%;
        }
        .vtable-row {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          border-bottom: 1px solid rgba(255,255,255,0.03);
        }
        .vtable-row:hover {
          background: rgba(255,255,255,0.02);
        }
        .vtable-cell {
          padding: 0 14px;
          font-size: var(--text-sm);
          color: #cbd5e1;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          flex-shrink: 0;
        }
        .vtable-head-cell {
          padding: 12px 14px;
          font-size: var(--text-xs);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #64748b;
          font-weight: 500;
        }
        .vtable-empty {
          padding: 28px 20px;
          font-size: var(--text-sm);
          color: #64748b;
        }
      `}</style>
    </div>
  )
}
