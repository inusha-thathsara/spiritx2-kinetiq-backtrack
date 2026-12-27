"""Re-export shim pointing to app.db.models (canonical module)."""
from app.db.models import (
    Achievement,
    AchievementStatus,
    AthleteProfile,
    FormCheck,
    MovementType,
    SessionAttendance,
    Shortlist,
    SquadSession,
    TrustTag,
    User,
    UserRole,
    VisibilityLevel,
)

__all__ = [
    "Achievement",
    "AchievementStatus",
    "AthleteProfile",
    "FormCheck",
    "MovementType",
    "SessionAttendance",
    "Shortlist",
    "SquadSession",
    "TrustTag",
    "User",
    "UserRole",
    "VisibilityLevel",
]
