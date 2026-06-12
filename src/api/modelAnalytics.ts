const MOCK_API_BASE = 'https://jsonplaceholder.typicode.com'

export interface DateRange {
  startDate: string
  endDate: string
}

export interface ContributionStatCards {
  iRevenuePaid: number
  iRoas: number
  baselineRevenue: number
  iProfit: number
  iPoas: number
  iProfitMargin: number
}

export interface ContributionTableRow {
  id: string
  category: string
  parentId: string | null
  spend: number | null
  iRevenue: number
  iOrders: number | null
  iRoas: number | null
  iCpa: number | null
  contributionPct: number
  confidenceInterval: string | null
  miRoas: number | null
  mcRoas: number | null
  iProfit: number | null
  iPoas: number | null
  iProfitMargin: number | null
  causal: string | null
}

export interface ActualPredictedPoint {
  date: string
  actual: number
  predicted: number
}

export interface SpendTrendPoint {
  date: string
  totalSpend: number
  paidSpend: number
}

export interface ModelAnalyticsMeta {
  networkMs: number
  rowCount: number
  dateRange: DateRange
  requestUrl: string
}

export interface ContributionTableResponse {
  stats: ContributionStatCards
  rows: ContributionTableRow[]
  _meta: ModelAnalyticsMeta
}

export interface ActualPredictedResponse {
  points: ActualPredictedPoint[]
  _meta: ModelAnalyticsMeta
}

export interface SpendTrendResponse {
  points: SpendTrendPoint[]
  _meta: ModelAnalyticsMeta
}

export const modelAnalyticsFetchCounts = {
  contribution: 0,
  actualPredicted: 0,
  spendTrend: 0,
}

const CHANNELS = [
  'Facebook', 'Google', 'Email', 'Instagram', 'Snapchat',
  'Amazon', 'TikTok', 'YouTube', 'CTV', 'Pinterest',
]

type AnalyticsEndpoint = 'posts' | 'comments' | 'albums'

function daysBetween(start: string, end: string) {
  const startMs = new Date(start).getTime()
  const endMs = new Date(end).getTime()
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs < startMs) return 30
  return Math.min(365, Math.max(1, Math.ceil((endMs - startMs) / 86_400_000) + 1))
}

function hashRange(modelId: string, range: DateRange) {
  return `${modelId}:${range.startDate}:${range.endDate}`.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
}

async function callMockApi(
  endpoint: AnalyticsEndpoint,
  apiName: string,
  modelId: string,
  range: DateRange,
  requestNo: number,
) {
  const requestUrl = `${MOCK_API_BASE}/${endpoint}`
  const payload = {
    api: apiName,
    modelId,
    startDate: range.startDate,
    endDate: range.endDate,
  }

  console.info(
    `[model analytics] ${apiName} — POST ${requestUrl}`,
    payload,
    `(request #${requestNo})`,
  )

  const networkStart = performance.now()
  const response = await fetch(requestUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error(`${apiName} failed (${response.status})`)
  }

  await response.json()
  const networkMs = performance.now() - networkStart

  return { networkMs, requestUrl }
}

