"""
Owner: Madhura Ravishan (feat/backend-core)
Pydantic v2 request/response schemas for KinetiQ API.
Enforces strict 2-layer privacy boundary via dedicated PublicScout* schemas.
"""
from datetime import date, datetime
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.db.models import AchievementStatus, MovementType, TrustTag, UserRole, VisibilityLevel


# ---------------------------------------------------------------------------
# Auth & User
# ---------------------------------------------------------------------------
class UserRegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    role: UserRole = UserRole.ATHLETE
    university: Optional[str] = Field(default="University of Moratuwa", max_length=160)
    events: list[str] = Field(default_factory=list, description="Track events for athletes, e.g. ['100m', '200m']")


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    email: EmailStr
    role: str
    university: Optional[str] = None
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ---------------------------------------------------------------------------
# Squad Sessions & Attendance
# ---------------------------------------------------------------------------
class SquadSessionCreateRequest(BaseModel):
    date: date
    title: str = Field(..., min_length=2, max_length=160)
    session_type: str = Field(default="track", max_length=50)
    distance_m: int = Field(default=0, ge=0)
    duration_min: Optional[float] = Field(default=None, ge=0)
    intervals_count: Optional[int] = Field(default=None, ge=0)
    intensity_pct: int = Field(default=75, ge=1, le=100)
    notes: Optional[str] = None
    attendee_ids: list[str] = Field(default_factory=list)


class AttendanceBulkRequest(BaseModel):
    athlete_ids: list[str] = Field(..., description="List of athlete user IDs to mark present")
    confirmed_by_coach: bool = True
    replace_existing: bool = Field(
        default=False,
        description="If true, replaces existing attendance list for this session",
    )


class AttendanceResponse(BaseModel):
    session_id: str
    athlete_id: str
    athlete_name: Optional[str] = None
    confirmed_by_coach: bool
    created_at: datetime


class SquadSessionResponse(BaseModel):
    id: str
    coach_id: str
    date: date
    title: str
    session_type: str
    distance_m: int
    duration_min: Optional[float] = None
    intervals_count: Optional[int] = None
    intensity_pct: int
    load_score: float
    notes: Optional[str] = None
    attendance_count: int
    attendee_ids: list[str]
    created_at: datetime


# ---------------------------------------------------------------------------
# Form Checks (Private Athlete / Coach)
# ---------------------------------------------------------------------------
class FormCheckResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    athlete_id: str
    movement_type: str
    raw_video_url: Optional[str] = None
    overlay_video_url: Optional[str] = None
    form_score: int
    confidence: float
    angles_json: dict[str, Any] = Field(default_factory=dict)
    flags_json: list[dict[str, Any]] = Field(default_factory=list)
    coaching_cues: Optional[list[str]] = None
    trust_tag: str
    clip_freshness: float
    outdated: bool
    is_outdated: bool
    created_at: datetime


# ---------------------------------------------------------------------------
# Readiness Dashboard (Private Coach / Athlete)
# ---------------------------------------------------------------------------
class DailyLoadPoint(BaseModel):
    date: str
    load_score: float
    distance_m: int
    session_count: int


class SquadReadinessItem(BaseModel):
    athlete_id: str
    name: str
    email: str
    university: Optional[str] = None
    events: list[str] = Field(default_factory=list)
    acute_load_7d: float
    previous_week_load: float
    chronic_weekly_avg_28d: float
    acwr: Optional[float] = None
    weekly_jump_pct: Optional[float] = None
    history_span_days: int
    cold_start_guard: bool
    risk_zone: str
    readiness_score: int
    active_gait_flags: list[dict[str, Any]] = Field(default_factory=list)
    risk_reasons: list[str] = Field(default_factory=list)
    latest_form_score: Optional[int] = None
    attendance_count_28d: int = 0


class AthleteReadinessDetail(SquadReadinessItem):
    daily_load_28d: list[DailyLoadPoint] = Field(default_factory=list)
    recent_form_checks: list[FormCheckResponse] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# Athlete Passport & Achievements
