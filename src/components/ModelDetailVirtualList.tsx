import { useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'

interface ModelDetailVirtualListProps<T> {
  items: T[]
  height?: number
  rowHeight?: number
  emptyMessage?: string
  renderRow: (item: T, index: number) => React.ReactNode
}

export default function ModelDetailVirtualList<T>({
  items,
  height = 320,
  rowHeight = 40,
  emptyMessage = 'No items',
  renderRow,
}: ModelDetailVirtualListProps<T>) {
  const parentRef = useRef<HTMLDivElement>(null)

  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
    overscan: 8,
  })

  const virtualItems = rowVirtualizer.getVirtualItems()

  if (items.length === 0) {
    return <div className="vdetail-empty">{emptyMessage}</div>
  }

  return (
    <div className="vdetail-list-wrap">
      <div ref={parentRef} className="vdetail-scroll" style={{ height }}>
        <div
          className="vdetail-body"
          style={{ height: `${rowVirtualizer.getTotalSize()}px` }}
        >
          {virtualItems.map(virtualRow => {
            const item = items[virtualRow.index]
            if (!item) return null

            return (
              <div
                key={virtualRow.key}
                className="vdetail-row"
                style={{
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                {renderRow(item, virtualRow.index)}
              </div>
            )
          })}
        </div>
      </div>

      <div className="vdetail-foot">
        Showing {virtualItems.length} virtualized rows of {items.length.toLocaleString()} total
      </div>

      <style>{`
        .vdetail-list-wrap { display: flex; flex-direction: column; gap: 8px; }
        .vdetail-scroll {
          overflow: auto;
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 8px;
          position: relative;
        }
        .vdetail-body { position: relative; width: 100%; }
        .vdetail-row {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          border-bottom: 1px solid rgba(255,255,255,0.03);
          display: flex;
          align-items: center;
          padding: 0 14px;
          font-size: var(--text-sm);
          color: #cbd5e1;
        }
        .vdetail-row:hover { background: rgba(255,255,255,0.02); }
        .vdetail-foot { var(--text-xs); color: #64748b; }
        .vdetail-empty {
          padding: 20px 14px;
          font-size: var(--text-sm);
          color: #64748b;
        }
      `}</style>
    </div>
  )
}
