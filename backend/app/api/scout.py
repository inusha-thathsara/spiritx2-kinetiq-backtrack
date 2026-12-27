"""
Owner: Madhura Ravishan (feat/backend-core)
Scout Discovery API — STRICT 2-LAYER PRIVACY BOUNDARY.

CRITICAL GUARANTEE:
- NEVER returns: load_score, acwr, risk_zone, readiness_score, flags_json, coaching_cues,
  active_gait_flags, risk_reasons, or unverified self_reported achievements.
- Enforces dedicated PublicScoutAthleteSummary & PublicScoutPassportResponse serializers.
- Only athletes who opted in (visibility == "scouts") are discoverable here.
"""
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, selectinload

from app.core.deps import require_scout
from app.db.database import get_db
from app.db.models import (
    Achievement,
    AchievementStatus,
    FormCheck,
    SessionAttendance,
    Shortlist,
    SquadSession,
    User,
    UserRole,
    VisibilityLevel,
)
from app.schemas.schemas import (
    PublicAchievementResponse,
    PublicClipSummary,
    PublicFormTrendPoint,
    PublicScoutAthleteSummary,
    PublicScoutPassportResponse,
    ShortlistCreateRequest,
    ShortlistItemResponse,
)

router = APIRouter()

VERIFIED_STATUSES = {
    AchievementStatus.COACH_VERIFIED.value,
    AchievementStatus.ORGANIZER_VERIFIED.value,
}


def _attendance_consistency_28d(db: Session, athlete_id: str) -> float:
    cutoff = datetime.now(timezone.utc).date() - timedelta(days=27)
    total_sessions = db.query(SquadSession).filter(SquadSession.date >= cutoff).count()
    if total_sessions == 0:
        return 0.0
    confirmed = (
        db.query(SessionAttendance)
        .join(SquadSession, SquadSession.id == SessionAttendance.session_id)
        .filter(
            SessionAttendance.athlete_id == athlete_id,
            SessionAttendance.confirmed_by_coach.is_(True),
            SquadSession.date >= cutoff,
        )
        .count()
    )
    return min(100.0, round((confirmed / total_sessions) * 100.0, 1))


def _build_public_summary(db: Session, athlete: User) -> PublicScoutAthleteSummary:
    verified_pbs = (
        db.query(Achievement)
        .filter(
            Achievement.athlete_id == athlete.id,
            Achievement.status.in_(VERIFIED_STATUSES),
        )
        .order_by(Achievement.meet_date.desc().nullslast(), Achievement.created_at.desc())
        .all()
    )
    latest_check = (
        db.query(FormCheck)
        .filter(FormCheck.athlete_id == athlete.id, FormCheck.is_public.is_(True))
        .order_by(FormCheck.created_at.desc())
        .first()
    )
    profile = athlete.athlete_profile

    return PublicScoutAthleteSummary(
        athlete_id=athlete.id,
        name=athlete.name,
        university=athlete.university,
        events=(profile.events if profile else []) or [],
        grad_year=profile.grad_year if profile else None,
        verified_pb_count=len(verified_pbs),
        best_verified_pbs=[
            PublicAchievementResponse(
                id=a.id,
                event=a.event,
                result_value=a.result_value,
                meet_name=a.meet_name,
                meet_date=a.meet_date,
                status=a.status,
                proof_url=a.proof_url,
            )
            for a in verified_pbs[:3]
        ],
        attendance_consistency_pct=_attendance_consistency_28d(db, athlete.id),
        latest_form_score=latest_check.form_score if latest_check else None,
        ai_summary=profile.ai_summary if profile else None,
    )


@router.get("/athletes", response_model=list[PublicScoutAthleteSummary])
def discover_athletes(
    event: Optional[str] = Query(default=None, description="Filter by event, e.g. 100m"),
    university: Optional[str] = Query(default=None, description="Filter by university substring"),
    verified_only: bool = Query(default=False, description="Only athletes with at least 1 verified PB"),
    db: Session = Depends(get_db),
    scout: User = Depends(require_scout),
):
    query = (
        db.query(User)
        .options(selectinload(User.athlete_profile))
        .filter(User.role == UserRole.ATHLETE.value)
    )
    if university:
        query = query.filter(User.university.ilike(f"%{university.strip()}%"))

    athletes = query.order_by(User.name.asc()).all()
    results: list[PublicScoutAthleteSummary] = []

    event_norm = event.strip().lower() if event else None
    for athlete in athletes:
        profile = athlete.athlete_profile
        if not profile or profile.visibility != VisibilityLevel.SCOUTS.value:
            continue
        if event_norm:
            athlete_events = [e.lower() for e in (profile.events or [])]
            if not any(event_norm in ev for ev in athlete_events):
                continue

        summary = _build_public_summary(db, athlete)
        if verified_only and summary.verified_pb_count == 0:
            continue
        results.append(summary)

    results.sort(key=lambda r: (-r.verified_pb_count, -r.attendance_consistency_pct, r.name))
    return results


