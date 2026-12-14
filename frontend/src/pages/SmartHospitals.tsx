import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { listHospitals } from '../services/hospitals'
import type { Hospital } from '../types/hospital'

function getStatus(h: Hospital): 'Optimal' | 'High Capacity' | 'Critical' {
  if (h.available_icu_beds === 0) return 'Critical'
  if (h.available_beds < h.total_beds * 0.2) return 'High Capacity'
  return 'Optimal'
}

export default function SmartHospitals() {
  const navigate = useNavigate()
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [filterMode, setFilterMode] = useState<'all' | 'icu' | 'ambulances'>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    listHospitals()
      .then(setHospitals)
      .catch(() => setError('Failed to load hospital telemetry.'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = hospitals.filter((h) => {
    if (filterMode === 'icu') return h.available_icu_beds > 0
    if (filterMode === 'ambulances') return h.available_ambulances > 0
    return true
  })

  return (
    <Layout>
      <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary-fixed-dim text-2xl">local_hospital</span>
            <h1 className="font-headline-md text-2xl text-on-surface">Smart Hospital Telemetry & Real-Time Beds</h1>
          </div>
          <p className="font-body-base text-on-surface-variant text-sm mt-1">
            Live bed capacity, ICU availability, ambulance readiness, and on-duty doctors from Hyderabad network.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-surface-container border border-outline-variant p-2 rounded-lg">
          <span className="material-symbols-outlined text-on-surface-variant text-sm">filter_alt</span>
          <select
            value={filterMode}
            onChange={(e) => setFilterMode(e.target.value as 'all' | 'icu' | 'ambulances')}
            className="bg-transparent text-xs font-label-caps text-on-surface focus:outline-none"
          >
            <option value="all">ALL FACILITIES</option>
            <option value="icu">ICU BEDS AVAILABLE</option>
            <option value="ambulances">AMBULANCES READY</option>
          </select>
        </div>
      </header>

      {error && (
        <div className="mb-4 bg-error-container/20 border border-error/40 text-error text-sm rounded p-3 font-data-readout">
          {error}
        </div>
      )}

      {loading && (
        <p className="font-data-readout text-on-surface-variant text-sm">Loading hospital telemetry…</p>
      )}

      <div className="space-y-4">
        {filtered.map((h) => {
          const status = getStatus(h)
          return (
            <div
              key={h.id}
              className="bg-surface-container border border-outline-variant rounded-xl p-6 transition-all hover:border-primary-fixed-dim/60 shadow-lg relative overflow-hidden"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                {/* Info Column */}
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2 py-0.5 font-label-caps text-[10px] rounded uppercase ${
                        status === 'Optimal'
                          ? 'bg-primary-fixed-dim/20 text-primary-fixed-dim'
                          : status === 'High Capacity'
                            ? 'bg-secondary-fixed-dim/20 text-secondary-fixed-dim'
                            : 'bg-error/20 text-error'
                      }`}
                    >
                      {status}
                    </span>
                    {h.contact_phone && (
                      <span className="font-data-readout text-xs text-on-surface-variant flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">call</span>
                        {h.contact_phone}
                      </span>
                    )}
                  </div>

                  <h2 className="font-headline-md text-xl text-on-surface">{h.name}</h2>
                  <p className="font-body-base text-xs text-on-surface-variant">{h.address || 'Hyderabad, Telangana'}</p>
                </div>

                {/* Telemetry Metrics Column */}
                <div className="grid grid-cols-4 gap-3 bg-surface-container-low border border-outline-variant rounded-lg p-4 text-center min-w-[340px]">
                  <div>
                    <p className="font-label-caps text-[10px] text-on-surface-variant uppercase">Beds</p>
                    <p className="font-data-readout text-xl font-bold text-primary-fixed-dim mt-1">
                      {h.available_beds}/{h.total_beds}
                    </p>
                  </div>
                  <div className="border-x border-outline-variant/40 px-2">
                    <p className="font-label-caps text-[10px] text-on-surface-variant uppercase">ICU</p>
                    <p className="font-data-readout text-xl font-bold text-on-surface mt-1">
                      {h.available_icu_beds}/{h.icu_beds}
                    </p>
                  </div>
                  <div className="border-r border-outline-variant/40 px-2">
                    <p className="font-label-caps text-[10px] text-on-surface-variant uppercase">Ambulances</p>
                    <p className="font-data-readout text-xl font-bold text-secondary-fixed-dim mt-1">
                      {h.available_ambulances}/{h.total_ambulances}
                    </p>
                  </div>
                  <div>
                    <p className="font-label-caps text-[10px] text-on-surface-variant uppercase">Doctors</p>
                    <p className="font-data-readout text-xl font-bold text-on-surface mt-1">{h.total_doctors}</p>
                  </div>
                </div>

                {/* Action Column */}
                <div className="flex flex-col items-center justify-center gap-2 border-t lg:border-t-0 lg:border-l border-outline-variant/60 pt-4 lg:pt-0 lg:pl-6 min-w-[160px]">
                  <button
                    type="button"
                    onClick={() => navigate('/map')}
                    className="w-full py-2.5 px-4 bg-primary-fixed-dim text-on-primary-fixed font-label-caps text-xs rounded hover:brightness-110 transition-all cursor-pointer"
                  >
                    VIEW ON MAP
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </Layout>
  )
}
