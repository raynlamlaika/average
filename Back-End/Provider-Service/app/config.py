from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# Resolve from this file so the root .env is found regardless of the
# directory used to launch Uvicorn.
ROOT_ENV_FILE = Path(__file__).resolve().parents[3] / ".env"

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=ROOT_ENV_FILE,
        env_prefix="PROVIDER_",
        extra="ignore",
    )
    app_name: str = "provider-service"
    frontend_url: str = "http://localhost:5173"
    database_url: str = "postgresql+psycopg://average_provider:rayane@localhost:5433/average_provider"

settings = Settings()
