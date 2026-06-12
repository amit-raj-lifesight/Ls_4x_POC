import { queryOptions } from '@tanstack/react-query'
import { fetchModelDetailById } from '@/api/modelDetail'
import { fetchModels } from '@/api/models'

export const modelKeys = {
  all: ['models'] as const,
  list: () => [...modelKeys.all, 'list'] as const,
  detail: (id: string) => [...modelKeys.all, 'detail', id] as const,
}

export const modelsListQueryOptions = () =>
  queryOptions({
    queryKey: modelKeys.list(),
    queryFn: fetchModels,
  })

export const modelDetailQueryOptions = (id: string) =>
  queryOptions({
    queryKey: modelKeys.detail(id),
    queryFn: () => fetchModelDetailById(id),
  })
