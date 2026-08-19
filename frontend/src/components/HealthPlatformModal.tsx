import { motion, AnimatePresence } from 'framer-motion'

export interface HealthSource {
  id: string
  name: string
  subtitle: string
  platform: string
  icon: string
  description: string
  metrics: string[]
  permissions: Record<string, boolean>
  status: 'connected' | 'disconnected'
  lastSync?: string
  streaming?: boolean
  signalQuality?: string
  battery?: number
  updateRate?: string
}

export const INITIAL_HEALTH_SOURCES: HealthSource[] = [
  {
    id: 'google_health_connect',
    name: 'Google Health Connect',
    subtitle: 'Android OS System Integration',
    platform: 'Android 14+ / Wear OS',
    icon: 'android',
    description: 'System-level encrypted health store unifying Google Fit, Pixel Watch, & third-party sensors.',
    metrics: ['Heart Rate', 'SpO2', 'Sleep', 'Steps', 'Workouts'],
    permissions: { 'Heart Rate': true, SpO2: true, Sleep: true, Workouts: true },
    status: 'connected',
    lastSync: 'Just now',
    streaming: true,
  },
  {
    id: 'apple_health',
    name: 'Apple Health',
    subtitle: 'HealthKit Framework Integration',
    platform: 'iOS 16+ / Apple Watch',
    icon: 'favorite',
    description: 'On-device HealthKit data sync supporting Apple Watch Series 4+ ECG & vital background delivery.',
    metrics: ['Heart Rate', 'ECG', 'SpO2', 'Respiratory Rate', 'Sleep'],
    permissions: { 'Heart Rate': true, ECG: true, SpO2: true, 'Respiratory Rate': true },
    status: 'disconnected',
  },
  {
    id: 'bluetooth_ble_oximeter',
    name: 'Bluetooth Pulse Oximeter',
    subtitle: 'Standard BLE GATT GATT_0x180D',
    platform: 'Direct Web Bluetooth (BLE)',
    icon: 'bluetooth',
    description: 'Direct peer-to-peer Web Bluetooth pairing with medical-grade fingertip & wrist pulse oximeters.',
    metrics: ['Heart Rate', 'SpO2', 'Perfusion Index'],
    permissions: { 'Heart Rate': true, SpO2: true, 'Perfusion Index': true },
    status: 'connected',
    lastSync: 'Live Stream',
    streaming: true,
    signalQuality: 'Excellent',
    battery: 82,
    updateRate: 'Live (1 Hz)',
  },
  {
    id: 'fitbit',
    name: 'Fitbit',
    subtitle: 'Fitbit Web API v1',
    platform: 'Fitbit Sense / Versa / Charge',
    icon: 'watch',
    description: 'Cloud REST API streaming continuous 1-second heart rate & intraday sleep stage analytics.',
    metrics: ['Heart Rate', 'HRV', 'SpO2', 'Sleep Stages', 'Skin Temp'],
    permissions: { 'Heart Rate': true, HRV: true, SpO2: true, 'Sleep Stages': true },
    status: 'disconnected',
  },
  {
    id: 'garmin',
    name: 'Garmin Connect',
    subtitle: 'Garmin Health SDK & API',
    platform: 'Garmin Forerunner / Fenix',
    icon: 'fitness_center',
    description: 'Enterprise telemetry stream for Body Battery, stress scores, and pulse ox metrics.',
    metrics: ['Heart Rate', 'Body Battery', 'Pulse Ox', 'Stress Level'],
    permissions: { 'Heart Rate': true, 'Body Battery': true, 'Pulse Ox': true },
    status: 'disconnected',
  },
  {
    id: 'samsung_health',
    name: 'Samsung Health',
    subtitle: 'Samsung Privileged SDK',
    platform: 'Galaxy Watch 4 / 5 / 6',
    icon: 'monitor_weight',
    description: 'BioActive sensor integration capturing BIA, continuous blood pressure, and optical HR.',
    metrics: ['Heart Rate', 'Blood Pressure', 'SpO2', 'BIA Composition'],
    permissions: { 'Heart Rate': true, 'Blood Pressure': true, SpO2: true },
    status: 'disconnected',
  },
  {
    id: 'oura_ring',
    name: 'Oura Ring',
    subtitle: 'Oura Cloud REST API v2',
    platform: 'Oura Ring Gen 3',
    icon: 'mode_night',
    description: 'Continuous overnight body temperature, readiness scores, and nocturnal blood oxygenation.',
    metrics: ['Resting HR', 'HRV', 'Body Temp', 'Sleep Quality', 'SpO2'],
    permissions: { 'Resting HR': true, HRV: true, 'Body Temp': true },
    status: 'disconnected',
  },
  {
    id: 'whoop',
    name: 'WHOOP',
    subtitle: 'WHOOP Developer API v1',
    platform: 'WHOOP 4.0 Strap',
    icon: 'bolt',
    description: 'High-frequency Strain, Recovery, and Sleep Performance streaming.',
    metrics: ['Strain', 'Recovery Score', 'Resting HR', 'HRV', 'Skin Temp'],
    permissions: { Strain: true, 'Recovery Score': true, HRV: true },
    status: 'disconnected',
  },
]

