import { useState } from 'react'
import Layout from '../components/Layout'
import { scanMedicalImage, type MedicalVisionResponse } from '../services/medical_ai'

export default function MedicalScanner() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<MedicalVisionResponse | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setSelectedFile(file)
      setPreview(URL.createObjectURL(file))
      setResult(null)
    }
  }

  const handleScan = async () => {
    if (!selectedFile) return
    setLoading(true)
    setError('')

    try {
      const data = await scanMedicalImage(selectedFile)
      setResult(data)
    } catch (err) {
      const errorMsg = (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
      setError(errorMsg || 'Medical image analysis failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <header className="mb-6">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary-fixed-dim text-3xl">center_focus_strong</span>
          <h1 className="font-headline-md text-2xl text-on-surface">Computer Vision AI Clinical Scanner</h1>
        </div>
        <p className="font-body-base text-on-surface-variant text-sm mt-1">
          Multimodal vision analysis for Full Body Injury Mapping, Burn TBSA Parkland Fluid Calculations, Skin Disease & Eye Indicators.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Upload & Preview Card */}
        <div className="bg-surface-container-low border border-outline-variant rounded-xl p-6 flex flex-col justify-between">
          <div>
            <span className="font-label-caps text-xs text-on-surface-variant uppercase block mb-3">
              UPLOAD MEDICAL SCAN / CLINICAL PHOTO
            </span>

            <div className="border-2 border-dashed border-outline-variant hover:border-primary-fixed-dim rounded-xl p-6 text-center cursor-pointer transition-all bg-surface-container flex flex-col items-center justify-center min-h-[220px] relative overflow-hidden">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />

              {preview ? (
                <img src={preview} alt="Medical scan preview" className="max-h-52 rounded object-contain" />
              ) : (
                <div className="flex flex-col items-center">
                  <span className="material-symbols-outlined text-primary-fixed-dim text-5xl mb-2">add_a_photo</span>
                  <p className="font-label-caps text-xs text-on-surface font-semibold">Click or drop medical photo</p>
                  <p className="font-data-readout text-[10px] text-on-surface-variant mt-1">
                    Supports Injury, Burn, Wound, Skin, Eye, or Trauma photos
                  </p>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleScan}
            disabled={!selectedFile || loading}
            className="w-full mt-4 bg-primary-fixed-dim text-on-primary-fixed font-label-caps py-3 rounded-lg font-bold hover:brightness-110 disabled:opacity-50 transition-all flex items-center justify-center gap-2 text-xs"
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                ANALYZING CLINICAL IMAGE...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-sm">search</span>
                RUN COMPUTER VISION DIAGNOSTIC
              </>
            )}
          </button>
        </div>

        {/* Vision Scanner Output Results */}
        <div className="lg:col-span-2">
          {error && (
            <div className="bg-error-container/20 border border-error/40 text-error text-sm rounded-lg p-4 font-data-readout mb-6">
              {error}
            </div>
          )}

          {!result && !error && (
            <div className="h-full bg-surface-container border border-outline-variant rounded-xl p-8 flex flex-col items-center justify-center text-center">
              <span className="material-symbols-outlined text-on-surface-variant text-5xl mb-3">medical_services</span>
              <p className="font-label-caps text-sm text-on-surface">Awaiting Clinical Image Upload</p>
              <p className="font-body-base text-xs text-on-surface-variant max-w-sm mt-1">
                Upload a photo to automatically map injury regions, calculate Parkland fluid requirements for burns, or detect skin/eye symptoms.
              </p>
            </div>
          )}

          {result && (
            <div className="space-y-6">
              {/* Category & Severity Banner */}
              <div className="bg-surface-container border border-outline-variant rounded-xl p-5 flex justify-between items-center bg-surface-container-highest">
                <div>
                  <span className="font-label-caps text-xs text-primary-fixed-dim font-bold block">{result.scan_category}</span>
                  <p className="font-body-base text-sm text-on-surface font-semibold mt-1">{result.primary_findings}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="px-3 py-1 bg-error/10 border border-error/30 text-error font-label-caps text-xs rounded font-bold">
                    {result.severity_level}
                  </span>
                  <p className="font-data-readout text-[10px] text-on-surface-variant mt-1">
                    CONFIDENCE: {Math.round(result.confidence_score * 100)}%
                  </p>
                </div>
              </div>

              {/* Burn & Parkland Fluid Calculation */}
              {result.burn_analysis && result.burn_analysis.estimated_tbsa_percentage > 0 && (
                <div className="bg-surface-container-low border border-error/40 rounded-xl p-6">
                  <h2 className="font-label-caps text-sm text-error mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-error">local_fire_department</span>
                    AI BURN ANALYSIS & PARKLAND FLUID CALCULATION
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-data-readout">
                    <div className="p-3 bg-surface-container border border-outline-variant rounded">
                      <span className="text-[10px] text-on-surface-variant uppercase block">Burn Severity Degree</span>
                      <p className="font-bold text-on-surface text-sm mt-1">{result.burn_analysis.burn_degree}</p>
                    </div>
                    <div className="p-3 bg-surface-container border border-outline-variant rounded">
                      <span className="text-[10px] text-on-surface-variant uppercase block">TBSA Burn Percentage</span>
                      <p className="font-bold text-error text-sm mt-1">{result.burn_analysis.estimated_tbsa_percentage}% Total Body Surface</p>
                    </div>
                    <div className="p-3 bg-surface-container border border-outline-variant rounded">
                      <span className="text-[10px] text-on-surface-variant uppercase block">Parkland Resuscitation Fluid</span>
                      <p className="font-bold text-primary-fixed-dim text-xs mt-1">{result.burn_analysis.parkland_fluid_recommendation}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Full Body Injury Mapping */}
              {result.injury_mapping && (
                <div className="bg-surface-container border border-outline-variant rounded-xl p-6">
                  <h2 className="font-label-caps text-sm text-on-surface mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary-fixed-dim">accessibility_new</span>
                    INJURY & TRAUMA REGION MAPPING
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-body-base text-xs">
                    <div className="p-3 bg-surface-container-low border border-outline-variant rounded">
                      <span className="font-label-caps text-[10px] text-on-surface-variant block mb-1">AFFECTED REGIONS</span>
                      <div className="flex flex-wrap gap-1">
                        {result.injury_mapping.affected_body_regions.map((reg, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-surface-container-highest rounded font-data-readout text-[11px]">
                            {reg}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="p-3 bg-surface-container-low border border-outline-variant rounded">
                      <span className="font-label-caps text-[10px] text-on-surface-variant block mb-1">INTERNAL TRAUMA LIKELIHOOD</span>
                      <p className="font-semibold text-on-surface">{result.injury_mapping.internal_trauma_likelihood}</p>
                    </div>
                    <div className="p-3 bg-surface-container-low border border-outline-variant rounded">
                      <span className="font-label-caps text-[10px] text-on-surface-variant block mb-1">TISSUE HEALING PROJECTION</span>
                      <p className="text-on-surface-variant">{result.injury_mapping.tissue_healing_prediction}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Skin & Eye Indicators */}
              {result.skin_eye_indicators && (
                <div className="bg-surface-container-low border border-outline-variant rounded-xl p-6">
                  <h2 className="font-label-caps text-sm text-on-surface mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary-fixed-dim">visibility</span>
                    SKIN & EYE DIAGNOSTIC INDICATORS
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="p-3 bg-surface-container border border-outline-variant rounded">
                      <span className="font-label-caps text-[10px] text-on-surface-variant block mb-1">SUSPECTED CONDITION</span>
                      <p className="font-semibold text-on-surface">{result.skin_eye_indicators.suspected_condition}</p>
                    </div>
                    <div className="p-3 bg-surface-container border border-outline-variant rounded">
                      <span className="font-label-caps text-[10px] text-on-surface-variant block mb-1">JAUNDICE / ANEMIA SIGNS</span>
                      <p className="text-on-surface">{result.skin_eye_indicators.jaundice_anemia_signs}</p>
                    </div>
                    <div className="p-3 bg-surface-container border border-outline-variant rounded">
                      <span className="font-label-caps text-[10px] text-on-surface-variant block mb-1">INFECTION RISK</span>
                      <p className="text-on-surface">{result.skin_eye_indicators.infection_risk_signs}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Recommended Steps */}
              <div className="bg-surface-container border border-outline-variant rounded-xl p-6">
                <h2 className="font-label-caps text-sm text-on-surface mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary-fixed-dim">assignment_turned_in</span>
                  RECOMMENDED CLINICAL ACTION STEPS
                </h2>
                <ul className="list-disc list-inside space-y-1 font-body-base text-xs text-on-surface">
                  {result.recommended_clinical_steps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}
