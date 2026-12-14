import uuid
from datetime import datetime
from pydantic import BaseModel, Field

from app.models.incident import IncidentType, SeverityLevel, IncidentStatus


class IncidentCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str = Field(min_length=10)
    latitude: float | None = None
    longitude: float | None = None
    contact_phone: str | None = None
    image_url: str | None = None


class IncidentAssignRequest(BaseModel):
    attending_doctor: str | None = Field(default=None, max_length=120)
    status: IncidentStatus | None = None


class IncidentResponse(BaseModel):
    id: uuid.UUID
    title: str
    description: str
    image_url: str | None
    latitude: float
    longitude: float
    address: str | None
    incident_type: IncidentType | None
    severity: SeverityLevel | None
    status: IncidentStatus
    reported_by: uuid.UUID
    assigned_hospital_id: uuid.UUID | None = None
    assigned_responder_id: uuid.UUID | None = None
    attending_doctor: str | None = None
    contact_phone: str | None
    ai_summary: str | None
    ai_confidence: float | None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True