export interface MapIncident {
  id: string
  title: string
  latitude: number
  longitude: number
  incident_type: string | null
  severity: 'low' | 'medium' | 'high' | null
  status: string
  assigned_hospital_id: string | null
  assigned_responder_id: string | null
}

export interface MapHospital {
  id: string
  name: string
  latitude: number
  longitude: number
  available_beds: number
  available_icu_beds: number
  available_ambulances: number
}

export interface MapResponder {
  id: string
  name: string
  latitude: number
  longitude: number
  department: string
  availability: 'available' | 'dispatched' | 'off_duty'
}

export interface MapData {
  incidents: MapIncident[]
  hospitals: MapHospital[]
  responders: MapResponder[]
}