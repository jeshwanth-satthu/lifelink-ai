import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { getDashboard } from '../services/dashboard'
import type { DashboardData } from '../types/dashboard'
import { useAuthStore } from '../store/authStore'

const roleLabels: Record<string, string> = {
  hospital_admin: 'Hospital Administrator',
  doctor: 'Doctor',
  ambulance_driver: 'Ambulance Driver',
}

const roleQuickLinks: Record<string, { to: string; icon: string; label: string }[]> = {
  hospital_admin: [
    { to: '/hospitals', icon: 'local_hospital', label: 'Manage Hospital Capacity' },
    { to: '/map', icon: 'map', label: 'View Live Map' },
    { to: '/chat', icon: 'smart_toy', label: 'AI Assistant' },
  ],
  doctor: [
    { to: '/map', icon: 'map', label: 'View Live Map' },
    { to: '/my-reports', icon: 'history', label: 'Incident Reports' },
    { to: '/chat', icon: 'smart_toy', label: 'AI Assistant' },
  ],
  ambulance_driver: [
    { to: '/map', icon: 'map', label: 'View Live Map' },
    { to: '/report', icon: 'emergency', label: 'Report Incident' },
    { to: '/chat', icon: 'smart_toy', label: 'AI Assistant' },
  ],
}

export default function FieldOpsDashboard() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getDashboard().then(setData).catch(() => setError('Failed to load overview data.'))
  }, [])

  const quickLinks = roleQuickLinks[user?.role || ''] || []

  return (
    <Layout>
      <header className="mb-8">
        <h1 className="font-headline-md text-2xl text-on-surface mb-1">
          Welcome, {user?.name?.split(' ')[0]}
        </h1>
        <p className="font-body-base text-on-surface-variant">
          {roleLabels[user?.role || ''] || 'Field Operations'} · Situational overview
        </p>
      </header>

      {error && (
        <div className="mb-4 bg-error-container/20 border border-error/40 text-error text-sm rounded p-3 font-data-readout">
          {error}
        </div>
      )}

      {!data && !error && (
        <p className="font-data-readout text-on-surface-variant text-sm">Loading overview…</p>
      )}

      {data && (
        <>
          {/* Situational Snapshot */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-surface-container border border-outline-variant rounded p-5">
              <p className="font-label-caps text-on-surface-variant text-xs uppercase">Active Incidents</p>
              <p className="font-data-readout text-3xl font-bold text-on-surface mt-1">
                {data.incidents.total - data.incidents.resolved - data.incidents.closed}
              </p>
            </div>
            <div className="bg-surface-container border border-error rounded p-5">
              <p className="font-label-caps text-on-surface-variant text-xs uppercase">Critical Severity</p>
              <p className="font-data-readout text-3xl font-bold text-error mt-1">
                {data.severity_breakdown.high}
              </p>
            </div>
            <div className="bg-surface-container border border-outline-variant rounded p-5">
              <p className="font-label-caps text-on-surface-variant text-xs uppercase">Responders Available</p>
              <p className="font-data-readout text-3xl font-bold text-primary-fixed-dim mt-1">
                {data.responders.available}
              </p>
            </div>
            <div className="bg-surface-container border border-outline-variant rounded p-5">
              <p className="font-label-caps text-on-surface-variant text-xs uppercase">Hospital Beds Open</p>
              <p className="font-data-readout text-3xl font-bold text-primary-fixed-dim mt-1">
                {data.hospitals.available_beds}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mb-8">
            <h2 className="font-label-caps text-on-surface-variant text-xs uppercase mb-3">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {quickLinks.map((link) => (
                <button
                  key={link.to}
                  onClick={() => navigate(link.to)}
                  className="bg-surface-container-low border border-outline-variant hover:border-primary-fixed-dim text-on-surface font-label-caps text-sm py-6 rounded flex items-center justify-center gap-3 transition-all"
                >
                  <span className="material-symbols-outlined text-primary-fixed-dim text-2xl">{link.icon}</span>
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          {/* Severity Breakdown */}
          <div className="bg-surface-container-low border border-outline-variant rounded p-6">
            <h2 className="font-label-caps text-on-surface-variant text-xs uppercase mb-4">
              System-Wide Severity Breakdown
            </h2>
            <div className="grid grid-cols-3 gap-6">
              <div className="text-center">
                <p className="font-data-readout text-2xl text-error font-bold">{data.severity_breakdown.high}</p>
                <p className="font-label-caps text-on-surface-variant text-xs uppercase mt-1">High</p>
              </div>
              <div className="text-center">
                <p className="font-data-readout text-2xl text-secondary-fixed-dim font-bold">{data.severity_breakdown.medium}</p>
                <p className="font-label-caps text-on-surface-variant text-xs uppercase mt-1">Medium</p>
              </div>
              <div className="text-center">
                <p className="font-data-readout text-2xl text-primary-fixed-dim font-bold">{data.severity_breakdown.low}</p>
                <p className="font-label-caps text-on-surface-variant text-xs uppercase mt-1">Low</p>
              </div>
            </div>
          </div>
        </>
      )}
    </Layout>
  )
}