import asyncio
from typing import TypedDict
from sqlalchemy import select, delete
from app.core.database import AsyncSessionLocal, engine, Base
from app.models import User, UserRole, Hospital, Responder, Incident
from app.models.incident import SeverityLevel, IncidentStatus, IncidentType
from app.models.responder import ResponderDepartment, ResponderAvailability
from app.core.security import hash_password

DEMO_USERS = [
    {
        "name": "Aarav Sharma (Patient)",
        "email": "patient@lifelink.ai",
        "password": "password123",
        "role": UserRole.patient,
        "phone": "+919876543210",
    },
    {
        "name": "Apollo Jubilee Admin",
        "email": "hospital@lifelink.ai",
        "password": "password123",
        "role": UserRole.hospital_admin,
        "phone": "+919876543212",
    },
    {
        "name": "Super Administrator",
        "email": "admin@lifelink.ai",
        "password": "password123",
        "role": UserRole.super_admin,
        "phone": "+919876543213",
    },
]

REMOVED_DEMO_EMAILS = [
    "doctor@lifelink.ai",
    "ambulance@lifelink.ai",
    "government@lifelink.ai",
    "ngo@lifelink.ai",
    "insurance@lifelink.ai",
    "volunteer@lifelink.ai",
    "operator@lifelink.ai",
    "bloodbank@lifelink.ai",
]

DEMO_HOSPITALS = [
    {
        "name": "Apollo Hospitals Jubilee Hills",
        "address": "Road No. 72, Jubilee Hills, Hyderabad, Telangana",
        "latitude": 17.4156,
        "longitude": 78.4126,
        "contact_phone": "+914023607777",
        "total_beds": 200,
        "available_beds": 46,
        "icu_beds": 40,
        "available_icu_beds": 8,
        "total_ambulances": 12,
        "available_ambulances": 5,
        "total_doctors": 55,
    },
    {
        "name": "Yashoda Hospitals Somajiguda",
        "address": "Raj Bhavan Road, Somajiguda, Hyderabad, Telangana",
        "latitude": 17.4241,
        "longitude": 78.4581,
        "contact_phone": "+914045674567",
        "total_beds": 160,
        "available_beds": 24,
        "icu_beds": 28,
        "available_icu_beds": 4,
        "total_ambulances": 10,
        "available_ambulances": 3,
        "total_doctors": 42,
    },
    {
        "name": "KIMS Hospitals Secunderabad",
        "address": "Minister Road, Secunderabad, Hyderabad, Telangana",
        "latitude": 17.4366,
        "longitude": 78.4852,
        "contact_phone": "+914044885000",
        "total_beds": 180,
        "available_beds": 32,
        "icu_beds": 35,
        "available_icu_beds": 6,
        "total_ambulances": 9,
        "available_ambulances": 4,
        "total_doctors": 48,
    },
    {
        "name": "Osmania General Hospital",
        "address": "Afzal Gunj, Hyderabad, Telangana",
        "latitude": 17.3753,
        "longitude": 78.4744,
        "contact_phone": "+914024600146",
        "total_beds": 250,
        "available_beds": 68,
        "icu_beds": 45,
        "available_icu_beds": 12,
        "total_ambulances": 14,
        "available_ambulances": 6,
        "total_doctors": 60,
    },
    {
        "name": "AIG Hospitals Gachibowli",
        "address": "Mindspace Road, Gachibowli, Hyderabad, Telangana",
        "latitude": 17.4426,
        "longitude": 78.3665,
        "contact_phone": "+914042444222",
        "total_beds": 220,
        "available_beds": 39,
        "icu_beds": 36,
        "available_icu_beds": 5,
        "total_ambulances": 11,
        "available_ambulances": 4,
        "total_doctors": 52,
    },
    {
        "name": "CARE Hospitals Banjara Hills",
        "address": "Road No. 1, Banjara Hills, Hyderabad, Telangana",
        "latitude": 17.4121,
        "longitude": 78.4488,
        "contact_phone": "+914061656565",
        "total_beds": 140,
        "available_beds": 19,
        "icu_beds": 24,
        "available_icu_beds": 2,
        "total_ambulances": 8,
        "available_ambulances": 2,
        "total_doctors": 38,
    },
]

