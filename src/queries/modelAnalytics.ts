import { queryOptions } from '@tanstack/react-query'
import {
  fetchActualPredictedData,
  fetchContributionTable,
  fetchSpendTrend,
  type DateRange,
} from '@/api/modelAnalytics'

export const modelAnalyticsKeys = {
  all: ['models', 'analytics'] as const,
  contribution: (modelId: string, range: DateRange) =>
    [...modelAnalyticsKeys.all, modelId, 'contribution', range] as const,
  actualPredicted: (modelId: string, range: DateRange) =>
    [...modelAnalyticsKeys.all, modelId, 'actualPredicted', range] as const,
  spendTrend: (modelId: string, range: DateRange) =>
    [...modelAnalyticsKeys.all, modelId, 'spendTrend', range] as const,
}

export const contributionTableQueryOptions = (modelId: string, range: DateRange) =>
  queryOptions({
    queryKey: modelAnalyticsKeys.contribution(modelId, range),
    queryFn: () => fetchContributionTable(modelId, range),
    enabled: Boolean(modelId && range.startDate && range.endDate),
  })

export const actualPredictedQueryOptions = (modelId: string, range: DateRange) =>
  queryOptions({
    queryKey: modelAnalyticsKeys.actualPredicted(modelId, range),
    queryFn: () => fetchActualPredictedData(modelId, range),
    enabled: Boolean(modelId && range.startDate && range.endDate),
  })

export const spendTrendQueryOptions = (modelId: string, range: DateRange) =>
  queryOptions({
    queryKey: modelAnalyticsKeys.spendTrend(modelId, range),
    queryFn: () => fetchSpendTrend(modelId, range),
    enabled: Boolean(modelId && range.startDate && range.endDate),
  })
