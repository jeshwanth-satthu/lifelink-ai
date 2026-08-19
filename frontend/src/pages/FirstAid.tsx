import { useState, useEffect } from 'react'
import Layout from '../components/Layout'

interface Step {
  title: string
  detail: string
  action: string
}

interface FirstAidGuide {
  id: string
  title: string
  icon: string
  severity: 'Critical' | 'High' | 'Moderate'
  cprMetronome?: boolean
  steps: Step[]
}

const GUIDES: FirstAidGuide[] = [
  {
    id: 'cpr',
    title: 'CPR (Cardiopulmonary Resuscitation)',
    icon: 'cardiology',
    severity: 'Critical',
    cprMetronome: true,
    steps: [
      {
        title: 'Check Responsiveness & Breathing',
        detail: 'Tap shoulders firmly and ask "Are you okay?". Observe chest for breathing movements for 5 seconds.',
        action: 'Call Emergency Services immediately if unresponding.',
      },
      {
        title: 'Position Hands on Center of Chest',
        detail: 'Place heel of one hand on lower half of sternum. Interlock fingers of second hand on top.',
        action: 'Keep arms straight and shoulders over hands.',
      },
      {
        title: 'Deliver 30 Compressions',
        detail: 'Push hard and fast (2 inches deep) at a rate of 100-120 compressions per minute.',
        action: 'Use the metronome below to sync compression rate.',
      },
      {
        title: 'Give 2 Rescue Breaths',
        detail: 'Tilt head back, pinch nose, form seal over mouth, blow until chest rises.',
        action: 'Repeat cycle of 30 compressions and 2 breaths.',
      },
    ],
  },
  {
    id: 'bleeding',
    title: 'Severe Bleeding Control',
    icon: 'bloodtype',
    severity: 'Critical',
    steps: [
      {
        title: 'Apply Direct Pressure',
        detail: 'Use a clean cloth or sterile gauze. Press firmly directly over wound using both hands.',
        action: 'Maintain continuous pressure without lifting cloth.',
      },
      {
        title: 'Elevate Injured Limb',
        detail: 'If safe and no fracture suspected, raise limb above heart level to reduce blood flow.',
        action: 'Keep direct pressure applied.',
      },
      {
        title: 'Apply Pressure Bandage',
        detail: 'Wrap bandage firmly around dressing. If blood soaks through, add another layer; do not remove original dressing.',
        action: 'Monitor distal pulse and fingers/toes for circulation.',
      },
    ],
  },
  {
    id: 'choking',
    title: 'Heimlich Maneuver (Choking)',
    icon: 'air',
    severity: 'Critical',
    steps: [
      {
        title: 'Confirm Choking',
        detail: 'Ask "Are you choking?". If person cannot speak, cough, or breathe, act immediately.',
        action: 'Stand behind person and wrap arms around waist.',
      },
      {
        title: 'Abdominal Thrusts',
        detail: 'Make a fist with one hand just above navel. Grasp fist with other hand and thrust inward & upward quickly.',
        action: 'Repeat until object is dislodged or person loses consciousness.',
      },
    ],
  },
  {
    id: 'snake_bite',
    title: 'Snake Bite Emergency',
    icon: 'pest_control',
    severity: 'High',
    steps: [
      {
        title: 'Keep Patient Calm & Still',
        detail: 'Movement accelerates venom absorption into lymphatic system.',
        action: 'Immobilize bitten limb at or slightly below heart level.',
      },
      {
        title: 'Remove Tight Items',
        detail: 'Take off rings, watches, or tight clothing near bite site before swelling starts.',
        action: 'Do NOT cut wound, suck venom, or apply tourniquet.',
      },
    ],
  },
]

