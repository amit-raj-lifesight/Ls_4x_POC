import { useEffect, useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import PageShell from '@/components/PageShell'
import CacheStatusPanel from '@/components/CacheStatusPanel'
import ModelAnalyticsCachePanel from '@/components/ModelAnalyticsCachePanel'
import ModelContributionSection from '@/components/ModelContributionSection'
import ModelDateRangeFilter from '@/components/ModelDateRangeFilter'
import ModelDetailAnalytics from '@/components/ModelDetailAnalytics'
import ModelDetailVirtualList from '@/components/ModelDetailVirtualList'
import type { DateRange } from '@/api/modelAnalytics'
import {
  countDetailFields,
  formatPayloadSize,
  type HyperParameter,
  type MmmSolution,
  type SchemaColumn,
} from '@/api/modelDetail'
import { modelDetailQueryOptions, modelKeys } from '@/queries/models'
import { getOrPrepareAnalyticsChartData } from '@/lib/modelChartData'

interface ModelDetailPageProps {
  modelId: string
}

type DetailTab = 'overview' | 'analytics' | 'schema' | 'hyperparameters' | 'solutions' | 'csv' | 'metrics'

const TABS: { id: DetailTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'schema', label: 'Schema' },
  { id: 'hyperparameters', label: 'Hyperparameters' },
  { id: 'solutions', label: 'Solutions' },
  { id: 'csv', label: 'CSV Columns' },
  { id: 'metrics', label: 'Daily Metrics' },
]

function MetaItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <div style={{ fontSize: 13, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#64748b', marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ fontSize: 15, color: '#f8fafc' }}>{value}</div>
    </div>
  )
}

const DEFAULT_DATE_RANGE: DateRange = {
  startDate: '2024-01-01',
  endDate: '2025-12-31',
}

