"""
Owner: Madhura Ravishan (feat/backend-core) — read endpoints wired cleanly for Vision Engine integration.
Vision processing internals live in app/services/vision_engine.py (Inusha Thathsara).
"""
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import require_athlete, require_coach
from app.db.database import get_db
from app.db.models import FormCheck, User, UserRole
from app.schemas.schemas import FormCheckResponse
from app.services.load_engine import compute_clip_freshness

router = APIRouter()


def _serialize(fc: FormCheck, ref_time: datetime) -> FormCheckResponse:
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


@router.get("/me", response_model=list[FormCheckResponse])
def get_my_form_checks(
    db: Session = Depends(get_db),
    athlete: User = Depends(require_athlete),
):
    now = datetime.now(timezone.utc)
    checks = (
        db.query(FormCheck)
        .filter(FormCheck.athlete_id == athlete.id)
        .order_by(FormCheck.created_at.desc())
        .all()
    )
    return [_serialize(fc, now) for fc in checks]


@router.get("/athlete/{athlete_id}", response_model=list[FormCheckResponse])
def get_athlete_form_checks(
    athlete_id: str,
    db: Session = Depends(get_db),
    coach: User = Depends(require_coach),
):
    athlete = db.query(User).filter(User.id == athlete_id, User.role == UserRole.ATHLETE.value).first()
    if not athlete:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Athlete not found.")

    now = datetime.now(timezone.utc)
    checks = (
        db.query(FormCheck)
        .filter(FormCheck.athlete_id == athlete_id)
        .order_by(FormCheck.created_at.desc())
        .all()
    )
    return [_serialize(fc, now) for fc in checks]
