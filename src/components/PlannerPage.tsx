import { useState } from 'react'
import PageShell from '@/components/PageShell'
import { usePlannerStore, selectSelectedScenario } from '@/stores/plannerStore'

const statusColor: Record<string, string> = {
  draft: '#f59e0b',
  ready: '#00bcbc',
  archived: '#475569',
}

export default function PlannerPage() {
  const { scenarios, selectedScenarioId, isLoading, error, selectScenario, createScenario, clearError } =
    usePlannerStore()
  const selectedScenario = usePlannerStore(selectSelectedScenario)
  const [newName, setNewName] = useState('')

  const handleCreate = async () => {
    if (!newName.trim()) return
    await createScenario(newName.trim())
    setNewName('')
  }

  return (
    <PageShell
      breadcrumb="ACTION / Planner"
      title="Media Planner"
      meta={`${scenarios.length} scenarios · Zustand domain store`}
    >
      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button className="panel-btn" onClick={clearError}>Dismiss</button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Scenarios</span>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="New scenario name"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 6,
                  padding: '6px 10px',
                  color: '#94a3b8',
                  fontSize: 14,
                  
                  width: 160,
                }}
              />
              <button className="panel-btn" onClick={handleCreate} disabled={isLoading || !newName.trim()}>
                + Create
              </button>
            </div>
          </div>

          {isLoading && scenarios.length === 0 ? (
            <div className="loading-text">Loading scenarios…</div>
          ) : (
            scenarios.map(scenario => (
              <div
                key={scenario.id}
                className={`data-row ${selectedScenarioId === scenario.id ? 'selected' : ''}`}
                onClick={() => selectScenario(scenario.id)}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, color: '#e2e8f0', marginBottom: 4 }}>{scenario.name}</div>
                  <div style={{ fontSize: 13, color: '#475569' }}>
                    ${(scenario.budget / 1000).toFixed(0)}K · {scenario.channels.join(', ')} · {scenario.updatedAt}
                  </div>
                </div>
                <span
                  className="status-pill"
                  style={{
                    color: statusColor[scenario.status],
                    background: `${statusColor[scenario.status]}14`,
                    border: `1px solid ${statusColor[scenario.status]}30`,
                  }}
                >
                  {scenario.status}
                </span>
              </div>
            ))
          )}
        </div>

        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Selected Scenario</span>
          </div>
          {selectedScenario ? (
            <div style={{ padding: 20, fontSize: 14, color: '#94a3b8', lineHeight: 1.7 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: '#f8fafc', marginBottom: 12 }}>
                {selectedScenario.name}
              </div>
              <div>Budget: <span style={{ color: '#00bcbc' }}>${selectedScenario.budget.toLocaleString()}</span></div>
              <div>Channels: {selectedScenario.channels.join(', ')}</div>
              <div>Status: {selectedScenario.status}</div>
              <div>Updated: {selectedScenario.updatedAt}</div>
            </div>
          ) : (
            <div className="loading-text">Select a scenario</div>
          )}
        </div>
      </div>
    </PageShell>
  )
}