interface HealthPlatformModalProps {
  isOpen: boolean
  onClose: () => void
  sources: HealthSource[]
  onToggleConnect: (sourceId: string) => void
}

export default function HealthPlatformModal({
  isOpen,
  onClose,
  sources,
  onToggleConnect,
}: HealthPlatformModalProps) {
  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-slate-900 border border-cyan-500/40 rounded-2xl p-6 w-full max-w-3xl max-h-[85vh] overflow-hidden flex flex-col shadow-[0_0_50px_rgba(0,229,255,0.2)]"
        >
          {/* Modal Header */}
          <div className="flex justify-between items-center pb-4 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-cyan-400 text-2xl">cable</span>
                <h2 className="font-mono text-lg font-bold text-slate-100 uppercase tracking-wide">
                  CONNECT HEALTH DATA SOURCE
                </h2>
              </div>
              <p className="font-sans text-xs text-slate-400 mt-1">
                Select your official OS health platform, wearable cloud API, or BLE medical sensor for secure telemetry streaming.
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-all"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          {/* Integration Source Cards Grid */}
          <div className="overflow-y-auto py-4 pr-1 grid grid-cols-1 md:grid-cols-2 gap-4">
            {sources.map((source) => {
              const isConnected = source.status === 'connected'
              return (
                <div
                  key={source.id}
                  className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                    isConnected
                      ? 'bg-cyan-950/30 border-cyan-400/60 shadow-[0_0_15px_rgba(0,229,255,0.15)]'
                      : 'bg-slate-950/60 border-slate-800 hover:border-cyan-500/30 hover:bg-slate-950'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                            isConnected
                              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                              : 'bg-slate-800/80 border-slate-700 text-slate-400'
                          }`}
                        >
                          <span className="material-symbols-outlined text-2xl">{source.icon}</span>
                        </div>
                        <div>
                          <h3 className="font-mono text-sm font-bold text-slate-100">{source.name}</h3>
                          <p className="font-mono text-[10px] text-cyan-400/80">{source.subtitle}</p>
                        </div>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${
                          isConnected
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-400'
                            : 'bg-slate-800 border-slate-700 text-slate-400'
                        }`}
                      >
                        {isConnected ? 'CONNECTED' : 'AVAILABLE'}
                      </span>
                    </div>

                    <p className="font-sans text-xs text-slate-400 mb-3">{source.description}</p>

                    {/* Metrics Pills */}
                    <div className="flex flex-wrap gap-1 mb-4">
                      {source.metrics.map((m) => (
                        <span
                          key={m}
                          className="px-2 py-0.5 bg-slate-800/80 border border-slate-700 text-slate-300 text-[10px] font-mono rounded-md"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Connect / Disconnect Action Button */}
                  <button
                    onClick={() => onToggleConnect(source.id)}
                    className={`w-full py-2 px-4 rounded-lg font-mono text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      isConnected
                        ? 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-rose-950/40 hover:border-rose-500/50 hover:text-rose-300'
                        : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-[0_0_15px_rgba(0,229,255,0.4)]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-base">
                      {isConnected ? 'power_settings_new' : 'link'}
                    </span>
                    {isConnected ? 'Disconnect Source' : 'Connect Device'}
                  </button>
                </div>
              )
            })}
          </div>

          {/* Modal Footer */}
          <div className="pt-4 border-t border-slate-800 flex justify-between items-center text-xs font-mono text-slate-400">
            <span>FHIR v4.0.1 & HIPAA COMPLIANT SYNC</span>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 border border-slate-700 text-slate-200 rounded-lg hover:bg-slate-700"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
