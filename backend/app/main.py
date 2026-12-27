from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import auth, form_checks, passport, readiness, scout, sessions
from app.core.config import settings
from app.db.database import IS_SQLITE, init_db


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="KinetiQ API",
    description=(
        "AI Biomechanics, Session Load & Athlete Passport for Track Sports "
        "(SpiritX 2.0 — Team BackTrack)"
    ),
    version="0.2.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "ok",
        "service": "kinetiq-api",
        "database_mode": "sqlite" if IS_SQLITE else "postgresql",
    }


app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(form_checks.router, prefix="/api/form-checks", tags=["Form Check"])
app.include_router(sessions.router, prefix="/api/sessions", tags=["Squad Sessions"])
app.include_router(readiness.router, prefix="/api/readiness", tags=["Readiness Dashboard"])
app.include_router(passport.router, prefix="/api/passport", tags=["Athlete Passport"])
app.include_router(scout.router, prefix="/api/scout", tags=["Scout Discovery"])
