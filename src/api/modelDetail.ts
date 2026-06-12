import type { Model } from '@/api/models'
import { CATEGORIES, apiFetchCounts, getLocalModelById } from '@/api/models'

const BASE_URL = 'https://jsonplaceholder.typicode.com'

export interface Timestamp {
  seconds: number
  nanos: number
}

export interface SchemaColumn {
  modelConfigId: number
  excelOriginalColumnName: string
  tag: string
  categoryName: string
  parentId: string
  displayName: string | null
  sheetName: string | null
}

export interface HyperParameter {
  configId: number
  columnName: string
  adStockEffectType: string
  saturationEffectType: string
  alphas: number[]
  gammas: number[]
  thetas: number[]
}

export interface MmmSolution {
  solId: string
  confidence: number
  userSelected: boolean
  robynRecommended: boolean
  nrmse: number
  mape: number
  allTimeMape: number
  paidContributionPercentage: number
  nonPaidContributionPercentage: number
  actualVsPredictedAbsoluteErrorPercentage: number
}

export interface ModelDetailData {
  id: number
  createdAt: Timestamp
  createdBy: string | null
  updatedBy: string
  lastUpdatedAt: Timestamp
  modelName: string
  modelDisplayName: string | null
  inputType: string
  outcomeKPI: string
  gcsBucketName: string
  gcsPath: string
  modelStatus: string
  predictionAccuracy: string
  failedReason: string | null
  solId: string
  currency: string
  country: string
  fileName: string
  windowStartDate: string
  windowEndDate: string
  trainingEndDate: string
  adStock: string
  timePeriod: string
  selectedSchema: {
    date: SchemaColumn[]
    spends: SchemaColumn[]
    outcomeKPI: SchemaColumn[]
  }
  hyperParametersList: HyperParameter[]
  chosenHyperparameters: HyperParameter[]
  mmmSolutions: MmmSolution[]
  csvColumnHeaders: string[]
  prophetVars: string[]
  prophetSigns: string[]
  configIdToExcelColumnsMap: Record<string, SchemaColumn[]>
  excelColumnToConfigIdMapOfSelectedSchema: Record<string, number>
  fieldTagMap: Record<string, string>
  refreshDetails: Array<{
    modelType: string
    solId: string
    endDate: string
    modelStart: string
    path: string
    status: string
  }>
  dailyMetrics: Array<Record<string, number | string>>
}

export interface ModelDetailResponse {
  data: ModelDetailData
  success: boolean
  errors: string[]
  total: number
  current: number
  size: number
  next: boolean
  prev: boolean
  _meta: {
    payloadBytes: number
    generationMs: number
    networkMs: number
  }
}

const CHANNEL_PARENTS = [
  'Facebook', 'Google', 'Email', 'Instagram Retargeting', 'Snapchat',
  'Amazon', 'Influencers', 'Pinterest', 'Channel 1 CTV', 'TikTok',
  'YouTube', 'Linear TV', 'Radio', 'Podcast', 'DOOH', 'SMS',
]

const PROPHET_VARS = ['season', 'holiday', 'trend', 'monthly', 'weekly']

function nowTimestamp(): Timestamp {
  const ms = Date.now()
  return { seconds: Math.floor(ms / 1000), nanos: (ms % 1000) * 1_000_000 }
}

function buildSpendsSchema(count: number): SchemaColumn[] {
  return Array.from({ length: count }, (_, index) => {
    const channel = CHANNEL_PARENTS[index % CHANNEL_PARENTS.length]
    const columnName = `${channel.toLowerCase().replace(/\s+/g, '_')}_spend_${index + 1}`
    return {
      modelConfigId: 10_000 + index,
      excelOriginalColumnName: columnName,
      tag: 'UPLOAD',
      categoryName: 'spends',
      parentId: channel,
      displayName: null,
      sheetName: null,
    }
  })
}

function buildHyperParameters(spends: SchemaColumn[]): HyperParameter[] {
  return spends.map((spend, index) => ({
    configId: spend.modelConfigId,
    columnName: spend.excelOriginalColumnName,
    adStockEffectType: 'current',
    saturationEffectType: 'current',
    alphas: [1.1 + (index % 20) / 10, 2.5 + (index % 15) / 10],
    gammas: [0.3 + (index % 10) / 20, 0.7 + (index % 12) / 20],
    thetas: [0.01 + (index % 8) / 100, 0.05 + (index % 6) / 100],
  }))
}

