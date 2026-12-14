from uuid import UUID
from pydantic import BaseModel, EmailStr
from app.models.user import UserRole


class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: UserRole = UserRole.patient
    phone: str | None = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    device_token: str | None = None


class GoogleAuthRequest(BaseModel):
    token: str


class UserResponse(BaseModel):
    id: UUID | str
    name: str
    email: str
    role: UserRole
    phone: str | None = None

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
    device_token: str | None = None


class LoginResponse(BaseModel):
    access_token: str | None = None
    token_type: str = "bearer"
    user: UserResponse | None = None
    mfa_required: bool = False
    mfa_token: str | None = None
    device_token: str | None = None


class MFASetupResponse(BaseModel):
    otpauth_url: str
    secret: str


class MFAVerifySetupRequest(BaseModel):
    code: str


class MFALoginRequest(BaseModel):
    mfa_token: str
    code: str
    trust_device: bool = False


class MFADisableRequest(BaseModel):
    code: str