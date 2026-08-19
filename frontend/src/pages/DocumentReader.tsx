import { useState } from 'react'
import Layout from '../components/Layout'
import { scanMedicalDocument, type DocumentAIResponse } from '../services/medical_ai'

export default function DocumentReader() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<DocumentAIResponse | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0])
      setResult(null)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return
    setLoading(true)
    setError('')

    try {
      const data = await scanMedicalDocument(selectedFile)
      setResult(data)
    } catch (err) {
      const errorMsg = (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
      setError(errorMsg || 'Failed to analyze document.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <header className="mb-6">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary-fixed-dim text-3xl">description</span>
          <h1 className="font-headline-md text-2xl text-on-surface">Document AI Clinical Reader</h1>
        </div>
        <p className="font-body-base text-on-surface-variant text-sm mt-1">
          Upload Prescriptions, Lab Test Reports, or Discharge Summaries for instant extraction, dosage schedules, and lab value interpretation.
        </p>
      </header>

      <div className="bg-surface-container-low border border-outline-variant rounded-xl p-6 mb-8 shadow-sm">
        <span className="font-label-caps text-xs text-on-surface-variant uppercase block mb-3">
          UPLOAD MEDICAL DOCUMENT (PRESCRIPTION / LAB REPORT / DISCHARGE SUMMARY)
        </span>

        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <input
            type="file"
            accept="image/*,application/pdf"
            onChange={handleFileChange}
            className="flex-1 bg-surface-container border border-outline-variant rounded p-3 text-on-surface text-sm file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-xs file:font-label-caps file:bg-primary-fixed-dim file:text-on-primary-fixed"
          />
          <button
            onClick={handleUpload}
            disabled={!selectedFile || loading}
            className="w-full sm:w-auto px-8 bg-primary-fixed-dim text-on-primary-fixed font-label-caps py-3 rounded-lg font-bold hover:brightness-110 disabled:opacity-50 transition-all flex items-center justify-center gap-2 text-xs shrink-0"
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                READING DOCUMENT...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-sm">document_scanner</span>
                EXTRACT MEDICAL DATA
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-error-container/20 border border-error/40 text-error text-sm rounded-lg p-4 font-data-readout mb-6">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-6">
          {/* Patient Summary Banner */}
          <div className="bg-surface-container-highest border border-outline-variant rounded-xl p-6">
            <span className="font-label-caps text-xs text-primary-fixed-dim uppercase block font-bold mb-1">
              DOCUMENT TYPE: {result.document_type}
            </span>
            <p className="font-body-base text-sm text-on-surface leading-relaxed mt-2">{result.patient_summary}</p>
          </div>

          {/* Extracted Prescriptions */}
          {result.extracted_prescriptions && result.extracted_prescriptions.length > 0 && (
            <div className="bg-surface-container-low border border-outline-variant rounded-xl p-6">
              <h2 className="font-label-caps text-sm text-on-surface mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-fixed-dim">prescriptions</span>
                EXTRACTED MEDICATIONS & DOSAGE SCHEDULES
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.extracted_prescriptions.map((med, i) => (
                  <div key={i} className="p-4 bg-surface-container border border-outline-variant rounded-lg font-body-base text-xs">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-label-caps text-sm text-primary-fixed-dim font-semibold">{med.medicine_name}</h3>
                      <span className="px-2 py-0.5 bg-surface-container-highest font-data-readout text-[10px] rounded">
                        {med.duration}
                      </span>
                    </div>
                    <p className="text-on-surface font-medium">Dosage: {med.dosage}</p>
                    <p className="text-on-surface-variant mt-1">Timing: {med.timing}</p>
                    {med.purpose && <p className="text-on-surface-variant mt-1 italic">Purpose: {med.purpose}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Lab Test Findings */}
          {result.lab_test_findings && result.lab_test_findings.length > 0 && (
            <div className="bg-surface-container-low border border-outline-variant rounded-xl p-6">
              <h2 className="font-label-caps text-sm text-on-surface mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-fixed-dim">lab_research</span>
                LAB TEST INTERPRETATION & CLINICAL SIGNIFICANCE
              </h2>
              <div className="space-y-3">
                {result.lab_test_findings.map((lab, i) => (
                  <div key={i} className="p-4 bg-surface-container border border-outline-variant rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-label-caps text-sm text-on-surface font-semibold">{lab.test_name}</h3>
                        <span className={`px-2 py-0.5 font-label-caps text-[10px] rounded uppercase ${lab.status.toLowerCase() === 'high' || lab.status.toLowerCase() === 'low' ? 'bg-error/15 text-error font-bold' : 'bg-primary-fixed-dim/15 text-primary-fixed-dim'}`}>
                          {lab.status}
                        </span>
                      </div>
                      <p className="font-body-base text-xs text-on-surface-variant mt-1">
                        Reference Range: <span className="font-data-readout">{lab.reference_range}</span>
                      </p>
                      <p className="font-body-base text-xs text-on-surface mt-1">
                        Significance: {lab.clinical_significance}
                      </p>
                    </div>

                    <div className="font-data-readout text-base font-bold text-primary-fixed-dim shrink-0">
                      {lab.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Abnormal Highlights & Doctor Questions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {result.abnormal_highlights && result.abnormal_highlights.length > 0 && (
              <div className="bg-surface-container border border-error/40 rounded-xl p-6">
                <h2 className="font-label-caps text-sm text-error mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-error">warning</span>
                  CRITICAL LAB / DIAGNOSIS HIGHLIGHTS
                </h2>
                <ul className="list-disc list-inside space-y-1 font-body-base text-xs text-on-surface">
                  {result.abnormal_highlights.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.suggested_doctor_questions && result.suggested_doctor_questions.length > 0 && (
              <div className="bg-surface-container border border-outline-variant rounded-xl p-6">
                <h2 className="font-label-caps text-sm text-on-surface mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary-fixed-dim">help</span>
                  SUGGESTED QUESTIONS FOR YOUR DOCTOR
                </h2>
                <ul className="list-disc list-inside space-y-1 font-body-base text-xs text-on-surface-variant">
                  {result.suggested_doctor_questions.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  )
}
