import uuid
from datetime import datetime
from pydantic import BaseModel, Field

from app.models.responder import ResponderDepartment, ResponderAvailability


class ResponderCreate(BaseModel):
    name: str = Field(min_length=2, max_length=200)
    department: ResponderDepartment
    latitude: float
    longitude: float
    contact_phone: str | None = None
    availability: ResponderAvailability = ResponderAvailability.available


class ResponderUpdate(BaseModel):
    name: str | None = None
    department: ResponderDepartment | None = None
    latitude: float | None = None
    longitude: float | None = None
    contact_phone: str | None = None
    availability: ResponderAvailability | None = None


class ResponderResponse(BaseModel):
    id: uuid.UUID
    name: str
    department: ResponderDepartment
    latitude: float
    longitude: float
    contact_phone: str | None
    availability: ResponderAvailability
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True