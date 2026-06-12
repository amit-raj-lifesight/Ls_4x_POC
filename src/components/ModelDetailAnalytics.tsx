import { useLayoutEffect, useRef, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatChartMs, type PreparedChartData } from '@/lib/modelChartData'

interface ModelDetailAnalyticsProps {
  chartData: PreparedChartData
  isVisible: boolean
  networkMs: number
  fromCache: boolean
  payloadBytes: number
}

const CHART_COLORS = ['#00bcbc', '#818cf8', '#22d3ee', '#a78bfa', '#34d399', '#f59e0b', '#f472b6', '#94a3b8']

const chartTooltipStyle = {
  background: '#0a1018',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 8,
  fontSize: 14,
  
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div>
      <div className="chart-stat-label">{label}</div>
      <div className="chart-stat-value" style={{ color: accent ?? '#e2e8f0' }}>{value}</div>
    </div>
  )
}

export default function ModelDetailAnalytics({
  chartData,
  isVisible,
  networkMs,
  fromCache,
  payloadBytes,
}: ModelDetailAnalyticsProps) {
  const hasRenderedOnce = useRef(false)
  const [initialRenderMs, setInitialRenderMs] = useState<number | null>(null)
  const [tabSwitchMs, setTabSwitchMs] = useState<number | null>(null)
  const [tabSwitchCount, setTabSwitchCount] = useState(0)

  useLayoutEffect(() => {
    if (!isVisible) return

    const start = performance.now()
    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const elapsed = performance.now() - start
        if (!hasRenderedOnce.current) {
          hasRenderedOnce.current = true
          setInitialRenderMs(elapsed)
        } else {
          setTabSwitchMs(elapsed)
          setTabSwitchCount(count => count + 1)
        }
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [isVisible])

  const savedNetworkMs = fromCache ? networkMs : 0

  return (
    <div className="analytics-wrap" aria-hidden={!isVisible}>
      <div className="chart-perf-panel">
        <Stat label="Chart data" value="Memoized — transform once" accent="#00bcbc" />
        <Stat label="Charts mounted" value="Kept alive across tabs" accent="#00bcbc" />
        <Stat
          label="First render"
          value={initialRenderMs !== null ? formatChartMs(initialRenderMs) : '…'}
        />
        <Stat
          label="Last tab switch"
          value={tabSwitchMs !== null ? formatChartMs(tabSwitchMs) : '—'}
          accent={tabSwitchMs !== null && tabSwitchMs < 20 ? '#34d399' : '#f59e0b'}
        />
        <Stat label="Tab revisits" value={String(tabSwitchCount)} />
        <Stat
          label="Transform (once)"
          value={formatChartMs(chartData.transformMs)}
        />
        <Stat
          label="Data source"
          value={fromCache ? 'React Query cache' : 'Network fetch'}
          accent={fromCache ? '#00bcbc' : '#f59e0b'}
        />
        <Stat
          label="Network saved"
          value={savedNetworkMs > 0 ? `~${savedNetworkMs.toFixed(0)} ms` : '—'}
          accent="#34d399"
        />
      </div>

      <div className="chart-perf-note">
        Charts stay mounted when you leave Analytics — switching back should be near-instant
        ({tabSwitchMs !== null && tabSwitchMs < 20 ? 'working' : 'open Analytics once, then toggle Overview ↔ Analytics'}).
        React Query caches the { (payloadBytes / 1024).toFixed(0) } KB payload; chart series are memoized separately.
      </div>

      <div className="charts-grid">
        <div className="chart-card chart-card-wide">
          <div className="chart-card-header">
            <span>Actual vs Predicted Revenue</span>
            <span className="chart-card-meta">{chartData.actualVsPredicted.length} daily points · 2 series</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData.actualVsPredicted} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 13 }} interval={Math.floor(chartData.actualVsPredicted.length / 8)} />
              <YAxis tick={{ fill: '#64748b', fontSize: 13 }} tickFormatter={v => `${(Number(v) / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 14 }} />
              <Line type="monotone" dataKey="actual" stroke="#00bcbc" dot={false} strokeWidth={1.5} isAnimationActive={false} />
              <Line type="monotone" dataKey="predicted" stroke="#818cf8" dot={false} strokeWidth={1.5} strokeDasharray="4 4" isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <span>Channel Contribution</span>
            <span className="chart-card-meta">{chartData.channelContribution.length} channels</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData.channelContribution.slice(0, 40)} margin={{ top: 8, right: 12, left: 0, bottom: 40 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="channel" tick={{ fill: '#64748b', fontSize: 12 }} angle={-35} textAnchor="end" height={60} interval={2} />
              <YAxis tick={{ fill: '#64748b', fontSize: 13 }} tickFormatter={v => `${(Number(v) / 1_000_000).toFixed(1)}M`} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Bar dataKey="contribution" fill="#00bcbc" isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card chart-card-wide">
          <div className="chart-card-header">
            <span>Stacked Spend Trend (top 8 channels)</span>
            <span className="chart-card-meta">{chartData.spendTrendStacked.length} days × {chartData.stackChannelKeys.length} series</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData.spendTrendStacked} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 13 }} interval={Math.floor(chartData.spendTrendStacked.length / 8)} />
              <YAxis tick={{ fill: '#64748b', fontSize: 13 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 13 }} />
              {chartData.stackChannelKeys.map((channel, index) => (
                <Area
                  key={channel}
                  type="monotone"
                  dataKey={channel}
                  stackId="spend"
                  stroke={CHART_COLORS[index % CHART_COLORS.length]}
                  fill={CHART_COLORS[index % CHART_COLORS.length]}
                  fillOpacity={0.5}
                  isAnimationActive={false}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <span>Spend vs ROAS</span>
            <span className="chart-card-meta">{chartData.channelRoas.length} scatter points</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <ScatterChart margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" />
              <XAxis type="number" dataKey="spend" name="Spend" tick={{ fill: '#64748b', fontSize: 13 }} tickFormatter={v => `${(Number(v) / 1_000_000).toFixed(1)}M`} />
              <YAxis type="number" dataKey="roas" name="ROAS" tick={{ fill: '#64748b', fontSize: 13 }} />
              <Tooltip contentStyle={chartTooltipStyle} cursor={{ strokeDasharray: '3 3' }} />
              <Scatter data={chartData.channelRoas} fill="#22d3ee" isAnimationActive={false} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      <style>{`
        .analytics-wrap { display: flex; flex-direction: column; gap: 14px; }
        .chart-perf-panel {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          padding: 14px 16px;
          border-radius: 10px;
          background: rgba(0, 188, 188, 0.04);
          border: 1px solid rgba(0, 188, 188, 0.15);
        }
        .chart-stat-label {
          font-size: var(--text-xs);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #475569;
          margin-bottom: 4px;
        }
        .chart-stat-value {
          font-size: var(--text-sm);
        }
        .chart-perf-note {
          font-size: var(--text-xs);
          color: #64748b;
          line-height: 1.6;
        }
        .charts-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }
        .chart-card {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 10px;
          padding: 12px;
        }
        .chart-card-wide {
          grid-column: span 2;
        }
        .chart-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
          font-size: var(--text-sm);
          color: #94a3b8;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }
        .chart-card-meta {
          font-size: var(--text-xs);
          color: #475569;
          text-transform: none;
          letter-spacing: 0;
        }
      `}</style>
    </div>
  )
}
