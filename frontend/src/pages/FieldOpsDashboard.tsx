import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { getDashboard } from '../services/dashboard'
import { listHospitals } from '../services/hospitals'
import { listResponders } from '../services/responders'
import { listReports, assignIncident } from '../services/incidents'
import type { DashboardData } from '../types/dashboard'
import type { Hospital } from '../types/hospital'
import type { Responder } from '../types/responder'
import type { Incident } from '../types/incident'
import { useAuthStore } from '../store/authStore'

const roleLabels: Record<string, string> = {
  hospital_admin: 'Hospital Administrator',
  doctor: 'Doctor',
  ambulance_driver: 'Ambulance Driver',
}

const roleQuickLinks: Record<string, { to: string; icon: string; label: string }[]> = {
  hospital_admin: [
    { to: '/hospitals-live', icon: 'local_hospital', label: 'Smart Hospitals Live' },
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

const ATTENDING_DOCTORS = [
  'Dr. Priya Reddy (Emergency Trauma)',
  'Dr. Vikram Rao (Cardiology)',
  'Dr. Ananya Nair (Critical Care)',
  'Dr. Karthikeya Verma (General Surgery)',
  'Dr. Sneha Kulkarni (Pulmonology)',
]

export default function FieldOpsDashboard() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [data, setData] = useState<DashboardData | null>(null)
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [responders, setResponders] = useState<Responder[]>([])
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [assignedDoctors, setAssignedDoctors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')

  const isHospitalAdmin = user?.role === 'hospital_admin'

  useEffect(() => {
    getDashboard().then(setData).catch(() => setError('Failed to load overview data.'))

    if (isHospitalAdmin) {
      Promise.all([listHospitals(), listResponders(), listReports()])
        .then(([hospList, respList, incList]) => {
          setHospitals(hospList)
          setResponders(respList)
          setIncidents(incList)
          const initialDocs: Record<string, string> = {}
          incList.forEach((inc, idx) => {
            initialDocs[inc.id] =
              inc.attending_doctor || ATTENDING_DOCTORS[idx % ATTENDING_DOCTORS.length]
          })
          setAssignedDoctors(initialDocs)
        })
        .catch(() => setError('Failed to load hospital operations details.'))
    }
  }, [isHospitalAdmin])

  const quickLinks = roleQuickLinks[user?.role || ''] || []
  const totalHospitalAmbulances = hospitals.reduce((sum, h) => sum + h.total_ambulances, 0)
  const availableHospitalAmbulances = hospitals.reduce((sum, h) => sum + h.available_ambulances, 0)
  const ambulanceUnits = responders.filter((r) => r.department === 'ambulance')
  const activePatients = incidents.filter((i) => !['resolved', 'closed'].includes(i.status))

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
              <p className="font-label-caps text-on-surface-variant text-xs uppercase">Active Patients / Cases</p>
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
              <p className="font-label-caps text-on-surface-variant text-xs uppercase">
                {isHospitalAdmin ? 'Hospital Ambulances' : 'Responders Available'}
              </p>
              <p className="font-data-readout text-3xl font-bold text-primary-fixed-dim mt-1">
                {isHospitalAdmin
                  ? `${availableHospitalAmbulances}/${totalHospitalAmbulances}`
                  : data.responders.available}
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
                  className="bg-surface-container-low border border-outline-variant hover:border-primary-fixed-dim text-on-surface font-label-caps text-sm py-6 rounded flex items-center justify-center gap-3 transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-primary-fixed-dim text-2xl">{link.icon}</span>
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          {isHospitalAdmin && (
            <div className="space-y-8 mb-8">
              {/* Hospital Ambulances & Capacity */}
              <div className="bg-surface-container-low border border-outline-variant rounded overflow-hidden">
                <div className="p-4 border-b border-outline-variant flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary-fixed-dim">local_hospital</span>
                    <h2 className="font-label-caps text-on-surface text-xs uppercase">
                      Hospital Ambulances & Capacity ({hospitals.length} Facilities)
                    </h2>
                  </div>
                  <span className="font-data-readout text-xs text-primary-fixed-dim">
                    {availableHospitalAmbulances} / {totalHospitalAmbulances} Ambulances Ready
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-container-highest border-b border-outline-variant">
                        <th className="p-3 font-label-caps text-on-surface-variant text-xs">Hospital</th>
                        <th className="p-3 font-label-caps text-on-surface-variant text-xs">Location</th>
                        <th className="p-3 font-label-caps text-on-surface-variant text-xs text-right">Ambulances</th>
                        <th className="p-3 font-label-caps text-on-surface-variant text-xs text-right">Beds Open</th>
                        <th className="p-3 font-label-caps text-on-surface-variant text-xs text-right">ICU Open</th>
                        <th className="p-3 font-label-caps text-on-surface-variant text-xs text-right">Doctors</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {hospitals.map((h) => (
                        <tr key={h.id} className="hover:bg-surface-container transition-colors">
                          <td className="p-3 font-body-base font-semibold text-on-surface text-sm">{h.name}</td>
                          <td className="p-3 font-body-base text-on-surface-variant text-xs">{h.address || 'Hyderabad'}</td>
                          <td className="p-3 font-data-readout text-right text-primary-fixed-dim font-bold text-sm">
                            {h.available_ambulances} / {h.total_ambulances}
                          </td>
                          <td className="p-3 font-data-readout text-right text-on-surface text-sm">
                            {h.available_beds} / {h.total_beds}
                          </td>
                          <td className="p-3 font-data-readout text-right text-on-surface text-sm">
                            {h.available_icu_beds} / {h.icu_beds}
                          </td>
                          <td className="p-3 font-data-readout text-right text-on-surface text-sm">{h.total_doctors}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Live Ambulance Fleet & Locations */}
              <div className="bg-surface-container-low border border-outline-variant rounded overflow-hidden">
                <div className="p-4 border-b border-outline-variant flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary-fixed-dim">airport_shuttle</span>
                    <h2 className="font-label-caps text-on-surface text-xs uppercase">
                      Live Ambulance Locations ({ambulanceUnits.length} Units Tracked)
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/map')}
                    className="font-label-caps text-[10px] text-primary-fixed-dim hover:underline cursor-pointer"
                  >
                    OPEN LIVE MAP →
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                  {responders.map((r) => (
                    <div
                      key={r.id}
                      className="bg-surface-container border border-outline-variant rounded p-4 flex flex-col gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-body-base font-semibold text-on-surface text-sm">{r.name}</p>
                          <p className="font-label-caps text-[10px] text-on-surface-variant uppercase">
                            {r.department.replace('_', ' ')}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded font-label-caps text-[10px] uppercase border ${
                            r.availability === 'available'
                              ? 'bg-primary-fixed-dim/15 text-primary-fixed-dim border-primary-fixed-dim/40'
                              : 'bg-secondary-container/20 text-secondary-fixed-dim border-secondary-container/40'
                          }`}
                        >
                          {r.availability}
                        </span>
                      </div>
                      <div className="font-data-readout text-xs text-on-surface-variant flex flex-wrap gap-x-4 gap-y-1">
                        <span>GPS: {r.latitude.toFixed(4)}, {r.longitude.toFixed(4)}</span>
                        <span>Contact: {r.contact_phone || '—'}</span>
                      </div>
                    </div>
                  ))}
                  {responders.length === 0 && (
                    <p className="font-data-readout text-xs text-on-surface-variant">No ambulance units found.</p>
                  )}
                </div>
              </div>

              {/* Active Patients & Attending Doctors */}
              <div className="bg-surface-container-low border border-outline-variant rounded overflow-hidden">
                <div className="p-4 border-b border-outline-variant flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-error">personal_injury</span>
                    <h2 className="font-label-caps text-on-surface text-xs uppercase">
                      Patient Cases & Treating Doctors ({activePatients.length} Active)
                    </h2>
                  </div>
                </div>
                <div className="divide-y divide-outline-variant">
                  {activePatients.map((patient) => (
                    <div key={patient.id} className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded font-label-caps text-[10px] uppercase border ${
                              patient.severity === 'high'
                                ? 'bg-error/15 text-error border-error/40'
                                : 'bg-secondary-container/15 text-secondary-fixed-dim border-secondary-container/40'
                            }`}
                          >
                            {patient.severity || 'medium'}
                          </span>
                          <span className="font-data-readout text-[11px] text-on-surface-variant uppercase">
                            {patient.status}
                          </span>
                          <span className="font-data-readout text-[11px] text-outline">
                            CASE #{patient.id.slice(0, 8).toUpperCase()}
                          </span>
                        </div>
                        <p className="font-body-base font-semibold text-on-surface text-sm">{patient.title}</p>
                        <p className="font-body-base text-xs text-on-surface-variant">{patient.description}</p>
                        <div className="font-data-readout text-[11px] text-outline flex flex-wrap gap-x-4 gap-y-1 pt-1">
                          <span>Location: {patient.address || `${patient.latitude.toFixed(4)}, ${patient.longitude.toFixed(4)}`}</span>
                          <span>Phone: {patient.contact_phone || 'Not provided'}</span>
                        </div>
                      </div>

                      <div className="lg:w-72 flex flex-col gap-1">
                        <label className="font-label-caps text-[10px] text-on-surface-variant uppercase">
                          Treating Doctor
                        </label>
                        <select
                          value={assignedDoctors[patient.id] || ATTENDING_DOCTORS[0]}
                          onChange={async (e) => {
                            const nextDoc = e.target.value
                            setAssignedDoctors((prev) => ({ ...prev, [patient.id]: nextDoc }))
                            try {
                              await assignIncident(patient.id, { attending_doctor: nextDoc })
                            } catch {
                              setError('Failed to save treating doctor assignment.')
                            }
                          }}
                          className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 font-data-readout text-xs text-primary-fixed-dim focus:outline-none focus:border-primary-fixed-dim"
                        >
                          {ATTENDING_DOCTORS.map((doc) => (
                            <option key={doc} value={doc}>
                              {doc}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                  {activePatients.length === 0 && (
                    <p className="p-4 font-data-readout text-xs text-on-surface-variant">No active patient cases.</p>
                  )}
                </div>
              </div>
            </div>
          )}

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
