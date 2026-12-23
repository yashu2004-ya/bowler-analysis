import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.core.config import settings
from app.api.routes import router as api_router
from app.services.database_service import init_db

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="PaceGuard AI-Powered Cricket Bowling Analysis API"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static directories
app.mount("/api/v1/uploads", StaticFiles(directory=settings.UPLOADS_DIR), name="uploads")
app.mount("/api/v1/outputs", StaticFiles(directory=settings.OUTPUTS_DIR), name="outputs")
app.mount("/api/v1/reports", StaticFiles(directory=settings.REPORTS_DIR), name="reports")

# Include API Router
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.on_event("startup")
async def startup_event():
    init_db()

@app.get("/")
def root():
    return {
        "product": "PaceGuard",
        "tagline": "Bowl Better. Stay Strong.",
        "status": "online",
        "version": settings.VERSION
    }
