from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.database import get_db
from app.core.deps import require_role
from app.models.user import User
from app.models.incident import Incident, IncidentStatus, SeverityLevel
from app.models.hospital import Hospital
from app.models.responder import Responder, ResponderAvailability
from app.schemas.dashboard import (
    DashboardResponse,
    IncidentStats,
    SeverityBreakdown,
    HospitalStats,
    ResponderStats,
)

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("", response_model=DashboardResponse)
async def get_dashboard(
    current_user: User = Depends(
        require_role("super_admin", "hospital_admin", "doctor", "ambulance_driver")
    ),
    db: AsyncSession = Depends(get_db),
):
    # --- Incident status counts ---
    status_result = await db.execute(
        select(Incident.status, func.count(Incident.id)).group_by(Incident.status)
    )
    status_counts = {status.value: count for status, count in status_result.all()}

    incident_stats = IncidentStats(
        total=sum(status_counts.values()),
        reported=status_counts.get(IncidentStatus.reported.value, 0),
        classified=status_counts.get(IncidentStatus.classified.value, 0),
        dispatched=status_counts.get(IncidentStatus.dispatched.value, 0),
        in_progress=status_counts.get(IncidentStatus.in_progress.value, 0),
        resolved=status_counts.get(IncidentStatus.resolved.value, 0),
        closed=status_counts.get(IncidentStatus.closed.value, 0),
    )

    # --- Severity breakdown ---
    severity_result = await db.execute(
        select(Incident.severity, func.count(Incident.id)).group_by(Incident.severity)
    )
    severity_counts = {sev.value: count for sev, count in severity_result.all() if sev is not None}

    severity_breakdown = SeverityBreakdown(
        high=severity_counts.get(SeverityLevel.high.value, 0),
        medium=severity_counts.get(SeverityLevel.medium.value, 0),
        low=severity_counts.get(SeverityLevel.low.value, 0),
    )

    # --- Hospital aggregates ---
    hospital_result = await db.execute(
        select(
            func.count(Hospital.id),
            func.coalesce(func.sum(Hospital.total_beds), 0),
            func.coalesce(func.sum(Hospital.available_beds), 0),
            func.coalesce(func.sum(Hospital.icu_beds), 0),
            func.coalesce(func.sum(Hospital.available_icu_beds), 0),
            func.coalesce(func.sum(Hospital.total_ambulances), 0),
            func.coalesce(func.sum(Hospital.available_ambulances), 0),
        )
    )
    (
        total_hospitals,
        total_beds,
        available_beds,
        total_icu_beds,
        available_icu_beds,
        total_ambulances,
        available_ambulances,
    ) = hospital_result.one()

    hospital_stats = HospitalStats(
        total_hospitals=total_hospitals,
        total_beds=total_beds,
        available_beds=available_beds,
        total_icu_beds=total_icu_beds,
        available_icu_beds=available_icu_beds,
        total_ambulances=total_ambulances,
        available_ambulances=available_ambulances,
    )

    # --- Responder aggregates ---
    responder_result = await db.execute(
        select(Responder.availability, func.count(Responder.id)).group_by(Responder.availability)
    )
    responder_counts = {avail.value: count for avail, count in responder_result.all()}

    responder_stats = ResponderStats(
        total_responders=sum(responder_counts.values()),
        available=responder_counts.get(ResponderAvailability.available.value, 0),
        dispatched=responder_counts.get(ResponderAvailability.dispatched.value, 0),
        off_duty=responder_counts.get(ResponderAvailability.off_duty.value, 0),
    )

    return DashboardResponse(
        incidents=incident_stats,
        severity_breakdown=severity_breakdown,
        hospitals=hospital_stats,
        responders=responder_stats,
    )