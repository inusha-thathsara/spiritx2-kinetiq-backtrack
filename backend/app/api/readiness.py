"""
Owner: Madhura Ravishan (feat/backend-core)
Readiness Dashboard API (Coach & self-only Athlete — NEVER exposed to Scouts).
"""
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, selectinload

from app.core.deps import require_coach, require_coach_or_athlete
from app.db.database import get_db
from app.db.models import FormCheck, SessionAttendance, SquadSession, User, UserRole
from app.schemas.schemas import (
    AthleteReadinessDetail,
    DailyLoadPoint,
    FormCheckResponse,
    SquadReadinessItem,
)
from app.services.load_engine import (
    build_daily_load_series,
    compute_athlete_readiness,
    compute_clip_freshness,
)

router = APIRouter()


def _serialize_form_check(fc: FormCheck, ref_time: datetime) -> FormCheckResponse:
    fresh = compute_clip_freshness(fc.created_at, ref_time)
    return FormCheckResponse(
        id=fc.id,
        athlete_id=fc.athlete_id,
        movement_type=fc.movement_type,
        raw_video_url=fc.raw_video_url,
        overlay_video_url=fc.overlay_video_url,
        form_score=fc.form_score,
        confidence=fc.confidence,
        angles_json=fc.angles_json or {},
        flags_json=fc.flags_json or [],
        coaching_cues=fc.coaching_cues,
        trust_tag=fc.trust_tag,
        clip_freshness=fresh["clip_freshness"],
        outdated=fresh["outdated"],
        is_outdated=fresh["is_outdated"],
        created_at=fc.created_at,
    )


def _gather_athlete_readiness_inputs(db: Session, athlete_id: str, now: datetime):
    cutoff_date = now.date() - timedelta(days=27)
    rows = (
        db.query(SquadSession)
        .join(SessionAttendance, SessionAttendance.session_id == SquadSession.id)
        .filter(
            SessionAttendance.athlete_id == athlete_id,
            SessionAttendance.confirmed_by_coach.is_(True),
            SquadSession.date >= cutoff_date,
        )
        .order_by(SquadSession.date.asc())
        .all()
    )
    session_dicts = [
        {
            "date": s.date,
            "distance_m": s.distance_m,
            "duration_min": s.duration_min,
            "intervals_count": s.intervals_count,
            "intensity_pct": s.intensity_pct,
            "load_score": s.load_score,
        }
        for s in rows
    ]

    checks = (
        db.query(FormCheck)
        .filter(FormCheck.athlete_id == athlete_id)
        .order_by(FormCheck.created_at.desc())
        .limit(20)
        .all()
    )
    check_dicts = [
        {
            "id": fc.id,
            "movement_type": fc.movement_type,
            "flags_json": fc.flags_json or [],
            "created_at": fc.created_at,
        }
        for fc in checks
    ]
    return session_dicts, check_dicts, checks


def _build_squad_overview(db: Session) -> list[SquadReadinessItem]:
    now = datetime.now(timezone.utc)
    athletes = (
        db.query(User)
        .options(selectinload(User.athlete_profile))
        .filter(User.role == UserRole.ATHLETE.value)
        .order_by(User.name.asc())
        .all()
    )

    items: list[SquadReadinessItem] = []
    for athlete in athletes:
        session_dicts, check_dicts, checks = _gather_athlete_readiness_inputs(db, athlete.id, now)
        metrics = compute_athlete_readiness(session_dicts, check_dicts, reference_time=now)
        events = athlete.athlete_profile.events if athlete.athlete_profile else []
        latest_form_score = checks[0].form_score if checks else None

        items.append(
            SquadReadinessItem(
                athlete_id=athlete.id,
                name=athlete.name,
                email=athlete.email,
                university=athlete.university,
                events=events or [],
                latest_form_score=latest_form_score,
                attendance_count_28d=len(session_dicts),
                **metrics,
            )
        )

    zone_rank = {"red": 0, "amber": 1, "green": 2}
    items.sort(key=lambda i: (zone_rank.get(i.risk_zone, 3), i.readiness_score))
    return items


@router.get("/squad", response_model=list[SquadReadinessItem])
def get_squad_readiness(
    db: Session = Depends(get_db),
    coach: User = Depends(require_coach),
):
    """Coach overview of squad readiness (Red / Amber / Green) sorted by risk priority."""
    return _build_squad_overview(db)


@router.get("/team", response_model=list[SquadReadinessItem], include_in_schema=False)
def get_team_readiness_alias(
    db: Session = Depends(get_db),
    coach: User = Depends(require_coach),
):
    return _build_squad_overview(db)


@router.get("/athlete/{athlete_id}", response_model=AthleteReadinessDetail)
def get_athlete_readiness(
    athlete_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_coach_or_athlete),
):
    if current_user.role == UserRole.ATHLETE.value and current_user.id != athlete_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Athletes can only view their own readiness metrics.",
        )

    athlete = (
        db.query(User)
        .options(selectinload(User.athlete_profile))
        .filter(User.id == athlete_id, User.role == UserRole.ATHLETE.value)
        .first()
    )
    if not athlete:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Athlete not found.")

    now = datetime.now(timezone.utc)
    session_dicts, check_dicts, checks = _gather_athlete_readiness_inputs(db, athlete.id, now)
    metrics = compute_athlete_readiness(session_dicts, check_dicts, reference_time=now)
    series = build_daily_load_series(session_dicts, reference_date=now.date(), days=28)

    return AthleteReadinessDetail(
        athlete_id=athlete.id,
        name=athlete.name,
        email=athlete.email,
        university=athlete.university,
        events=(athlete.athlete_profile.events if athlete.athlete_profile else []) or [],
        latest_form_score=checks[0].form_score if checks else None,
        attendance_count_28d=len(session_dicts),
        daily_load_28d=[DailyLoadPoint(**p) for p in series],
        recent_form_checks=[_serialize_form_check(fc, now) for fc in checks],
        **metrics,
    )
