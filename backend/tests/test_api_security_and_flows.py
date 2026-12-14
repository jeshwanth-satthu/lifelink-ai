import pytest
import pytest_asyncio
from unittest.mock import AsyncMock, patch
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.core.database import Base, get_db
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.models.hospital import Hospital
from app.models.responder import Responder, ResponderDepartment, ResponderAvailability
from app.models.incident import Incident, IncidentStatus, IncidentType, SeverityLevel


@pytest_asyncio.fixture
async def db_session():
    engine = create_async_engine(
        "sqlite+aiosqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    SessionLocal = async_sessionmaker(engine, expire_on_commit=False)

    async def override_get_db():
        async with SessionLocal() as session:
            yield session

    app.dependency_overrides[get_db] = override_get_db
    async with SessionLocal() as session:
        yield session
    app.dependency_overrides.clear()
    await engine.dispose()


@pytest_asyncio.fixture
async def client(db_session):
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


@pytest.mark.asyncio
async def test_register_forces_patient_role(client: AsyncClient):
    res = await client.post(
        "/auth/register",
        json={
            "name": "Attacker",
            "email": "attacker@example.com",
            "password": "password123",
            "role": "super_admin",
        },
    )
    assert res.status_code == 201
    data = res.json()
    assert data["user"]["role"] == "patient"


@pytest.mark.asyncio
async def test_login_enforces_mfa_when_enabled(client: AsyncClient, db_session):
    user = User(
        name="MFA User",
        email="mfa@example.com",
        hashed_password=hash_password("password123"),
        role=UserRole.patient,
        mfa_enabled=True,
        mfa_secret="JBSWY3DPEHPK3PXP",
    )
    db_session.add(user)
    await db_session.commit()

    res = await client.post(
        "/auth/login",
        json={"email": "mfa@example.com", "password": "password123"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["mfa_required"] is True
    assert body["access_token"] is None
    assert body["mfa_token"]


@pytest.mark.asyncio
async def test_protected_routes_require_auth(client: AsyncClient):
    for method, path, kwargs in [
        ("get", "/map", {}),
        ("get", "/hospitals", {}),
        ("get", "/responders", {}),
        ("get", "/dashboard", {}),
        ("post", "/medical-ai/multi-agent", {"json": {"symptoms": "fever"}}),
    ]:
        res = await getattr(client, method)(path, **kwargs)
        assert res.status_code in (401, 403), f"{method.upper()} {path} returned {res.status_code}"


@pytest.mark.asyncio
async def test_patient_cannot_access_admin_endpoints(client: AsyncClient):
    reg = await client.post(
        "/auth/register",
        json={
            "name": "Citizen",
            "email": "citizen@example.com",
            "password": "password123",
        },
    )
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    dash_res = await client.get("/dashboard", headers=headers)
    assert dash_res.status_code == 403

    resp_res = await client.get("/responders", headers=headers)
    assert resp_res.status_code == 403

    hosp_res = await client.post(
        "/hospitals",
        headers=headers,
        json={"name": "Fake Hospital", "latitude": 17.4, "longitude": 78.4},
    )
    assert hosp_res.status_code == 403


@pytest.mark.asyncio
async def test_hospital_admin_assign_doctor_and_atomic_dispatch(client: AsyncClient, db_session):
    hosp_admin = User(
        name="Hospital Admin",
        email="hosp@example.com",
        hashed_password=hash_password("password123"),
        role=UserRole.hospital_admin,
    )
    patient = User(
        name="Patient",
        email="pat@example.com",
        hashed_password=hash_password("password123"),
        role=UserRole.patient,
    )
    hospital = Hospital(
        name="Apollo Hyderabad",
        address="Jubilee Hills, Hyderabad",
        latitude=17.4156,
        longitude=78.4126,
        total_beds=10,
        available_beds=10,
        icu_beds=2,
        available_icu_beds=1,
        total_ambulances=2,
        available_ambulances=2,
        total_doctors=5,
    )
    responder = Responder(
        name="Unit Alpha",
        department=ResponderDepartment.ambulance,
        latitude=17.4126,
        longitude=78.4398,
        availability=ResponderAvailability.available,
    )
    db_session.add_all([hosp_admin, patient, hospital, responder])
    await db_session.commit()

    pat_login = await client.post(
        "/auth/login", json={"email": "pat@example.com", "password": "password123"}
    )
    pat_token = pat_login.json()["access_token"]

    with patch(
        "app.routes.incidents.classify_incident",
        new=AsyncMock(
            return_value={
                "incident_type": IncidentType.medical,
                "severity": SeverityLevel.high,
                "ai_summary": "Cardiac arrest",
                "ai_confidence": 0.95,
            }
        ),
    ), patch("app.routes.incidents.reverse_geocode", new=AsyncMock(return_value="Hyderabad")):
        rep = await client.post(
            "/report",
            headers={"Authorization": f"Bearer {pat_token}"},
            json={
                "title": "Cardiac emergency",
                "description": "Patient experiencing severe chest pain in Jubilee Hills",
                "latitude": 17.416,
                "longitude": 78.413,
            },
        )
    assert rep.status_code == 201
    inc_data = rep.json()
    assert inc_data["status"] == IncidentStatus.dispatched.value
    assert inc_data["assigned_hospital_id"] == str(hospital.id)
    assert inc_data["assigned_responder_id"] == str(responder.id)

    admin_login = await client.post(
        "/auth/login", json={"email": "hosp@example.com", "password": "password123"}
    )
    admin_token = admin_login.json()["access_token"]
    assign_res = await client.patch(
        f"/reports/{inc_data['id']}/assign",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"attending_doctor": "Dr. Priya Reddy (Emergency Trauma)"},
    )
    assert assign_res.status_code == 200
    assert assign_res.json()["attending_doctor"] == "Dr. Priya Reddy (Emergency Trauma)"
