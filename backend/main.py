import logging
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from api.routes import auth, carbon, tokens, marketplace, upload
from core.database import init_db
from core.config import settings

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="CarbonChain API",
    description="Decentralized Carbon Credit & Trading Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(upload.router, prefix="/api/upload", tags=["Upload"])
app.include_router(carbon.router, prefix="/api/carbon", tags=["Carbon Analysis"])
app.include_router(tokens.router, prefix="/api/tokens", tags=["Tokens"])
app.include_router(marketplace.router, prefix="/api/marketplace", tags=["Marketplace"])


@app.on_event("startup")
async def startup():
    logger.info("Starting CarbonChain API...")
    init_db()
    logger.info("Database initialized.")


@app.get("/")
def root():
    return {"message": "CarbonChain API is running", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "healthy"}
