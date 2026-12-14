import math
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update

from app.models.hospital import Hospital
from app.models.responder import Responder, ResponderAvailability, ResponderDepartment
from app.models.incident import Incident, IncidentType, SeverityLevel


def haversine_distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance in km between two lat/lng points."""
    R = 6371  # Earth radius in km
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)

    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))


# Which responder department to dispatch based on incident type
INCIDENT_TO_DEPARTMENT = {
    IncidentType.fire: ResponderDepartment.fire,
    IncidentType.flood: ResponderDepartment.rescue_team,
    IncidentType.earthquake: ResponderDepartment.rescue_team,
    IncidentType.medical: ResponderDepartment.ambulance,
    IncidentType.landslide: ResponderDepartment.rescue_team,
    IncidentType.building_collapse: ResponderDepartment.rescue_team,
    IncidentType.other: ResponderDepartment.police,
}


async def find_nearest_responder(
    db: AsyncSession, incident: Incident
) -> Responder | None:
    """Find the closest available responder matching the incident type."""
    target_department = INCIDENT_TO_DEPARTMENT.get(
        incident.incident_type, ResponderDepartment.police
    )

    result = await db.execute(
        select(Responder).where(
            Responder.department == target_department,
            Responder.availability == ResponderAvailability.available,
        )
    )
    candidates = result.scalars().all()

    if not candidates:
        return None

    nearest = min(
        candidates,
        key=lambda r: haversine_distance_km(
            incident.latitude, incident.longitude, r.latitude, r.longitude
        ),
    )
    return nearest


async def find_nearest_hospital(
    db: AsyncSession, incident: Incident
) -> Hospital | None:
    """Find the closest hospital with capacity, prioritizing ICU for high severity."""
    result = await db.execute(select(Hospital))
    hospitals = result.scalars().all()

    if incident.severity == SeverityLevel.high:
        candidates = [h for h in hospitals if h.available_icu_beds > 0]
        if not candidates:
            candidates = [h for h in hospitals if h.available_beds > 0]
    else:
        candidates = [h for h in hospitals if h.available_beds > 0]

    if not candidates:
        return None

    nearest = min(
        candidates,
        key=lambda h: haversine_distance_km(
            incident.latitude, incident.longitude, h.latitude, h.longitude
        ),
    )
    return nearest


async def dispatch_incident(db: AsyncSession, incident: Incident) -> dict:
    """Main dispatcher: finds and assigns nearest responder + hospital, updates their status."""
    responder = await find_nearest_responder(db, incident)
    hospital = await find_nearest_hospital(db, incident)

    result = {
        "responder_id": None,
        "responder_name": None,
        "responder_distance_km": None,
        "hospital_id": None,
        "hospital_name": None,
        "hospital_distance_km": None,
    }

    if responder:
        resp_upd = await db.execute(
            update(Responder)
            .where(
                Responder.id == responder.id,
                Responder.availability == ResponderAvailability.available,
            )
            .values(availability=ResponderAvailability.dispatched)
        )
        if resp_upd.rowcount == 1:
            incident.assigned_responder_id = responder.id
            result["responder_id"] = str(responder.id)
            result["responder_name"] = responder.name
            result["responder_distance_km"] = round(
                haversine_distance_km(
                    incident.latitude, incident.longitude,
                    responder.latitude, responder.longitude
                ), 2
            )

    if hospital:
        booked = False
        if incident.severity == SeverityLevel.high and hospital.available_icu_beds > 0:
            hosp_upd = await db.execute(
                update(Hospital)
                .where(Hospital.id == hospital.id, Hospital.available_icu_beds > 0)
                .values(available_icu_beds=Hospital.available_icu_beds - 1)
            )
            booked = hosp_upd.rowcount == 1
        elif hospital.available_beds > 0:
            hosp_upd = await db.execute(
                update(Hospital)
                .where(Hospital.id == hospital.id, Hospital.available_beds > 0)
                .values(available_beds=Hospital.available_beds - 1)
            )
            booked = hosp_upd.rowcount == 1

        if booked:
            incident.assigned_hospital_id = hospital.id
            result["hospital_id"] = str(hospital.id)
            result["hospital_name"] = hospital.name
            result["hospital_distance_km"] = round(
                haversine_distance_km(
                    incident.latitude, incident.longitude,
                    hospital.latitude, hospital.longitude
                ), 2
            )

    await db.commit()
    return result