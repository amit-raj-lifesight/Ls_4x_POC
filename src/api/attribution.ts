export type AttributionTab = 'channel' | 'tactic' | 'campaign'

export const ATTRIBUTION_TOTAL = 5_000
export const ATTRIBUTION_PAGE_SIZE = 100

export interface ChannelRow {
  id: number
  name: string
  platform: string
  spend: number
  revenue: number
  roas: number
  conversions: number
  impressionShare: number
}

export interface TacticRow {
  id: number
  name: string
  channel: string
  type: string
  spend: number
  attributedRevenue: number
  lift: number
  status: 'active' | 'paused' | 'testing'
}

export interface CampaignRow {
  id: number
  name: string
  tactic: string
  channel: string
  spend: number
  clicks: number
  conversions: number
  cpa: number
  status: 'live' | 'completed' | 'scheduled'
}

export type AttributionRow = ChannelRow | TacticRow | CampaignRow

export interface AttributionPageResult<T extends AttributionRow = AttributionRow> {
  rows: T[]
  nextPage?: number
  total: number
  page: number
}

export const attributionFetchCounts: Record<AttributionTab, number> = {
  channel: 0,
  tactic: 0,
  campaign: 0,
}

const CHANNELS = ['Meta', 'Google', 'TikTok', 'YouTube', 'CTV', 'Search', 'Email']
const TACTIC_TYPES = ['retargeting', 'prospecting', 'brand', 'performance', 'always-on']
const CAMPAIGN_STATUSES: CampaignRow['status'][] = ['live', 'completed', 'scheduled']
const TACTIC_STATUSES: TacticRow['status'][] = ['active', 'paused', 'testing']

const datasetCache: Partial<Record<AttributionTab, AttributionRow[]>> = {}

function generateChannelDataset(): ChannelRow[] {
  const rows: ChannelRow[] = []
  for (let i = 0; i < ATTRIBUTION_TOTAL; i++) {
    const spend = 1_000 + ((i * 137) % 500_000)
    const revenue = spend * (1.2 + (i % 30) / 10)
    rows.push({
      id: i + 1,
      name: `${CHANNELS[i % CHANNELS.length]} Channel ${i + 1}`,
      platform: CHANNELS[i % CHANNELS.length],
      spend,
      revenue: Math.round(revenue),
      roas: Number((revenue / spend).toFixed(2)),
      conversions: Math.floor(revenue / 85),
      impressionShare: 5 + (i % 95),
    })
  }
  return rows
}

function generateTacticDataset(): TacticRow[] {
  const rows: TacticRow[] = []
  for (let i = 0; i < ATTRIBUTION_TOTAL; i++) {
    const spend = 800 + ((i * 91) % 250_000)
    const attributedRevenue = spend * (1.1 + (i % 25) / 10)
    rows.push({
      id: i + 1,
      name: `${TACTIC_TYPES[i % TACTIC_TYPES.length]} Tactic ${i + 1}`,
      channel: CHANNELS[i % CHANNELS.length],
      type: TACTIC_TYPES[i % TACTIC_TYPES.length],
      spend,
      attributedRevenue: Math.round(attributedRevenue),
      lift: Number((8 + (i % 40) / 2).toFixed(1)),
      status: TACTIC_STATUSES[i % TACTIC_STATUSES.length],
    })
  }
  return rows
}

function generateCampaignDataset(): CampaignRow[] {
  const rows: CampaignRow[] = []
  for (let i = 0; i < ATTRIBUTION_TOTAL; i++) {
    const spend = 500 + ((i * 73) % 180_000)
    const clicks = 200 + ((i * 17) % 80_000)
    const conversions = Math.max(1, Math.floor(clicks * (0.01 + (i % 8) / 100)))
    rows.push({
      id: i + 1,
      name: `Campaign ${i + 1} · ${CHANNELS[i % CHANNELS.length]}`,
      tactic: `${TACTIC_TYPES[i % TACTIC_TYPES.length]} Tactic ${((i % 120) + 1)}`,
      channel: CHANNELS[i % CHANNELS.length],
      spend,
      clicks,
      conversions,
      cpa: Number((spend / conversions).toFixed(2)),
      status: CAMPAIGN_STATUSES[i % CAMPAIGN_STATUSES.length],
    })
  }
  return rows
}

function getDataset(tab: AttributionTab): AttributionRow[] {
  if (!datasetCache[tab]) {
    datasetCache[tab] =
      tab === 'channel'
        ? generateChannelDataset()
        : tab === 'tactic'
          ? generateTacticDataset()
          : generateCampaignDataset()
  }
  return datasetCache[tab]!
}

async function simulateNetworkDelay() {
  await new Promise(resolve => setTimeout(resolve, 120))
}

export async function fetchAttributionPage<T extends AttributionRow>(
  tab: AttributionTab,
  page: number,
): Promise<AttributionPageResult<T>> {
  attributionFetchCounts[tab] += 1
  console.info(`[attribution API] ${tab} page ${page} — chunk request #${attributionFetchCounts[tab]}`)

  await simulateNetworkDelay()

  const dataset = getDataset(tab)
  const start = page * ATTRIBUTION_PAGE_SIZE
  const rows = dataset.slice(start, start + ATTRIBUTION_PAGE_SIZE) as T[]
  const hasMore = start + ATTRIBUTION_PAGE_SIZE < dataset.length

  return {
    rows,
    nextPage: hasMore ? page + 1 : undefined,
    total: dataset.length,
    page,
  }
}

export function getDatasetSize(tab: AttributionTab) {
  return getDataset(tab).length
}
