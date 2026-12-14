import { api } from './api'
import type { Incident } from '../types/incident'

export async function listReports(): Promise<Incident[]> {
  const response = await api.get<Incident[]>('/reports')
  return response.data
}

export interface ReportPayload {
  title: string
  description: string
  latitude?: number | null
  longitude?: number | null
  contact_phone?: string
  image_url?: string | null
}

export async function submitReport(payload: ReportPayload): Promise<Incident> {
  const response = await api.post<Incident>('/report', payload)
  return response.data
}

export async function assignIncident(
  incidentId: string,
  payload: { attending_doctor?: string; status?: string }
): Promise<Incident> {
  const response = await api.patch<Incident>(`/reports/${incidentId}/assign`, payload)
  return response.data
}

export interface ImageAnalysisResult {
  detected_hazards: string[]
  severity_estimate: string
  description: string
  confidence: number
}

export async function analyzeImage(file: File): Promise<ImageAnalysisResult> {
  const formData = new FormData()
  formData.append('file', file)
  const response = await api.post<ImageAnalysisResult>('/analyze-image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data
}