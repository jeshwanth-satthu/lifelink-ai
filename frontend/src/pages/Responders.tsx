import { useEffect, useMemo, useState } from 'react'
import Layout from '../components/Layout'
import { listResponders, createResponder, updateResponder } from '../services/responders'
import type { Responder } from '../types/responder'

const deptIcons: Record<string, string> = {
  fire_department: 'local_fire_department',
  ambulance: 'medical_services',
  police: 'local_police',
  ngo: 'volunteer_activism',
  rescue_team: 'sos',
  volunteer: 'group',
}

const deptLabels: Record<string, string> = {
  fire_department: 'FIRE',
  ambulance: 'AMBULANCE',
  police: 'POLICE',
  ngo: 'NGO',
  rescue_team: 'RESCUE',
  volunteer: 'VOLUNTEER',
}

function statusIndicator(availability: string) {
  if (availability === 'available')
    return <div className="w-2 h-2 rounded-full bg-primary-fixed-dim animate-breath" />
  if (availability === 'dispatched')
    return <span className="material-symbols-outlined text-[14px] text-secondary-fixed-dim">bolt</span>
  return <span className="material-symbols-outlined text-[14px] text-on-surface-variant">bedtime</span>
}

export default function Responders() {
  const [responders, setResponders] = useState<Responder[]>([])
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Responder | null>(null)

  function loadResponders() {
    listResponders().then(setResponders).catch(() => setError('Failed to load responders.'))
  }

  useEffect(() => {
    loadResponders()
  }, [])

  const filtered = useMemo(() => {
    return responders.filter((r) => {
      const matchesSearch =
        r.name.toLowerCase().includes(search.toLowerCase()) || r.id.toLowerCase().includes(search.toLowerCase())
      const matchesDept = deptFilter === 'ALL' || r.department === deptFilter
      const matchesStatus = statusFilter === 'ALL' || r.availability === statusFilter
      return matchesSearch && matchesDept && matchesStatus
    })
  }, [responders, search, deptFilter, statusFilter])

  function openAdd() {
    setEditing(null)
    setShowModal(true)
  }

  function openEdit(r: Responder) {
    setEditing(r)
    setShowModal(true)
  }

  return (
    <Layout>
      <header className="flex justify-between items-center mb-6">
        <h2 className="font-headline-md text-xl text-on-surface uppercase tracking-wider">Responder Operations</h2>
      </header>

      {error && (
        <div className="mb-4 bg-error-container/20 border border-error/40 text-error text-sm rounded p-3 font-data-readout">
          {error}
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 bg-surface-container-low p-4 rounded border border-outline-variant">
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">
              search
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID or Name…"
              className="w-full bg-surface-container-lowest border border-outline-variant text-on-surface font-data-readout text-sm pl-10 pr-3 py-2 rounded focus:outline-none focus:border-primary-fixed-dim focus:ring-1 focus:ring-primary-fixed-dim placeholder:text-on-surface-variant/50"
            />
          </div>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="bg-surface-container-lowest border border-outline-variant text-on-surface font-label-caps text-xs px-3 py-2 rounded focus:outline-none focus:border-primary-fixed-dim"
          >
            <option value="ALL">ALL DEPARTMENTS</option>
            <option value="fire_department">FIRE</option>
            <option value="ambulance">AMBULANCE</option>
            <option value="police">POLICE</option>
            <option value="rescue_team">RESCUE</option>
            <option value="ngo">NGO</option>
            <option value="volunteer">VOLUNTEER</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-surface-container-lowest border border-outline-variant text-on-surface font-label-caps text-xs px-3 py-2 rounded focus:outline-none focus:border-primary-fixed-dim"
          >
            <option value="ALL">ALL STATUSES</option>
            <option value="available">AVAILABLE</option>
            <option value="dispatched">DISPATCHED</option>
            <option value="off_duty">OFF-DUTY</option>
          </select>
        </div>
        <button
          onClick={openAdd}
          className="w-full md:w-auto bg-primary-fixed-dim text-on-primary-fixed font-label-caps text-xs px-6 py-2 rounded hover:brightness-110 transition-all flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          ADD RESPONDER
        </button>
      </div>

      <div className="bg-surface-container-low border border-outline-variant rounded overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-high">
                <th className="py-3 px-4 font-label-caps text-on-surface-variant text-xs w-16">STATUS</th>
                <th className="py-3 px-4 font-label-caps text-on-surface-variant text-xs">NAME</th>
                <th className="py-3 px-4 font-label-caps text-on-surface-variant text-xs">DEPARTMENT</th>
                <th className="py-3 px-4 font-label-caps text-on-surface-variant text-xs hidden sm:table-cell">LOCATION</th>
                <th className="py-3 px-4 font-label-caps text-on-surface-variant text-xs text-center w-16">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="font-data-readout text-on-surface">
              {filtered.map((r) => (
                <tr key={r.id} className={`border-b border-outline-variant hover:bg-white/5 transition-colors group ${r.availability === 'off_duty' ? 'opacity-60' : ''}`}>
                  <td className="py-3 px-4 text-center">
                    <div className="inline-flex items-center justify-center w-6 h-6 rounded bg-surface-container-highest border border-outline-variant">
                      {statusIndicator(r.availability)}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                        {deptIcons[r.department]}
                      </span>
                      <span className="font-bold text-sm">{r.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 bg-surface-container-highest rounded text-xs">
                      {deptLabels[r.department]}
                    </span>
                  </td>
                  <td className="py-3 px-4 hidden sm:table-cell text-sm">
                    {r.latitude.toFixed(4)}° N, {r.longitude.toFixed(4)}° E
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => openEdit(r)}
                      className="text-on-surface-variant hover:text-primary-fixed-dim opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <span className="material-symbols-outlined text-sm">edit</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bg-surface-container-high p-3 border-t border-outline-variant flex justify-between items-center">
          <span className="font-data-readout text-xs text-on-surface-variant">
            SHOWING {filtered.length} OF {responders.length}
          </span>
        </div>
      </div>

      {showModal && (
        <ResponderModal
          responder={editing}
          onClose={() => setShowModal(false)}
          onSaved={() => {
            setShowModal(false)
            loadResponders()
          }}
        />
      )}
    </Layout>
  )
}

function ResponderModal({
  responder,
  onClose,
  onSaved,
}: {
  responder: Responder | null
  onClose: () => void
  onSaved: () => void
}) {
  const [name, setName] = useState(responder?.name || '')
const [department, setDepartment] = useState<string>(responder?.department || 'fire_department')
  const [availability, setAvailability] = useState(responder?.availability || 'available')
  const [lat, setLat] = useState(responder?.latitude?.toString() || '')
  const [lng, setLng] = useState(responder?.longitude?.toString() || '')
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    try {
      if (responder) {
        await updateResponder(responder.id, { name, department, availability })
      } else {
        await createResponder({
          name,
          department,
          latitude: parseFloat(lat),
          longitude: parseFloat(lng),
          availability,
        })
      }
      onSaved()
    } catch {
      setError('Failed to save responder.')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-surface-container-lowest/80 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-surface-container border border-primary-fixed-dim w-full max-w-lg relative z-10 rounded shadow-[0_0_15px_rgba(0,220,229,0.15)] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-outline-variant bg-surface-container-high">
          <h3 className="font-label-caps text-primary-fixed-dim uppercase tracking-widest text-xs">
            {responder ? 'EDIT RESPONDER' : 'CONFIGURE RESPONDER'}
          </h3>
          <button onClick={onClose} className="text-on-surface-variant hover:text-on-surface">
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="text-error text-sm font-data-readout">{error}</div>}

          <div className="space-y-1">
            <label className="font-label-caps text-[10px] text-on-surface-variant uppercase">PERSONNEL NAME</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              className="w-full bg-surface-container-lowest border border-outline-variant text-on-surface font-data-readout text-sm px-3 py-2 rounded focus:outline-none focus:border-primary-fixed-dim"
            />
          </div>

          <div className="space-y-1">
            <label className="font-label-caps text-[10px] text-on-surface-variant uppercase">DEPARTMENT</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant text-on-surface font-data-readout text-sm px-3 py-2 rounded focus:outline-none focus:border-primary-fixed-dim"
            >
              <option value="fire_department">FIRE / RESCUE</option>
              <option value="ambulance">EMS / AMBULANCE</option>
              <option value="police">LAW ENFORCEMENT</option>
              <option value="rescue_team">RESCUE TEAM</option>
              <option value="ngo">NGO</option>
              <option value="volunteer">VOLUNTEER</option>
            </select>
          </div>

          {!responder && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-label-caps text-[10px] text-on-surface-variant uppercase">Latitude</label>
                <input
                  required
                  type="number"
                  step="any"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant text-on-surface font-data-readout text-sm px-3 py-2 rounded focus:outline-none focus:border-primary-fixed-dim"
                />
              </div>
              <div className="space-y-1">
                <label className="font-label-caps text-[10px] text-on-surface-variant uppercase">Longitude</label>
                <input
                  required
                  type="number"
                  step="any"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant text-on-surface font-data-readout text-sm px-3 py-2 rounded focus:outline-none focus:border-primary-fixed-dim"
                />
              </div>
            </div>
          )}

          <div className="space-y-1 pt-2">
            <label className="font-label-caps text-[10px] text-on-surface-variant uppercase mb-2 block">STATUS</label>
            <div className="flex gap-2">
              {(['available', 'dispatched', 'off_duty'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setAvailability(status)}
                  className={`flex-1 py-2 border font-label-caps text-xs rounded transition-colors ${
                    availability === status
                      ? 'border-primary-fixed-dim bg-primary-fixed-dim/10 text-primary-fixed-dim'
                      : 'border-outline-variant text-on-surface-variant hover:border-outline'
                  }`}
                >
                  {status.replace('_', '-').toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-outline-variant mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-outline-variant text-on-surface font-label-caps text-xs rounded hover:bg-surface-container-high transition-colors"
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-primary-fixed-dim text-on-primary-fixed font-label-caps text-xs rounded hover:brightness-110 transition-colors"
            >
              {responder ? 'SAVE' : 'INITIALIZE'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}