function buildSolutions(count: number, selectedSolId: string): MmmSolution[] {
  return Array.from({ length: count }, (_, index) => {
    const solId = `${4 + Math.floor(index / 20)}_${900 + index}_${index % 10}`
    return {
      solId,
      confidence: 85 + (index % 15) + Math.random() * 0.9,
      userSelected: solId === selectedSolId,
      robynRecommended: solId === selectedSolId,
      nrmse: Number((0.02 + (index % 10) / 100).toFixed(4)),
      mape: Number((2 + (index % 8) / 10).toFixed(4)),
      allTimeMape: Number((3.2 + (index % 20) / 10).toFixed(4)),
      paidContributionPercentage: Number((65 + (index % 20)).toFixed(4)),
      nonPaidContributionPercentage: Number((35 - (index % 20)).toFixed(4)),
      actualVsPredictedAbsoluteErrorPercentage: Number((0.004 + (index % 10) / 1000).toFixed(4)),
    }
  })
}

function buildCsvHeaders(spends: SchemaColumn[], extraCount: number): string[] {
  const headers = new Set<string>(['date', 'revenue', 'promotion_pct', 'price_index'])
  spends.forEach(spend => {
    headers.add(spend.excelOriginalColumnName)
    headers.add(spend.excelOriginalColumnName.replace('_spend_', '_impressions_'))
  })

  for (let i = headers.size; i < extraCount; i++) {
    headers.add(`control_variable_${i}`)
    headers.add(`halo_metric_${i}`)
    headers.add(`organic_signal_${i}`)
  }

  return Array.from(headers).slice(0, extraCount)
}

function buildConfigMap(spends: SchemaColumn[]): Record<string, SchemaColumn[]> {
  const map: Record<string, SchemaColumn[]> = {
    '1': [{
      modelConfigId: 1,
      excelOriginalColumnName: 'date',
      tag: 'UPLOAD',
      categoryName: 'date',
      parentId: '',
      displayName: null,
      sheetName: null,
    }],
    '3': [{
      modelConfigId: 3,
      excelOriginalColumnName: 'revenue',
      tag: 'UPLOAD',
      categoryName: 'outcomeKPI',
      parentId: '',
      displayName: null,
      sheetName: null,
    }],
  }

  spends.forEach(spend => {
    map[String(spend.modelConfigId)] = [{ ...spend }]
  })

  return map
}

function buildDailyMetrics(days: number, spendColumns: string[]): Array<Record<string, number | string>> {
  return Array.from({ length: days }, (_, dayIndex) => {
    const row: Record<string, number | string> = {
      date: `2024-${String((dayIndex % 12) + 1).padStart(2, '0')}-${String((dayIndex % 28) + 1).padStart(2, '0')}`,
      revenue: 10_000 + dayIndex * 137 + (dayIndex % 7) * 420,
    }

    spendColumns.forEach((column, columnIndex) => {
      row[column] = Number((500 + dayIndex * 3 + columnIndex * 11 + (dayIndex % 5) * 20).toFixed(2))
    })

    return row
  })
}

