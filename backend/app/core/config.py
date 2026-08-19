from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str
    direct_url: str
    jwt_secret: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    gemini_api_key: str
    frontend_url: str = "*"
    google_client_id: str = ""

    class Config:
        env_file = ".env"


settings = Settings()