export async function fetchContributionTable(
  modelId: string,
  range: DateRange,
): Promise<ContributionTableResponse> {
  modelAnalyticsFetchCounts.contribution += 1
  const requestNo = modelAnalyticsFetchCounts.contribution

  const { networkMs, requestUrl } = await callMockApi(
    'posts',
    'contribution-table',
    modelId,
    range,
    requestNo,
  )

  const seed = hashRange(modelId, range)
  const dayFactor = daysBetween(range.startDate, range.endDate) / 365
  const scale = 0.85 + (seed % 30) / 100 + dayFactor * 0.1

  const paidSpend = Math.round(1_874_000 * scale)
  const paidRevenue = Math.round(12_349_168 * scale)
  const baselineRevenue = Math.round(7_559_330 * scale)
  const contextualRevenue = Math.round(2_966_000 * scale)
  const totalRevenue = paidRevenue + baselineRevenue + contextualRevenue
  const paidOrders = Math.round(1_200_000 * scale)
  const paidProfit = Math.round(-205_296_118 * scale)
  const paidRoas = Number((paidRevenue / paidSpend).toFixed(2))
  const paidCpa = Number((paidSpend / paidOrders).toFixed(2))
  const paidPoas = Number((paidProfit / paidSpend).toFixed(2))
  const paidMargin = Number(((paidProfit / paidRevenue) * 100).toFixed(2))

  const paidChildren: ContributionTableRow[] = CHANNELS.slice(0, 5).map((channel, index) => {
    const childSpend = Math.round(paidSpend * (0.12 + (index % 4) * 0.05))
    const childRevenue = Math.round(childSpend * (4 + (seed + index) % 5))
    const childOrders = Math.round(childRevenue / 12)
    const childProfit = Math.round(childRevenue * -0.85)
    return {
      id: `paid-${index}`,
      category: channel,
      parentId: 'paid',
      spend: childSpend,
      iRevenue: childRevenue,
      iOrders: childOrders,
      iRoas: Number((childRevenue / childSpend).toFixed(2)),
      iCpa: Number((childSpend / childOrders).toFixed(2)),
      contributionPct: Number((childRevenue / paidRevenue * 54 * 0.2).toFixed(2)),
      confidenceInterval: `${(0.1 + index * 0.05).toFixed(2)}-${(1.2 + index * 0.1).toFixed(2)}`,
      miRoas: Number((2 + index * 0.3).toFixed(2)),
      mcRoas: Number((1.5 + index * 0.2).toFixed(2)),
      iProfit: childProfit,
      iPoas: Number((childProfit / childSpend).toFixed(2)),
      iProfitMargin: Number(((childProfit / childRevenue) * 100).toFixed(2)),
      causal: index % 2 === 0 ? 'Yes' : 'No',
    }
  })

  const rows: ContributionTableRow[] = [
    {
      id: 'paid',
      category: 'Paid',
      parentId: null,
      spend: paidSpend,
      iRevenue: paidRevenue,
      iOrders: paidOrders,
      iRoas: paidRoas,
      iCpa: paidCpa,
      contributionPct: 54.0,
      confidenceInterval: '0.15-1.35',
      miRoas: 6.59,
      mcRoas: 4.82,
      iProfit: paidProfit,
      iPoas: paidPoas,
      iProfitMargin: paidMargin,
      causal: '—',
    },
    ...paidChildren,
    {
      id: 'baseline',
      category: 'Baseline',
      parentId: null,
      spend: null,
      iRevenue: baselineRevenue,
      iOrders: null,
      iRoas: 0,
      iCpa: null,
      contributionPct: 33.04,
      confidenceInterval: null,
      miRoas: null,
      mcRoas: null,
      iProfit: null,
      iPoas: null,
      iProfitMargin: null,
      causal: '—',
    },
    {
      id: 'contextual',
      category: 'Contextual',
      parentId: null,
      spend: null,
      iRevenue: contextualRevenue,
      iOrders: null,
      iRoas: 0,
      iCpa: null,
      contributionPct: 12.97,
      confidenceInterval: null,
      miRoas: null,
      mcRoas: null,
      iProfit: Math.round(-58_040_000 * scale),
      iPoas: null,
      iProfitMargin: null,
      causal: '—',
    },
    {
      id: 'total',
      category: 'Total',
      parentId: null,
      spend: paidSpend,
      iRevenue: totalRevenue,
      iOrders: paidOrders,
      iRoas: paidRoas,
      iCpa: paidCpa,
      contributionPct: 100,
      confidenceInterval: null,
      miRoas: null,
      mcRoas: null,
      iProfit: paidProfit + Math.round(-58_040_000 * scale),
      iPoas: paidPoas,
      iProfitMargin: paidMargin,
      causal: '—',
    },
  ]

  const stats: ContributionStatCards = {
    iRevenuePaid: paidRevenue,
    iRoas: paidRoas,
    baselineRevenue,
    iProfit: paidProfit,
    iPoas: paidPoas,
    iProfitMargin: paidMargin,
  }

  return {
    stats,
    rows,
    _meta: { networkMs, rowCount: rows.length, dateRange: range, requestUrl },
  }
}

export async function fetchActualPredictedData(
  modelId: string,
  range: DateRange,
): Promise<ActualPredictedResponse> {
  modelAnalyticsFetchCounts.actualPredicted += 1
  const requestNo = modelAnalyticsFetchCounts.actualPredicted

  const { networkMs, requestUrl } = await callMockApi(
    'comments',
    'actual-predicted',
    modelId,
    range,
    requestNo,
  )

  const dayCount = daysBetween(range.startDate, range.endDate)
  const seed = hashRange(modelId, range)

  const points: ActualPredictedPoint[] = Array.from({ length: dayCount }, (_, dayIndex) => {
    const actual = 8_000 + dayIndex * 90 + (seed % 500) + (dayIndex % 6) * 120
    const predicted = actual * (0.96 + ((seed + dayIndex) % 7) / 100)
    const date = new Date(range.startDate)
    date.setDate(date.getDate() + dayIndex)
    return {
      date: date.toISOString().slice(0, 10),
      actual: Math.round(actual),
      predicted: Math.round(predicted),
    }
  })

  return {
    points,
    _meta: { networkMs, rowCount: points.length, dateRange: range, requestUrl },
  }
}

export async function fetchSpendTrend(
  modelId: string,
  range: DateRange,
): Promise<SpendTrendResponse> {
  modelAnalyticsFetchCounts.spendTrend += 1
  const requestNo = modelAnalyticsFetchCounts.spendTrend

  const { networkMs, requestUrl } = await callMockApi(
    'albums',
    'spend-trend',
    modelId,
    range,
    requestNo,
  )

  const dayCount = daysBetween(range.startDate, range.endDate)
  const seed = hashRange(modelId, range)

  const points: SpendTrendPoint[] = Array.from({ length: dayCount }, (_, dayIndex) => {
    const totalSpend = 2_400 + dayIndex * 18 + (seed % 300) + (dayIndex % 4) * 55
    const paidSpend = totalSpend * (0.72 + ((seed + dayIndex) % 5) / 100)
    const date = new Date(range.startDate)
    date.setDate(date.getDate() + dayIndex)
    return {
      date: date.toISOString().slice(0, 10),
      totalSpend: Math.round(totalSpend),
      paidSpend: Math.round(paidSpend),
    }
  })

  return {
    points,
    _meta: { networkMs, rowCount: points.length, dateRange: range, requestUrl },
  }
}
