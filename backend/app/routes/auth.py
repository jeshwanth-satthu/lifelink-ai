import secrets
import uuid
from datetime import datetime, timedelta, timezone
import pyotp
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_mfa_token,
    decode_access_token,
    generate_device_token,
    hash_device_token,
)
from app.models.user import User, UserRole
from app.models.trusted_device import TrustedDevice
from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    TokenResponse,
    UserResponse,
    GoogleAuthRequest,
    MFASetupResponse,
    MFAVerifySetupRequest,
    MFALoginRequest,
    MFADisableRequest,
    LoginResponse,
)
from app.services.google_auth import verify_google_token

router = APIRouter(prefix="/auth", tags=["auth"])

DEVICE_TRUST_DAYS = 30


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: RegisterRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == payload.email))
    existing_user = result.scalar_one_or_none()

    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = User(
        name=payload.name,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        role=UserRole.patient,
        phone=payload.phone,
    )

    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    token = create_access_token({"sub": str(new_user.id), "role": new_user.role.value})
    user_resp = UserResponse.model_validate(new_user)
    return TokenResponse(access_token=token, user=user_resp)


async def _check_trusted_device(db: AsyncSession, user_id: uuid.UUID, device_token: str) -> bool:
    """Returns True if the given raw device token is a valid, unexpired trust
    record for this user. Updates last_used_at on success."""
    token_hash = hash_device_token(device_token)
    result = await db.execute(
        select(TrustedDevice).where(
            TrustedDevice.token_hash == token_hash,
            TrustedDevice.user_id == user_id,
        )
    )
    record = result.scalar_one_or_none()

    if record is None:
        return False

    if record.expires_at < datetime.now(timezone.utc):
        return False

    record.last_used_at = datetime.now(timezone.utc)
    await db.commit()
    return True


@router.post("/login", response_model=LoginResponse)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == payload.email))
    user = result.scalar_one_or_none()

    if not user or not verify_password(payload.password, str(user.hashed_password)):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is deactivated")

    if user.mfa_enabled:
        is_trusted = (
            bool(payload.device_token)
            and await _check_trusted_device(db, user.id, payload.device_token or "")
        )
        if not is_trusted:
            mfa_token = create_mfa_token(str(user.id))
            return LoginResponse(mfa_required=True, mfa_token=mfa_token)

    token = create_access_token({"sub": str(user.id), "role": user.role.value})
    user_resp = UserResponse.model_validate(user)
    return LoginResponse(access_token=token, user=user_resp)


@router.post("/google", response_model=LoginResponse)
async def google_login(payload: GoogleAuthRequest, db: AsyncSession = Depends(get_db)):
    try:
        google_data = verify_google_token(payload.token)
    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid Google token")

    result = await db.execute(select(User).where(User.email == google_data["email"]))
    user = result.scalar_one_or_none()

    if user is None:
        user = User(
            name=google_data["name"],
            email=google_data["email"],
            hashed_password=hash_password(secrets.token_urlsafe(32)),
            role=UserRole.patient,
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is deactivated")

    if user.mfa_enabled:
        mfa_token = create_mfa_token(str(user.id))
        return LoginResponse(mfa_required=True, mfa_token=mfa_token)

    token = create_access_token({"sub": str(user.id), "role": user.role.value})
    user_resp = UserResponse.model_validate(user)
    return LoginResponse(access_token=token, user=user_resp)


@router.post("/mfa/setup", response_model=MFASetupResponse)
async def mfa_setup(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    secret = pyotp.random_base32()
    current_user.mfa_secret = secret
    await db.commit()

    otpauth_url = pyotp.totp.TOTP(secret).provisioning_uri(
        name=str(current_user.email), issuer_name="LifeLink AI"
    )
    return MFASetupResponse(otpauth_url=otpauth_url, secret=secret)


@router.post("/mfa/verify-setup")
async def mfa_verify_setup(
    payload: MFAVerifySetupRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if not current_user.mfa_secret:
        raise HTTPException(status_code=400, detail="MFA setup not initiated")

    totp = pyotp.TOTP(str(current_user.mfa_secret))
    if not totp.verify(payload.code, valid_window=1):
        raise HTTPException(status_code=400, detail="Invalid code")

    current_user.mfa_enabled = True
    await db.commit()
    return {"detail": "MFA enabled successfully"}


@router.post("/mfa/verify-login", response_model=TokenResponse)
async def mfa_verify_login(payload: MFALoginRequest, db: AsyncSession = Depends(get_db)):
    token_payload = decode_access_token(payload.mfa_token)
    if token_payload is None or token_payload.get("type") != "mfa_pending":
        raise HTTPException(status_code=401, detail="Invalid or expired MFA session")

    user_id = token_payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token payload")

    result = await db.execute(select(User).where(User.id == uuid.UUID(user_id)))
    user = result.scalar_one_or_none()

    if user is None or not user.mfa_enabled or not user.mfa_secret:
        raise HTTPException(status_code=401, detail="MFA not configured for this account")

    totp = pyotp.TOTP(str(user.mfa_secret))
    if not totp.verify(payload.code, valid_window=1):
        raise HTTPException(status_code=401, detail="Invalid authentication code")

    access_token = create_access_token({"sub": str(user.id), "role": user.role.value})

    device_token_to_return = None
    if payload.trust_device:
        raw_token = generate_device_token()
        trusted = TrustedDevice(
            user_id=user.id,
            token_hash=hash_device_token(raw_token),
            expires_at=datetime.now(timezone.utc) + timedelta(days=DEVICE_TRUST_DAYS),
        )
        db.add(trusted)
        await db.commit()
        device_token_to_return = raw_token

    user_resp = UserResponse.model_validate(user)
    return TokenResponse(
        access_token=access_token,
        user=user_resp,
        device_token=device_token_to_return,
    )


@router.post("/mfa/disable")
async def mfa_disable(
    payload: MFADisableRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if not current_user.mfa_enabled or not current_user.mfa_secret:
        raise HTTPException(status_code=400, detail="MFA is not enabled")

    totp = pyotp.TOTP(str(current_user.mfa_secret))
    if not totp.verify(payload.code, valid_window=1):
        raise HTTPException(status_code=401, detail="Invalid authentication code")

    current_user.mfa_enabled = False
    current_user.mfa_secret = None
    await db.commit()
    return {"detail": "MFA disabled successfully"}