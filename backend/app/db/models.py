"""
Owner: Madhura Ravishan (feat/backend-core)
SQLAlchemy ORM models for KinetiQ (PostgreSQL & SQLite compatible):
- users (athlete | coach | scout)
- athlete_profiles
- squad_sessions
- session_attendance
- form_checks
- achievements
- shortlists
"""
from datetime import date, datetime, timezone
from enum import Enum
from typing import Optional
import uuid

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


def _new_uuid() -> str:
    return str(uuid.uuid4())


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class UserRole(str, Enum):
    ATHLETE = "athlete"
    COACH = "coach"
    SCOUT = "scout"


class VisibilityLevel(str, Enum):
    PRIVATE = "private"
    COACH_ONLY = "coach_only"
    SCOUTS = "scouts"


class AchievementStatus(str, Enum):
    SELF_REPORTED = "self_reported"
    COACH_VERIFIED = "coach_verified"
    ORGANIZER_VERIFIED = "organizer_verified"


class TrustTag(str, Enum):
    SELF_SUBMITTED = "self_submitted"
    COACH_WITNESSED = "coach_witnessed"


class MovementType(str, Enum):
    SPRINT_START = "sprint_start"
    RUNNING_GAIT = "running_gait"


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_new_uuid)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(20), nullable=False, index=True)
    university: Mapped[Optional[str]] = mapped_column(String(160), nullable=True, default="University of Moratuwa")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)

    athlete_profile: Mapped[Optional["AthleteProfile"]] = relationship(
        "AthleteProfile", back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    form_checks: Mapped[list["FormCheck"]] = relationship(
        "FormCheck", back_populates="athlete", cascade="all, delete-orphan"
    )
    achievements: Mapped[list["Achievement"]] = relationship(
        "Achievement",
        back_populates="athlete",
        foreign_keys="Achievement.athlete_id",
        cascade="all, delete-orphan",
    )
    attendance_records: Mapped[list["SessionAttendance"]] = relationship(
        "SessionAttendance", back_populates="athlete", cascade="all, delete-orphan"
    )


class AthleteProfile(Base):
    __tablename__ = "athlete_profiles"

    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    events: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    visibility: Mapped[str] = mapped_column(
        String(20), nullable=False, default=VisibilityLevel.COACH_ONLY.value
    )
    ai_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    bio: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    grad_year: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False
    )

    user: Mapped["User"] = relationship("User", back_populates="athlete_profile")


class SquadSession(Base):
    __tablename__ = "squad_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_new_uuid)
    coach_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    session_type: Mapped[str] = mapped_column(String(50), nullable=False, default="track")
    distance_m: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    duration_min: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    intervals_count: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    intensity_pct: Mapped[int] = mapped_column(Integer, nullable=False, default=70)
    load_score: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)

    coach: Mapped["User"] = relationship("User", foreign_keys=[coach_id])
    attendance: Mapped[list["SessionAttendance"]] = relationship(
        "SessionAttendance", back_populates="session", cascade="all, delete-orphan"
    )


class SessionAttendance(Base):
    __tablename__ = "session_attendance"

    session_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("squad_sessions.id", ondelete="CASCADE"), primary_key=True
    )
    athlete_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    confirmed_by_coach: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    rpe_override: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)

    session: Mapped["SquadSession"] = relationship("SquadSession", back_populates="attendance")
    athlete: Mapped["User"] = relationship("User", back_populates="attendance_records")


class FormCheck(Base):
    __tablename__ = "form_checks"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_new_uuid)
    athlete_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    movement_type: Mapped[str] = mapped_column(
        String(40), nullable=False, default=MovementType.RUNNING_GAIT.value
    )
    raw_video_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    overlay_video_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    form_score: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    confidence: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    angles_json: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    flags_json: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    coaching_cues: Mapped[Optional[list]] = mapped_column(JSON, nullable=True)
    trust_tag: Mapped[str] = mapped_column(
        String(30), nullable=False, default=TrustTag.SELF_SUBMITTED.value
    )
    clip_freshness: Mapped[float] = mapped_column(Float, nullable=False, default=1.0)
    is_outdated: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_public: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utcnow, nullable=False, index=True
    )

    athlete: Mapped["User"] = relationship("User", back_populates="form_checks")


class Achievement(Base):
    __tablename__ = "achievements"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_new_uuid)
    athlete_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    event: Mapped[str] = mapped_column(String(60), nullable=False, index=True)
    result_value: Mapped[str] = mapped_column(String(60), nullable=False)
    meet_name: Mapped[str] = mapped_column(String(180), nullable=False)
    meet_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    proof_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default=AchievementStatus.SELF_REPORTED.value, index=True
    )
    verified_by: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    verified_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)

    athlete: Mapped["User"] = relationship(
        "User", back_populates="achievements", foreign_keys=[athlete_id]
    )
    verifier: Mapped[Optional["User"]] = relationship("User", foreign_keys=[verified_by])


class Shortlist(Base):
    __tablename__ = "shortlists"

    scout_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    athlete_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    note: Mapped[str] = mapped_column(Text, nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)

    scout: Mapped["User"] = relationship("User", foreign_keys=[scout_id])
    athlete: Mapped["User"] = relationship("User", foreign_keys=[athlete_id])
