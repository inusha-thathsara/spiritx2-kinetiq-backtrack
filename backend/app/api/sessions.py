"""
Owner: Madhura Ravishan (feat/backend-core)
Squad Sessions API: log squad training sessions and record 1-click bulk attendance.
"""
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, selectinload

from app.core.deps import require_coach, require_coach_or_athlete
from app.db.database import get_db
from app.db.models import SessionAttendance, SquadSession, User, UserRole
from app.schemas.schemas import (
    AttendanceBulkRequest,
    AttendanceResponse,
    SquadSessionCreateRequest,
    SquadSessionResponse,
)
from app.services.load_engine import calculate_session_load

router = APIRouter()


def _serialize_session(session: SquadSession) -> SquadSessionResponse:
    attendee_ids = [a.athlete_id for a in session.attendance if a.confirmed_by_coach]
    return SquadSessionResponse(
        id=session.id,
        coach_id=session.coach_id,
        date=session.date,
        title=session.title,
        session_type=session.session_type,
        distance_m=session.distance_m,
        duration_min=session.duration_min,
        intervals_count=session.intervals_count,
        intensity_pct=session.intensity_pct,
        load_score=session.load_score,
        notes=session.notes,
        attendance_count=len(attendee_ids),
        attendee_ids=attendee_ids,
        created_at=session.created_at,
    )


@router.post("/", response_model=SquadSessionResponse, status_code=status.HTTP_201_CREATED)
def create_session(
    payload: SquadSessionCreateRequest,
    db: Session = Depends(get_db),
    coach: User = Depends(require_coach),
):
    load_score = calculate_session_load(
        distance_m=payload.distance_m,
        intensity_pct=payload.intensity_pct,
        duration_min=payload.duration_min,
        intervals_count=payload.intervals_count,
    )

    session = SquadSession(
        coach_id=coach.id,
        date=payload.date,
        title=payload.title.strip(),
        session_type=payload.session_type.strip() or "track",
        distance_m=payload.distance_m,
        duration_min=payload.duration_min,
        intervals_count=payload.intervals_count,
        intensity_pct=payload.intensity_pct,
        load_score=load_score,
        notes=payload.notes,
    )
    db.add(session)
    db.flush()

    if payload.attendee_ids:
        valid_athletes = (
            db.query(User.id)
            .filter(User.id.in_(set(payload.attendee_ids)), User.role == UserRole.ATHLETE.value)
            .all()
        )
        for (athlete_id,) in valid_athletes:
            db.add(
                SessionAttendance(
                    session_id=session.id,
                    athlete_id=athlete_id,
                    confirmed_by_coach=True,
                )
            )

    db.commit()
    db.refresh(session)
    loaded = (
        db.query(SquadSession)
        .options(selectinload(SquadSession.attendance))
        .filter(SquadSession.id == session.id)
        .one()
    )
    return _serialize_session(loaded)


@router.get("/", response_model=list[SquadSessionResponse])
def list_sessions(
    date_from: Optional[date] = Query(default=None),
    date_to: Optional[date] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_coach_or_athlete),
):
    query = db.query(SquadSession).options(selectinload(SquadSession.attendance))
    if date_from:
        query = query.filter(SquadSession.date >= date_from)
    if date_to:
        query = query.filter(SquadSession.date <= date_to)

    if current_user.role == UserRole.ATHLETE.value:
        query = query.join(SessionAttendance).filter(
            SessionAttendance.athlete_id == current_user.id,
            SessionAttendance.confirmed_by_coach.is_(True),
        )

    sessions = query.order_by(SquadSession.date.desc(), SquadSession.created_at.desc()).limit(limit).all()
    return [_serialize_session(s) for s in sessions]


@router.post("/{session_id}/attendance", response_model=list[AttendanceResponse])
def record_bulk_attendance(
    session_id: str,
    payload: AttendanceBulkRequest,
    db: Session = Depends(get_db),
    coach: User = Depends(require_coach),
):
    session = db.query(SquadSession).filter(SquadSession.id == session_id).first()
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Squad session not found.",
        )

    target_ids = list(dict.fromkeys(payload.athlete_ids))
    athletes = (
        db.query(User)
        .filter(User.id.in_(target_ids), User.role == UserRole.ATHLETE.value)
        .all()
    )
    if not athletes and target_ids:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No valid athlete IDs were provided.",
        )

    if payload.replace_existing:
        db.query(SessionAttendance).filter(SessionAttendance.session_id == session_id).delete()
        db.flush()

    existing_map = {
        rec.athlete_id: rec
        for rec in db.query(SessionAttendance).filter(SessionAttendance.session_id == session_id).all()
    }

    for athlete in athletes:
        if athlete.id in existing_map:
            existing_map[athlete.id].confirmed_by_coach = payload.confirmed_by_coach
        else:
            db.add(
                SessionAttendance(
                    session_id=session_id,
                    athlete_id=athlete.id,
                    confirmed_by_coach=payload.confirmed_by_coach,
                )
            )

    db.commit()

    records = (
        db.query(SessionAttendance)
        .options(selectinload(SessionAttendance.athlete))
        .filter(SessionAttendance.session_id == session_id)
        .all()
    )
    return [
        AttendanceResponse(
            session_id=r.session_id,
            athlete_id=r.athlete_id,
            athlete_name=r.athlete.name if r.athlete else None,
            confirmed_by_coach=r.confirmed_by_coach,
            created_at=r.created_at,
        )
        for r in records
    ]
