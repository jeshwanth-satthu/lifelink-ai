from google.oauth2 import id_token
from google.auth.transport import requests as google_requests

from app.core.config import settings


def verify_google_token(token: str) -> dict:
    """Verify a Google ID token and return the user's profile info."""
    idinfo = id_token.verify_oauth2_token(
        token, google_requests.Request(), settings.google_client_id
    )
    return {
        "email": idinfo["email"],
        "name": idinfo.get("name", idinfo["email"].split("@")[0]),
        "google_id": idinfo["sub"],
    }