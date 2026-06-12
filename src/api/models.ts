const BASE_URL = 'https://jsonplaceholder.typicode.com'

export type ModelCategory = 'attribution' | 'forecast' | 'mmm' | 'incrementality'
export type ModelStatus = 'active' | 'draft' | 'archived'

export interface Model {
  id: number
  userId: number
  title: string
  body: string
  category: ModelCategory
  status: ModelStatus
}

export interface CreateModelInput {
  title: string
  body: string
  category: ModelCategory
  status: ModelStatus
  userId: number
}

export const DATASET_SIZE = 5_000
export const CATEGORIES: ModelCategory[] = ['attribution', 'forecast', 'mmm', 'incrementality']
export const STATUSES: ModelStatus[] = ['active', 'draft', 'archived']

export const apiFetchCounts = {
  list: 0,
  detail: 0,
}

let expandedCache: Model[] | null = null
const localModelsById = new Map<number, Model>()
let nextLocalId = DATASET_SIZE + 1

function getLocalModels() {
  return Array.from(localModelsById.values())
}

async function fetchBasePosts(): Promise<Omit<Model, 'category' | 'status'>[]> {
  const response = await fetch(`${BASE_URL}/posts`)
  if (!response.ok) throw new Error(`Failed to load models (${response.status})`)
  return response.json()
}

export function expandModelsDataset(
  base: Omit<Model, 'category' | 'status'>[],
  targetCount: number,
): Model[] {
  const result: Model[] = []

  for (let i = 0; i < targetCount; i++) {
    const source = base[i % base.length]
    const copy = Math.floor(i / base.length) + 1
    result.push({
      id: i + 1,
      userId: (i % 10) + 1,
      title: copy === 1 ? source.title : `${source.title} · v${copy}`,
      body: source.body,
      category: CATEGORIES[i % CATEGORIES.length],
      status: STATUSES[i % STATUSES.length],
    })
  }

  return result
}

export async function fetchModels(): Promise<Model[]> {
  apiFetchCounts.list += 1
  console.info(`[models API] fetchModels — network request #${apiFetchCounts.list}`)

  const base = await fetchBasePosts()
  expandedCache = [...getLocalModels(), ...expandModelsDataset(base, DATASET_SIZE)]
  console.info(`[models API] expanded ${base.length} posts → ${expandedCache.length} models (${getLocalModels().length} local)`)
  return expandedCache
}

export async function createModel(input: CreateModelInput): Promise<Model> {
  await new Promise(resolve => setTimeout(resolve, 500))

  const model: Model = {
    id: nextLocalId++,
    ...input,
  }

  localModelsById.set(model.id, model)
  if (expandedCache) {
    expandedCache = [model, ...expandedCache]
  }

  console.info('[models API] createModel — added local model', model)
  return model
}

export function getLocalModelById(id: number) {
  return localModelsById.get(id)
}

export async function fetchModelById(id: string): Promise<Model> {
  const numId = Number(id)
  const local = localModelsById.get(numId)
  if (local) {
    apiFetchCounts.detail += 1
    console.info(`[models API] fetchModelById(${id}) — local model #${apiFetchCounts.detail} (no network)`)
    return local
  }

  apiFetchCounts.detail += 1
  console.info(`[models API] fetchModelById(${id}) — network request #${apiFetchCounts.detail}`)

  if (!Number.isFinite(numId) || numId < 1 || numId > DATASET_SIZE) {
    throw new Error(`Model ${id} not found`)
  }

  const sourcePostId = ((numId - 1) % 100) + 1
  const response = await fetch(`${BASE_URL}/posts/${sourcePostId}`)
  if (!response.ok) throw new Error(`Failed to load model ${id} (${response.status})`)

  const post: Omit<Model, 'category' | 'status'> = await response.json()
  const index = numId - 1
  const copy = Math.floor(index / 100) + 1

  return {
    id: numId,
    userId: (index % 10) + 1,
    title: copy === 1 ? post.title : `${post.title} · v${copy}`,
    body: post.body,
    category: CATEGORIES[index % CATEGORIES.length],
    status: STATUSES[index % STATUSES.length],
  }
}

export function clearModelsCache() {
  expandedCache = null
  localModelsById.clear()
  nextLocalId = DATASET_SIZE + 1
}
