import uuid
import enum
from datetime import datetime, timezone

from sqlalchemy import String, DateTime, Enum, Float
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class ResponderDepartment(str, enum.Enum):
    fire = "fire_department"
    ambulance = "ambulance"
    police = "police"
    ngo = "ngo"
    rescue_team = "rescue_team"
    volunteer = "volunteer"


class ResponderAvailability(str, enum.Enum):
    available = "available"
    dispatched = "dispatched"
    off_duty = "off_duty"


class Responder(Base):
    __tablename__ = "responders"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )

    name: Mapped[str] = mapped_column(String(200), nullable=False)
    department: Mapped[ResponderDepartment] = mapped_column(
        Enum(ResponderDepartment, name="responder_department"), nullable=False
    )

    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)

    contact_phone: Mapped[str | None] = mapped_column(String(20), nullable=True)

    availability: Mapped[ResponderAvailability] = mapped_column(
        Enum(ResponderAvailability, name="responder_availability"),
        default=ResponderAvailability.available,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )