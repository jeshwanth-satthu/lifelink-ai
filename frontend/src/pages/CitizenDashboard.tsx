import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { listReports } from '../services/incidents'
import type { Incident } from '../types/incident'
import { useAuthStore } from '../store/authStore'

function statusBadgeClass(status: string) {
  if (status === 'resolved' || status === 'closed') return 'bg-primary-fixed-dim/15 text-primary-fixed-dim'
  if (status === 'dispatched' || status === 'in_progress') return 'bg-secondary-fixed-dim/15 text-secondary-fixed-dim'
  return 'bg-surface-container-highest text-on-surface-variant'
}

export default function CitizenDashboard() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [reports, setReports] = useState<Incident[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    listReports()
      .then((all) => setReports(all.filter((r) => r.reported_by === user?.id)))
      .catch(() => setError('Failed to load your reports.'))
  }, [user])

  const active = reports.filter((r) => !['resolved', 'closed'].includes(r.status)).length
  const resolved = reports.filter((r) => ['resolved', 'closed'].includes(r.status)).length
  const recent = reports.slice(0, 5)

  return (
    <Layout>
      <header className="mb-8">
        <h1 className="font-headline-md text-2xl text-on-surface mb-1">Welcome, {user?.name?.split(' ')[0]}</h1>
        <p className="font-body-base text-on-surface-variant">
          Here's an overview of your reported incidents and quick actions.
        </p>
      </header>

      {error && (
        <div className="mb-4 bg-error-container/20 border border-error/40 text-error text-sm rounded p-3 font-data-readout">
          {error}
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <button
          onClick={() => navigate('/report')}
          className="bg-error text-on-error font-label-caps text-xs py-5 rounded-xl flex items-center justify-center gap-2 hover:bg-error-container hover:text-on-error-container hover:shadow-[0_0_12px_#ffb4ab] transition-all font-bold"
        >
          <span className="material-symbols-outlined text-xl">warning</span>
          EMERGENCY SOS
        </button>
        <button
          onClick={() => navigate('/digital-twin')}
          className="bg-surface-container-high border border-outline-variant text-primary-fixed-dim font-label-caps text-xs py-5 rounded-xl flex items-center justify-center gap-2 hover:border-primary-fixed-dim transition-all"
        >
          <span className="material-symbols-outlined text-xl">fingerprint</span>
          AI DIGITAL TWIN
        </button>
        <button
          onClick={() => navigate('/first-aid')}
          className="bg-surface-container-high border border-outline-variant text-secondary-fixed-dim font-label-caps text-xs py-5 rounded-xl flex items-center justify-center gap-2 hover:border-secondary-fixed-dim transition-all"
        >
          <span className="material-symbols-outlined text-xl">medical_services</span>
          AI FIRST AID
        </button>
        <button
          onClick={() => navigate('/hospitals-live')}
          className="bg-surface-container-high border border-outline-variant text-on-surface font-label-caps text-xs py-5 rounded-xl flex items-center justify-center gap-2 hover:border-outline transition-all"
        >
          <span className="material-symbols-outlined text-xl">local_hospital</span>
          SMART HOSPITALS
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-surface-container border border-outline-variant rounded p-5">
          <p className="font-label-caps text-on-surface-variant text-xs uppercase">Active Reports</p>
          <p className="font-data-readout text-3xl font-bold text-secondary-fixed-dim mt-1">{active}</p>
        </div>
        <div className="bg-surface-container border border-outline-variant rounded p-5">
          <p className="font-label-caps text-on-surface-variant text-xs uppercase">Resolved</p>
          <p className="font-data-readout text-3xl font-bold text-primary-fixed-dim mt-1">{resolved}</p>
        </div>
      </div>

      {/* Recent Reports */}
      <div className="bg-surface-container-low border border-outline-variant rounded overflow-hidden">
        <div className="p-4 border-b border-outline-variant bg-surface-container-highest flex justify-between items-center">
          <span className="font-label-caps text-on-surface text-xs">RECENT REPORTS</span>
          <button
            onClick={() => navigate('/my-reports')}
            className="font-label-caps text-primary-fixed-dim text-xs hover:underline"
          >
            VIEW ALL →
          </button>
        </div>
        {recent.length === 0 ? (
          <p className="p-4 font-data-readout text-on-surface-variant text-sm">
            You haven't reported any incidents yet.
          </p>
        ) : (
          recent.map((r) => (
            <div
              key={r.id}
              onClick={() => navigate('/my-reports')}
              className="p-4 border-b border-outline-variant last:border-b-0 hover:bg-surface-container-high cursor-pointer transition-colors flex justify-between items-center"
            >
              <div>
                <p className="font-body-base text-on-surface text-sm">{r.title}</p>
                <p className="font-data-readout text-on-surface-variant text-xs mt-1">
                  {new Date(r.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
                </p>
              </div>
              <span className={`px-2 py-0.5 font-label-caps rounded text-[10px] uppercase ${statusBadgeClass(r.status)}`}>
                {r.status}
              </span>
            </div>
          ))
        )}
      </div>
    </Layout>
  )
}