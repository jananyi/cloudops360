from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    APP_NAME: str = "CloudOps360"
    API_V1_PREFIX: str = "/api/v1"

    # "demo" = seeded mock data, no Azure calls. "azure" = live Azure SDK calls.
    CLOUDOPS360_MODE: str = "demo"

    DATABASE_URL: str = "postgresql+psycopg2://cloudops:cloudops@postgres:5432/cloudops360"

    AZURE_SUBSCRIPTION_ID: str | None = None
    AZURE_TENANT_ID: str | None = None
    AZURE_CLIENT_ID: str | None = None
    AZURE_CLIENT_SECRET: str | None = None

    AI_API_KEY: str | None = None
    AI_MODEL: str = "claude-sonnet-4-6"

    CORS_ORIGINS: list[str] = ["http://localhost:3000"]

    @property
    def is_demo(self) -> bool:
        return self.CLOUDOPS360_MODE.lower() != "azure"


@lru_cache
def get_settings() -> Settings:
    return Settings()
