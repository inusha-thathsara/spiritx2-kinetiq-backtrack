"""Re-export shim pointing to app.db.database (canonical module)."""
from app.db.database import Base, DATABASE_URL, IS_SQLITE, SessionLocal, engine, get_db, init_db

__all__ = ["Base", "DATABASE_URL", "IS_SQLITE", "SessionLocal", "engine", "get_db", "init_db"]
