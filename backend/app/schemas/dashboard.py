from pydantic import BaseModel


class IncidentStats(BaseModel):
    total: int
    reported: int
    classified: int
    dispatched: int
    in_progress: int
    resolved: int
    closed: int


class SeverityBreakdown(BaseModel):
    high: int
    medium: int
    low: int


class HospitalStats(BaseModel):
    total_hospitals: int
    total_beds: int
    available_beds: int
    total_icu_beds: int
    available_icu_beds: int
    total_ambulances: int
    available_ambulances: int


class ResponderStats(BaseModel):
    total_responders: int
    available: int
    dispatched: int
    off_duty: int


class DashboardResponse(BaseModel):
    incidents: IncidentStats
    severity_breakdown: SeverityBreakdown
    hospitals: HospitalStats
    responders: ResponderStats