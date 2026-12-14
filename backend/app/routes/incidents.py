import uuid
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.deps import get_current_user, require_role
from app.models.user import User
from app.models.incident import Incident, IncidentStatus
from app.schemas.incident import IncidentCreate, IncidentAssignRequest, IncidentResponse
from app.services.ai_classifier import classify_incident
from app.services.geocoding import reverse_geocode
from app.services.ip_geolocation import get_location_from_ip, get_client_ip
from app.services.dispatcher import dispatch_incident

router = APIRouter(tags=["incidents"])


@router.post("/report", response_model=IncidentResponse, status_code=status.HTTP_201_CREATED)
async def report_incident(
    payload: IncidentCreate,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if payload.latitude is not None and payload.longitude is not None:
        latitude, longitude = payload.latitude, payload.longitude
    else:
        client_ip = get_client_ip(request)
        location = await get_location_from_ip(client_ip)
        latitude, longitude = location["latitude"], location["longitude"]

    classification = await classify_incident(payload.title, payload.description)

    address = await reverse_geocode(latitude, longitude) if (latitude, longitude) != (0.0, 0.0) else None

    new_incident = Incident(
        title=payload.title,
        description=payload.description,
        latitude=latitude,
        longitude=longitude,
        address=address,
        contact_phone=payload.contact_phone or current_user.phone,
        image_url=payload.image_url,
        reported_by=current_user.id,
        incident_type=classification["incident_type"],
        severity=classification["severity"],
        ai_summary=classification["ai_summary"],
        ai_confidence=classification["ai_confidence"],
        status=IncidentStatus.classified,
    )

    db.add(new_incident)
    await db.commit()
    await db.refresh(new_incident)

    dispatch_result = await dispatch_incident(db, new_incident)
    if dispatch_result["responder_id"] or dispatch_result["hospital_id"]:
        new_incident.status = IncidentStatus.dispatched
        await db.commit()
        await db.refresh(new_incident)

    return IncidentResponse.model_validate(new_incident)

@router.get("/reports", response_model=list[IncidentResponse])
async def list_reports(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Incident).order_by(Incident.created_at.desc())

    # Patients only see their own reports; operational roles see everything
    if current_user.role.value == "patient":
        query = query.where(Incident.reported_by == current_user.id)

    result = await db.execute(query)
    incidents = result.scalars().all()
    return [IncidentResponse.model_validate(i) for i in incidents]
@router.get("/reports/{incident_id}", response_model=IncidentResponse)
async def get_report(
    incident_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Incident).where(Incident.id == incident_id))
    incident = result.scalar_one_or_none()

    if incident is None:
        raise HTTPException(status_code=404, detail="Incident not found")

    if current_user.role.value == "patient" and incident.reported_by != current_user.id:
        raise HTTPException(status_code=403, detail="You do not have permission to view this incident.")

    return IncidentResponse.model_validate(incident)


@router.patch("/reports/{incident_id}/assign", response_model=IncidentResponse)
async def assign_incident(
    incident_id: uuid.UUID,
    payload: IncidentAssignRequest,
    current_user: User = Depends(require_role("super_admin", "hospital_admin", "doctor")),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Incident).where(Incident.id == incident_id))
    incident = result.scalar_one_or_none()
    if incident is None:
        raise HTTPException(status_code=404, detail="Incident not found")

    if payload.attending_doctor is not None:
        incident.attending_doctor = payload.attending_doctor
    if payload.status is not None:
        incident.status = payload.status

    await db.commit()
    await db.refresh(incident)
    return IncidentResponse.model_validate(incident)