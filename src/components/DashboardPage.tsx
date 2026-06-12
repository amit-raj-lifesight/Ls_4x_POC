import { useAuthStore } from '@/stores/authStore'

const metrics = [
  { label: 'Revenue Attributed', value: '$2.4M', delta: '+12.3%', up: true },
  { label: 'Active Campaigns', value: '14', delta: '+2', up: true },
  { label: 'Media Efficiency', value: '3.8x', delta: '-0.2x', up: false },
  { label: 'Incremental ROAS', value: '4.1x', delta: '+0.4x', up: true },
]

const recentDecisions = [
  { time: '2m ago', agent: 'PriceBot', action: 'Flagged 3 SKUs for repricing', status: 'pending', icon: '◎' },
  { time: '18m ago', agent: 'MediaAgent', action: 'Shifted $120K from Meta to CTV', status: 'approved', icon: '◈' },
  { time: '1h ago', agent: 'PromoBot', action: 'Recommended 15% off bundle tier', status: 'rejected', icon: '⊕' },
  { time: '3h ago', agent: 'AttributionAI', action: 'Updated channel weights Q2', status: 'approved', icon: '⊙' },
]

const statusColor: Record<string, string> = {
  pending: '#f59e0b',
  approved: '#00bcbc',
  rejected: '#ef4444',
}

export default function DashboardPage() {
  const { user } = useAuthStore()

  return (
    <div style={{ padding: '28px 32px',  color: '#e2e8f0' }}>
      <style>{`

        .cockpit-header {
          margin-bottom: 28px;
        }

        .cockpit-breadcrumb {
          font-size: var(--text-sm);
          color: #334155;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          gap: 6px;
          letter-spacing: 0.05em;
        }

        .cockpit-title {
          font-family: var(--font-display);
          font-size: var(--text-2xl);
          font-weight: 700;
          color: #f8fafc;
          letter-spacing: -0.5px;
          margin-bottom: 4px;
        }

        .cockpit-meta {
          font-size: var(--text-sm);
          color: #475569;
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin-bottom: 28px;
        }

        .metric-card {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 10px;
          padding: 18px 20px;
          transition: border-color 0.2s;
        }

        .metric-card:hover { border-color: rgba(0,188,188,0.2); }

        .metric-label {
          font-size: var(--text-xs);
          color: #475569;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 10px;
        }

        .metric-value {
          font-family: var(--font-display);
          font-size: 26px;
          font-weight: 800;
          color: #f8fafc;
          letter-spacing: -1px;
          margin-bottom: 6px;
        }

        .metric-delta {
          font-size: var(--text-sm);
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .main-grid {
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 16px;
        }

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
          font-size: var(--text-base);
          font-weight: 500;
          color: #94a3b8;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }

        .panel-action {
          font-size: var(--text-xs);
          color: #334155;
          cursor: pointer;
          border: none;
          background: none;
          
          letter-spacing: 0.05em;
          transition: color 0.15s;
        }
        .panel-action:hover { color: #00bcbc; }

        .decision-row {
          padding: 14px 20px;
          border-bottom: 1px solid rgba(255,255,255,0.03);
          display: flex;
          align-items: flex-start;
          gap: 12px;
          transition: background 0.15s;
        }
        .decision-row:last-child { border-bottom: none; }
        .decision-row:hover { background: rgba(255,255,255,0.02); }

        .decision-icon {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background: rgba(255,255,255,0.04);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: var(--text-base);
          color: #475569;
          flex-shrink: 0;
          margin-top: 1px;
        }

        .decision-content { flex: 1; min-width: 0; }
        .decision-agent { var(--text-sm); color: #00bcbc; margin-bottom: 3px; }
        .decision-action { var(--text-base); color: #94a3b8; line-height: 1.4; }
        .decision-meta { display: flex; align-items: center; gap: 10px; margin-top: 6px; }
        .decision-time { var(--text-xs); color: #334155; }
        .decision-status {
          font-size: var(--text-xs);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          padding: 2px 7px;
          border-radius: 4px;
          font-weight: 500;
        }

        .alert-box {
          background: rgba(8,14,24,0.8);
          border: 1px solid rgba(239,68,68,0.2);
          border-radius: 10px;
          padding: 20px;
          text-align: center;
        }

        .alert-icon {
          font-size: 32px;
          margin-bottom: 12px;
        }

        .alert-title {
          font-family: var(--font-display);
          font-size: 14px;
          font-weight: 700;
          color: #f8fafc;
          margin-bottom: 6px;
        }

        .alert-msg {
          font-size: var(--text-sm);
          color: #475569;
          line-height: 1.6;
          margin-bottom: 16px;
        }

        .status-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 6px;
          border: 1px solid rgba(239,68,68,0.2);
          background: rgba(239,68,68,0.05);
          font-size: var(--text-sm);
          color: #ef4444;
        }

        .pulse {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #ef4444;
          animation: pulse 1.5s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.85); }
        }

        @media (max-width: 1100px) {
          .metrics-grid { grid-template-columns: repeat(2, 1fr); }
          .main-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="cockpit-header">
        <div className="cockpit-breadcrumb">
          <span>←</span>
          <span>Back to Planner</span>
        </div>
        <div className="cockpit-title">Cockpit</div>
        <div className="cockpit-meta">
          Welcome back, {user?.name} · {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* Metrics */}
      <div className="metrics-grid">
        {metrics.map(m => (
          <div key={m.label} className="metric-card">
            <div className="metric-label">{m.label}</div>
            <div className="metric-value">{m.value}</div>
            <div className="metric-delta" style={{ color: m.up ? '#00bcbc' : '#ef4444' }}>
              <span>{m.up ? '↑' : '↓'}</span>
              <span>{m.delta} vs last period</span>
            </div>
          </div>
        ))}
      </div>

      <div className="main-grid">
        {/* Recent Agent Decisions */}
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Agent Decisions</span>
            <button className="panel-action">View all →</button>
          </div>
          {recentDecisions.map((d, i) => (
            <div key={i} className="decision-row">
              <div className="decision-icon">{d.icon}</div>
              <div className="decision-content">
                <div className="decision-agent">{d.agent}</div>
                <div className="decision-action">{d.action}</div>
                <div className="decision-meta">
                  <span className="decision-time">{d.time}</span>
                  <span
                    className="decision-status"
                    style={{
                      color: statusColor[d.status],
                      background: `${statusColor[d.status]}14`,
                      border: `1px solid ${statusColor[d.status]}30`,
                    }}
                  >
                    {d.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Backend Status */}
        <div>
          <div className="alert-box">
            <div className="alert-icon">⚠</div>
            <div className="alert-title">Backend Offline</div>
            <div className="alert-msg">
              Failed to load cockpit data.<br />
              Is the backend running?
            </div>
            <div className="status-pill">
              <span className="pulse" />
              <span>Connection lost</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
