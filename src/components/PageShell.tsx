interface PageShellProps {
  breadcrumb: string
  title: string
  meta?: string
  children: React.ReactNode
}

export default function PageShell({ breadcrumb, title, meta, children }: PageShellProps) {
  return (
    <div style={{ padding: '28px 32px', color: '#e2e8f0' }}>
      <style>{`
        .page-header { margin-bottom: 28px; }
        .page-breadcrumb {
          font-size: var(--text-sm);
          color: #64748b;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .page-title {
          font-family: var(--font-display);
          font-size: var(--text-2xl);
          font-weight: 700;
          color: #f8fafc;
          letter-spacing: -0.5px;
          margin-bottom: 4px;
        }
        .page-meta { font-size: var(--text-sm); color: #64748b; }

        .panel {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 10px;
          overflow: hidden;
        }
        .panel-header {
          padding: 16px 20px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .panel-title {
          font-size: var(--text-sm);
          font-weight: 600;
          color: #94a3b8;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }
        .panel-action, .panel-btn {
          font-size: var(--text-sm);
          color: #64748b;
          cursor: pointer;
          border: none;
          background: none;
          transition: color 0.15s;
        }
        .panel-action:hover, .panel-btn:hover { color: #00bcbc; }
        .panel-btn:disabled { opacity: 0.4; cursor: not-allowed; }

        .data-row {
          padding: 14px 20px;
          border-bottom: 1px solid rgba(255,255,255,0.03);
          display: flex;
          align-items: center;
          gap: 12px;
          transition: background 0.15s;
          cursor: pointer;
        }
        .data-row:last-child { border-bottom: none; }
        .data-row:hover { background: rgba(255,255,255,0.02); }
        .data-row.selected { background: rgba(0,188,188,0.06); border-left: 2px solid #00bcbc; }

        .status-pill {
          font-size: var(--text-xs);
          letter-spacing: 0.06em;
          text-transform: uppercase;
          padding: 3px 9px;
          border-radius: 4px;
          font-weight: 600;
        }

        .error-banner {
          padding: 12px 16px;
          margin-bottom: 16px;
          border-radius: 8px;
          background: rgba(239,68,68,0.08);
          border: 1px solid rgba(239,68,68,0.2);
          color: #ef4444;
          font-size: var(--text-sm);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .filter-bar {
          display: flex;
          gap: 8px;
          margin-bottom: 16px;
        }
        .filter-chip {
          padding: 8px 14px;
          border-radius: 6px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.02);
          color: #64748b;
          font-size: var(--text-sm);
          cursor: pointer;
          letter-spacing: 0.02em;
          text-transform: uppercase;
          transition: all 0.15s;
        }
        .filter-chip.active {
          border-color: rgba(0,188,188,0.3);
          background: rgba(0,188,188,0.08);
          color: #00bcbc;
        }

        .loading-text { font-size: var(--text-base); color: #64748b; padding: 20px; }
      `}</style>

      <div className="page-header">
        <div className="page-breadcrumb">
          <span>←</span>
          <span>{breadcrumb}</span>
        </div>
        <div className="page-title">{title}</div>
        {meta && <div className="page-meta">{meta}</div>}
      </div>

      {children}
    </div>
  )
}