export function generateModelDetail(
  modelId: number,
  options?: { modelName?: string; outcomeKPI?: string; category?: string },
): ModelDetailResponse {
  const generationStart = performance.now()
  const spendCount = 120
  const solutionCount = 80
  const csvHeaderCount = 800
  const dailyMetricDays = 730
  const selectedSolId = '4_999_9'

  const spends = buildSpendsSchema(spendCount)
  const hyperParametersList = buildHyperParameters(spends)
  const csvColumnHeaders = buildCsvHeaders(spends, csvHeaderCount)
  const spendColumnNames = spends.map(item => item.excelOriginalColumnName)

  const data: ModelDetailData = {
    id: modelId,
    createdAt: { seconds: 1779353434, nanos: 8_000_000 },
    createdBy: null,
    updatedBy: 'naveen.ed@lifesight.io',
    lastUpdatedAt: nowTimestamp(),
    modelName: options?.modelName ?? `HoldoutModel_${modelId}`,
    modelDisplayName: null,
    inputType: 'upload',
    outcomeKPI: options?.outcomeKPI ?? 'Revenue',
    gcsBucketName: `ls_workspace_${modelId}`,
    gcsPath: `mmm/${options?.modelName ?? `Model_${modelId}`}`,
    modelStatus: 'Success',
    predictionAccuracy: (85 + (modelId % 10) + Math.random()).toFixed(2),
    failedReason: null,
    solId: selectedSolId,
    currency: 'INR',
    country: 'IN',
    fileName: `mmm_${options?.outcomeKPI ?? 'Revenue'}_input.csv`,
    windowStartDate: '2024-01-01',
    windowEndDate: '2026-03-01',
    trainingEndDate: '2026-03-01',
    adStock: 'geometric',
    timePeriod: 'day',
    selectedSchema: {
      date: [{
        modelConfigId: 1,
        excelOriginalColumnName: 'date',
        tag: 'UPLOAD',
        categoryName: 'date',
        parentId: '',
        displayName: null,
        sheetName: null,
      }],
      spends,
      outcomeKPI: [{
        modelConfigId: 3,
        excelOriginalColumnName: 'revenue',
        tag: 'UPLOAD',
        categoryName: 'outcomeKPI',
        parentId: '',
        displayName: null,
        sheetName: null,
      }],
    },
    hyperParametersList,
    chosenHyperparameters: hyperParametersList.map(item => ({
      ...item,
      alphas: [item.alphas[0]],
      gammas: [item.gammas[0]],
      thetas: [item.thetas[0]],
    })),
    mmmSolutions: buildSolutions(solutionCount, selectedSolId),
    csvColumnHeaders,
    prophetVars: PROPHET_VARS,
    prophetSigns: PROPHET_VARS.map(() => 'default'),
    configIdToExcelColumnsMap: buildConfigMap(spends),
    excelColumnToConfigIdMapOfSelectedSchema: Object.fromEntries(
      spends.slice(0, 40).map(spend => [spend.excelOriginalColumnName, spend.modelConfigId]),
    ),
    fieldTagMap: Object.fromEntries(
      spends.slice(0, 40).map(spend => [spend.excelOriginalColumnName, 'UPLOAD']),
    ),
    refreshDetails: [{
      modelType: 'Main Model',
      solId: selectedSolId,
      endDate: '2026-03-01',
      modelStart: '2024-01-01',
      path: `mmm/${options?.modelName ?? `Model_${modelId}`}`,
      status: 'Success',
    }],
    dailyMetrics: buildDailyMetrics(dailyMetricDays, spendColumnNames.slice(0, 60)),
  }

  const response: ModelDetailResponse = {
    data,
    success: true,
    errors: [],
    total: 0,
    current: 0,
    size: 0,
    next: false,
    prev: false,
    _meta: {
      payloadBytes: 0,
      generationMs: performance.now() - generationStart,
      networkMs: 0,
    },
  }

  response._meta.payloadBytes = new Blob([JSON.stringify(response)]).size
  return response
}

export async function fetchModelDetailById(id: string): Promise<ModelDetailResponse> {
  apiFetchCounts.detail += 1
  const numId = Number(id)
  if (!Number.isFinite(numId)) {
    throw new Error(`Model ${id} not found`)
  }

  const networkStart = performance.now()
  await new Promise(resolve => setTimeout(resolve, 700))

  const local = getLocalModelById(numId)
  if (local) {
    const response = generateModelDetail(numId, {
      modelName: local.title,
      outcomeKPI: local.category,
      category: local.category,
    })
    response._meta.networkMs = performance.now() - networkStart
    console.info(
      `[models API] fetchModelDetailById(${id}) — local detail ${(response._meta.payloadBytes / 1024).toFixed(1)} KB`,
    )
    return response
  }

  const sourcePostId = ((numId - 1) % 100) + 1
  const response = await fetch(`${BASE_URL}/posts/${sourcePostId}`)
  if (!response.ok) throw new Error(`Failed to load model ${id} (${response.status})`)

  const post: Pick<Model, 'title' | 'body'> = await response.json()
  const index = numId - 1
  const category = CATEGORIES[index % CATEGORIES.length]

  const detail = generateModelDetail(numId, {
    modelName: post.title.slice(0, 48),
    outcomeKPI: category === 'mmm' ? 'Revenue' : category,
    category,
  })

  detail._meta.networkMs = performance.now() - networkStart
  console.info(
    `[models API] fetchModelDetailById(${id}) — ${(detail._meta.payloadBytes / 1024).toFixed(1)} KB in ${detail._meta.networkMs.toFixed(0)}ms`,
  )

  return detail
}

export function formatPayloadSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  return `${(bytes / 1024).toFixed(1)} KB`
}

export function countDetailFields(data: ModelDetailData) {
  return {
    spends: data.selectedSchema.spends.length,
    hyperparameters: data.hyperParametersList.length,
    solutions: data.mmmSolutions.length,
    csvHeaders: data.csvColumnHeaders.length,
    dailyMetrics: data.dailyMetrics.length,
    configKeys: Object.keys(data.configIdToExcelColumnsMap).length,
  }
}