class DemoResponder(TypedDict):
    name: str
    department: ResponderDepartment
    latitude: float
    longitude: float
    contact_phone: str
    availability: ResponderAvailability


DEMO_RESPONDERS: list[DemoResponder] = [
    {
        "name": "Rapid Response Unit Alpha (Banjara Hills)",
        "department": ResponderDepartment.ambulance,
        "latitude": 17.4126,
        "longitude": 78.4398,
        "contact_phone": "+919988776655",
        "availability": ResponderAvailability.dispatched,
    },
    {
        "name": "108 Emergency Unit (Gachibowli)",
        "department": ResponderDepartment.ambulance,
        "latitude": 17.4401,
        "longitude": 78.3489,
        "contact_phone": "+919988776657",
        "availability": ResponderAvailability.available,
    },
    {
        "name": "Apollo ALS Ambulance-04 (Jubilee Hills)",
        "department": ResponderDepartment.ambulance,
        "latitude": 17.4285,
        "longitude": 78.4060,
        "contact_phone": "+919988776658",
        "availability": ResponderAvailability.available,
    },
    {
        "name": "KIMS Cardiac Mobile Unit (Secunderabad)",
        "department": ResponderDepartment.ambulance,
        "latitude": 17.4412,
        "longitude": 78.4982,
        "contact_phone": "+919988776659",
        "availability": ResponderAvailability.dispatched,
    },
    {
        "name": "Hyderabad Fire & Rescue Station 4 (Abids)",
        "department": ResponderDepartment.fire,
        "latitude": 17.3950,
        "longitude": 78.4867,
        "contact_phone": "+919988776656",
        "availability": ResponderAvailability.available,
    },
    {
        "name": "Madhapur Fire & Hazmat Unit",
        "department": ResponderDepartment.fire,
        "latitude": 17.4486,
        "longitude": 78.3908,
        "contact_phone": "+919988776660",
        "availability": ResponderAvailability.dispatched,
    },
    {
        "name": "Cyberabad Traffic & Patrol Unit 12",
        "department": ResponderDepartment.police,
        "latitude": 17.4310,
        "longitude": 78.3820,
        "contact_phone": "+919988776661",
        "availability": ResponderAvailability.available,
    },
]

class DemoIncident(TypedDict):
    title: str
    description: str
    address: str
    latitude: float
    longitude: float
    contact_phone: str
    incident_type: IncidentType
    severity: SeverityLevel
    status: IncidentStatus
    ai_summary: str
    ai_confidence: float


