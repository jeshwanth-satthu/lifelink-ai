from datetime import datetime, timedelta, timezone
from passlib.context import CryptContext
from jose import jwt, JWTError

from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
import secrets
import hashlib


def generate_device_token() -> str:
    """Opaque random token given to the browser/client, never stored raw."""
    return secrets.token_urlsafe(32)


def hash_device_token(token: str) -> str:
    """Deterministic hash for DB lookup. sha256 is fine here since the token
    itself is high-entropy random, unlike passwords which need per-user salting."""
    return hashlib.sha256(token.encode()).hexdigest()

def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    to_encode["type"] = "access"
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=settings.access_token_expire_minutes
    )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def create_mfa_token(user_id: str) -> str:
    """Short-lived token proving password was correct, but MFA not yet verified.
    Cannot be used to access protected routes."""
    to_encode = {"sub": user_id, "type": "mfa_pending"}
    expire = datetime.now(timezone.utc) + timedelta(minutes=5)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def decode_access_token(token: str) -> dict | None:
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
        return payload
    except JWTError:
        return None
    import secrets
import hashlib


def generate_device_token() -> str:
    return secrets.token_urlsafe(32)


def hash_device_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()