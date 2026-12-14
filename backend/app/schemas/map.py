import uuid
from pydantic import BaseModel

from app.models.incident import IncidentType, SeverityLevel, IncidentStatus
from app.models.responder import ResponderDepartment, ResponderAvailability


class MapIncident(BaseModel):
    id: uuid.UUID
    title: str
    latitude: float
    longitude: float
    incident_type: IncidentType | None
    severity: SeverityLevel | None
    status: IncidentStatus
    assigned_hospital_id: uuid.UUID | None = None
    assigned_responder_id: uuid.UUID | None = None

    class Config:
        from_attributes = True


class MapHospital(BaseModel):
    id: uuid.UUID
    name: str
    latitude: float
    longitude: float
    available_beds: int
    available_icu_beds: int
    available_ambulances: int

    class Config:
        from_attributes = True


class MapResponder(BaseModel):
    id: uuid.UUID
    name: str
    latitude: float
    longitude: float
    department: ResponderDepartment
    availability: ResponderAvailability

    class Config:
        from_attributes = True


class MapDataResponse(BaseModel):
    incidents: list[MapIncident]
    hospitals: list[MapHospital]
    responders: list[MapResponder]