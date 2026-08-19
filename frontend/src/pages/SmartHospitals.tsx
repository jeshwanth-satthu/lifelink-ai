import { useState, useEffect } from 'react'
import Layout from '../components/Layout'

interface Hospital {
  id: string
  name: string
  distanceKm: number
  icuBeds: number
  ventilators: number
  doctorsOnCall: number
  waitTimeMin: number
  aiScore: number
  insuranceAccepted: string[]
  specialty: string
  status: 'High Capacity' | 'Optimal' | 'Critical'
}

const INITIAL_HOSPITALS: Hospital[] = [
  {
    id: 'h1',
    name: 'Apollo Trauma & Emergency Center',
    distanceKm: 2.4,
    icuBeds: 6,
    ventilators: 4,
    doctorsOnCall: 12,
    waitTimeMin: 8,
    aiScore: 98,
    insuranceAccepted: ['Star Health', 'HDFC ERGO', 'ICICI Lombard'],
    specialty: 'Trauma, Cardiac, Neurosurgery',
    status: 'Optimal',
  },
  {
    id: 'h2',
    name: 'Fortis Multi-Specialty Hospital',
    distanceKm: 4.1,
    icuBeds: 2,
    ventilators: 1,
    doctorsOnCall: 7,
    waitTimeMin: 18,
    aiScore: 89,
    insuranceAccepted: ['Star Health', 'Max Bupa', 'Bajaj Allianz'],
    specialty: 'Orthopedic, Emergency Medicine',
    status: 'High Capacity',
  },
  {
    id: 'h3',
    name: 'Government General City Hospital',
    distanceKm: 5.8,
    icuBeds: 11,
    ventilators: 8,
    doctorsOnCall: 15,
    waitTimeMin: 5,
    aiScore: 94,
    insuranceAccepted: ['Ayushman Bharat', 'Government Health Scheme', 'All Major'],
    specialty: 'General Emergency, Poison Control, Burns',
    status: 'Optimal',
  },
]

export default function SmartHospitals() {
  const [hospitals, setHospitals] = useState<Hospital[]>(INITIAL_HOSPITALS)
  const [filterSpecialty, setFilterSpecialty] = useState('All')

  // Live capacity random variation pulse
  useEffect(() => {
    const interval = setInterval(() => {
      setHospitals(prev =>
        prev.map(h => ({
          ...h,
          icuBeds: Math.max(0, h.icuBeds + (Math.random() > 0.5 ? 1 : -1)),
        }))
      )
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <Layout>
      <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary-fixed-dim text-2xl">local_hospital</span>
            <h1 className="font-headline-md text-2xl text-on-surface">Smart Hospital Telemetry & Real-Time Beds</h1>
          </div>
          <p className="font-body-base text-on-surface-variant text-sm mt-1">
            Live ICU capacity, ventilator tracking, specialist availability, and AI route recommendations.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-surface-container border border-outline-variant p-2 rounded-lg">
          <span className="material-symbols-outlined text-on-surface-variant text-sm">filter_alt</span>
          <select
            value={filterSpecialty}
            onChange={(e) => setFilterSpecialty(e.target.value)}
            className="bg-transparent text-xs font-label-caps text-on-surface focus:outline-none"
          >
            <option value="All">ALL SPECIALTIES</option>
            <option value="Trauma">TRAUMA & CARDIAC</option>
            <option value="General">GENERAL EMERGENCY</option>
          </select>
        </div>
      </header>

      <div className="space-y-4">
        {hospitals.map((h) => (
          <div
            key={h.id}
            className="bg-surface-container border border-outline-variant rounded-xl p-6 transition-all hover:border-primary-fixed-dim/60 shadow-lg relative overflow-hidden"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">

              {/* Info Column */}
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 font-label-caps text-[10px] rounded uppercase ${h.status === 'Optimal' ? 'bg-primary-fixed-dim/20 text-primary-fixed-dim' : 'bg-secondary-fixed-dim/20 text-secondary-fixed-dim'}`}>
                    {h.status}
                  </span>
                  <span className="font-data-readout text-xs text-on-surface-variant flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">near_me</span>
                    {h.distanceKm} km away
                  </span>
                </div>

                <h2 className="font-headline-md text-xl text-on-surface">{h.name}</h2>
                <p className="font-body-base text-xs text-on-surface-variant">{h.specialty}</p>

                <div className="flex flex-wrap gap-2 pt-2">
                  {h.insuranceAccepted.map((ins, i) => (
                    <span key={i} className="bg-surface-container-highest border border-outline-variant/60 font-data-readout text-[10px] text-on-surface px-2 py-1 rounded">
                      {ins}
                    </span>
                  ))}
                </div>
              </div>

              {/* Telemetry Metrics Column */}
              <div className="grid grid-cols-3 gap-3 bg-surface-container-low border border-outline-variant rounded-lg p-4 text-center min-w-[300px]">
                <div>
                  <p className="font-label-caps text-[10px] text-on-surface-variant uppercase">ICU Beds</p>
                  <p className="font-data-readout text-xl font-bold text-primary-fixed-dim mt-1">{h.icuBeds}</p>
                </div>
                <div className="border-x border-outline-variant/40 px-2">
                  <p className="font-label-caps text-[10px] text-on-surface-variant uppercase">Ventilators</p>
                  <p className="font-data-readout text-xl font-bold text-on-surface mt-1">{h.ventilators}</p>
                </div>
                <div>
                  <p className="font-label-caps text-[10px] text-on-surface-variant uppercase">Wait Time</p>
                  <p className="font-data-readout text-xl font-bold text-secondary-fixed-dim mt-1">{h.waitTimeMin}m</p>
                </div>
              </div>

              {/* Action Column */}
              <div className="flex flex-col items-center justify-center gap-2 border-t lg:border-t-0 lg:border-l border-outline-variant/60 pt-4 lg:pt-0 lg:pl-6 min-w-[160px]">
                <div className="text-center">
                  <span className="font-label-caps text-[10px] text-on-surface-variant">AI MATCH SCORE</span>
                  <p className="font-data-readout text-2xl font-bold text-primary-fixed-dim">{h.aiScore}%</p>
                </div>
                <button className="w-full bg-primary-fixed-dim text-on-primary-fixed font-label-caps text-xs py-2 rounded font-bold hover:brightness-110 transition-all flex items-center justify-center gap-1">
                  <span className="material-symbols-outlined text-sm">directions_car</span>
                  DISPATCH HERE
                </button>
              </div>

            </div>
          </div>
        ))}
      </div>
    </Layout>
  )
}
