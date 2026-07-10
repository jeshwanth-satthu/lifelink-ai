export interface Responder {
  id: string
  name: string
  department: 'fire_department' | 'ambulance' | 'police' | 'ngo' | 'rescue_team' | 'volunteer'
  latitude: number
  longitude: number
  contact_phone: string | null
  availability: 'available' | 'dispatched' | 'off_duty'
  created_at: string
  updated_at: string
}

export interface ResponderCreate {
  name: string
  department: string
  latitude: number
  longitude: number
  contact_phone?: string
  availability?: string
}

export interface ResponderUpdate {
  name?: string
  department?: string
  availability?: string
}