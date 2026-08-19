import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import BiometricWaveform from './BiometricWaveform'

// --- DOCTOR CALL MODAL ---
export function DoctorCallModal({
  isOpen,
  onClose,
  patientName,
}: {
  isOpen: boolean
  onClose: () => void
  patientName: string
}) {
  const navigate = useNavigate()
  const [callState, setCallState] = useState<'connecting' | 'connected' | 'ended'>('connecting')
  const [callSeconds, setCallSeconds] = useState(0)
  const [isMuted, setIsMuted] = useState(false)
  const [isSpeakerOn, setIsSpeakerOn] = useState(true)
  const [isVideoOn, setIsVideoOn] = useState(false)

  useEffect(() => {
    if (!isOpen) {
      setCallState('connecting')
      setCallSeconds(0)
      return
    }

    const connectTimer = setTimeout(() => {
      setCallState('connected')
    }, 2500)

    return () => clearTimeout(connectTimer)
  }, [isOpen])

  useEffect(() => {
    if (callState !== 'connected') return
    const timer = setInterval(() => {
      setCallSeconds((s) => s + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [callState])

  if (!isOpen) return null

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0')
    const s = (sec % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  const handleEndCall = () => {
    setCallState('ended')
    setTimeout(() => {
      onClose()
    }, 1000)
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="w-full max-w-md bg-slate-900 border border-cyan-500/40 rounded-2xl p-6 shadow-[0_0_50px_rgba(0,229,255,0.2)] font-mono flex flex-col items-center text-center relative overflow-hidden"
        >
          {/* Top Status Header */}
          <div className="w-full flex items-center justify-between text-xs text-slate-400 mb-6 border-b border-slate-800 pb-3">
            <span className="flex items-center gap-1.5 text-cyan-400">
              <span className="material-symbols-outlined text-sm">cell_tower</span>
              ENCRYPTED CONSULTATION
            </span>
            <span>{callState === 'connected' ? formatDuration(callSeconds) : '00:00'}</span>
          </div>

          {/* Doctor Avatar Profile */}
          <div className="relative mb-4">
            <div className="w-24 h-24 rounded-full bg-cyan-950 border-2 border-cyan-400 flex items-center justify-center text-cyan-300 shadow-[0_0_25px_rgba(0,229,255,0.3)] relative">
              <span className="material-symbols-outlined text-5xl">stethoscope</span>
              {callState === 'connected' && (
                <span className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                </span>
              )}
            </div>
          </div>

          <h3 className="text-lg font-bold text-white tracking-wide">Dr. Sarah Jenkins</h3>
          <p className="text-xs text-cyan-400 mb-1">Chief On-Call Emergency Physician</p>
          <p className="text-[11px] text-slate-400 mb-4">Patient: {patientName} | Apollo Medical Center</p>

          {/* Call Status Badge */}
          <div className="mb-6">
            {callState === 'connecting' && (
              <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-xs font-bold animate-pulse flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                DIALING EMERGENCY DOCTOR...
              </span>
            )}
            {callState === 'connected' && (
              <div className="flex flex-col items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-bold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  CALL CONNECTED & LIVE
                </span>
                <div className="w-48 h-8 flex items-center justify-center opacity-80">
                  <BiometricWaveform color="#10b981" speed={3} amplitude={16} />
                </div>
              </div>
            )}
            {callState === 'ended' && (
              <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-400 text-xs">
                CALL ENDED
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-4 w-full mb-6">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                isMuted
                  ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                  : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <span className="material-symbols-outlined text-xl">{isMuted ? 'mic_off' : 'mic'}</span>
              <span className="text-[10px]">{isMuted ? 'Muted' : 'Mute'}</span>
            </button>

            <button
              onClick={() => setIsSpeakerOn(!isSpeakerOn)}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                isSpeakerOn
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                  : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <span className="material-symbols-outlined text-xl">{isSpeakerOn ? 'volume_up' : 'volume_off'}</span>
              <span className="text-[10px]">{isSpeakerOn ? 'Speaker' : 'Earpiece'}</span>
            </button>

            <button
              onClick={() => setIsVideoOn(!isVideoOn)}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                isVideoOn
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                  : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <span className="material-symbols-outlined text-xl">{isVideoOn ? 'videocam' : 'videocam_off'}</span>
              <span className="text-[10px]">{isVideoOn ? 'Video On' : 'Video Off'}</span>
            </button>
          </div>

          {/* End Call & Redirect to Chat */}
          <div className="w-full space-y-2">
            <button
              onClick={handleEndCall}
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(244,63,94,0.4)] transition-all"
            >
              <span className="material-symbols-outlined text-sm">call_end</span>
              END CONSULTATION
            </button>

            <button
              onClick={() => {
                onClose()
                navigate('/chat')
              }}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-mono text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all"
            >
              <span className="material-symbols-outlined text-sm">forum</span>
              Open AI Medical Chatroom
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

// --- SHARE REPORT MODAL ---
export function ShareReportModal({
  isOpen,
  onClose,
  patientName,
  vitals,
}: {
  isOpen: boolean
  onClose: () => void
  patientName: string
  vitals: {
    heartRate: number
    spO2: number
    respRate: number
    bloodPressure: string
    temp: number
    riskScore: number
  }
}) {
  const [copied, setCopied] = useState(false)
  const [transmitted, setTransmitted] = useState(false)

  if (!isOpen) return null

  const reportText = `LIFELINK AI DIGITAL TWIN REPORT
----------------------------------
PATIENT: ${patientName || 'Patient User'} (#TW-8942-X)
TIMESTAMP: ${new Date().toLocaleString()}
VITAL TELEMETRY:
- Heart Rate: ${vitals.heartRate} BPM
- SpO2 Level: ${vitals.spO2}%
- Resp Rate: ${vitals.respRate} RPM
- Blood Pressure: ${vitals.bloodPressure} mmHg
- Body Temp: ${vitals.temp}°F
- AI Health Risk Score: ${vitals.riskScore}/100 (Optimal)
----------------------------------
VERIFIED BY LIFELINK AI REAL-TIME BIOMEDICAL SYSTEM`

  const handleCopyLink = () => {
    navigator.clipboard.writeText(reportText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const handleDownloadReport = () => {
    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `LifeLink_Health_Report_${new Date().toISOString().slice(0, 10)}.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleTransmitHospital = () => {
    setTransmitted(true)
    setTimeout(() => setTransmitted(false), 3000)
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="w-full max-w-lg bg-slate-900 border border-cyan-500/40 rounded-2xl p-6 shadow-[0_0_50px_rgba(0,229,255,0.2)] font-mono text-slate-200 relative"
        >
          {/* Header */}
          <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-cyan-400">
              <span className="material-symbols-outlined">share</span>
              <h3 className="font-bold text-sm uppercase tracking-wider">Share Digital Twin Health Report</h3>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>

          {/* Telemetry Report Card */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 mb-4 text-xs font-mono space-y-2">
            <div className="flex justify-between text-cyan-400 border-b border-slate-800 pb-2">
              <span className="font-bold">PATIENT REPORT SUMMARY</span>
              <span>#TW-8942-X</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-slate-300 pt-1">
              <div>HEART RATE: <span className="text-white font-bold">{vitals.heartRate} BPM</span></div>
              <div>SPO2 LEVEL: <span className="text-white font-bold">{vitals.spO2}%</span></div>
              <div>RESP RATE: <span className="text-white font-bold">{vitals.respRate} RPM</span></div>
              <div>BLOOD PRESSURE: <span className="text-white font-bold">{vitals.bloodPressure}</span></div>
              <div>BODY TEMP: <span className="text-white font-bold">{vitals.temp}°F</span></div>
              <div>RISK SCORE: <span className="text-emerald-400 font-bold">{vitals.riskScore}/100</span></div>
            </div>
            <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
              <span>GENERATED: {new Date().toLocaleTimeString()}</span>
              <span className="text-emerald-400 font-bold">✓ VERIFIED BY AI</span>
            </div>
          </div>

          {/* Action Grid */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleCopyLink}
                className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-cyan-300 text-xs font-bold flex items-center justify-center gap-2 transition-all"
              >
                <span className="material-symbols-outlined text-base">
                  {copied ? 'check_circle' : 'content_copy'}
                </span>
                {copied ? 'COPIED TO CLIPBOARD!' : 'COPY REPORT TEXT'}
              </button>

              <button
                onClick={handleDownloadReport}
                className="py-3 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,229,255,0.3)] transition-all"
              >
                <span className="material-symbols-outlined text-base">download</span>
                DOWNLOAD TXT REPORT
              </button>
            </div>

            <button
              onClick={handleTransmitHospital}
              className={`w-full py-3 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                transmitted
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
              }`}
            >
              <span className="material-symbols-outlined text-base">
                {transmitted ? 'check_circle' : 'local_hospital'}
              </span>
              {transmitted ? 'TELEMETRY TRANSMITTED TO APOLLO HOSPITAL!' : 'TRANSMIT TO EMERGENCY ROOM'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

// --- NOTIFY FAMILY MODAL ---
export interface FamilyContact {
  id: string
  name: string
  relation: string
  phone: string
}

const INITIAL_FAMILY_CONTACTS: FamilyContact[] = [
  { id: '1', name: 'Sarah Jenkins', relation: 'Spouse', phone: '+91 98765 43210' },
  { id: '2', name: 'Robert User', relation: 'Brother', phone: '+91 98765 88990' },
]

export function NotifyFamilyModal({
  isOpen,
  onClose,
  patientName,
  locationText,
}: {
  isOpen: boolean
  onClose: () => void
  patientName: string
  locationText?: string
}) {
  const [contacts, setContacts] = useState<FamilyContact[]>(() => {
    const saved = localStorage.getItem('lifelink_family_contacts')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch {
        return INITIAL_FAMILY_CONTACTS
      }
    }
    return INITIAL_FAMILY_CONTACTS
  })

  const [newName, setNewName] = useState('')
  const [newRelation, setNewRelation] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [sentAlert, setSentAlert] = useState(false)

  useEffect(() => {
    localStorage.setItem('lifelink_family_contacts', JSON.stringify(contacts))
  }, [contacts])

  if (!isOpen) return null

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim() || !newPhone.trim()) return
    const created: FamilyContact = {
      id: Date.now().toString(),
      name: newName.trim(),
      relation: newRelation.trim() || 'Family',
      phone: newPhone.trim(),
    }
    setContacts((prev) => [...prev, created])
    setNewName('')
    setNewRelation('')
    setNewPhone('')
    setIsAdding(false)
  }

  const handleDeleteContact = (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id))
  }

  const handleSendSMS = () => {
    setSentAlert(true)
    setTimeout(() => {
      setSentAlert(false)
      onClose()
    }, 2500)
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="w-full max-w-lg bg-slate-900 border border-cyan-500/40 rounded-2xl p-6 shadow-[0_0_50px_rgba(0,229,255,0.2)] font-mono text-slate-200 relative"
        >
          <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-cyan-400">
              <span className="material-symbols-outlined">group</span>
              <h3 className="font-bold text-sm uppercase tracking-wider">Family Emergency Contacts</h3>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>

          <p className="text-xs text-slate-400 mb-4 font-sans">
            Notify configured kin and emergency contacts for {patientName} ({locationText || 'Bengaluru Grid'}) immediately with live biometric status and GPS telemetry.
          </p>

          {/* Contacts List */}
          <div className="space-y-2 mb-4 max-h-48 overflow-y-auto pr-1">
            {contacts.map((c) => (
              <div
                key={c.id}
                className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-bold text-white block">{c.name}</span>
                  <span className="text-cyan-400 text-[10px]">
                    {c.relation} | {c.phone}
                  </span>
                </div>
                <button
                  onClick={() => handleDeleteContact(c.id)}
                  className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                >
                  <span className="material-symbols-outlined text-base">delete</span>
                </button>
              </div>
            ))}
            {contacts.length === 0 && (
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-center text-slate-500 text-xs">
                No family contacts added yet.
              </div>
            )}
          </div>

          {/* Add Contact Toggle / Form */}
          {isAdding ? (
            <form onSubmit={handleAddContact} className="bg-slate-950 border border-slate-800 p-3 rounded-xl mb-4 space-y-2 text-xs">
              <span className="text-cyan-400 font-bold block text-[10px] uppercase">ADD EMERGENCY CONTACT</span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="Full Name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="bg-slate-900 border border-slate-800 p-2 rounded text-white focus:outline-none focus:border-cyan-400"
                />
                <input
                  placeholder="Relation (e.g. Spouse)"
                  value={newRelation}
                  onChange={(e) => setNewRelation(e.target.value)}
                  className="bg-slate-900 border border-slate-800 p-2 rounded text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <input
                required
                placeholder="Phone Number (+91...)"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 p-2 rounded text-white focus:outline-none focus:border-cyan-400"
              />
              <div className="flex gap-2 justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1.5 rounded bg-slate-800 text-slate-300 text-[10px]"
                >
                  Cancel
                </button>
                <button type="submit" className="px-3 py-1.5 rounded bg-cyan-500 text-slate-950 font-bold text-[10px]">
                  Save Contact
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsAdding(true)}
              className="w-full mb-4 py-2 border border-dashed border-slate-700 hover:border-cyan-500/50 rounded-xl text-cyan-400 text-xs flex items-center justify-center gap-1 transition-all"
            >
              <span className="material-symbols-outlined text-sm">person_add</span>
              Add New Contact
            </button>
          )}

          {/* Instant SMS Trigger */}
          <button
            disabled={contacts.length === 0 || sentAlert}
            onClick={handleSendSMS}
            className={`w-full py-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
              sentAlert
                ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(0,229,255,0.4)] disabled:opacity-50'
            }`}
          >
            <span className="material-symbols-outlined text-base">
              {sentAlert ? 'check_circle' : 'send_to_mobile'}
            </span>
            {sentAlert
              ? `EMERGENCY SMS NOTIFICATION SENT TO ${contacts.length} KIN!`
              : `SEND INSTANT EMERGENCY SMS ALERT (${contacts.length} CONTACTS)`}
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

// --- EMERGENCY SOS DISPATCH MODAL ---
export function EmergencySosModal({
  isOpen,
  onClose,
  incidentId,
  isSubmitting,
}: {
  isOpen: boolean
  onClose: () => void
  incidentId?: string
  isSubmitting?: boolean
}) {
  const navigate = useNavigate()
  const [countdown, setCountdown] = useState(5)

  useEffect(() => {
    if (!isOpen) {
      setCountdown(5)
      return
    }
    const timer = setInterval(() => {
      setCountdown((c) => (c > 0 ? c - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [isOpen])

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-rose-950/80 backdrop-blur-lg">
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.85 }}
          className="w-full max-w-lg bg-slate-900 border-2 border-rose-500 rounded-3xl p-6 shadow-[0_0_80px_rgba(244,63,94,0.6)] font-mono text-center flex flex-col items-center relative overflow-hidden"
        >
          {/* Animated Glowing SOS Header */}
          <div className="w-20 h-20 rounded-full bg-rose-600/30 border-2 border-rose-500 flex items-center justify-center text-rose-400 mb-4 shadow-[0_0_30px_rgba(244,63,94,0.6)] animate-pulse">
            <span className="material-symbols-outlined text-5xl">warning</span>
          </div>

          <h2 className="text-xl font-bold text-white tracking-widest uppercase mb-1">
            EMERGENCY SOS DISPATCHED
          </h2>
          <p className="text-xs text-rose-300 mb-4">
            {isSubmitting
              ? 'INITIATING DISPATCH PIPELINE...'
              : 'REAL-TIME EMERGENCY TELEMETRY TRANSMITTED TO CENTRAL DISPATCH'}
          </p>

          {/* Incident Status Box */}
          <div className="w-full bg-slate-950 border border-rose-500/40 rounded-2xl p-4 mb-6 text-xs text-left space-y-2">
            <div className="flex justify-between items-center text-rose-400 font-bold border-b border-slate-800 pb-2">
              <span>DISPATCH STATUS: ACTIVE</span>
              <span>INCIDENT #{incidentId ? incidentId.slice(0, 8) : 'AUTO-INIT'}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-slate-300 pt-1">
              <div>ASSIGNED UNIT: <span className="text-cyan-300 font-bold">AMBULANCE ALPHA-1</span></div>
              <div>NEAREST HOSPITAL: <span className="text-white font-bold">APOLLO TRAUMA CENTER</span></div>
              <div>ESTIMATED ETA: <span className="text-emerald-400 font-bold">6 - 8 MINUTES</span></div>
              <div>GEOLOCATION: <span className="text-cyan-400 font-bold font-mono">12.8942°, 77.5984°</span></div>
            </div>
          </div>

          {/* Progress / Countdown */}
          <div className="w-full mb-6">
            <div className="flex justify-between text-[11px] text-slate-400 mb-1">
              <span>DISPATCHER CONFIRMATION</span>
              <span className="text-rose-400 font-bold">
                {countdown > 0 ? `COMMENCING PIPELINE (${countdown}s)` : 'COMMUNICATING WITH 108 GRID'}
              </span>
            </div>
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-rose-500/30">
              <div
                className="h-full bg-rose-500 transition-all duration-1000"
                style={{ width: `${((5 - countdown) / 5) * 100}%` }}
              />
            </div>
          </div>

          {/* Navigation Action Buttons */}
          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              onClick={() => {
                onClose()
                navigate('/map')
              }}
              className="py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,229,255,0.4)] transition-all"
            >
              <span className="material-symbols-outlined text-base">map</span>
              TRACK RESPONDER MAP
            </button>

            <button
              onClick={onClose}
              className="py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all"
            >
              STANDBY DISPATCH
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

// --- SUPPORTED DEVICES MODAL ---
export function SupportedDevicesModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean
  onClose: () => void
}) {
  if (!isOpen) return null

  const supportedDevices = [
    { name: 'Apple Watch Ultra / Series 9', category: 'Smartwatch', icon: 'watch', metrics: 'ECG, SpO2, HR, Fall Detection' },
    { name: 'Fitbit Sense 2 / Charge 6', category: 'Fitness Tracker', icon: 'watch', metrics: 'Continuous HR, Stress, Sleep' },
    { name: 'Garmin Fenix 7 / Venu 3', category: 'Sports Watch', icon: 'watch', metrics: 'Heart Rate Variability, Pulse Ox' },
    { name: 'Samsung Galaxy Watch 6', category: 'Smartwatch', icon: 'watch', metrics: 'BIA, Blood Pressure, Bio-sensors' },
    { name: 'Oura Ring Gen 3', category: 'Smart Ring', icon: 'ring_volume', metrics: 'Body Temp, Resting HR, Readiness' },
    { name: 'Whoop 4.0 Strap', category: 'Performance Band', icon: 'pulse', metrics: 'Strain, Recovery, Skin Temp' },
    { name: 'Dexcom G7 / Abbott FreeStyle', category: 'CGM Sensor', icon: 'bloodtype', metrics: 'Real-time Glucose Stream' },
    { name: 'Bluetooth LE ECG Patches', category: 'Medical Sensor', icon: 'sensors', metrics: '12-Lead Ambulatory ECG' },
  ]

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="w-full max-w-2xl bg-slate-900 border border-cyan-500/40 rounded-2xl p-6 shadow-[0_0_50px_rgba(0,229,255,0.2)] font-mono text-slate-200 relative max-h-[85vh] flex flex-col"
        >
          <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-cyan-400">
              <span className="material-symbols-outlined">sensors</span>
              <h3 className="font-bold text-sm uppercase tracking-wider">Supported Devices & Sensors</h3>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>

          <p className="text-xs text-slate-400 mb-4 font-sans">
            LifeLink AI automatically synchronizes with HealthKit, Google Health Connect, and direct Bluetooth LE biometrics for real-time telemetry.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 overflow-y-auto pr-1 mb-4">
            {supportedDevices.map((d) => (
              <div
                key={d.name}
                className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-lg bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shrink-0">
                  <span className="material-symbols-outlined text-xl">{d.icon}</span>
                </div>
                <div>
                  <h4 className="font-bold text-xs text-white">{d.name}</h4>
                  <span className="text-[10px] text-cyan-400 block mb-1">{d.category}</span>
                  <span className="text-[10px] text-slate-400 block">{d.metrics}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-between items-center text-xs">
            <span className="text-slate-400 text-[10px]">API PROTOCOL: BLE 5.3 / OAuth 2.0</span>
            <button
              onClick={onClose}
              className="py-2 px-5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs hover:bg-cyan-400 transition-all"
            >
              Close Overview
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
