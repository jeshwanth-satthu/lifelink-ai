import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { useAuthStore } from '../store/authStore'
import { motion, AnimatePresence } from 'framer-motion'
import Human3DModel, { type BodyRegion, type HealthStatus, type BodyRegionState } from '../components/Human3DModel'
import BiometricWaveform from '../components/BiometricWaveform'
import LiveDataPipeline from '../components/LiveDataPipeline'
import HealthPlatformModal, { INITIAL_HEALTH_SOURCES, type HealthSource } from '../components/HealthPlatformModal'
import {
  DoctorCallModal,
  ShareReportModal,
  NotifyFamilyModal,
  EmergencySosModal,
  SupportedDevicesModal,
} from '../components/QuickActionModals'
import { submitReport } from '../services/incidents'

export default function DigitalTwin() {
  const { user } = useAuthStore()

  // Live time clock
  const [timeStr, setTimeStr] = useState('09:37:14 AM')
  useEffect(() => {
    const timer = setInterval(() => {
      const d = new Date()
      setTimeStr(d.toLocaleTimeString('en-US', { hour12: true }))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Vitals simulation state matching reference HUD
  const [heartRate, setHeartRate] = useState(79)
  const [spO2, setSpO2] = useState(98)
  const [respRate, setRespRate] = useState(16)
  const [bloodPressure, setBloodPressure] = useState('120/80')
  const [temp] = useState(98.6)
  const [riskScore, setRiskScore] = useState(8)
  const [isSimulating, setIsSimulating] = useState(false)

  // 3D Human Body Region Injury States
  const [bodyStates, setBodyStates] = useState<Partial<Record<BodyRegion, HealthStatus>>>({
    head: 'green',
    chest: 'green',
    abdomen: 'green',
    left_arm: 'yellow',
    right_arm: 'green',
    left_leg: 'green',
    right_leg: 'yellow',
  })
  const [selectedRegionInfo, setSelectedRegionInfo] = useState<BodyRegionState | null>(null)

  // Health Sources state
  const [sources, setSources] = useState<HealthSource[]>(() => {
    const saved = localStorage.getItem('lifelink_health_sources')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch {
        return INITIAL_HEALTH_SOURCES
      }
    }
    return INITIAL_HEALTH_SOURCES
  })

  const [isHealthModalOpen, setIsHealthModalOpen] = useState(false)
  const [isSpecsModalOpen, setIsSpecsModalOpen] = useState(false)
  const [isDoctorCallOpen, setIsDoctorCallOpen] = useState(false)
  const [isShareReportOpen, setIsShareReportOpen] = useState(false)
  const [isNotifyFamilyOpen, setIsNotifyFamilyOpen] = useState(false)
  const [isSosOpen, setIsSosOpen] = useState(false)
  const [sosIncidentId, setSosIncidentId] = useState<string | undefined>(undefined)
  const [isSubmittingSos, setIsSubmittingSos] = useState(false)
  const [notification, setNotification] = useState<string | null>(null)

  const handleTriggerEmergencySos = async () => {
    setIsSosOpen(true)
    setIsSubmittingSos(true)
    try {
      const res = await submitReport({
        title: 'EMERGENCY SOS: Digital Twin High Alert',
        description: `Patient triggered Emergency SOS from Digital Twin HUD. Live vitals: HR ${heartRate} BPM, SpO2 ${spO2}%, BP ${bloodPressure}, Risk Score ${riskScore}/100.`,
        latitude: 12.8942,
        longitude: 77.5984,
        contact_phone: user?.phone || '+919876543210',
      })
      if (res && res.id) {
        setSosIncidentId(res.id)
      }
      showToast('🚨 EMERGENCY SOS DISPATCHED TO CENTRAL DISPATCH!')
    } catch {
      showToast('⚠️ SOS Dispatch signal initiated with central network.')
    } finally {
      setIsSubmittingSos(false)
    }
  }

  useEffect(() => {
    localStorage.setItem('lifelink_health_sources', JSON.stringify(sources))
  }, [sources])

  const connectedSources = sources.filter(s => s.status === 'connected')
  const activeDeviceName = connectedSources.length > 0 ? connectedSources[0].name : 'No Source Connected'

  const showToast = (msg: string) => {
    setNotification(msg)
    setTimeout(() => {
      setNotification(null)
    }, 3000)
  }

  const handleToggleConnect = (sourceId: string) => {
    setSources(prev =>
      prev.map(src => {
        if (src.id === sourceId) {
          const nextStatus = src.status === 'connected' ? 'disconnected' : 'connected'
          const updatedSrc: HealthSource = {
            ...src,
            status: nextStatus,
            lastSync: nextStatus === 'connected' ? 'Just now' : undefined,
            streaming: nextStatus === 'connected',
          }
          showToast(
            nextStatus === 'connected'
              ? `Connected ${src.name} successfully!`
              : `Disconnected ${src.name}.`
          )
          return updatedSrc
        }
        return src
      })
    )
  }

  // Periodic vital updates
  useEffect(() => {
    const interval = setInterval(() => {
      setHeartRate(prev => Math.min(95, Math.max(68, prev + (Math.floor(Math.random() * 5) - 2))))
      setSpO2(prev => Math.min(100, Math.max(95, prev + (Math.floor(Math.random() * 3) - 1))))
      setRespRate(prev => Math.min(22, Math.max(14, prev + (Math.floor(Math.random() * 3) - 1))))
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const handleSimulateStress = () => {
    setIsSimulating(true)
    setHeartRate(128)
    setSpO2(94)
    setRespRate(24)
    setBloodPressure('145/95')
    setRiskScore(68)

    setBodyStates({
      head: 'yellow',
      chest: 'red',
      abdomen: 'yellow',
      left_arm: 'blue',
      right_arm: 'green',
      left_leg: 'red',
      right_leg: 'yellow',
    })

    setTimeout(() => {
      setIsSimulating(false)
    }, 4000)
  }

  const handleResetVitals = () => {
    setHeartRate(79)
    setSpO2(98)
    setRespRate(16)
    setBloodPressure('120/80')
    setRiskScore(8)
    setBodyStates({
      head: 'green',
      chest: 'green',
      abdomen: 'green',
      left_arm: 'yellow',
      right_arm: 'green',
      left_leg: 'green',
      right_leg: 'yellow',
    })
  }

  const setPresetInjuries = (type: 'baseline' | 'cardiac' | 'polytrauma' | 'fracture') => {
    if (type === 'baseline') {
      handleResetVitals()
    } else if (type === 'cardiac') {
      handleSimulateStress()
    } else if (type === 'polytrauma') {
      setHeartRate(142)
      setSpO2(88)
      setRespRate(30)
      setRiskScore(94)
      setBodyStates({
        head: 'red',
        chest: 'red',
        abdomen: 'red',
        left_arm: 'yellow',
        right_arm: 'yellow',
        left_leg: 'red',
        right_leg: 'red',
      })
    } else if (type === 'fracture') {
      setHeartRate(98)
      setSpO2(97)
      setRespRate(18)
      setRiskScore(45)
      setBodyStates({
        head: 'green',
        chest: 'green',
        abdomen: 'blue',
        left_arm: 'green',
        right_arm: 'yellow',
        left_leg: 'red',
        right_leg: 'yellow',
      })
    }
  }

  return (
    <Layout>
      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-6 z-50 bg-cyan-950 border border-cyan-400 text-cyan-200 px-4 py-3 rounded-xl shadow-2xl font-mono text-xs flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-cyan-400">check_circle</span>
            {notification}
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP HEADER BAR - LIFELINK AI BIOMEDICAL HUD */}
      <header className="mb-5 bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-[0_0_25px_rgba(0,229,255,0.12)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(0,229,255,0.3)]">
            <span className="material-symbols-outlined text-2xl animate-pulse">favorite</span>
          </div>
          <div>
            <h1 className="font-mono text-lg font-bold text-slate-100 tracking-wider">
              LIFELINK AI <span className="text-cyan-400 text-xs font-normal">REAL-TIME BIOMEDICAL SYSTEM</span>
            </h1>
            <p className="font-mono text-[11px] text-slate-400">PATIENT ID: #TW-8942-X | {user?.name || 'Patient'}</p>
          </div>
        </div>

        {/* Center Pill */}
        <div className="px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/50 text-cyan-300 font-mono text-xs font-bold tracking-widest flex items-center gap-2 shadow-[0_0_15px_rgba(0,229,255,0.2)]">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          DIGITAL TWIN: ACTIVE
        </div>

        {/* Right Status & Live Clock */}
        <div className="flex items-center gap-4 font-mono text-xs">
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/40 px-3 py-1 rounded-full text-emerald-400 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            SYSTEM STATUS: OPTIMAL
          </div>
          <span className="text-slate-300 font-bold text-sm tracking-wider">{timeStr} IST</span>
        </div>
      </header>

      {/* Injury Simulation Toolbar */}
      <div className="mb-5 bg-slate-900/80 border border-cyan-500/20 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
        <div className="flex items-center gap-2 text-cyan-400 font-bold">
          <span className="material-symbols-outlined text-sm">tune</span>
          <span>DIAGNOSTIC SIMULATION PRESETS:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setPresetInjuries('baseline')}
            className="px-3 py-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 text-xs hover:bg-emerald-500/20 transition-all"
          >
            🟢 Baseline Normal
          </button>
          <button
            onClick={() => setPresetInjuries('cardiac')}
            className="px-3 py-1 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-300 text-xs hover:bg-amber-500/20 transition-all"
          >
            🟡 Cardiac & Respiratory Stress
          </button>
          <button
            onClick={() => setPresetInjuries('fracture')}
            className="px-3 py-1 rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 text-xs hover:bg-cyan-500/20 transition-all"
          >
            🔵 Leg Strain & Contusion
          </button>
          <button
            onClick={() => setPresetInjuries('polytrauma')}
            className="px-3 py-1 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-400 text-xs hover:bg-rose-500/20 transition-all font-bold"
          >
            🔴 Critical Polytrauma
          </button>
        </div>
      </div>

      {/* 3-COLUMN MAIN HUD LAYOUT MATCHING CHATGPT REFERENCE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">

        {/* LEFT COLUMN: VITALS, BODY SYSTEMS, & LIVE STREAM (3 Cols) */}
        <div className="lg:col-span-3 space-y-4">

          {/* VITALS PANEL WITH ANIMATED ECG WAVEFORMS */}
          <div className="bg-slate-900/90 border border-cyan-500/30 rounded-xl p-4 shadow-[0_0_20px_rgba(0,229,255,0.08)]">
            <h3 className="font-mono text-xs font-bold text-cyan-400 tracking-wider mb-3 flex items-center gap-2 uppercase">
              <span className="material-symbols-outlined text-sm">vital_signs</span>
              Vitals Feed
            </h3>

            <div className="space-y-3 font-mono">
              {/* Heart Rate */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">Heart Rate</span>
                  <span className="text-xl font-bold text-slate-100">{heartRate} <span className="text-[10px] text-slate-400 font-normal">BPM</span></span>
                </div>
                <BiometricWaveform color="#10b981" speed={2.5} amplitude={12} />
              </div>

              {/* Blood Oxygen SpO2 */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">Blood Oxygen</span>
                  <span className="text-xl font-bold text-slate-100">{spO2}% <span className="text-[10px] text-slate-400 font-normal">SpO2</span></span>
                </div>
                <BiometricWaveform color="#00e5ff" speed={2} amplitude={10} />
              </div>

              {/* Respiratory Rate */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">Respiratory Rate</span>
                  <span className="text-xl font-bold text-slate-100">{respRate} <span className="text-[10px] text-slate-400 font-normal">RPM</span></span>
                </div>
                <BiometricWaveform color="#00e5ff" speed={1.8} amplitude={9} />
              </div>

              {/* Blood Pressure */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">Blood Pressure</span>
                  <span className="text-xl font-bold text-slate-100">{bloodPressure} <span className="text-[10px] text-slate-400 font-normal">mmHg</span></span>
                </div>
                <BiometricWaveform color="#38bdf8" speed={2.2} amplitude={11} />
              </div>

              {/* Body Temperature */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">Body Temperature</span>
                  <span className="text-xl font-bold text-slate-100">{temp} <span className="text-[10px] text-slate-400 font-normal">°F</span></span>
                </div>
                <BiometricWaveform color="#38bdf8" speed={1.5} amplitude={7} />
              </div>
            </div>
          </div>

          {/* BODY SYSTEMS OVERVIEW */}
          <div className="bg-slate-900/90 border border-cyan-500/30 rounded-xl p-4 shadow-[0_0_20px_rgba(0,229,255,0.08)] font-mono">
            <h3 className="text-xs font-bold text-cyan-400 tracking-wider mb-3 flex items-center gap-2 uppercase">
              <span className="material-symbols-outlined text-sm">settings_accessibility</span>
              Body Systems Overview
            </h3>
            <div className="space-y-2 text-xs">
              {[
                { name: 'CARDIOVASCULAR', val: 100, color: 'bg-emerald-400' },
                { name: 'RESPIRATORY', val: 98, color: 'bg-emerald-400' },
                { name: 'NEUROLOGICAL', val: 100, color: 'bg-emerald-400' },
                { name: 'MUSCULOSKELETAL', val: 97, color: 'bg-emerald-400' },
                { name: 'IMMUNE SYSTEM', val: 98, color: 'bg-emerald-400' },
                { name: 'DIGESTIVE SYSTEM', val: 100, color: 'bg-emerald-400' },
              ].map((sys) => (
                <div key={sys.name} className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-slate-300">{sys.name}</span>
                    <span className="text-cyan-400 font-bold">{sys.val}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800">
                    <div className={`h-full ${sys.color}`} style={{ width: `${sys.val}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* LIVE DATA STREAM STATUS */}
          <div className="bg-slate-900/90 border border-cyan-500/30 rounded-xl p-4 shadow-[0_0_20px_rgba(0,229,255,0.08)] font-mono">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-cyan-400 uppercase">Live Data Stream</span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[9px] font-bold">
                STREAMING
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-300">
              <div>DEVICE: <span className="text-cyan-300 font-bold">{activeDeviceName}</span></div>
              <div>LATENCY: <span className="text-cyan-300 font-bold">{isSimulating ? '250 MS' : '120 MS'}</span></div>
              <div className="col-span-2">SIGNAL QUALITY: <span className="text-emerald-400 font-bold">EXCELLENT</span></div>
            </div>
          </div>

        </div>

        {/* CENTER COLUMN: 3D HOLOGRAPHIC HUMAN & ORGAN DIAGNOSTICS (6 Cols) */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
          <div className="relative bg-slate-950/80 border border-cyan-500/30 rounded-2xl p-4 overflow-hidden shadow-[0_0_35px_rgba(0,229,255,0.15)] min-h-[560px] flex flex-col justify-between">

            {/* Top HUD Floating overlay: VITAL SIGNS & BODY SCAN */}
            <div className="grid grid-cols-2 gap-3 z-10 font-mono">
              <div className="bg-slate-900/80 border border-cyan-500/30 rounded-xl p-3 backdrop-blur-md">
                <span className="text-cyan-400 text-[10px] font-bold uppercase block mb-1">VITAL SIGNS</span>
                <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] text-slate-300">
                  <div>HR: <span className="text-white font-bold">{heartRate} BPM</span></div>
                  <div>SPO2: <span className="text-white font-bold">{spO2}%</span></div>
                  <div>RR: <span className="text-white font-bold">{respRate} RPM</span></div>
                  <div>BP: <span className="text-white font-bold">{bloodPressure}</span></div>
                  <div>TEMP: <span className="text-white font-bold">{temp}°F</span></div>
                  <div>SYNC: <span className="text-emerald-400 font-bold">LIVE</span></div>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-cyan-500/30 rounded-xl p-3 backdrop-blur-md">
                <span className="text-cyan-400 text-[10px] font-bold uppercase block mb-1">BODY SCAN</span>
                <div className="text-[10px] text-slate-300 space-y-0.5">
                  <div>STATUS: <span className="text-emerald-400 font-bold">COMPLETE</span></div>
                  <div>LAST SCAN: <span className="text-white">09:37 AM</span></div>
                  <div>CONFIDENCE: <span className="text-cyan-300 font-bold">98.6%</span></div>
                </div>
              </div>
            </div>

            {/* 3D Model Center View */}
            <div className="relative my-2">
              <Human3DModel
                bodyStates={bodyStates}
                onSelectRegion={(info) => setSelectedRegionInfo(info)}
              />

              {/* Callouts list overlay matching reference image */}
              <div className="absolute top-12 right-4 z-20 space-y-2 font-mono text-[10px] pointer-events-none">
                <div className="bg-slate-900/90 border border-amber-400/60 text-amber-300 px-2.5 py-1 rounded-lg backdrop-blur-md flex items-center gap-1.5 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  <span>LEFT ARM: MINOR SWELLING</span>
                </div>

                <div className="bg-slate-900/90 border border-emerald-400/60 text-emerald-300 px-2.5 py-1 rounded-lg backdrop-blur-md flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>CHEST: NORMAL</span>
                </div>

                <div className="bg-slate-900/90 border border-amber-400/60 text-amber-300 px-2.5 py-1 rounded-lg backdrop-blur-md flex items-center gap-1.5 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  <span>RIGHT LEG: MUSCLE STRAIN</span>
                </div>

                <div className="bg-slate-900/90 border border-emerald-400/60 text-emerald-300 px-2.5 py-1 rounded-lg backdrop-blur-md flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>HEAD: NORMAL</span>
                </div>

                <div className="bg-slate-900/90 border border-emerald-400/60 text-emerald-300 px-2.5 py-1 rounded-lg backdrop-blur-md flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>ABDOMEN: NORMAL</span>
                </div>
              </div>
            </div>

            {/* Bottom HUD Floating overlay: AI ANALYSIS */}
            <div className="z-10 bg-slate-900/80 border border-cyan-500/30 rounded-xl p-3 backdrop-blur-md font-mono text-[10px] flex items-center justify-between text-slate-300">
              <div>
                <span className="text-cyan-400 font-bold block uppercase">AI ANALYSIS STATUS</span>
                <span className="text-emerald-400 font-semibold">
                  {selectedRegionInfo ? `SELECTED REGION: ${selectedRegionInfo.name.toUpperCase()} (${selectedRegionInfo.status.toUpperCase()})` : 'ANALYZING IN PROGRESS...'}
                </span>
              </div>
              <div>MODEL: <span className="text-white font-bold">LifeLink AI v3.0</span></div>
              <div>PROCESSING: <span className="text-cyan-300 font-bold">MULTI-MODAL</span></div>
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: AI RISK INDEX, RECOMMENDATIONS, EMERGENCY PROTOCOL (3 Cols) */}
        <div className="lg:col-span-3 space-y-4 font-mono">

          {/* AI HEALTH RISK INDEX GAUGE */}
          <div className="bg-slate-900/90 border border-cyan-500/30 rounded-xl p-4 shadow-[0_0_20px_rgba(0,229,255,0.08)] flex flex-col items-center text-center">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2 self-start">AI Health Risk Index</span>
            
            <div className="relative w-32 h-32 flex items-center justify-center my-2">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-800"
                  strokeWidth="3"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-emerald-400"
                  strokeDasharray={`${riskScore}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-bold text-white">{riskScore}</span>
                <span className="text-[10px] text-slate-400">/ 100</span>
              </div>
            </div>

            <div className="w-full grid grid-cols-2 gap-2 text-[10px] text-slate-300 mt-1 border-t border-slate-800 pt-2">
              <div>RISK LEVEL: <span className="text-emerald-400 font-bold">LOW</span></div>
              <div>TREND: <span className="text-cyan-300 font-bold">STABLE</span></div>
              <div className="col-span-2 text-cyan-400 font-bold">GOLDEN HOUR PROBABILITY: 98%</div>
            </div>
          </div>

          {/* AI RECOMMENDATIONS */}
          <div className="bg-slate-900/90 border border-cyan-500/30 rounded-xl p-4 shadow-[0_0_20px_rgba(0,229,255,0.08)]">
            <h3 className="text-xs font-bold text-cyan-400 tracking-wider mb-2.5 uppercase">AI Recommendations</h3>
            <ul className="space-y-1.5 text-[11px] text-slate-300 font-sans">
              <li className="flex items-center gap-1.5"><span className="text-cyan-400 font-mono">◇</span> Stay hydrated</li>
              <li className="flex items-center gap-1.5"><span className="text-cyan-400 font-mono">◇</span> Maintain regular sleep cycle</li>
              <li className="flex items-center gap-1.5"><span className="text-cyan-400 font-mono">◇</span> Light exercise recommended</li>
              <li className="flex items-center gap-1.5"><span className="text-emerald-400 font-mono">◇</span> No immediate medical attention required</li>
            </ul>
            <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[10px]">
              <span className="text-slate-400">AI CONFIDENCE:</span>
              <span className="text-cyan-400 font-bold">96%</span>
            </div>
          </div>

          {/* EMERGENCY PROTOCOL */}
          <div className="bg-slate-900/90 border border-cyan-500/30 rounded-xl p-4 shadow-[0_0_20px_rgba(0,229,255,0.08)]">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-cyan-400 uppercase">Emergency Protocol</span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[9px] font-bold">STANDBY</span>
            </div>

            <div className="space-y-2 text-[10px] text-slate-300">
              <div className="p-2 bg-slate-950 rounded border border-slate-800">
                <span className="text-slate-400 block text-[9px]">NEAREST HOSPITAL</span>
                <span className="text-slate-100 font-bold block">CITY CARE HOSPITAL</span>
                <div className="flex justify-between items-center mt-1 text-cyan-400">
                  <span>ETA: 8 MIN</span>
                  <a href="/hospitals" className="underline hover:text-white">VIEW ON MAP</a>
                </div>
              </div>

              <div className="p-2 bg-slate-950 rounded border border-slate-800">
                <span className="text-slate-400 block text-[9px]">AMBULANCE NETWORK</span>
                <span className="text-emerald-400 font-bold block">AVAILABLE</span>
                <span className="text-slate-400">12 UNITS NEARBY</span>
              </div>
            </div>
          </div>

          {/* QUICK ACTIONS BAR */}
          <div className="bg-slate-900/90 border border-cyan-500/30 rounded-xl p-3 shadow-[0_0_20px_rgba(0,229,255,0.08)]">
            <span className="text-[10px] font-bold text-cyan-400 uppercase block mb-2">Quick Actions</span>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <button
                onClick={() => setIsDoctorCallOpen(true)}
                className="p-2 rounded bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 hover:border-cyan-400/50 flex flex-col items-center gap-1 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-base text-cyan-400">call</span>
                CALL DOCTOR
              </button>
              <button
                onClick={() => setIsShareReportOpen(true)}
                className="p-2 rounded bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 hover:border-cyan-400/50 flex flex-col items-center gap-1 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-base text-cyan-400">share</span>
                SHARE REPORT
              </button>
              <button
                onClick={() => setIsNotifyFamilyOpen(true)}
                className="p-2 rounded bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 hover:border-cyan-400/50 flex flex-col items-center gap-1 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-base text-cyan-400">group</span>
                NOTIFY FAMILY
              </button>
              <button
                onClick={handleTriggerEmergencySos}
                className="p-2 rounded bg-rose-600 border border-rose-500 text-white font-bold hover:bg-rose-500 flex flex-col items-center gap-1 shadow-[0_0_12px_rgba(244,63,94,0.4)] active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined text-base animate-bounce">warning</span>
                EMERGENCY SOS
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* BOTTOM HEALTH TIMELINE BAR MATCHING REFERENCE IMAGE */}
      <div className="mb-6 bg-slate-900/90 border border-cyan-500/30 rounded-xl p-4 shadow-[0_0_25px_rgba(0,229,255,0.1)] font-mono">
        <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">history</span>
          Health Timeline
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[10px]">
            <span className="text-cyan-400 font-bold block mb-0.5">09:30 AM</span>
            <span className="text-slate-300 font-bold block">NORMAL</span>
          </div>

          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[10px]">
            <span className="text-cyan-400 font-bold block mb-0.5">09:32 AM</span>
            <span className="text-amber-300 font-bold block">HR INCREASED</span>
            <span className="text-slate-400">72 ➔ 85 BPM</span>
          </div>

          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[10px]">
            <span className="text-cyan-400 font-bold block mb-0.5">09:34 AM</span>
            <span className="text-amber-300 font-bold block">STRESS DETECTED</span>
            <span className="text-slate-400">LEVEL: MEDIUM</span>
          </div>

          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[10px]">
            <span className="text-cyan-400 font-bold block mb-0.5">09:36 AM</span>
            <span className="text-cyan-300 font-bold block">AI ANALYSIS</span>
            <span className="text-slate-400">IN PROGRESS</span>
          </div>

          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[10px]">
            <span className="text-cyan-400 font-bold block mb-0.5">09:37 AM</span>
            <span className="text-emerald-400 font-bold block">RISK UPDATED</span>
            <span className="text-slate-400">SCORE: 8/100</span>
          </div>
        </div>
      </div>

      {/* LIVE TELEMETRY DATA PIPELINE */}
      <LiveDataPipeline activeSourcesCount={connectedSources.length} />

      {/* WEARABLE HEALTH CONNECTION ONBOARDING */}
      <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-6 mb-8 shadow-[0_0_35px_rgba(0,229,255,0.12)]">
        <div className="bg-slate-950/80 border border-cyan-400/40 rounded-xl p-6 mb-6 backdrop-blur-md relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-[0_0_20px_rgba(0,229,255,0.1)]">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shadow-[0_0_20px_rgba(0,229,255,0.25)] shrink-0">
              <span className="material-symbols-outlined text-3xl">sensors</span>
            </div>
            <div>
              <h2 className="font-mono text-xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
                CONNECT YOUR HEALTH DATA
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              </h2>
              <p className="font-sans text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                Securely connect your smartwatch, fitness tracker, or health platform to enable continuous biometric monitoring and AI-powered emergency forecasting.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => setIsHealthModalOpen(true)}
              className="bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold px-5 py-3 rounded-xl transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">link</span>
              Connect Device
            </button>

            <button
              onClick={() => setIsSpecsModalOpen(true)}
              className="bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700 font-mono text-xs px-4 py-3 rounded-xl transition-all"
            >
              Learn Supported Devices
            </button>
          </div>
        </div>

        {/* Connected Sources Tiles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {connectedSources.map((source) => (
            <div
              key={source.id}
              className="bg-slate-950/70 border border-cyan-500/40 rounded-xl p-5 shadow-[0_0_20px_rgba(0,229,255,0.1)] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/60 text-cyan-300 flex items-center justify-center shadow-[0_0_12px_rgba(0,229,255,0.2)]">
                      <span className="material-symbols-outlined text-2xl">{source.icon}</span>
                    </div>
                    <div>
                      <h4 className="font-mono text-sm font-bold text-slate-100">{source.name}</h4>
                      <p className="font-mono text-[10px] text-cyan-400">{source.subtitle}</p>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded bg-emerald-500/20 border border-emerald-400/60 text-emerald-400 font-mono text-[10px] font-bold uppercase">
                    CONNECTED
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg font-mono text-[11px] text-slate-300 mb-3">
                  <div>
                    <span className="text-slate-500 text-[9px] block uppercase">Last Sync</span>
                    <span className="text-cyan-400 font-semibold">{source.lastSync || 'Just now'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[9px] block uppercase">Streaming State</span>
                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      Active
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <span className="font-mono text-[10px] text-slate-400 uppercase tracking-wider block mb-1.5">
                    Permission Telemetry Streams
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(source.permissions).map(([perm, ok]) => (
                      <span
                        key={perm}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono border flex items-center gap-1 ${
                          ok
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                            : 'bg-slate-800 border-slate-700 text-slate-400'
                        }`}
                      >
                        <span>{perm}</span>
                        <span className="text-xs">✅</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleToggleConnect(source.id)}
                className="w-full py-1.5 px-3 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/50 hover:bg-rose-950/20 font-mono text-xs transition-all flex items-center justify-center gap-1"
              >
                <span className="material-symbols-outlined text-sm">power_settings_new</span>
                Disconnect Source
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Health Platform Integration Modal */}
      <HealthPlatformModal
        isOpen={isHealthModalOpen}
        onClose={() => setIsHealthModalOpen(false)}
        sources={sources}
        onToggleConnect={handleToggleConnect}
      />

      {/* Quick Actions & Supported Devices Modals */}
      <DoctorCallModal
        isOpen={isDoctorCallOpen}
        onClose={() => setIsDoctorCallOpen(false)}
        patientName={user?.name || 'Patient User'}
      />

      <ShareReportModal
        isOpen={isShareReportOpen}
        onClose={() => setIsShareReportOpen(false)}
        patientName={user?.name || 'Patient User'}
        vitals={{
          heartRate,
          spO2,
          respRate,
          bloodPressure,
          temp,
          riskScore,
        }}
      />

      <NotifyFamilyModal
        isOpen={isNotifyFamilyOpen}
        onClose={() => setIsNotifyFamilyOpen(false)}
        patientName={user?.name || 'Patient User'}
      />

      <EmergencySosModal
        isOpen={isSosOpen}
        onClose={() => setIsSosOpen(false)}
        incidentId={sosIncidentId}
        isSubmitting={isSubmittingSos}
      />

      <SupportedDevicesModal
        isOpen={isSpecsModalOpen}
        onClose={() => setIsSpecsModalOpen(false)}
      />
    </Layout>
  )
}