export default function FirstAid() {
  const [selectedGuide, setSelectedGuide] = useState<FirstAidGuide>(GUIDES[0])
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [metronomeActive, setMetronomeActive] = useState(false)
  const [voiceActive, setVoiceActive] = useState(false)

  // Metronome sound simulation audio pulse
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>
    if (metronomeActive) {
      interval = setInterval(() => {
        // Simple visual pulse trigger
      }, 550) // ~110 BPM
    }
    return () => clearInterval(interval)
  }, [metronomeActive])

  const step = selectedGuide.steps[currentStepIndex]

  return (
    <Layout>
      <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-error text-2xl animate-pulse">medical_services</span>
            <h1 className="font-headline-md text-2xl text-on-surface">AI Emergency First Aid Guidance</h1>
          </div>
          <p className="font-body-base text-on-surface-variant text-sm mt-1">
            Real-time step-by-step emergency instructions with metronome rate assistance and voice prompt support.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setVoiceActive(!voiceActive)}
            className={`font-label-caps text-xs px-4 py-2 rounded flex items-center gap-2 border transition-all ${
              voiceActive
                ? 'bg-primary-fixed-dim text-on-primary-fixed border-primary-fixed-dim'
                : 'bg-surface-container-high text-on-surface border-outline-variant'
            }`}
          >
            <span className="material-symbols-outlined text-sm">{voiceActive ? 'volume_up' : 'volume_off'}</span>
            Voice Guidance: {voiceActive ? 'ON' : 'OFF'}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* Category Sidebar */}
        <div className="lg:col-span-1 space-y-2">
          <p className="font-label-caps text-xs text-on-surface-variant mb-2">SELECT EMERGENCY TYPE</p>
          {GUIDES.map((g) => (
            <button
              key={g.id}
              onClick={() => {
                setSelectedGuide(g)
                setCurrentStepIndex(0)
                setMetronomeActive(false)
              }}
              className={`w-full text-left p-3 rounded-lg border transition-all flex items-center justify-between font-label-caps text-xs ${
                selectedGuide.id === g.id
                  ? 'bg-surface-container-high border-primary-fixed-dim text-primary-fixed-dim shadow-[0_0_10px_rgba(0,220,229,0.2)]'
                  : 'bg-surface-container border-outline-variant/60 text-on-surface hover:bg-surface-bright'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-lg">{g.icon}</span>
                <span>{g.title}</span>
              </div>
              <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase ${g.severity === 'Critical' ? 'bg-error/20 text-error' : 'bg-secondary-fixed-dim/20 text-secondary-fixed-dim'}`}>
                {g.severity}
              </span>
            </button>
          ))}
        </div>

        {/* Active Step Visual Guide */}
        <div className="lg:col-span-3 bg-surface-container border border-outline-variant rounded-xl p-6 flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex justify-between items-center border-b border-outline-variant/60 pb-4 mb-6">
              <div>
                <span className="font-label-caps text-xs text-primary-fixed-dim uppercase tracking-wider">
                  STEP {currentStepIndex + 1} OF {selectedGuide.steps.length}
                </span>
                <h2 className="font-headline-md text-xl text-on-surface mt-1">{step.title}</h2>
              </div>
              <span className="font-data-readout text-xs text-on-surface-variant">GUIDE ID: #{selectedGuide.id.toUpperCase()}</span>
            </div>

            {/* Instruction Box */}
            <div className="bg-surface-container-low border border-outline-variant rounded-lg p-6 mb-6">
              <p className="font-body-base text-base text-on-surface leading-relaxed mb-4">
                {step.detail}
              </p>
              <div className="bg-primary-fixed-dim/10 border-l-4 border-primary-fixed-dim p-4 rounded-r">
                <p className="font-label-caps text-xs text-primary-fixed-dim uppercase mb-1">CRITICAL ACTION ITEM</p>
                <p className="font-body-base text-sm text-on-surface">{step.action}</p>
              </div>
            </div>

            {/* Metronome Tool if CPR */}
            {selectedGuide.cprMetronome && (
              <div className="bg-surface-container-highest border border-outline-variant rounded-lg p-4 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`w-4 h-4 rounded-full ${metronomeActive ? 'bg-error animate-ping' : 'bg-outline'}`} />
                  <div>
                    <p className="font-label-caps text-xs text-on-surface">CPR Rhythm Metronome (110 BPM)</p>
                    <p className="font-data-readout text-[11px] text-on-surface-variant">Target rate: 100 - 120 compressions/min</p>
                  </div>
                </div>
                <button
                  onClick={() => setMetronomeActive(!metronomeActive)}
                  className={`font-label-caps text-xs px-6 py-2 rounded font-bold transition-all ${
                    metronomeActive ? 'bg-error text-on-error' : 'bg-primary-fixed-dim text-on-primary-fixed'
                  }`}
                >
                  {metronomeActive ? 'STOP METRONOME' : 'START CPR METRONOME'}
                </button>
              </div>
            )}
          </div>

          {/* Navigation Controls */}
          <div className="flex justify-between items-center pt-4 border-t border-outline-variant/60">
            <button
              onClick={() => setCurrentStepIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentStepIndex === 0}
              className="bg-surface-container-high border border-outline-variant text-on-surface disabled:opacity-30 font-label-caps text-xs px-5 py-2.5 rounded flex items-center gap-2 hover:bg-surface-bright transition-all"
            >
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              PREVIOUS STEP
            </button>

            <span className="font-data-readout text-xs text-on-surface-variant">
              {currentStepIndex + 1} / {selectedGuide.steps.length}
            </span>

            <button
              onClick={() => setCurrentStepIndex((prev) => Math.min(selectedGuide.steps.length - 1, prev + 1))}
              disabled={currentStepIndex === selectedGuide.steps.length - 1}
              className="bg-primary-fixed-dim text-on-primary-fixed font-label-caps text-xs px-6 py-2.5 rounded font-bold disabled:opacity-30 flex items-center gap-2 hover:brightness-110 transition-all shadow-[0_0_12px_rgba(0,220,229,0.3)]"
            >
              NEXT STEP
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>

        </div>

      </div>
    </Layout>
  )
}
