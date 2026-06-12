import type { ModelDetailData } from '@/api/modelDetail'

export interface TimeSeriesPoint {
  date: string
  actual: number
  predicted: number
  residual: number
}

export interface ChannelContributionPoint {
  channel: string
  spend: number
  contribution: number
  roas: number
}

export interface StackedSpendPoint {
  date: string
  [channel: string]: number | string
}

export interface PreparedChartData {
  actualVsPredicted: TimeSeriesPoint[]
  channelContribution: ChannelContributionPoint[]
  spendTrendStacked: StackedSpendPoint[]
  stackChannelKeys: string[]
  channelRoas: ChannelContributionPoint[]
  transformMs: number
  totalPoints: number
}

const STACK_CHANNEL_COUNT = 8

const chartDataCache = new Map<number, PreparedChartData>()

export function getOrPrepareAnalyticsChartData(model: ModelDetailData): PreparedChartData {
  const cached = chartDataCache.get(model.id)
  if (cached) return cached

  const prepared = prepareAnalyticsChartData(model)
  chartDataCache.set(model.id, prepared)
  return prepared
}

export function clearAnalyticsChartDataCache(modelId?: number) {
  if (modelId !== undefined) chartDataCache.delete(modelId)
  else chartDataCache.clear()
}

export function prepareAnalyticsChartData(model: ModelDetailData): PreparedChartData {
  const start = performance.now()
  const spendColumns = model.selectedSchema.spends.map(s => s.excelOriginalColumnName)
  const channelByColumn = new Map(
    model.selectedSchema.spends.map(s => [s.excelOriginalColumnName, s.parentId]),
  )

  const actualVsPredicted: TimeSeriesPoint[] = model.dailyMetrics.map((row, index) => {
    const actual = Number(row.revenue)
    const noise = Math.sin(index / 14) * 1200 + (index % 9) * 80
    const predicted = actual * (0.97 + (index % 5) * 0.006) + noise
    return {
      date: String(row.date),
      actual: Math.round(actual),
      predicted: Math.round(predicted),
      residual: Math.round(actual - predicted),
    }
  })

  const channelTotals = new Map<string, { spend: number; contribution: number }>()
  model.dailyMetrics.forEach(row => {
    spendColumns.forEach(column => {
      const channel = channelByColumn.get(column) ?? column
      const spend = Number(row[column] ?? 0)
      const current = channelTotals.get(channel) ?? { spend: 0, contribution: 0 }
      current.spend += spend
      current.contribution += spend * (1.4 + (spend % 7) / 10)
      channelTotals.set(channel, current)
    })
  })

  const channelContribution: ChannelContributionPoint[] = Array.from(channelTotals.entries())
    .map(([channel, totals]) => ({
      channel,
      spend: Math.round(totals.spend),
      contribution: Math.round(totals.contribution),
      roas: Number((totals.contribution / Math.max(totals.spend, 1)).toFixed(2)),
    }))
    .sort((a, b) => b.contribution - a.contribution)

  const topChannels = channelContribution.slice(0, STACK_CHANNEL_COUNT).map(item => item.channel)

  const spendTrendStacked: StackedSpendPoint[] = model.dailyMetrics.map(row => {
    const point: StackedSpendPoint = { date: String(row.date) }
    spendColumns.forEach(column => {
      const channel = channelByColumn.get(column) ?? column
      if (!topChannels.includes(channel)) return
      const value = Number(row[column] ?? 0)
      point[channel] = (Number(point[channel] ?? 0) + value)
    })
    return point
  })

  const transformMs = performance.now() - start
  const totalPoints =
    actualVsPredicted.length * 3 +
    channelContribution.length * 4 +
    spendTrendStacked.length * (topChannels.length + 1) +
    channelContribution.length * 2

  return {
    actualVsPredicted,
    channelContribution,
    spendTrendStacked,
    stackChannelKeys: topChannels,
    channelRoas: channelContribution,
    transformMs,
    totalPoints,
  }
}

export function formatChartMs(ms: number) {
  return ms < 1 ? '<1 ms' : `${ms.toFixed(1)} ms`
}
