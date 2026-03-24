from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    APP_NAME: str = "CarbonChain"
    SECRET_KEY: str = "carbonchain-super-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    DATABASE_URL: str = "sqlite:///./carbonchain.db"
    UPLOAD_DIR: str = "uploads"

    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

    # Carbon conversion factors
    ELECTRICITY_CO2_PER_KWH: float = 0.82  # kg CO2 per kWh (India avg)
    BASELINE_MONTHLY_KWH: float = 300.0    # baseline usage
    TOKEN_PER_KWH_SAVED: float = 0.5       # tokens per kWh below baseline

    class Config:
        env_file = ".env"


settings = Settings()
