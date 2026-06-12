import type { DateRange } from '@/api/modelAnalytics'

interface ModelDateRangeFilterProps {
  draftRange: DateRange
  appliedRange: DateRange
  onDraftChange: (range: DateRange) => void
  onApply: () => void
  minDate?: string
  maxDate?: string
}

export default function ModelDateRangeFilter({
  draftRange,
  appliedRange,
  onDraftChange,
  onApply,
  minDate,
  maxDate,
}: ModelDateRangeFilterProps) {
  return (
    <div className="date-range-filter">
      <div className="date-range-header">
        <span className="panel-title">Date range filter</span>
        <span className="date-range-applied">
          Applied: {appliedRange.startDate} → {appliedRange.endDate}
        </span>
      </div>
      <div className="date-range-controls">
        <label className="date-field">
          <span>Start</span>
          <input
            type="date"
            value={draftRange.startDate}
            min={minDate}
            max={draftRange.endDate || maxDate}
            onChange={e => onDraftChange({ ...draftRange, startDate: e.target.value })}
          />
        </label>
        <label className="date-field">
          <span>End</span>
          <input
            type="date"
            value={draftRange.endDate}
            min={draftRange.startDate || minDate}
            max={maxDate}
            onChange={e => onDraftChange({ ...draftRange, endDate: e.target.value })}
          />
        </label>
        <button className="panel-btn apply-btn" onClick={onApply}>
          Apply range
        </button>
      </div>
      <p className="date-range-hint">
        Apply always runs — TanStack Query decides whether to fetch. A new date range changes the query key and
        POSTs to jsonplaceholder. The same range reuses cached data (no new Network requests, counters stay flat).
      </p>
      <style>{`
        .date-range-filter {
          margin-bottom: 16px;
          padding: 14px 16px;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.08);
        }
        .date-range-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 12px;
          flex-wrap: wrap;
        }
        .date-range-applied {
          font-size: var(--text-xs);
          color: #64748b;
          
        }
        .date-range-controls {
          display: flex;
          align-items: flex-end;
          gap: 12px;
          flex-wrap: wrap;
        }
        .date-field {
          display: flex;
          flex-direction: column;
          gap: 4px;
          font-size: var(--text-xs);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #475569;
        }
        .date-field input {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 6px;
          padding: 10px 12px;
          color: #e2e8f0;
          font-size: var(--text-base);
        }
        .apply-btn {
          padding: 8px 14px;
          border-radius: 6px;
          border: 1px solid rgba(0, 188, 188, 0.25);
          background: rgba(0, 188, 188, 0.08);
        }
        .date-range-hint {
          margin: 12px 0 0;
          font-size: var(--text-xs);
          color: #64748b;
          line-height: 1.6;
        }
      `}</style>
    </div>
  )
}
