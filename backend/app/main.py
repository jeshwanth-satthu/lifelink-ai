from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.config import settings

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.routes import (
    auth,
    incidents,
    hospitals,
    responders,
    dashboard,
    map,
    chat,
    image_analysis,
    medical_ai,
)

app = FastAPI(title="LifeLink AI")

if settings.frontend_url == "*":
    cors_origins = ["*"]
else:
    cors_origins = list({
        *[o.strip() for o in settings.frontend_url.split(",") if o.strip()],
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    })

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=settings.frontend_url != "*",
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(incidents.router)
app.include_router(hospitals.router)
app.include_router(responders.router)
app.include_router(dashboard.router)
app.include_router(map.router)
app.include_router(chat.router)
app.include_router(image_analysis.router)
app.include_router(medical_ai.router)


@app.get("/")
def root():
    return {"status": "LifeLink AI backend running"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/db-check")
async def db_check(db: AsyncSession = Depends(get_db)):
    result = await db.execute(text("SELECT 1"))
    return {"db": "connected", "result": result.scalar()}


@app.get("/profile")
async def profile(current_user: User = Depends(get_current_user)):
    return {
        "id": str(current_user.id),
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role.value,
        "phone": current_user.phone,
    }