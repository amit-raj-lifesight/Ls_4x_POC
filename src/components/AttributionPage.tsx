import { useState } from 'react'
import PageShell from '@/components/PageShell'
import VirtualizedInfiniteTable, { moneyCell, type TableColumn } from '@/components/VirtualizedInfiniteTable'
import {
  ATTRIBUTION_TOTAL,
  type AttributionTab,
  type CampaignRow,
  type ChannelRow,
  type TacticRow,
} from '@/api/attribution'

const TABS: { id: AttributionTab; label: string }[] = [
  { id: 'channel', label: 'Channel' },
  { id: 'tactic', label: 'Tactic' },
  { id: 'campaign', label: 'Campaign' },
]

const statusStyle = (color: string) => ({
  color,
  background: `${color}14`,
  border: `1px solid ${color}30`,
})

const channelColumns: TableColumn<ChannelRow>[] = [
  { key: 'id', header: 'ID', width: '72px', render: row => row.id },
  { key: 'name', header: 'Channel', width: '240px', render: row => row.name },
  { key: 'platform', header: 'Platform', width: '120px', render: row => row.platform },
  { key: 'spend', header: 'Spend', width: '120px', align: 'right', render: row => moneyCell(row.spend) },
  { key: 'revenue', header: 'Revenue', width: '120px', align: 'right', render: row => moneyCell(row.revenue) },
  { key: 'roas', header: 'ROAS', width: '88px', align: 'right', render: row => row.roas.toFixed(2) },
  { key: 'conversions', header: 'Conv.', width: '96px', align: 'right', render: row => row.conversions.toLocaleString() },
  { key: 'impressionShare', header: 'Imp. Share', width: '110px', align: 'right', render: row => `${row.impressionShare}%` },
]

const tacticColumns: TableColumn<TacticRow>[] = [
  { key: 'id', header: 'ID', width: '72px', render: row => row.id },
  { key: 'name', header: 'Tactic', width: '240px', render: row => row.name },
  { key: 'channel', header: 'Channel', width: '120px', render: row => row.channel },
  { key: 'type', header: 'Type', width: '120px', render: row => row.type },
  { key: 'spend', header: 'Spend', width: '120px', align: 'right', render: row => moneyCell(row.spend) },
  { key: 'attributedRevenue', header: 'Attr. Rev', width: '120px', align: 'right', render: row => moneyCell(row.attributedRevenue) },
  { key: 'lift', header: 'Lift', width: '88px', align: 'right', render: row => `${row.lift}%` },
  {
    key: 'status',
    header: 'Status',
    width: '110px',
    render: row => (
      <span
        className="status-pill"
        style={statusStyle(
          row.status === 'active' ? '#00bcbc' : row.status === 'testing' ? '#f59e0b' : '#64748b',
        )}
      >
        {row.status}
      </span>
    ),
  },
]

const campaignColumns: TableColumn<CampaignRow>[] = [
  { key: 'id', header: 'ID', width: '72px', render: row => row.id },
  { key: 'name', header: 'Campaign', width: '260px', render: row => row.name },
  { key: 'tactic', header: 'Tactic', width: '180px', render: row => row.tactic },
  { key: 'channel', header: 'Channel', width: '120px', render: row => row.channel },
  { key: 'spend', header: 'Spend', width: '120px', align: 'right', render: row => moneyCell(row.spend) },
  { key: 'clicks', header: 'Clicks', width: '100px', align: 'right', render: row => row.clicks.toLocaleString() },
  { key: 'conversions', header: 'Conv.', width: '96px', align: 'right', render: row => row.conversions.toLocaleString() },
  { key: 'cpa', header: 'CPA', width: '96px', align: 'right', render: row => moneyCell(row.cpa) },
  {
    key: 'status',
    header: 'Status',
    width: '110px',
    render: row => (
      <span
        className="status-pill"
        style={statusStyle(
          row.status === 'live' ? '#00bcbc' : row.status === 'scheduled' ? '#818cf8' : '#64748b',
        )}
      >
        {row.status}
      </span>
    ),
  },
]

export default function AttributionPage() {
  const [activeTab, setActiveTab] = useState<AttributionTab>('channel')

  return (
    <PageShell
      breadcrumb="LAB / Attribution"
      title="Attribution"
      meta={`${ATTRIBUTION_TOTAL.toLocaleString()} rows per tab · infinite scroll · @tanstack/react-virtual`}
    >
      <div className="tab-bar">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`tab-chip ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="panel" style={{ padding: '16px' }}>
        {activeTab === 'channel' && (
          <VirtualizedInfiniteTable tab="channel" columns={channelColumns} />
        )}
        {activeTab === 'tactic' && (
          <VirtualizedInfiniteTable tab="tactic" columns={tacticColumns} />
        )}
        {activeTab === 'campaign' && (
          <VirtualizedInfiniteTable tab="campaign" columns={campaignColumns} />
        )}
      </div>

      <style>{`
        .tab-bar {
          display: flex;
          gap: 8px;
          margin-bottom: 16px;
        }
        .tab-chip {
          padding: 8px 14px;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.02);
          color: #64748b;
          font-size: var(--text-sm);
          cursor: pointer;
          
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }
        .tab-chip.active {
          border-color: rgba(0,188,188,0.3);
          background: rgba(0,188,188,0.08);
          color: #00bcbc;
        }
        .tab-chip:hover {
          color: #94a3b8;
        }
      `}</style>
    </PageShell>
  )
}
