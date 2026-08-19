import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { listReports } from '../services/incidents'
import type { Incident } from '../types/incident'
import { useAuthStore } from '../store/authStore'

const typeIcons: Record<string, string> = {
  fire: 'local_fire_department',
  flood: 'water_damage',
  earthquake: 'public',
  medical_emergency: 'medical_services',
  landslide: 'terrain',
  building_collapse: 'domain_disabled',
  other: 'help',
}

const statusSteps = ['reported', 'classified', 'dispatched', 'in_progress', 'resolved']

function severityBadgeClass(severity: string | null) {
  if (severity === 'high') return 'bg-error/15 text-error'
  if (severity === 'medium') return 'bg-secondary-fixed-dim/15 text-secondary-fixed-dim'
  return 'bg-primary-fixed-dim/15 text-primary-fixed-dim'
}

export default function MyReports() {
  const { user } = useAuthStore()
  const [reports, setReports] = useState<Incident[]>([])
  const [selected, setSelected] = useState<Incident | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    listReports()
      .then((all) => {
        const mine = all.filter((r) => r.reported_by === user?.id)
        setReports(mine)
        if (mine.length > 0) setSelected(mine[0])
      })
      .catch(() => setError('Failed to load reports.'))
  }, [user])

  const currentStepIndex = selected ? statusSteps.indexOf(selected.status) : -1

  return (
    <Layout>
      <header className="mb-4">
        <h1 className="font-headline-md text-xl text-on-surface">INCIDENT TRACKING</h1>
      </header>

      {error && (
        <div className="mb-4 bg-error-container/20 border border-error/40 text-error text-sm rounded p-3 font-data-readout">
          {error}
        </div>
      )}

      <div className="flex-1 flex flex-col md:flex-row gap-4 min-h-0" style={{ height: 'calc(100vh - 180px)' }}>
        {/* List Panel */}
        <div className="w-full md:w-1/3 flex flex-col bg-surface-container-low border border-outline-variant rounded overflow-hidden">
          <div className="p-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-highest">
            <span className="font-label-caps text-on-surface text-xs">SUBMITTED REPORTS ({reports.length})</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {reports.length === 0 && (
              <p className="p-4 font-data-readout text-on-surface-variant text-sm">No incidents reported yet.</p>
            )}
            {reports.map((r) => {
              const isSelected = selected?.id === r.id
              return (
                <div
                  key={r.id}
                  onClick={() => setSelected(r)}
                  className={`p-4 border-b border-outline-variant cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-surface-container-high border-l-2 border-l-error'
                      : 'hover:bg-surface-container-highest'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-error text-lg">
                        {typeIcons[r.incident_type || 'other']}
                      </span>
                      <span className="font-label-caps text-on-surface text-xs">
                        {r.id.slice(0, 8).toUpperCase()}
                      </span>
                    </div>
                    <span className="font-data-readout text-on-surface-variant text-[10px]">
                      {new Date(r.created_at).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour12: true })} IST
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`px-2 py-0.5 font-label-caps rounded text-[10px] uppercase ${severityBadgeClass(r.severity)}`}>
                      {r.status}
                    </div>
                    <div className="px-2 py-0.5 bg-surface-container-highest text-on-surface-variant font-label-caps rounded text-[10px] uppercase">
                      {r.incident_type || 'unclassified'}
                    </div>
                  </div>
                  <p className="font-body-base text-on-surface-variant text-sm truncate">{r.description}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Detail Panel */}
        {selected ? (
          <div className="hidden md:flex flex-1 flex-col bg-surface-container border border-error rounded overflow-hidden shadow-[0_0_15px_rgba(255,59,59,0.1)]">
            <div className="p-6 border-b border-outline-variant bg-surface-container-low flex justify-between items-start">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-display-lg text-2xl font-bold text-on-surface">
                    {selected.id.slice(0, 8).toUpperCase()}
                  </span>
                  {selected.severity === 'high' && (
                    <div className="px-3 py-1 bg-error/15 border border-error/30 text-error font-label-caps rounded flex items-center gap-2 text-xs">
                      <div className="w-2 h-2 rounded-full bg-error animate-breath" />
                      CRITICAL PRIORITY
                    </div>
                  )}
                </div>
                <div className="font-data-readout text-on-surface-variant text-sm">
                  LOC: {selected.latitude.toFixed(4)}° N, {selected.longitude.toFixed(4)}° E · INIT: {new Date(selected.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="p-6 border-b border-outline-variant bg-surface-container-lowest">
              <span className="font-label-caps text-on-surface-variant block mb-4 text-xs">CURRENT STATUS TIMELINE</span>
              <div className="flex items-center w-full relative">
                <div className="absolute top-1/2 left-0 w-full h-px bg-outline-variant -z-10 -translate-y-1/2" />
                <div
                  className="absolute top-1/2 left-0 h-px bg-error -z-10 -translate-y-1/2"
                  style={{ width: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` }}
                />
                {statusSteps.map((step, i) => {
                  const done = i <= currentStepIndex
                  const isCurrent = i === currentStepIndex
                  return (
                    <div key={step} className="flex-1 flex flex-col items-center gap-2 relative">
                      <div
                        className={`w-4 h-4 rounded-full flex items-center justify-center ${
                          done ? 'bg-error' : 'bg-surface-container border-2 border-outline-variant'
                        } ${isCurrent ? 'shadow-[0_0_8px_rgba(255,59,59,0.8)] animate-breath' : ''}`}
                      >
                        {done && !isCurrent && <div className="w-1.5 h-1.5 rounded-full bg-error" />}
                      </div>
                      <span className={`font-label-caps text-[10px] uppercase ${done ? 'text-error' : 'text-on-surface-variant'}`}>
                        {step.replace('_', ' ')}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-primary-fixed-dim">
                  <span className="material-symbols-outlined text-sm">memory</span>
                  <span className="font-label-caps text-xs">AI INCIDENT SUMMARY</span>
                </div>
                <div className="p-4 bg-surface-container-low border border-outline-variant rounded font-data-readout text-on-surface leading-relaxed text-sm">
                  <span className="text-primary-fixed-dim">&gt; </span>
                  {selected.ai_summary || 'No AI summary available yet.'}
                  {selected.ai_confidence !== null && (
                    <span className="text-on-surface-variant"> (confidence: {Math.round((selected.ai_confidence || 0) * 100)}%)</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 border border-outline-variant rounded bg-surface-container-low flex flex-col gap-2">
                  <span className="font-label-caps text-on-surface-variant border-b border-outline-variant pb-2 text-xs">
                    REPORT DETAILS
                  </span>
                  <div className="font-body-base text-on-surface text-sm">{selected.description}</div>
                  {selected.address && (
                    <div className="font-data-readout text-on-surface-variant text-xs mt-1">{selected.address}</div>
                  )}
                </div>

                <div className="p-4 border border-outline-variant rounded bg-surface-container-low flex flex-col gap-2">
                  <span className="font-label-caps text-on-surface-variant border-b border-outline-variant pb-2 text-xs">
                    DISPATCH STATUS
                  </span>
                  <div className="flex justify-between items-center">
                    <span className="font-body-base text-on-surface text-sm">Current Status</span>
                    <span className={`px-2 py-0.5 font-label-caps rounded text-[10px] uppercase ${severityBadgeClass(selected.severity)}`}>
                      {selected.status}
                    </span>
                  </div>
                  <div className="mt-2 font-data-readout text-on-surface-variant text-xs">
                    {selected.status === 'dispatched' || selected.status === 'in_progress'
                      ? 'Responder and hospital matched automatically by AI dispatcher.'
                      : selected.status === 'resolved' || selected.status === 'closed'
                      ? 'Incident resolved.'
                      : 'Awaiting dispatch.'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="hidden md:flex flex-1 items-center justify-center bg-surface-container border border-outline-variant rounded">
            <p className="font-data-readout text-on-surface-variant text-sm">Select an incident to view details.</p>
          </div>
        )}
      </div>
    </Layout>
  )
}