export interface Incident {
  id: string
  title: string
  description: string
  image_url: string | null
  latitude: number
  longitude: number
  address: string | null
  incident_type: string | null
  severity: 'low' | 'medium' | 'high' | null
  status: string
  reported_by: string
  assigned_hospital_id: string | null
  assigned_responder_id: string | null
  attending_doctor: string | null
  contact_phone: string | null
  ai_summary: string | null
  ai_confidence: number | null
  created_at: string
  updated_at: string
}