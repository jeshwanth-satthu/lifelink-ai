import { api } from './api'

export interface MultiAgentOpinion {
  role: string
  specialty: string
  opinion: string
  urgency_rating: string
}

export interface DifferentialDiagnosis {
  disease: string
  probability: number
  severity: string
  recommended_specialist: string
  next_steps: string
}

export interface MultiAgentResponse {
  multi_agent_opinions: MultiAgentOpinion[]
  reasoning_engine: {
    why_predicted: string
    supporting_symptoms: string[]
    missing_information: string[]
    confidence_score: number
  }
  differential_diagnosis: DifferentialDiagnosis[]
  disease_progression_forecast: {
    in_30_minutes: string
    in_6_hours: string
    in_24_hours: string
    in_7_days: string
    in_30_days: string
  }
  personalized_treatment_plan: {
    immediate_actions: string[]
    medications_to_consider: string[]
    precautions: string[]
    lifestyle_guidance: string
  }
}

export interface MedicalVisionResponse {
  scan_category: string
  primary_findings: string
  severity_level: string
  confidence_score: number
  burn_analysis: {
    burn_degree: string
    estimated_tbsa_percentage: number
    parkland_fluid_recommendation: string
    hospital_urgency: string
  }
  injury_mapping: {
    affected_body_regions: string[]
    injury_depth_estimate: string
    internal_trauma_likelihood: string
    tissue_healing_prediction: string
  }
  skin_eye_indicators: {
    suspected_condition: string
    jaundice_anemia_signs: string
    infection_risk_signs: string
  }
  recommended_clinical_steps: string[]
}

export interface DocumentAIResponse {
  document_type: string
  patient_summary: string
  extracted_prescriptions: Array<{
    medicine_name: string
    dosage: string
    timing: string
    duration: string
    purpose: string
  }>
  lab_test_findings: Array<{
    test_name: string
    value: string
    reference_range: string
    status: string
    clinical_significance: string
  }>
  abnormal_highlights: string[]
  suggested_doctor_questions: string[]
}

export interface AudioAIResponse {
  cough_classification: string
  suspected_etiology: string
  severity_assessment: string
  acoustic_markers: {
    wheezing_detected: boolean
    stridor_detected: boolean
    shortness_of_breath: string
  }
  vocal_emotion_stress: {
    panic_level: string
    pain_level_estimate: string
    confusion_disorientation: string
  }
  recommended_actions: string[]
}

export interface SOAPNoteResponse {
  soap_note: {
    subjective: string
    objective: string
    assessment: string
    plan: string
  }
  consultation_summary: string
  referral_letter: string
}

export async function requestMultiAgentConsultation(symptoms: string, vitals?: Record<string, unknown>, medical_history?: string): Promise<MultiAgentResponse> {
  const res = await api.post('/medical-ai/multi-agent', { symptoms, vitals, medical_history })
  return res.data
}

export async function scanMedicalImage(file: File): Promise<MedicalVisionResponse> {
  const formData = new FormData()
  formData.append('file', file)
  const res = await api.post('/medical-ai/vision-scan', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export async function scanMedicalDocument(file: File): Promise<DocumentAIResponse> {
  const formData = new FormData()
  formData.append('file', file)
  const res = await api.post('/medical-ai/document-scan', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export async function scanMedicalAudio(audioBlob: Blob): Promise<AudioAIResponse> {
  const formData = new FormData()
  formData.append('file', audioBlob, 'voice_recording.webm')
  const res = await api.post('/medical-ai/audio-scan', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export async function generateSoapNote(notes: string): Promise<SOAPNoteResponse> {
  const res = await api.post('/medical-ai/soap-note', { notes })
  return res.data
}