# ---------------------------------------------------------------------------
class AchievementCreateRequest(BaseModel):
    event: str = Field(..., min_length=2, max_length=60, examples=["100m"])
    result_value: str = Field(..., min_length=1, max_length=60, examples=["10.74s"])
    meet_name: str = Field(..., min_length=2, max_length=180)
    meet_date: Optional[date] = None
    proof_url: Optional[str] = None


class AchievementVerifyRequest(BaseModel):
    approve: bool = True
    status: Optional[AchievementStatus] = None


class AchievementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    athlete_id: str
    event: str
    result_value: str
    meet_name: str
    meet_date: Optional[date] = None
    proof_url: Optional[str] = None
    status: str
    verified_by: Optional[str] = None
    verified_at: Optional[datetime] = None
    created_at: datetime


class PrivacyUpdateRequest(BaseModel):
    visibility: VisibilityLevel
    bio: Optional[str] = None
    events: Optional[list[str]] = None
    grad_year: Optional[int] = Field(default=None, ge=2020, le=2035)


class AthletePassportResponse(BaseModel):
    athlete_id: str
    name: str
    email: str
    university: Optional[str] = None
    events: list[str] = Field(default_factory=list)
    visibility: str
    bio: Optional[str] = None
    grad_year: Optional[int] = None
    ai_summary: Optional[str] = None
    attendance_consistency_pct: float
    confirmed_sessions_28d: int
    total_sessions_28d: int
    achievements: list[AchievementResponse] = Field(default_factory=list)
    form_checks_count: int = 0
    latest_form_score: Optional[int] = None


class VerificationQueueResponse(BaseModel):
    pending_achievements: list[AchievementResponse] = Field(default_factory=list)
    pending_form_checks: list[FormCheckResponse] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# Scout Discovery (STRICT PUBLIC-ONLY LAYER)
# NEVER include: load_score, acwr, risk_zone, readiness_score, flags_json, coaching_cues
# ---------------------------------------------------------------------------
class PublicAchievementResponse(BaseModel):
    id: str
    event: str
    result_value: str
    meet_name: str
    meet_date: Optional[date] = None
    status: str
    proof_url: Optional[str] = None


class PublicFormTrendPoint(BaseModel):
    date: str
    movement_type: str
    form_score: int
    trust_tag: str


class PublicClipSummary(BaseModel):
    id: str
    movement_type: str
    overlay_video_url: Optional[str] = None
    form_score: int
    trust_tag: str
    created_at: datetime


class PublicScoutAthleteSummary(BaseModel):
    athlete_id: str
    name: str
    university: Optional[str] = None
    events: list[str] = Field(default_factory=list)
    grad_year: Optional[int] = None
    verified_pb_count: int
    best_verified_pbs: list[PublicAchievementResponse] = Field(default_factory=list)
    attendance_consistency_pct: float
    latest_form_score: Optional[int] = None
    ai_summary: Optional[str] = None


class PublicScoutPassportResponse(BaseModel):
    """Dedicated public-only serializer — zero private load/injury/fault fields."""
    athlete_id: str
    name: str
    university: Optional[str] = None
    events: list[str] = Field(default_factory=list)
    bio: Optional[str] = None
    grad_year: Optional[int] = None
    verified_achievements: list[PublicAchievementResponse] = Field(default_factory=list)
    attendance_consistency_pct: float
    form_score_trend: list[PublicFormTrendPoint] = Field(default_factory=list)
    curated_clips: list[PublicClipSummary] = Field(default_factory=list)
    ai_summary: Optional[str] = None


class ShortlistCreateRequest(BaseModel):
    athlete_id: str
    note: str = Field(default="", max_length=500)


class ShortlistItemResponse(BaseModel):
    scout_id: str
    athlete_id: str
    note: str
    created_at: datetime
    athlete: PublicScoutAthleteSummary
