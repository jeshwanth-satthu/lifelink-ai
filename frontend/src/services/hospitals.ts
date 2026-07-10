import { api } from './api'
import type { Hospital, HospitalCreate, HospitalUpdate } from '../types/hospital'

export async function listHospitals(): Promise<Hospital[]> {
  const response = await api.get<Hospital[]>('/hospitals')
  return response.data
}

export async function createHospital(payload: HospitalCreate): Promise<Hospital> {
  const response = await api.post<Hospital>('/hospitals', payload)
  return response.data
}

export async function updateHospital(id: string, payload: HospitalUpdate): Promise<Hospital> {
  const response = await api.patch<Hospital>(`/hospitals/${id}`, payload)
  return response.data
}