export default function ModelDetailPage({ modelId }: ModelDetailPageProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview')
  const [analyticsMounted, setAnalyticsMounted] = useState(false)
  const [draftRange, setDraftRange] = useState<DateRange>(DEFAULT_DATE_RANGE)
  const [appliedRange, setAppliedRange] = useState<DateRange | null>(null)
  const query = useQuery(modelDetailQueryOptions(modelId))
  const detail = query.data
  const model = detail?.data

  const [loadedFromCache] = useState(() => query.isSuccess && !query.isPending)

  useEffect(() => {
    if (!model) return
    const nextRange = {
      startDate: model.windowStartDate,
      endDate: model.windowEndDate,
    }
    setDraftRange(nextRange)
    setAppliedRange(prev =>
      prev?.startDate === nextRange.startDate && prev.endDate === nextRange.endDate ? prev : nextRange,
    )
  }, [model])

  useEffect(() => {
    if (activeTab === 'analytics') setAnalyticsMounted(true)
  }, [activeTab])

  const chartData = useMemo(
    () => (model && analyticsMounted ? getOrPrepareAnalyticsChartData(model) : null),
    [model, analyticsMounted],
  )

  const fieldCounts = useMemo(
    () => (model ? countDetailFields(model) : null),
    [model],
  )

  return (
    <PageShell
      breadcrumb="LAB / Models / Detail"
      title={model?.modelName ?? `Model ${modelId}`}
      meta={
        model
          ? `${model.modelStatus} · ${model.predictionAccuracy}% accuracy · ${model.currency} · ${model.country}`
          : `Loading model ${modelId}…`
      }
    >
      <Link
        to="/models"
        style={{ display: 'inline-block', fontSize: 14, color: '#00bcbc', textDecoration: 'none', marginBottom: 16 }}
      >
        ← Back to models
      </Link>

      <CacheStatusPanel
        queryKey={modelKeys.detail(modelId)}
        label={`model ${modelId}`}
        isFetching={query.isFetching}
        isStale={query.isStale}
        dataUpdatedAt={query.dataUpdatedAt}
        status={query.status}
        fetchStatus={query.fetchStatus}
      />

      <ModelDateRangeFilter
        draftRange={draftRange}
        appliedRange={appliedRange ?? draftRange}
        onDraftChange={setDraftRange}
        onApply={() => setAppliedRange({ ...draftRange })}
        minDate={model?.windowStartDate}
        maxDate={model?.windowEndDate}
      />

      {appliedRange && (
        <>
          <ModelContributionSection
            modelId={modelId}
            dateRange={appliedRange}
            currency={model?.currency ?? 'EUR'}
          />
          <ModelAnalyticsCachePanel modelId={modelId} dateRange={appliedRange} />
        </>
      )}

      {detail && (
        <div className="payload-panel">
          <div className="payload-grid">
            <MetaItem label="Payload size" value={formatPayloadSize(detail._meta.payloadBytes)} />
            <MetaItem label="Network time" value={`${detail._meta.networkMs.toFixed(0)} ms`} />
            <MetaItem label="Generation time" value={`${detail._meta.generationMs.toFixed(1)} ms`} />
            <MetaItem label="Cached in React Query" value={query.isFetching ? 'Refreshing…' : 'Yes — full object stored'} />
            <MetaItem label="CSV headers" value={fieldCounts?.csvHeaders ?? 0} />
            <MetaItem label="Daily metric rows" value={fieldCounts?.dailyMetrics ?? 0} />
          </div>
          <div className="payload-note">
            Large MMM-style payload (~{formatPayloadSize(detail._meta.payloadBytes)}) cached as one query entry.
            Revisit this page within staleTime to avoid re-downloading the full response.
          </div>
        </div>
      )}

      {query.isError && (
        <div className="error-banner">
          <span>{query.error instanceof Error ? query.error.message : 'Failed to load model'}</span>
        </div>
      )}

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

      <div className="panel tab-panel-container" style={{ padding: '16px' }}>
        {query.isPending ? (
          <div className="loading-text">Loading large model detail payload…</div>
        ) : !model ? null : (
          <>
            <div className={activeTab === 'overview' ? 'tab-panel tab-panel-active' : 'tab-panel'}>
              <div className="overview-grid">
                <MetaItem label="Model name" value={model.modelName} />
                <MetaItem label="Status" value={model.modelStatus} />
                <MetaItem label="Outcome KPI" value={model.outcomeKPI} />
                <MetaItem label="Prediction accuracy" value={`${model.predictionAccuracy}%`} />
                <MetaItem label="Selected solution" value={model.solId} />
                <MetaItem label="Input type" value={model.inputType} />
                <MetaItem label="Ad stock" value={model.adStock} />
                <MetaItem label="Time period" value={model.timePeriod} />
                <MetaItem label="Window" value={`${model.windowStartDate} → ${model.windowEndDate}`} />
                <MetaItem label="GCS path" value={model.gcsPath} />
                <MetaItem label="Updated by" value={model.updatedBy} />
                <MetaItem label="File" value={model.fileName} />
                <MetaItem label="Prophet vars" value={model.prophetVars.join(', ')} />
                <MetaItem label="Refresh status" value={model.refreshDetails[0]?.status ?? '—'} />
              </div>
            </div>

            {analyticsMounted && chartData && detail && (
              <div className={activeTab === 'analytics' ? 'tab-panel tab-panel-active' : 'tab-panel'}>
                <ModelDetailAnalytics
                  chartData={chartData}
                  isVisible={activeTab === 'analytics'}
                  networkMs={detail._meta.networkMs}
                  fromCache={loadedFromCache}
                  payloadBytes={detail._meta.payloadBytes}
                />
              </div>
            )}

            <div className={activeTab === 'schema' ? 'tab-panel tab-panel-active' : 'tab-panel'}>
              {activeTab === 'schema' && (
                <ModelDetailVirtualList<SchemaColumn>
                items={model.selectedSchema.spends}
                height={420}
                renderRow={(item, index) => (
                  <>
                    <span style={{ width: 56, color: '#64748b' }}>{index + 1}</span>
                    <span style={{ width: 280 }}>{item.excelOriginalColumnName}</span>
                    <span style={{ width: 140 }}>{item.parentId}</span>
                    <span style={{ width: 120 }}>{item.categoryName}</span>
                    <span style={{ color: '#64748b' }}>{item.modelConfigId}</span>
                  </>
                )}
              />
              )}
            </div>

            <div className={activeTab === 'hyperparameters' ? 'tab-panel tab-panel-active' : 'tab-panel'}>
              {activeTab === 'hyperparameters' && (
              <ModelDetailVirtualList<HyperParameter>
                items={model.hyperParametersList}
                height={420}
                renderRow={item => (
                  <>
                    <span style={{ width: 240 }}>{item.columnName}</span>
                    <span style={{ width: 120 }}>α {item.alphas.map(v => v.toFixed(2)).join(' · ')}</span>
                    <span style={{ width: 120 }}>γ {item.gammas.map(v => v.toFixed(2)).join(' · ')}</span>
                    <span>θ {item.thetas.map(v => v.toFixed(4)).join(' · ')}</span>
                  </>
                )}
              />
              )}
            </div>

            <div className={activeTab === 'solutions' ? 'tab-panel tab-panel-active' : 'tab-panel'}>
              {activeTab === 'solutions' && (
              <ModelDetailVirtualList<MmmSolution>
                items={model.mmmSolutions}
                height={420}
                rowHeight={48}
                renderRow={item => (
                  <>
                    <span style={{ width: 90 }}>{item.solId}</span>
                    <span style={{ width: 100 }}>{item.confidence.toFixed(2)}%</span>
                    <span style={{ width: 120 }}>paid {item.paidContributionPercentage.toFixed(1)}%</span>
                    <span style={{ width: 120 }}>MAPE {item.allTimeMape.toFixed(2)}</span>
                    <span style={{ color: item.userSelected ? '#00bcbc' : '#64748b' }}>
                      {item.userSelected ? 'selected' : item.robynRecommended ? 'recommended' : '—'}
                    </span>
                  </>
                )}
              />
              )}
            </div>

            <div className={activeTab === 'csv' ? 'tab-panel tab-panel-active' : 'tab-panel'}>
              {activeTab === 'csv' && (
              <ModelDetailVirtualList<string>
                items={model.csvColumnHeaders}
                height={420}
                rowHeight={36}
                renderRow={(item, index) => (
                  <>
                    <span style={{ width: 56, color: '#64748b' }}>{index + 1}</span>
                    <span>{item}</span>
                  </>
                )}
              />
              )}
            </div>

            <div className={activeTab === 'metrics' ? 'tab-panel tab-panel-active' : 'tab-panel'}>
              {activeTab === 'metrics' && (
              <ModelDetailVirtualList<Record<string, number | string>>
                items={model.dailyMetrics}
                height={420}
                rowHeight={36}
                renderRow={item => (
                  <>
                    <span style={{ width: 100 }}>{item.date}</span>
                    <span style={{ width: 120 }}>rev {Number(item.revenue).toLocaleString()}</span>
                    <span style={{ color: '#64748b' }}>
                      {Object.keys(item).length - 2} spend columns in row
                    </span>
                  </>
                )}
              />
              )}
            </div>
          </>
        )}
      </div>

      <style>{`
        .payload-panel {
          margin-bottom: 16px;
          padding: 14px 16px;
          border-radius: 10px;
          background: rgba(0, 188, 188, 0.04);
          border: 1px solid rgba(0, 188, 188, 0.15);
        }
        .payload-grid {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 12px;
        }
        .payload-note {
          margin-top: 12px;
          font-size: var(--text-xs);
          color: #64748b;
          line-height: 1.6;
        }
        .tab-bar {
          display: flex;
          gap: 8px;
          margin-bottom: 16px;
          flex-wrap: wrap;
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
        .overview-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }
        .tab-panel-container {
          position: relative;
        }
        .tab-panel {
          visibility: hidden;
          position: absolute;
          inset: 0;
          width: 100%;
          pointer-events: none;
          opacity: 0;
        }
        .tab-panel-active {
          visibility: visible;
          position: relative;
          pointer-events: auto;
          opacity: 1;
        }
      `}</style>
    </PageShell>
  )
}
