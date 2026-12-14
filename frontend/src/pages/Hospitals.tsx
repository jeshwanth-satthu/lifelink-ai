import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { listHospitals, createHospital, updateHospital } from '../services/hospitals'
import type { Hospital } from '../types/hospital'

function statusColor(hospital: Hospital) {
  if (hospital.available_icu_beds === 0) return { dot: 'bg-error', pulse: true }
  if (hospital.available_beds < hospital.total_beds * 0.2) return { dot: 'bg-secondary-container', pulse: false }
  return { dot: 'bg-primary-fixed-dim', pulse: false }
}

export default function Hospitals() {
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<Hospital | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)

  const [availBeds, setAvailBeds] = useState(0)
  const [availIcu, setAvailIcu] = useState(0)
  const [availAmb, setAvailAmb] = useState(0)
  const [doctors, setDoctors] = useState(0)

  function loadHospitals() {
    listHospitals().then(setHospitals).catch(() => setError('Failed to load hospitals.'))
  }

  useEffect(() => {
    loadHospitals()
  }, [])

  function openEdit(h: Hospital) {
    setEditing(h)
    setAvailBeds(h.available_beds)
    setAvailIcu(h.available_icu_beds)
    setAvailAmb(h.available_ambulances)
    setDoctors(h.total_doctors)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!editing) return
    try {
      await updateHospital(editing.id, {
        available_beds: availBeds,
        available_icu_beds: availIcu,
        available_ambulances: availAmb,
        total_doctors: doctors,
      })
      setEditing(null)
      loadHospitals()
    } catch {
      setError('Failed to update hospital.')
    }
  }

  return (
    <Layout>
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="font-headline-md text-2xl font-bold mb-1 text-on-surface">Regional Hospital Grid</h2>
          <p className="font-data-readout text-on-surface-variant text-sm">
            Active monitoring of {hospitals.length} facilities.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-primary-fixed-dim text-on-primary-fixed font-label-caps text-xs px-4 py-2 flex items-center gap-2 hover:brightness-110 transition-all rounded"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Add Hospital
        </button>
      </header>

      {error && (
        <div className="mb-4 bg-error-container/20 border border-error/40 text-error text-sm rounded p-3 font-data-readout">
          {error}
        </div>
      )}

      <div className="bg-surface-container border border-outline-variant rounded overflow-hidden flex-1 flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-highest border-b border-outline-variant">
                <th className="p-4 font-label-caps text-on-surface-variant font-semibold text-xs">Name</th>
                <th className="p-4 font-label-caps text-on-surface-variant font-semibold text-xs">Location</th>
                <th className="p-4 font-label-caps text-on-surface-variant font-semibold text-xs">Total Beds</th>
                <th className="p-4 font-label-caps text-on-surface-variant font-semibold text-xs text-right">Available</th>
                <th className="p-4 font-label-caps text-on-surface-variant font-semibold text-xs text-right">ICU</th>
                <th className="p-4 font-label-caps text-on-surface-variant font-semibold text-xs text-right">Ambulances</th>
                <th className="p-4 font-label-caps text-on-surface-variant font-semibold text-xs text-right">Doctors</th>
                <th className="p-4 font-label-caps text-on-surface-variant font-semibold text-xs text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {hospitals.map((h) => {
                const status = statusColor(h)
                return (
                  <tr key={h.id} className="hover:bg-surface-container-low transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${status.dot} ${status.pulse ? 'glow-pulse' : ''}`} />
                        <span className="font-body-base font-semibold text-on-surface">{h.name}</span>
                      </div>
                    </td>
                    <td className="p-4 font-body-base text-on-surface-variant">{h.address || '—'}</td>
                    <td className="p-4 font-data-readout text-on-surface">{h.total_beds}</td>
                    <td className={`p-4 font-data-readout text-right font-bold ${status.pulse ? 'text-error' : 'text-primary-fixed-dim'}`}>
                      {h.available_beds}
                    </td>
                    <td className="p-4 font-data-readout text-on-surface text-right">
                      {h.available_icu_beds}/{h.icu_beds}
                    </td>
                    <td className="p-4 font-data-readout text-on-surface text-right">
                      {h.available_ambulances}/{h.total_ambulances}
                    </td>
                    <td className="p-4 font-data-readout text-on-surface text-right">{h.total_doctors}</td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => openEdit(h)}
                        className="border border-outline-variant text-on-surface hover:border-primary-fixed-dim hover:text-primary-fixed-dim font-label-caps text-xs px-3 py-1 rounded transition-colors"
                      >
                        UPDATE
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-outline-variant bg-surface-container-highest flex justify-between items-center mt-auto">
          <span className="font-data-readout text-on-surface-variant text-sm">
            Showing {hospitals.length} of {hospitals.length} facilities
          </span>
        </div>
      </div>

      {/* Update Capacity Slide-in */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/50 backdrop-blur-sm">
          <div className="bg-surface-container w-full max-w-md h-full border-l border-primary-fixed-dim shadow-[-8px_0_24px_rgba(0,0,0,0.5)] p-6 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-headline-md text-xl font-bold text-on-surface">Update Capacity</h3>
                <p className="font-data-readout text-on-surface-variant text-sm">{editing.name}</p>
              </div>
              <button onClick={() => setEditing(null)} className="text-on-surface-variant hover:text-on-surface">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSave} className="flex-1 flex flex-col gap-4">
              <div>
                <label className="block font-label-caps text-on-surface-variant mb-1 text-xs">Available General Beds</label>
                <input
                  type="number"
                  value={availBeds}
                  onChange={(e) => setAvailBeds(Number(e.target.value))}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 font-data-readout text-on-surface focus:outline-none focus:border-primary-fixed-dim"
                />
              </div>
              <div>
                <label className="block font-label-caps text-on-surface-variant mb-1 text-xs">Available ICU Beds</label>
                <input
                  type="number"
                  value={availIcu}
                  onChange={(e) => setAvailIcu(Number(e.target.value))}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 font-data-readout text-on-surface focus:outline-none focus:border-primary-fixed-dim"
                />
              </div>
              <div>
                <label className="block font-label-caps text-on-surface-variant mb-1 text-xs">Available Ambulances</label>
                <input
                  type="number"
                  value={availAmb}
                  onChange={(e) => setAvailAmb(Number(e.target.value))}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 font-data-readout text-on-surface focus:outline-none focus:border-primary-fixed-dim"
                />
              </div>
              <div>
                <label className="block font-label-caps text-on-surface-variant mb-1 text-xs">On-Duty Doctors</label>
                <input
                  type="number"
                  value={doctors}
                  onChange={(e) => setDoctors(Number(e.target.value))}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 font-data-readout text-on-surface focus:outline-none focus:border-primary-fixed-dim"
                />
              </div>
              <div className="mt-auto pt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="flex-1 py-2 border border-outline-variant text-on-surface font-label-caps text-xs rounded hover:bg-surface-container-highest transition-colors"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-primary-fixed-dim text-on-primary-fixed font-label-caps text-xs rounded hover:brightness-110 transition-all"
                >
                  SAVE CHANGES
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Hospital Form */}
      {showAddForm && (
        <AddHospitalModal
          onClose={() => setShowAddForm(false)}
          onCreated={() => {
            setShowAddForm(false)
            loadHospitals()
          }}
        />
      )}
    </Layout>
  )
}

function AddHospitalModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [lat, setLat] = useState('17.3850')
  const [lng, setLng] = useState('78.4867')
  const [totalBeds, setTotalBeds] = useState(0)
  const [icuBeds, setIcuBeds] = useState(0)
  const [ambulances, setAmbulances] = useState(0)
  const [doctors, setDoctors] = useState(0)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    try {
      await createHospital({
        name,
        address,
        contact_phone: contactPhone || undefined,
        latitude: parseFloat(lat),
        longitude: parseFloat(lng),
        total_beds: totalBeds,
        available_beds: totalBeds,
        icu_beds: icuBeds,
        available_icu_beds: icuBeds,
        total_ambulances: ambulances,
        available_ambulances: ambulances,
        total_doctors: doctors,
      })
      onCreated()
    } catch {
      setError('Failed to create hospital.')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/50 backdrop-blur-sm">
      <div className="bg-surface-container w-full max-w-md h-full border-l border-primary-fixed-dim p-6 flex flex-col overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-headline-md text-xl font-bold text-on-surface">Add Hospital</h3>
          <button onClick={onClose} className="text-on-surface-variant hover:text-on-surface">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        {error && <div className="mb-4 text-error text-sm font-data-readout">{error}</div>}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-4">
          <input required placeholder="Hospital Name" value={name} onChange={(e) => setName(e.target.value)}
            className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 font-body-base text-on-surface focus:outline-none focus:border-primary-fixed-dim" />
          <input placeholder="Address (e.g. Banjara Hills, Hyderabad)" value={address} onChange={(e) => setAddress(e.target.value)}
            className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 font-body-base text-on-surface focus:outline-none focus:border-primary-fixed-dim" />
          <input placeholder="Contact Phone (e.g. +914012345678)" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)}
            className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 font-data-readout text-on-surface focus:outline-none focus:border-primary-fixed-dim" />
          <div className="grid grid-cols-2 gap-3">
            <input required type="number" step="any" placeholder="Latitude (e.g. 17.3850)" value={lat} onChange={(e) => setLat(e.target.value)}
              className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 font-data-readout text-on-surface focus:outline-none focus:border-primary-fixed-dim" />
            <input required type="number" step="any" placeholder="Longitude (e.g. 78.4867)" value={lng} onChange={(e) => setLng(e.target.value)}
              className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 font-data-readout text-on-surface focus:outline-none focus:border-primary-fixed-dim" />
          </div>
          <input required type="number" min="0" placeholder="Total Beds" value={totalBeds || ''} onChange={(e) => setTotalBeds(Number(e.target.value))}
            className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 font-data-readout text-on-surface focus:outline-none focus:border-primary-fixed-dim" />
          <input required type="number" min="0" placeholder="ICU Beds" value={icuBeds || ''} onChange={(e) => setIcuBeds(Number(e.target.value))}
            className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 font-data-readout text-on-surface focus:outline-none focus:border-primary-fixed-dim" />
          <input required type="number" min="0" placeholder="Ambulances" value={ambulances || ''} onChange={(e) => setAmbulances(Number(e.target.value))}
            className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 font-data-readout text-on-surface focus:outline-none focus:border-primary-fixed-dim" />
          <input required type="number" min="0" placeholder="Total Doctors" value={doctors || ''} onChange={(e) => setDoctors(Number(e.target.value))}
            className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 font-data-readout text-on-surface focus:outline-none focus:border-primary-fixed-dim" />
          <button type="submit" className="mt-auto bg-primary-fixed-dim text-on-primary-fixed font-label-caps text-xs py-3 rounded hover:brightness-110 transition-all cursor-pointer">
            CREATE HOSPITAL
          </button>
        </form>
      </div>
    </div>
  )
}