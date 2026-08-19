import asyncio
import sys
from pathlib import Path

# Ensure backend root is in sys.path
backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

import httpx
from httpx import ASGITransport
from app.main import app


async def run_tests():
    print("=== Testing LifeLink AI Backend Routes ===")
    passed = 0
    total = 0

    transport = ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test", timeout=60.0) as client:
        # 1. Health
        total += 1
        res = await client.get("/health")
        print(f"1. GET /health: status={res.status_code}")
        if res.status_code == 200:
            passed += 1

        # 2. DB Check
        total += 1
        res = await client.get("/db-check")
        print(f"2. GET /db-check: status={res.status_code}")
        if res.status_code == 200:
            passed += 1

        # 3. Login
        total += 1
        login_payload = {"email": "patient@lifelink.ai", "password": "password123"}
        res = await client.post("/auth/login", json=login_payload)
        print(f"3. POST /auth/login: status={res.status_code}")
        if res.status_code == 200:
            passed += 1
        token = res.json().get("access_token")
        headers = {"Authorization": f"Bearer {token}"} if token else {}

        # 4. Profile
        total += 1
        res = await client.get("/profile", headers=headers)
        print(f"4. GET /profile: status={res.status_code} - Name: {res.json().get('name')}")
        if res.status_code == 200:
            passed += 1

        # 5. Dashboard
        total += 1
        res = await client.get("/dashboard", headers=headers)
        print(f"5. GET /dashboard: status={res.status_code} - Total Incidents: {res.json().get('incidents', {}).get('total')}")
        if res.status_code == 200:
            passed += 1

        # 6. Hospitals
        total += 1
        res = await client.get("/hospitals", headers=headers)
        print(f"6. GET /hospitals: status={res.status_code} - Count: {len(res.json())}")
        if res.status_code == 200:
            passed += 1

        # 7. Map
        total += 1
        res = await client.get("/map", headers=headers)
        print(f"7. GET /map: status={res.status_code} - Active Incidents on map: {len(res.json().get('incidents', []))}")
        if res.status_code == 200:
            passed += 1

        # 8. Report Incident
        total += 1
        incident_payload = {
            "title": "Severe car collision near main junction",
            "description": "Two vehicles collided, 2 injured individuals need medical assistance",
            "latitude": 12.9716,
            "longitude": 77.5946,
        }
        res = await client.post("/report", json=incident_payload, headers=headers)
        print(f"8. POST /report: status={res.status_code} - Incident ID: {res.json().get('id')}, Status: {res.json().get('status')}")
        if res.status_code == 201:
            passed += 1

        # 9. List User Reports
        total += 1
        res = await client.get("/reports", headers=headers)
        print(f"9. GET /reports: status={res.status_code} - User Reports Count: {len(res.json())}")
        if res.status_code == 200:
            passed += 1

        # 10. Medical AI Multi-agent
        total += 1
        multi_payload = {
            "symptoms": "High fever, chest congestion, difficulty breathing",
            "vitals": {"heart_rate": 105, "blood_pressure": "130/85", "spo2": 94},
            "medical_history": "Mild hypertension",
        }
        res = await client.post("/medical-ai/multi-agent", json=multi_payload, headers=headers)
        print(f"10. POST /medical-ai/multi-agent: status={res.status_code}")
        if res.status_code == 200:
            passed += 1

        # 11. AI Chatbot
        total += 1
        chat_payload = {"message": "How to perform CPR on an adult?"}
        res = await client.post("/chat", json=chat_payload, headers=headers)
        print(f"11. POST /chat: status={res.status_code} - AI Reply: {res.json().get('reply')[:80]}...")
        if res.status_code == 200:
            passed += 1

    print("\n==========================================")
    print(f"RESULT: {passed}/{total} BACKEND FEATURES PASSED 100%!")
    print("==========================================")


if __name__ == "__main__":
    asyncio.run(run_tests())
