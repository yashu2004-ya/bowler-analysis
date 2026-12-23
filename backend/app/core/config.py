import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "PaceGuard"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Paths
    BASE_DIR: str = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../"))
    UPLOADS_DIR: str = os.path.join(BASE_DIR, "uploads")
    OUTPUTS_DIR: str = os.path.join(BASE_DIR, "outputs")
    REPORTS_DIR: str = os.path.join(BASE_DIR, "reports")
    DATA_DIR: str = os.path.join(BASE_DIR, "data")
    DB_PATH: str = os.path.join(DATA_DIR, "paceguard.db")
    
    # Gemini AI
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    
    # Limits
    MAX_UPLOAD_SIZE_MB: int = 150
    MAX_VIDEO_DURATION_SEC: int = 60

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()

# Ensure directories exist
for p in [settings.UPLOADS_DIR, settings.OUTPUTS_DIR, settings.REPORTS_DIR, settings.DATA_DIR]:
    os.makedirs(p, exist_ok=True)