@router.get("/athletes/{athlete_id}", response_model=PublicScoutPassportResponse)
def get_public_athlete_passport(
    athlete_id: str,
    db: Session = Depends(get_db),
    scout: User = Depends(require_scout),
):
    athlete = (
        db.query(User)
        .options(selectinload(User.athlete_profile))
        .filter(User.id == athlete_id, User.role == UserRole.ATHLETE.value)
        .first()
    )
    if not athlete or not athlete.athlete_profile or athlete.athlete_profile.visibility != VisibilityLevel.SCOUTS.value:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Public athlete passport not found or not visible to scouts.",
        )

    profile = athlete.athlete_profile
    verified_achievements = (
        db.query(Achievement)
        .filter(
            Achievement.athlete_id == athlete.id,
            Achievement.status.in_(VERIFIED_STATUSES),
        )
        .order_by(Achievement.meet_date.desc().nullslast(), Achievement.created_at.desc())
        .all()
    )

    public_checks = (
        db.query(FormCheck)
        .filter(FormCheck.athlete_id == athlete.id, FormCheck.is_public.is_(True))
        .order_by(FormCheck.created_at.asc())
        .all()
    )

    form_trend = [
        PublicFormTrendPoint(
            date=fc.created_at.date().isoformat(),
            movement_type=fc.movement_type,
            form_score=fc.form_score,
            trust_tag=fc.trust_tag,
        )
        for fc in public_checks
    ]
    curated_clips = [
        PublicClipSummary(
            id=fc.id,
            movement_type=fc.movement_type,
            overlay_video_url=fc.overlay_video_url,
            form_score=fc.form_score,
            trust_tag=fc.trust_tag,
            created_at=fc.created_at,
        )
        for fc in reversed(public_checks[-6:])
    ]

    return PublicScoutPassportResponse(
        athlete_id=athlete.id,
        name=athlete.name,
        university=athlete.university,
        events=profile.events or [],
        bio=profile.bio,
        grad_year=profile.grad_year,
        verified_achievements=[
            PublicAchievementResponse(
                id=a.id,
                event=a.event,
                result_value=a.result_value,
                meet_name=a.meet_name,
                meet_date=a.meet_date,
                status=a.status,
                proof_url=a.proof_url,
            )
            for a in verified_achievements
        ],
        attendance_consistency_pct=_attendance_consistency_28d(db, athlete.id),
        form_score_trend=form_trend,
        curated_clips=curated_clips,
        ai_summary=profile.ai_summary,
    )


@router.post("/shortlist", response_model=ShortlistItemResponse, status_code=status.HTTP_201_CREATED)
def add_to_shortlist(
    payload: ShortlistCreateRequest,
    db: Session = Depends(get_db),
    scout: User = Depends(require_scout),
):
    athlete = (
        db.query(User)
        .options(selectinload(User.athlete_profile))
        .filter(User.id == payload.athlete_id, User.role == UserRole.ATHLETE.value)
        .first()
    )
    if not athlete or not athlete.athlete_profile or athlete.athlete_profile.visibility != VisibilityLevel.SCOUTS.value:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Athlete not found or not discoverable by scouts.",
        )

    existing = (
        db.query(Shortlist)
        .filter(Shortlist.scout_id == scout.id, Shortlist.athlete_id == athlete.id)
        .first()
    )
    if existing:
        existing.note = payload.note.strip()
        item = existing
    else:
        item = Shortlist(
            scout_id=scout.id,
            athlete_id=athlete.id,
            note=payload.note.strip(),
        )
        db.add(item)

    db.commit()
    db.refresh(item)
    return ShortlistItemResponse(
        scout_id=item.scout_id,
        athlete_id=item.athlete_id,
        note=item.note,
        created_at=item.created_at,
        athlete=_build_public_summary(db, athlete),
    )


@router.get("/shortlist", response_model=list[ShortlistItemResponse])
def list_shortlist(
    db: Session = Depends(get_db),
    scout: User = Depends(require_scout),
):
    entries = (
        db.query(Shortlist)
        .filter(Shortlist.scout_id == scout.id)
        .order_by(Shortlist.created_at.desc())
        .all()
    )
    results: list[ShortlistItemResponse] = []
    for entry in entries:
        athlete = (
            db.query(User)
            .options(selectinload(User.athlete_profile))
            .filter(User.id == entry.athlete_id)
            .first()
        )
        if not athlete or not athlete.athlete_profile or athlete.athlete_profile.visibility != VisibilityLevel.SCOUTS.value:
            continue
        results.append(
            ShortlistItemResponse(
                scout_id=entry.scout_id,
                athlete_id=entry.athlete_id,
                note=entry.note,
                created_at=entry.created_at,
                athlete=_build_public_summary(db, athlete),
            )
        )
    return results
