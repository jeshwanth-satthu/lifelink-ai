import asyncio
from sqlalchemy import select
from app.core.database import AsyncSessionLocal, engine, Base
from app.models import User, UserRole, Hospital, Responder
from app.models.responder import ResponderDepartment, ResponderAvailability
from app.core.security import hash_password

DEMO_USERS = [
    {
        "name": "Patient User",
        "email": "patient@lifelink.ai",
        "password": "password123",
        "role": UserRole.patient,
        "phone": "+919876543210",
    },
    {
        "name": "Dr. Sarah Jenkins",
        "email": "doctor@lifelink.ai",
        "password": "password123",
        "role": UserRole.doctor,
        "phone": "+919876543211",
    },
    {
        "name": "Apollo Emergency Admin",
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

DEMO_HOSPITALS = [
    {
        "name": "Apollo Trauma & Emergency Center",
        "address": "Bannerghatta Road, Bengaluru",
        "latitude": 12.8942,
        "longitude": 77.5984,
        "contact_phone": "+918026300000",
        "total_beds": 150,
        "available_beds": 42,
        "icu_beds": 30,
        "available_icu_beds": 6,
        "total_ambulances": 10,
        "available_ambulances": 4,
        "total_doctors": 45,
    },
    {
        "name": "Fortis Multi-Specialty Hospital",
        "address": "Cunningham Road, Bengaluru",
        "latitude": 12.9866,
        "longitude": 77.5963,
        "contact_phone": "+918041994444",
        "total_beds": 120,
        "available_beds": 18,
        "icu_beds": 20,
        "available_icu_beds": 2,
        "total_ambulances": 8,
        "available_ambulances": 1,
        "total_doctors": 35,
    },
]

DEMO_RESPONDERS = [
    {
        "name": "Rapid Response Unit Alpha",
        "department": ResponderDepartment.ambulance,
        "latitude": 12.9716,
        "longitude": 77.5946,
        "contact_phone": "+919988776655",
        "availability": ResponderAvailability.available,
    },
    {
        "name": "City Fire & Rescue Station 4",
        "department": ResponderDepartment.fire,
        "latitude": 12.9615,
        "longitude": 77.5852,
        "contact_phone": "+919988776656",
        "availability": ResponderAvailability.available,
    },
]

async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        # Seed users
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
                role_display = getattr(u_data["role"], "value", u_data["role"])
                print(f"Created demo user: {u_data['email']} ({role_display})")

        # Seed hospitals
        for h_data in DEMO_HOSPITALS:
            stmt = select(Hospital).where(Hospital.name == h_data["name"])
            res = await session.execute(stmt)
            if not res.scalar_one_or_none():
                hosp = Hospital(**h_data)
                session.add(hosp)
                print(f"Created hospital: {h_data['name']}")

        # Seed responders
        for r_data in DEMO_RESPONDERS:
            stmt = select(Responder).where(Responder.name == r_data["name"])
            res = await session.execute(stmt)
            if not res.scalar_one_or_none():
                resp = Responder(**r_data)
                session.add(resp)
                print(f"Created responder: {r_data['name']}")

        await session.commit()

if __name__ == "__main__":
    asyncio.run(seed())
