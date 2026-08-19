import { useState } from 'react'
import Layout from '../components/Layout'
import { requestMultiAgentConsultation, type MultiAgentResponse } from '../services/medical_ai'

export default function MedicalConsultation() {
  const [symptoms, setSymptoms] = useState('')
  const [medicalHistory, setMedicalHistory] = useState('')
  const [heartRate, setHeartRate] = useState('78')
  const [bp, setBp] = useState('120/80')
  const [spO2, setSpO2] = useState('98')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<MultiAgentResponse | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!symptoms.trim()) return

    setLoading(true)
    setError('')

    try {
      const data = await requestMultiAgentConsultation(
        symptoms,
        { heart_rate: heartRate, blood_pressure: bp, spo2: spO2 },
        medicalHistory
      )
      setResult(data)
    } catch (err) {
      const errorMsg = (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
      setError(errorMsg || 'Multi-agent consultation service unavailable.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <header className="mb-6">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary-fixed-dim text-3xl">groups</span>
          <h1 className="font-headline-md text-2xl text-on-surface">AI Multi-Agent Medical Specialist Team</h1>
        </div>
        <p className="font-body-base text-on-surface-variant text-sm mt-1">
          Collaborative diagnostic board with Emergency MD, Trauma Surgeon, Cardiologist, Radiologist, and Pharmacist.
        </p>
      </header>

      {/* Input Section */}
      <div className="bg-surface-container-low border border-outline-variant rounded-xl p-6 mb-8 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="font-label-caps text-xs text-on-surface-variant uppercase block mb-1">
              Patient Presentation & Primary Symptoms *
            </label>
            <textarea
              rows={3}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Describe the clinical presentation (e.g. sudden crushing chest pain radiating to left arm, shortness of breath, cold sweats)..."
              className="w-full bg-surface-container border border-outline-variant rounded p-3 text-on-surface font-body-base focus:outline-none focus:border-primary-fixed-dim text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="font-label-caps text-[10px] text-on-surface-variant uppercase block mb-1">
                Heart Rate (BPM)
              </label>
              <input
                type="text"
                value={heartRate}
                onChange={(e) => setHeartRate(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant rounded p-2 text-on-surface font-data-readout text-xs"
              />
            </div>
            <div>
              <label className="font-label-caps text-[10px] text-on-surface-variant uppercase block mb-1">
                Blood Pressure (mmHg)
              </label>
              <input
                type="text"
                value={bp}
                onChange={(e) => setBp(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant rounded p-2 text-on-surface font-data-readout text-xs"
              />
            </div>
            <div>
              <label className="font-label-caps text-[10px] text-on-surface-variant uppercase block mb-1">
                SpO2 Saturation (%)
              </label>
              <input
                type="text"
                value={spO2}
                onChange={(e) => setSpO2(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant rounded p-2 text-on-surface font-data-readout text-xs"
              />
            </div>
            <div>
              <label className="font-label-caps text-[10px] text-on-surface-variant uppercase block mb-1">
                Relevant Medical History
              </label>
              <input
                type="text"
                value={medicalHistory}
                onChange={(e) => setMedicalHistory(e.target.value)}
                placeholder="Hypertension, Asthma..."
                className="w-full bg-surface-container border border-outline-variant rounded p-2 text-on-surface font-body-base text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-fixed-dim text-on-primary-fixed font-label-caps py-3 rounded-lg font-bold hover:brightness-110 disabled:opacity-50 transition-all flex items-center justify-center gap-2 text-xs"
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                CONVENING AI MEDICAL BOARD...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-sm">psychology</span>
                RUN MULTI-AGENT MEDICAL CONSULTATION
              </>
            )}
          </button>
        </form>
      </div>

      {error && (
        <div className="mb-6 bg-error-container/20 border border-error/40 text-error text-sm rounded-lg p-4 font-data-readout">
          {error}
        </div>
      )}

      {/* Results Section */}
      {result && (
        <div className="space-y-8">
          {/* Multi-Agent Board Responses */}
          <div>
            <h2 className="font-label-caps text-sm text-on-surface mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary-fixed-dim">verified_user</span>
              MULTI-SPECIALIST CONSULTATION OPINIONS
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {result.multi_agent_opinions.map((agent, i) => (
                <div
                  key={i}
                  className="bg-surface-container border border-outline-variant rounded-xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-label-caps text-xs text-primary-fixed-dim font-bold">{agent.role}</p>
                        <p className="font-data-readout text-[10px] text-on-surface-variant">{agent.specialty}</p>
                      </div>
                      <span className="px-2 py-0.5 bg-error/10 border border-error/30 text-error font-label-caps text-[9px] rounded">
                        {agent.urgency_rating}
                      </span>
                    </div>
                    <p className="font-body-base text-xs text-on-surface leading-relaxed mt-2">{agent.opinion}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Differential Diagnosis Table & Reasoning Engine */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Top Differential Diagnoses */}
            <div className="lg:col-span-2 bg-surface-container-low border border-outline-variant rounded-xl p-6">
              <h2 className="font-label-caps text-sm text-on-surface mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-fixed-dim">format_list_numbered</span>
                AI DIFFERENTIAL DIAGNOSES (PROBABILITIES & SEVERITY)
              </h2>
              <div className="space-y-3">
                {result.differential_diagnosis.map((diag, i) => (
                  <div
                    key={i}
                    className="p-4 bg-surface-container border border-outline-variant rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-data-readout text-xs text-primary-fixed-dim font-bold">#{i + 1}</span>
                        <h3 className="font-label-caps text-sm text-on-surface font-semibold">{diag.disease}</h3>
                        <span className="px-2 py-0.5 bg-surface-container-highest text-on-surface-variant font-label-caps text-[10px] rounded uppercase">
                          {diag.severity} Severity
                        </span>
                      </div>
                      <p className="font-body-base text-xs text-on-surface-variant mt-1">
                        Recommended Specialist: <span className="text-on-surface font-medium">{diag.recommended_specialist}</span> · Next Step: {diag.next_steps}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="w-24 bg-surface-container-highest rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-primary-fixed-dim h-full rounded-full"
                          style={{ width: `${diag.probability}%` }}
                        />
                      </div>
                      <span className="font-data-readout text-xs font-bold text-primary-fixed-dim">
                        {diag.probability}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Reasoning Engine & Explainability */}
            <div className="bg-surface-container border border-outline-variant rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <span className="font-label-caps text-xs text-primary-fixed-dim flex items-center gap-1">
                    <span className="material-symbols-outlined text-base">neurology</span>
                    CLINICAL REASONING
                  </span>
                  <span className="font-data-readout text-xs text-primary-fixed-dim font-bold">
                    CONFIDENCE: {result.reasoning_engine.confidence_score}%
                  </span>
                </div>

                <div className="p-3 bg-surface-container-low border border-outline-variant/60 rounded mb-4 font-body-base text-xs text-on-surface leading-relaxed">
                  <p className="text-primary-fixed-dim font-semibold mb-1">Diagnostic Rationale:</p>
                  {result.reasoning_engine.why_predicted}
                </div>

                <div className="space-y-3 font-body-base text-xs text-on-surface-variant">
                  <div>
                    <span className="font-label-caps text-[10px] text-on-surface block mb-1">SUPPORTING SYMPTOMS</span>
                    <ul className="list-disc list-inside space-y-0.5">
                      {result.reasoning_engine.supporting_symptoms.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  {result.reasoning_engine.missing_information.length > 0 && (
                    <div>
                      <span className="font-label-caps text-[10px] text-error block mb-1">MISSING INFORMATION / TESTS NEEDED</span>
                      <ul className="list-disc list-inside space-y-0.5 text-error">
                        {result.reasoning_engine.missing_information.map((m, idx) => (
                          <li key={idx}>{m}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Disease Progression Timeline Forecast */}
          <div className="bg-surface-container-low border border-outline-variant rounded-xl p-6">
            <h2 className="font-label-caps text-sm text-on-surface mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary-fixed-dim">timeline</span>
              DISEASE PROGRESSION TIMELINE (IF UNTREATED)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 font-data-readout">
              <div className="p-3 bg-surface-container border border-outline-variant rounded">
                <span className="text-[10px] text-error uppercase font-bold block mb-1">30 Minutes</span>
                <p className="font-body-base text-xs text-on-surface">{result.disease_progression_forecast.in_30_minutes}</p>
              </div>
              <div className="p-3 bg-surface-container border border-outline-variant rounded">
                <span className="text-[10px] text-error uppercase font-bold block mb-1">6 Hours</span>
                <p className="font-body-base text-xs text-on-surface">{result.disease_progression_forecast.in_6_hours}</p>
              </div>
              <div className="p-3 bg-surface-container border border-outline-variant rounded">
                <span className="text-[10px] text-error uppercase font-bold block mb-1">24 Hours</span>
                <p className="font-body-base text-xs text-on-surface">{result.disease_progression_forecast.in_24_hours}</p>
              </div>
              <div className="p-3 bg-surface-container border border-outline-variant rounded">
                <span className="text-[10px] text-error uppercase font-bold block mb-1">7 Days</span>
                <p className="font-body-base text-xs text-on-surface">{result.disease_progression_forecast.in_7_days}</p>
              </div>
              <div className="p-3 bg-surface-container border border-outline-variant rounded">
                <span className="text-[10px] text-error uppercase font-bold block mb-1">30 Days</span>
                <p className="font-body-base text-xs text-on-surface">{result.disease_progression_forecast.in_30_days}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
