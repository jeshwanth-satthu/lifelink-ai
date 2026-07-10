export interface IncidentStats {
  total: number
  reported: number
  classified: number
  dispatched: number
  in_progress: number
  resolved: number
  closed: number
}

export interface SeverityBreakdown {
  high: number
  medium: number
  low: number
}

export interface HospitalStats {
  total_hospitals: number
  total_beds: number
  available_beds: number
  total_icu_beds: number
  available_icu_beds: number
  total_ambulances: number
  available_ambulances: number
}

export interface ResponderStats {
  total_responders: number
  available: number
  dispatched: number
  off_duty: number
}

export interface DashboardData {
  incidents: IncidentStats
  severity_breakdown: SeverityBreakdown
  hospitals: HospitalStats
  responders: ResponderStats
}   