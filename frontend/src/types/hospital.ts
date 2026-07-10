export interface Hospital {
  id: string
  name: string
  address: string | null
  latitude: number
  longitude: number
  contact_phone: string | null
  total_beds: number
  available_beds: number
  icu_beds: number
  available_icu_beds: number
  total_ambulances: number
  available_ambulances: number
  total_doctors: number
}

export interface HospitalCreate {
  name: string
  address?: string
  latitude: number
  longitude: number
  contact_phone?: string
  total_beds: number
  available_beds: number
  icu_beds: number
  available_icu_beds: number
  total_ambulances: number
  available_ambulances: number
  total_doctors: number
}

export interface HospitalUpdate {
  available_beds?: number
  available_icu_beds?: number
  available_ambulances?: number
  total_doctors?: number
}