DEMO_INCIDENTS: list[DemoIncident] = [
    {
        "title": "Multi-vehicle collision near Banjara Hills Road No. 12",
        "description": "High-impact traffic collision reported near KBR Park junction. Two injured, ambulance requested.",
        "address": "Road No. 12, Banjara Hills, Hyderabad",
        "latitude": 17.4189,
        "longitude": 78.4283,
        "contact_phone": "+919848011223",
        "incident_type": IncidentType.medical,
        "severity": SeverityLevel.high,
        "status": IncidentStatus.dispatched,
        "ai_summary": "Priority-1 road trauma with multiple casualties; ALS ambulance dispatched from Banjara Hills.",
        "ai_confidence": 0.96,
    },
    {
        "title": "Cardiac emergency at Tank Bund Promenade",
        "description": "Adult male experiencing acute chest pain and shortness of breath near Hussain Sagar Tank Bund.",
        "address": "Tank Bund Road, Hussain Sagar, Hyderabad",
        "latitude": 17.4152,
        "longitude": 78.4750,
        "contact_phone": "+919849022334",
        "incident_type": IncidentType.medical,
        "severity": SeverityLevel.high,
        "status": IncidentStatus.in_progress,
        "ai_summary": "Suspected acute coronary syndrome; cardiac team alerted at Yashoda Somajiguda.",
        "ai_confidence": 0.94,
    },
    {
        "title": "Severe respiratory distress at Begumpet Metro",
        "description": "Commuter collapsed on concourse level with severe asthma attack and low oxygen saturation.",
        "address": "Begumpet Metro Station, Hyderabad",
        "latitude": 17.4375,
        "longitude": 78.4567,
        "contact_phone": "+919701033445",
        "incident_type": IncidentType.medical,
        "severity": SeverityLevel.high,
        "status": IncidentStatus.reported,
        "ai_summary": "Critical airway/respiratory emergency; immediate oxygen support and ambulance required.",
        "ai_confidence": 0.92,
    },
    {
        "title": "Commercial kitchen fire alert in Madhapur",
        "description": "Smoke and localized grease fire reported in restaurant block near HITEC City.",
        "address": "Ayyappa Society Main Rd, Madhapur, Hyderabad",
        "latitude": 17.4483,
        "longitude": 78.3915,
        "contact_phone": "+919912044556",
        "incident_type": IncidentType.fire,
        "severity": SeverityLevel.medium,
        "status": IncidentStatus.classified,
        "ai_summary": "Contained commercial fire hazard; Madhapur Fire & Hazmat unit assigned.",
        "ai_confidence": 0.89,
    },
    {
        "title": "Waterlogging and stranded vehicle in Kukatpally",
        "description": "Heavy localized drainage overflow causing two vehicles to stall near KPHB underpass.",
        "address": "KPHB Phase 1 Underpass, Kukatpally, Hyderabad",
        "latitude": 17.4948,
        "longitude": 78.3996,
        "contact_phone": "+919866055667",
        "incident_type": IncidentType.flood,
        "severity": SeverityLevel.medium,
        "status": IncidentStatus.dispatched,
        "ai_summary": "Urban flash-flooding hazard; traffic diversion and rescue unit requested.",
        "ai_confidence": 0.87,
    },
    {
        "title": "Minor cyclist fall near Gachibowli ORR",
        "description": "Cyclist sustained minor abrasions and wrist sprain near Biodiversity Park.",
        "address": "Biodiversity Junction, Gachibowli, Hyderabad",
        "latitude": 17.4294,
        "longitude": 78.3765,
        "contact_phone": "+919000066778",
        "incident_type": IncidentType.medical,
        "severity": SeverityLevel.low,
        "status": IncidentStatus.classified,
        "ai_summary": "Non-life-threatening orthopedic/abrasion injury; outpatient triage advised.",
        "ai_confidence": 0.91,
    },
    {
        "title": "Heat exhaustion case near Charminar",
        "description": "Elderly visitor treated for dehydration and dizziness; stabilized and shifted to Osmania General.",
        "address": "Charminar Road, Old City, Hyderabad",
        "latitude": 17.3616,
        "longitude": 78.4747,
        "contact_phone": "+919885077889",
        "incident_type": IncidentType.medical,
        "severity": SeverityLevel.low,
        "status": IncidentStatus.resolved,
        "ai_summary": "Heat-related syncope resolved with IV hydration at Osmania General Hospital.",
        "ai_confidence": 0.95,
    },
]

OLD_BENGALURU_HOSPITALS = [
    "Apollo Trauma & Emergency Center",
    "Fortis Multi-Specialty Hospital",
]
OLD_BENGALURU_RESPONDERS = [
    "Rapid Response Unit Alpha",
    "City Fire & Rescue Station 4",
]


