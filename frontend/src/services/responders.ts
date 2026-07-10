import { api } from './api'
import type { Responder, ResponderCreate, ResponderUpdate } from '../types/responder'

export async function listResponders(): Promise<Responder[]> {
  const response = await api.get<Responder[]>('/responders')
  return response.data
}

export async function createResponder(payload: ResponderCreate): Promise<Responder> {
  const response = await api.post<Responder>('/responders', payload)
  return response.data
}

export async function updateResponder(id: string, payload: ResponderUpdate): Promise<Responder> {
  const response = await api.patch<Responder>(`/responders/${id}`, payload)
  return response.data
}