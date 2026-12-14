import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.deps import get_current_user, require_role
from app.models.user import User
from app.models.responder import Responder
from app.schemas.responder import ResponderCreate, ResponderUpdate, ResponderResponse

router = APIRouter(prefix="/responders", tags=["responders"])


@router.post("", response_model=ResponderResponse, status_code=status.HTTP_201_CREATED)
async def create_responder(
    payload: ResponderCreate,
    current_user: User = Depends(require_role("super_admin")),
    db: AsyncSession = Depends(get_db),
):
    responder = Responder(**payload.model_dump())
    db.add(responder)
    await db.commit()
    await db.refresh(responder)
    return ResponderResponse.model_validate(responder)


@router.get("", response_model=list[ResponderResponse])
async def list_responders(
    current_user: User = Depends(
        require_role("super_admin", "hospital_admin", "doctor", "ambulance_driver")
    ),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Responder).order_by(Responder.name))
    responders = result.scalars().all()
    return [ResponderResponse.model_validate(r) for r in responders]


@router.get("/{responder_id}", response_model=ResponderResponse)
async def get_responder(
    responder_id: uuid.UUID,
    current_user: User = Depends(
        require_role("super_admin", "hospital_admin", "doctor", "ambulance_driver")
    ),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Responder).where(Responder.id == responder_id))
    responder = result.scalar_one_or_none()
    if responder is None:
        raise HTTPException(status_code=404, detail="Responder not found")
    return ResponderResponse.model_validate(responder)


@router.patch("/{responder_id}", response_model=ResponderResponse)
async def update_responder(
    responder_id: uuid.UUID,
    payload: ResponderUpdate,
    current_user: User = Depends(require_role("super_admin")),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Responder).where(Responder.id == responder_id))
    responder = result.scalar_one_or_none()
    if responder is None:
        raise HTTPException(status_code=404, detail="Responder not found")

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(responder, field, value)

    await db.commit()
    await db.refresh(responder)
    return ResponderResponse.model_validate(responder)


@router.delete("/{responder_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_responder(
    responder_id: uuid.UUID,
    current_user: User = Depends(require_role("super_admin")),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Responder).where(Responder.id == responder_id))
    responder = result.scalar_one_or_none()
    if responder is None:
        raise HTTPException(status_code=404, detail="Responder not found")

    await db.delete(responder)
    await db.commit()