async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        # Clean up old Bengaluru demo data and Bengaluru test incidents
        await session.execute(
            delete(Hospital).where(Hospital.name.in_(OLD_BENGALURU_HOSPITALS))
        )
        await session.execute(
            delete(Responder).where(Responder.name.in_(OLD_BENGALURU_RESPONDERS))
        )
        await session.execute(
            delete(Incident).where(
                Incident.latitude.between(12.8, 13.1),
                Incident.longitude.between(77.4, 77.8),
            )
        )

        # Remove extra demo roles so only patient, hospital_admin, and super_admin remain
        await session.execute(
            delete(User).where(User.email.in_(REMOVED_DEMO_EMAILS))
        )

        # Seed users (patient, hospital_admin, super_admin)
        patient_user = None
        for u_data in DEMO_USERS:
            stmt = select(User).where(User.email == u_data["email"])
            res = await session.execute(stmt)
            existing = res.scalar_one_or_none()
            if not existing:
                user = User(
                    name=u_data["name"],
                    email=u_data["email"],
                    hashed_password=hash_password(u_data["password"]),
                    role=u_data["role"],
                    phone=u_data["phone"],
                    is_active=True,
                    mfa_enabled=False,
                )
                session.add(user)
                await session.flush()
                role_display = getattr(u_data["role"], "value", u_data["role"])
                print(f"Created demo user: {u_data['email']} ({role_display})")
                if u_data["role"] == UserRole.patient:
                    patient_user = user
            else:
                if u_data["role"] == UserRole.patient:
                    patient_user = existing

        # Seed Hyderabad hospitals
        hospitals_by_name: dict[str, Hospital] = {}
        for h_data in DEMO_HOSPITALS:
            stmt = select(Hospital).where(Hospital.name == h_data["name"])
            res = await session.execute(stmt)
            hosp = res.scalar_one_or_none()
            if not hosp:
                hosp = Hospital(**h_data)
                session.add(hosp)
                await session.flush()
                print(f"Created hospital: {h_data['name']}")
            # pyrefly: ignore[unsupported-operation]
            hospitals_by_name[h_data["name"]] = hosp

        # Seed Hyderabad responders
        responders_by_name: dict[str, Responder] = {}
        for r_data in DEMO_RESPONDERS:
            stmt = select(Responder).where(Responder.name == r_data["name"])
            res = await session.execute(stmt)
            resp = res.scalar_one_or_none()
            if not resp:
                resp = Responder(**r_data)
                session.add(resp)
                await session.flush()
                print(f"Created responder: {r_data['name']}")
            responders_by_name[r_data["name"]] = resp

        assignment_map = {
            "Multi-vehicle collision near Banjara Hills Road No. 12": (
                "Apollo Hospitals Jubilee Hills",
                "Rapid Response Unit Alpha (Banjara Hills)",
            ),
            "Cardiac emergency at Tank Bund Promenade": (
                "Yashoda Hospitals Somajiguda",
                "KIMS Cardiac Mobile Unit (Secunderabad)",
            ),
            "Waterlogging and stranded vehicle in Kukatpally": (
                "AIG Hospitals Gachibowli",
                "Madhapur Fire & Hazmat Unit",
            ),
        }

        # Seed Hyderabad incidents (update existing if missing address/phone/assignments, or insert)
        if patient_user:
            for inc_data in DEMO_INCIDENTS:
                stmt = select(Incident).where(Incident.title == inc_data["title"])
                res = await session.execute(stmt)
                existing_inc = res.scalar_one_or_none()
                hosp_name, resp_name = assignment_map.get(inc_data["title"], (None, None))
                assigned_hosp = hospitals_by_name.get(hosp_name) if hosp_name else None
                assigned_resp = responders_by_name.get(resp_name) if resp_name else None

                if not existing_inc:
                    inc = Incident(
                        **inc_data,
                        reported_by=patient_user.id,
                        assigned_hospital_id=assigned_hosp.id if assigned_hosp else None,
                        assigned_responder_id=assigned_resp.id if assigned_resp else None,
                    )
                    session.add(inc)
                    print(f"Created incident: {inc_data['title']}")
                else:
                    existing_inc.address = inc_data["address"]
                    existing_inc.contact_phone = inc_data["contact_phone"]
                    existing_inc.ai_summary = inc_data["ai_summary"]
                    existing_inc.ai_confidence = inc_data["ai_confidence"]
                    if assigned_hosp and not existing_inc.assigned_hospital_id:
                        existing_inc.assigned_hospital_id = assigned_hosp.id
                    if assigned_resp and not existing_inc.assigned_responder_id:
                        existing_inc.assigned_responder_id = assigned_resp.id

        await session.commit()


if __name__ == "__main__":
    asyncio.run(seed())
