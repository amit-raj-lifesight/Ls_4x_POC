import { infiniteQueryOptions } from '@tanstack/react-query'
import { fetchAttributionPage, type AttributionTab } from '@/api/attribution'

export const attributionKeys = {
  all: ['attribution'] as const,
  tab: (tab: AttributionTab) => [...attributionKeys.all, tab] as const,
}

export const attributionInfiniteQueryOptions = (tab: AttributionTab) =>
  infiniteQueryOptions({
    queryKey: attributionKeys.tab(tab),
    queryFn: ({ pageParam }) => fetchAttributionPage(tab, pageParam),
    initialPageParam: 0,
    getNextPageParam: lastPage => lastPage.nextPage,
    staleTime: Infinity,
    gcTime: 10 * 60_000,
  })
