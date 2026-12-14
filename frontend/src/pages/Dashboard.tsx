import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getDashboard } from '../services/dashboard'
import type { DashboardData } from '../types/dashboard'
import Layout from '../components/Layout'

function Bar({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className={`font-label-caps uppercase ${color}`}>{label}</span>
        <span className={`font-data-readout ${color}`}>{value}</span>
      </div>
      <div className="w-full bg-surface-container-lowest h-1 border border-outline-variant">
        <div className={`h-full ${color.replace('text-', 'bg-')}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getDashboard().then(setData).catch(() => setError('Failed to load dashboard data.'))
  }, [])

  if (error) {
    return (
      <Layout>
        <div className="bg-error-container/20 border border-error/40 text-error text-sm rounded p-3 font-data-readout">
          {error}
        </div>
      </Layout>
    )
  }

  if (!data) {
    return (
      <Layout>
        <p className="font-data-readout text-on-surface-variant text-sm">LOADING TELEMETRY…</p>
      </Layout>
    )
  }

  const severityTotal = data.severity_breakdown.high + data.severity_breakdown.medium + data.severity_breakdown.low

  return (
    <Layout>
      <div className="grid grid-cols-1 md:grid-cols-8 lg:grid-cols-12 gap-1 md:gap-4">
        {/* ROW 1 */}
        <div className="col-span-1 md:col-span-8 lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-1 md:gap-4">
          <div className="bg-surface-container border border-primary-fixed-dim p-4 flex flex-col justify-between h-32 shadow-[0_0_8px_rgba(0,220,229,0.5)]">
            <div className="flex justify-between items-start">
              <h2 className="font-label-caps text-on-surface-variant uppercase text-xs">Total Active Incidents</h2>
              <span className="material-symbols-outlined text-primary-fixed-dim">emergency</span>
            </div>
            <div className="font-data-readout text-5xl text-primary-fixed-dim font-bold tracking-tight">
              {String(data.incidents.total).padStart(4, '0')}
            </div>
          </div>

          <div className="bg-surface-container border border-error p-4 flex flex-col justify-between h-32 shadow-[0_0_8px_rgba(255,59,59,0.5)]">
            <div className="flex justify-between items-start">
              <h2 className="font-label-caps text-on-surface-variant uppercase text-xs">Critical Severity</h2>
              <div className="w-2 h-2 rounded-full bg-error animate-breath" />
            </div>
            <div className="flex items-end gap-2">
              <div className="font-data-readout text-5xl text-error font-bold tracking-tight">
                {String(data.severity_breakdown.high).padStart(4, '0')}
              </div>
              <span className="font-label-caps text-error mb-2 uppercase text-xs">Requires Immed. Dispatch</span>
            </div>
          </div>

          <div className="bg-surface-container border border-outline-variant p-4 flex flex-col justify-between h-32">
            <div className="flex justify-between items-start">
              <h2 className="font-label-caps text-on-surface-variant uppercase text-xs">Total Available Responders</h2>
              <span className="material-symbols-outlined text-outline">support_agent</span>
            </div>
            <div className="font-data-readout text-5xl text-on-background font-bold tracking-tight">
              {String(data.responders.available).padStart(4, '0')}
            </div>
          </div>
        </div>

        {/* ROW 2 LEFT */}
        <div className="col-span-1 md:col-span-8 lg:col-span-8 grid grid-cols-1 gap-1 md:gap-4">
          <div className="bg-surface-container border border-outline-variant flex flex-col">
            <div className="p-3 border-b border-outline-variant">
              <h2 className="font-label-caps text-on-surface-variant uppercase text-xs">Incidents by Status</h2>
            </div>
            <div className="flex-1 p-4 grid grid-cols-2 md:grid-cols-5 gap-4 items-center justify-center">
              <div className="flex flex-col items-center">
                <div className="font-data-readout text-2xl text-primary-fixed-dim">{String(data.incidents.reported).padStart(3, '0')}</div>
                <div className="font-label-caps text-outline mt-1 uppercase text-xs">Reported</div>
              </div>
              <div className="flex flex-col items-center">
                <div className="font-data-readout text-2xl text-secondary-container">{String(data.incidents.classified).padStart(3, '0')}</div>
                <div className="font-label-caps text-outline mt-1 uppercase text-xs">Classified</div>
              </div>
              <div className="flex flex-col items-center">
                <div className="font-data-readout text-2xl text-secondary-container">{String(data.incidents.dispatched).padStart(3, '0')}</div>
                <div className="font-label-caps text-outline mt-1 uppercase text-xs">Dispatched</div>
              </div>
              <div className="flex flex-col items-center">
                <div className="font-data-readout text-2xl text-secondary-container">{String(data.incidents.in_progress).padStart(3, '0')}</div>
                <div className="font-label-caps text-outline mt-1 uppercase text-xs">In-Progress</div>
              </div>
              <div className="flex flex-col items-center">
                <div className="font-data-readout text-2xl text-primary-fixed-dim">{String(data.incidents.resolved).padStart(3, '0')}</div>
                <div className="font-label-caps text-outline mt-1 uppercase text-xs">Resolved</div>
              </div>
            </div>
          </div>

          <div className="bg-surface-container border border-outline-variant flex flex-col">
            <div className="p-3 border-b border-outline-variant flex justify-between items-center">
              <h2 className="font-label-caps text-on-surface-variant uppercase text-xs">Hospital Capacity Summary</h2>
              <button
                type="button"
                onClick={() => navigate('/hospitals')}
                className="bg-primary-fixed-dim text-on-primary-fixed font-label-caps text-[10px] px-2.5 py-1 rounded flex items-center gap-1 hover:brightness-110 transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[14px]">add</span>
                Add / Manage Hospitals
              </button>
            </div>
            <div>
              <div className="flex items-center justify-between p-3 border-b border-outline-variant hover:bg-surface-container-high transition-colors">
                <div className="font-label-caps uppercase text-xs">Total Beds Available</div>
                <div className="font-data-readout text-primary-fixed-dim">{data.hospitals.available_beds}</div>
              </div>
              <div className="flex items-center justify-between p-3 border-b border-outline-variant hover:bg-surface-container-high transition-colors">
                <div className="flex items-center gap-2">
                  <div className="font-label-caps uppercase text-error text-xs">ICU Beds Available</div>
                  <div className="w-1.5 h-1.5 rounded-full bg-error animate-breath" />
                </div>
                <div className="font-data-readout text-error">{String(data.hospitals.available_icu_beds).padStart(4, '0')}</div>
              </div>
              <div className="flex items-center justify-between p-3 hover:bg-surface-container-high transition-colors">
                <div className="font-label-caps uppercase text-xs">Available Ambulances</div>
                <div className="font-data-readout text-secondary-container">{String(data.hospitals.available_ambulances).padStart(4, '0')}</div>
              </div>
            </div>
          </div>
        </div>

        {/* ROW 2 RIGHT */}
        <div className="col-span-1 md:col-span-8 lg:col-span-4 grid grid-cols-1 gap-1 md:gap-4">
          <div className="bg-surface-container border border-outline-variant flex flex-col">
            <div className="p-3 border-b border-outline-variant">
              <h2 className="font-label-caps text-on-surface-variant uppercase text-xs">Responder Status</h2>
            </div>
            <div className="flex-1 p-4 flex flex-col gap-4 justify-center">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary-fixed-dim" />
                  <span className="font-label-caps uppercase text-on-background text-xs">Available</span>
                </div>
                <span className="font-data-readout text-primary-fixed-dim">{String(data.responders.available).padStart(4, '0')}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-secondary-container" />
                  <span className="font-label-caps uppercase text-on-background text-xs">Dispatched</span>
                </div>
                <span className="font-data-readout text-secondary-container">{String(data.responders.dispatched).padStart(4, '0')}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-outline" />
                  <span className="font-label-caps uppercase text-outline text-xs">Off-Duty</span>
                </div>
                <span className="font-data-readout text-outline">{String(data.responders.off_duty).padStart(4, '0')}</span>
              </div>
            </div>
          </div>

          <div className="bg-surface-container border border-outline-variant flex flex-col">
            <div className="p-3 border-b border-outline-variant">
              <h2 className="font-label-caps text-on-surface-variant uppercase text-xs">Severity Breakdown</h2>
            </div>
            <div className="p-4 space-y-4">
              <Bar label="High" value={data.severity_breakdown.high} total={severityTotal} color="text-error" />
              <Bar label="Medium" value={data.severity_breakdown.medium} total={severityTotal} color="text-secondary-container" />
              <Bar label="Low" value={data.severity_breakdown.low} total={severityTotal} color="text-primary-fixed-dim" />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}