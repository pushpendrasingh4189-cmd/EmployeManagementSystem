import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Employee Management System"
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./ems.db")
    jwt_secret: str = os.getenv("JWT_SECRET", "super-secret-key")
    jwt_refresh_secret: str = os.getenv("JWT_REFRESH_SECRET", "refresh-secret-key")
    access_token_expire_minutes: int = 60
    refresh_token_expire_days: int = 7

    class Config:
        env_file = ".env"


settings = Settings()
