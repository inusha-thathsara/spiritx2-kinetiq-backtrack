"""
Owner: Madhura Ravishan (feat/backend-core)
Athlete Passport & Achievement Verification API.
"""
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import require_athlete, require_coach
from app.db.database import get_db
from app.db.models import (
    Achievement,
    AchievementStatus,
    AthleteProfile,
    FormCheck,
    SessionAttendance,
    SquadSession,
    TrustTag,
    User,
    VisibilityLevel,
)
from app.schemas.schemas import (
    AchievementCreateRequest,
    AchievementResponse,
    AchievementVerifyRequest,
    AthletePassportResponse,
    FormCheckResponse,
    PrivacyUpdateRequest,
    VerificationQueueResponse,
)
from app.services.load_engine import compute_clip_freshness

router = APIRouter()


def _get_or_create_profile(db: Session, user_id: str) -> AthleteProfile:
    profile = db.query(AthleteProfile).filter(AthleteProfile.user_id == user_id).first()
    if not profile:
        profile = AthleteProfile(
            user_id=user_id,
            events=[],
            visibility=VisibilityLevel.COACH_ONLY.value,
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile


def _attendance_stats_28d(db: Session, athlete_id: str) -> tuple[int, int, float]:
    cutoff = datetime.now(timezone.utc).date() - timedelta(days=27)
    total_sessions = db.query(SquadSession).filter(SquadSession.date >= cutoff).count()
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
    pct = round((confirmed / total_sessions) * 100.0, 1) if total_sessions > 0 else 0.0
    return confirmed, total_sessions, min(100.0, pct)


@router.get("/me", response_model=AthletePassportResponse)
def get_my_passport(
    db: Session = Depends(get_db),
    athlete: User = Depends(require_athlete),
):
    profile = _get_or_create_profile(db, athlete.id)
    achievements = (
        db.query(Achievement)
        .filter(Achievement.athlete_id == athlete.id)
        .order_by(Achievement.created_at.desc())
        .all()
    )
    checks = (
        db.query(FormCheck)
        .filter(FormCheck.athlete_id == athlete.id)
        .order_by(FormCheck.created_at.desc())
        .all()
    )
    confirmed, total, pct = _attendance_stats_28d(db, athlete.id)

    return AthletePassportResponse(
        athlete_id=athlete.id,
        name=athlete.name,
        email=athlete.email,
        university=athlete.university,
        events=profile.events or [],
        visibility=profile.visibility,
        bio=profile.bio,
        grad_year=profile.grad_year,
        ai_summary=profile.ai_summary,
        attendance_consistency_pct=pct,
        confirmed_sessions_28d=confirmed,
        total_sessions_28d=total,
        achievements=[AchievementResponse.model_validate(a) for a in achievements],
        form_checks_count=len(checks),
        latest_form_score=checks[0].form_score if checks else None,
    )


def _apply_privacy_update(payload: PrivacyUpdateRequest, db: Session, athlete: User) -> AthletePassportResponse:
    profile = _get_or_create_profile(db, athlete.id)
    profile.visibility = payload.visibility.value
    if payload.bio is not None:
        profile.bio = payload.bio.strip()
    if payload.events is not None:
        profile.events = payload.events
    if payload.grad_year is not None:
        profile.grad_year = payload.grad_year
    db.commit()
    return get_my_passport(db=db, athlete=athlete)


@router.patch("/privacy", response_model=AthletePassportResponse)
def update_privacy(
    payload: PrivacyUpdateRequest,
    db: Session = Depends(get_db),
    athlete: User = Depends(require_athlete),
):
    return _apply_privacy_update(payload, db, athlete)


@router.patch("/me/visibility", response_model=AthletePassportResponse, include_in_schema=False)
def update_privacy_alias(
    payload: PrivacyUpdateRequest,
    db: Session = Depends(get_db),
    athlete: User = Depends(require_athlete),
):
    return _apply_privacy_update(payload, db, athlete)


@router.post("/achievements", response_model=AchievementResponse, status_code=status.HTTP_201_CREATED)
def submit_achievement(
    payload: AchievementCreateRequest,
    db: Session = Depends(get_db),
    athlete: User = Depends(require_athlete),
):
    achievement = Achievement(
        athlete_id=athlete.id,
        event=payload.event.strip(),
        result_value=payload.result_value.strip(),
        meet_name=payload.meet_name.strip(),
        meet_date=payload.meet_date,
        proof_url=payload.proof_url,
        status=AchievementStatus.SELF_REPORTED.value,
    )
    db.add(achievement)
    db.commit()
    db.refresh(achievement)
    return AchievementResponse.model_validate(achievement)


def _verify_achievement_impl(
    achievement_id: str,
    payload: AchievementVerifyRequest,
    db: Session,
    coach: User,
) -> AchievementResponse:
    achievement = db.query(Achievement).filter(Achievement.id == achievement_id).first()
    if not achievement:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Achievement not found.",
        )

    if payload.approve:
        target_status = (
            payload.status.value
            if payload.status in {AchievementStatus.COACH_VERIFIED, AchievementStatus.ORGANIZER_VERIFIED}
            else AchievementStatus.COACH_VERIFIED.value
        )
        achievement.status = target_status
        achievement.verified_by = coach.id
        achievement.verified_at = datetime.now(timezone.utc)
    else:
        achievement.status = AchievementStatus.SELF_REPORTED.value
        achievement.verified_by = None
        achievement.verified_at = None

    db.commit()
    db.refresh(achievement)
    return AchievementResponse.model_validate(achievement)


@router.patch("/achievements/{achievement_id}/verify", response_model=AchievementResponse)
def verify_achievement_patch(
    achievement_id: str,
    payload: AchievementVerifyRequest,
    db: Session = Depends(get_db),
    coach: User = Depends(require_coach),
):
    return _verify_achievement_impl(achievement_id, payload, db, coach)


@router.post("/achievements/{achievement_id}/verify", response_model=AchievementResponse, include_in_schema=False)
def verify_achievement_post_alias(
    achievement_id: str,
    payload: AchievementVerifyRequest,
    db: Session = Depends(get_db),
    coach: User = Depends(require_coach),
):
    return _verify_achievement_impl(achievement_id, payload, db, coach)


@router.get("/verification-queue", response_model=VerificationQueueResponse)
def get_verification_queue(
    db: Session = Depends(get_db),
    coach: User = Depends(require_coach),
):
    now = datetime.now(timezone.utc)
    pending_achievements = (
        db.query(Achievement)
        .filter(Achievement.status == AchievementStatus.SELF_REPORTED.value)
        .order_by(Achievement.created_at.desc())
        .all()
    )
    pending_checks = (
        db.query(FormCheck)
        .filter(FormCheck.trust_tag == TrustTag.SELF_SUBMITTED.value)
        .order_by(FormCheck.created_at.desc())
        .limit(30)
        .all()
    )
    serialized_checks = []
    for fc in pending_checks:
        fresh = compute_clip_freshness(fc.created_at, now)
        serialized_checks.append(
            FormCheckResponse(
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
        )

    return VerificationQueueResponse(
        pending_achievements=[AchievementResponse.model_validate(a) for a in pending_achievements],
        pending_form_checks=serialized_checks,
    )
