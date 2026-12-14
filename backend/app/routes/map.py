from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.incident import Incident, IncidentStatus
from app.models.hospital import Hospital
from app.models.responder import Responder
from app.schemas.map import MapDataResponse, MapIncident, MapHospital, MapResponder

router = APIRouter(prefix="/map", tags=["map"])


@router.get("", response_model=MapDataResponse)
async def get_map_data(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Only show active incidents on the map — resolved/closed clutter it unnecessarily
    incident_result = await db.execute(
        select(Incident).where(
            Incident.status.in_([
                IncidentStatus.reported,
                IncidentStatus.classified,
                IncidentStatus.dispatched,
                IncidentStatus.in_progress,
            ])
        )
    )
    incidents = incident_result.scalars().all()

    hospital_result = await db.execute(select(Hospital))
    hospitals = hospital_result.scalars().all()

    responder_result = await db.execute(select(Responder))
    responders = responder_result.scalars().all()

    return MapDataResponse(
        incidents=[MapIncident.model_validate(i) for i in incidents],
        hospitals=[MapHospital.model_validate(h) for h in hospitals],
        responders=[MapResponder.model_validate(r) for r in responders],
    )