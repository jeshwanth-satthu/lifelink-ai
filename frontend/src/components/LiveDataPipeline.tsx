import { motion } from 'framer-motion'

interface LiveDataPipelineProps {
  activeSourcesCount: number
}

const PIPELINE_NODES = [
  { id: 'device', label: 'Wearable Device', icon: 'watch', detail: 'Sensors / BLE' },
  { id: 'platform', label: 'Health Platform', icon: 'cloud_sync', detail: 'HealthConnect / HealthKit' },
  { id: 'sync', label: 'Secure Sync', icon: 'lock', detail: '256-bit TLS Encrypted' },
  { id: 'ai', label: 'LifeLink AI', icon: 'psychology', detail: 'Neural Engine' },
  { id: 'twin', label: 'Digital Twin', icon: 'accessibility_new', detail: '3D Biometric State' },
  { id: 'prediction', label: 'Emergency Prediction', icon: 'warning', detail: 'Golden Hour Alert' },
]

export default function LiveDataPipeline({ activeSourcesCount }: LiveDataPipelineProps) {
  return (
    <div className="bg-slate-900/80 border border-cyan-500/30 rounded-xl p-5 shadow-[0_0_25px_rgba(0,229,255,0.1)] mb-8 overflow-hidden relative">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
          <h3 className="font-mono text-xs font-bold text-cyan-400 uppercase tracking-widest">
            REAL-TIME TELEMETRY DATA PIPELINE
          </h3>
        </div>
        <div className="font-mono text-[10px] text-slate-400 flex items-center gap-2">
          <span>PIPELINE STATUS:</span>
          <span className="text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">
            {activeSourcesCount > 0 ? 'STREAMING ACTIVE' : 'STANDBY'}
          </span>
        </div>
      </div>

      {/* Horizontal Pipeline Steps */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-2 relative">
        {PIPELINE_NODES.map((node, index) => {
          const isLast = index === PIPELINE_NODES.length - 1
          return (
            <div key={node.id} className="relative flex flex-col items-center">
              <div className="w-full bg-slate-950/70 border border-cyan-500/20 rounded-lg p-3 flex flex-col items-center text-center relative z-10 hover:border-cyan-400/50 transition-all">
                <div className="w-9 h-9 rounded-full bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center mb-1.5 shadow-[0_0_10px_rgba(0,229,255,0.2)]">
                  <span className="material-symbols-outlined text-cyan-400 text-lg">{node.icon}</span>
                </div>
                <span className="font-mono text-[11px] font-bold text-slate-200">{node.label}</span>
                <span className="font-mono text-[9px] text-slate-400 mt-0.5">{node.detail}</span>
              </div>

              {/* Connecting Flow Arrow & Animated Particles */}
              {!isLast && (
                <div className="hidden md:block absolute top-1/2 -right-3 -translate-y-1/2 z-20 pointer-events-none">
                  <div className="flex items-center">
                    <motion.div
                      animate={{
                        x: [0, 12, 0],
                        opacity: activeSourcesCount > 0 ? [0.3, 1, 0.3] : 0.2,
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 1.5,
                        ease: 'easeInOut',
                        delay: index * 0.2,
                      }}
                      className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00e5ff]"
                    />
                    <span className="material-symbols-outlined text-cyan-500/50 text-sm -ml-1">chevron_right</span>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
