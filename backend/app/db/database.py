"""
Owner: Madhura Ravishan (feat/backend-core)
SQLAlchemy engine & SessionLocal supporting PostgreSQL (Supabase)
with automatic SQLite fallback for local/offline demos.
"""
from collections.abc import Generator
import logging

from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import settings

logger = logging.getLogger(__name__)

DATABASE_URL = settings.effective_database_url
IS_SQLITE = settings.is_sqlite

if IS_SQLITE:
    logger.info("DATABASE_URL not configured — using local SQLite fallback: %s", DATABASE_URL)
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False},
        future=True,
    )

    @event.listens_for(engine, "connect")
    def _set_sqlite_pragma(dbapi_connection, connection_record) -> None:
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()
else:
    engine = create_engine(
        DATABASE_URL,
        pool_pre_ping=True,
        pool_size=5,
        max_overflow=10,
        future=True,
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)


class Base(DeclarativeBase):
    pass


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    # Ensure all models are imported so metadata is populated.
    from app.db import models  # noqa: F401

    Base.metadata.create_all(bind=engine)
