import uuid
from datetime import datetime
from pydantic import BaseModel, Field


class HospitalCreate(BaseModel):
    name: str = Field(min_length=2, max_length=200)
    address: str | None = None
    latitude: float
    longitude: float
    contact_phone: str | None = None
    total_beds: int = 0
    available_beds: int = 0
    icu_beds: int = 0
    available_icu_beds: int = 0
    total_ambulances: int = 0
    available_ambulances: int = 0
    total_doctors: int = 0


class HospitalUpdate(BaseModel):
    name: str | None = None
    address: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    contact_phone: str | None = None
    total_beds: int | None = None
    available_beds: int | None = None
    icu_beds: int | None = None
    available_icu_beds: int | None = None
    total_ambulances: int | None = None
    available_ambulances: int | None = None
    total_doctors: int | None = None


class HospitalResponse(BaseModel):
    id: uuid.UUID
    name: str
    address: str | None
    latitude: float
    longitude: float
    contact_phone: str | None
    total_beds: int
    available_beds: int
    icu_beds: int
    available_icu_beds: int
    total_ambulances: int
    available_ambulances: int
    total_doctors: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True