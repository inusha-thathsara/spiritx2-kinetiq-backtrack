"""
Owner: Madhura Ravishan (feat/backend-core)
Demo seed script for KinetiQ (University of Moratuwa Track Squad).

Usage (from backend/):
    python seed.py          # seeds if DB is empty
    python seed.py --reset  # wipes existing data and re-seeds cleanly

Default demo credentials (all accounts): demo1234
- Coach: coach@uom.lk
- Scout: scout@kinetiq.lk
- Demo Red-zone Sprinter: kavindu@uom.lk
"""
from datetime import datetime, timedelta, timezone
import sys

from app.core.security import hash_password
from app.db.database import Base, SessionLocal, engine, init_db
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
from app.services.load_engine import calculate_session_load, compute_clip_freshness


DEMO_PASSWORD = "demo1234"


def seed_database(reset: bool = False) -> None:
    if reset:
        Base.metadata.drop_all(bind=engine)
    init_db()

    db = SessionLocal()
    try:
        if db.query(User).filter(User.email == "coach@uom.lk").first() and not reset:
            print("Seed data already exists. Run `python seed.py --reset` to rebuild.")
            return

        now = datetime.now(timezone.utc)
        today = now.date()
        pw_hash = hash_password(DEMO_PASSWORD)

        # ------------------------------------------------------------------
        # 1. Coach & Scout
        # ------------------------------------------------------------------
        coach = User(
            name="Coach Ruwan Jayasinghe",
            email="coach@uom.lk",
            password_hash=pw_hash,
            role=UserRole.COACH.value,
            university="University of Moratuwa",
        )
        scout = User(
            name="Malini Senanayake",
            email="scout@kinetiq.lk",
            password_hash=pw_hash,
            role=UserRole.SCOUT.value,
            university="National Athletics Talent Desk",
        )
        db.add_all([coach, scout])
        db.flush()

        # ------------------------------------------------------------------
        # 2. 8 Track Athletes (UoM)
        # ------------------------------------------------------------------
        athlete_specs = [
            {
                "name": "Kavindu Perera",
                "email": "kavindu@uom.lk",
                "events": ["100m", "200m"],
                "visibility": VisibilityLevel.SCOUTS.value,
                "grad_year": 2027,
                "bio": "Explosive UoM sprinter focusing on acceleration phase mechanics.",
                "ai_summary": (
                    "Consistent 100m/200m sprinter with verified sub-10.90 speed and high session "
                    "attendance across the past training block. Shows steady form score progression "
                    "under coach-witnessed sprint checks."
                ),
            },
            {
                "name": "Nethmi Jayawardena",
                "email": "nethmi@uom.lk",
                "events": ["400m", "800m"],
                "visibility": VisibilityLevel.SCOUTS.value,
                "grad_year": 2027,
                "bio": "Long-sprint specialist targeting inter-university podium finishes.",
                "ai_summary": (
                    "Strong aerobic-anaerobic endurance profile with verified 400m personal bests "
                    "and dependable squad commitment."
                ),
            },
            {
                "name": "Tharindu Silva",
                "email": "tharindu@uom.lk",
                "events": ["100m", "4x100m"],
                "visibility": VisibilityLevel.SCOUTS.value,
                "grad_year": 2028,
                "bio": "Relay anchor with crisp block reaction times.",
                "ai_summary": (
                    "Developing sprinter with rising form scores and reliable relay attendance."
                ),
            },
            {
                "name": "Dinithi Fernando",
                "email": "dinithi@uom.lk",
                "events": ["200m", "400m"],
                "visibility": VisibilityLevel.SCOUTS.value,
                "grad_year": 2026,
                "bio": "200m bend runner balancing engineering labs and track doubles.",
                "ai_summary": (
                    "Balanced athlete with strong technical consistency, verified meet marks, "
                    "and excellent 28-day attendance."
                ),
            },
            {
                "name": "Sahan Wickramasinghe",
                "email": "sahan@uom.lk",
                "events": ["110mH", "400mH"],
                "visibility": VisibilityLevel.SCOUTS.value,
                "grad_year": 2027,
                "bio": "Hurdler focused on lead-leg efficiency and rhythm between barriers.",
                "ai_summary": (
                    "Disciplined hurdler posting steady verified marks and consistent sprint gait form."
                ),
            },
            {
                "name": "Amaya Gunasekara",
                "email": "amaya@uom.lk",
                "events": ["800m", "1500m"],
                "visibility": VisibilityLevel.COACH_ONLY.value,  # intentionally hidden from scouts
                "grad_year": 2028,
                "bio": "Middle-distance athlete keeping profile coach-only this semester.",
                "ai_summary": None,
            },
            {
                "name": "Ravidu Bandara",
                "email": "ravidu@uom.lk",
                "events": ["Long Jump", "100m"],
                "visibility": VisibilityLevel.SCOUTS.value,
                "grad_year": 2026,
                "bio": "Speed-jumper with verified inter-university long jump finals mark.",
                "ai_summary": (
                    "Versatile explosive athlete combining verified jump distance with sprint speed "
                    "and consistent coaching attendance."
                ),
            },
            {
                "name": "Chamodi De Silva",
                "email": "chamodi@uom.lk",
                "events": ["400m", "4x400m"],
                "visibility": VisibilityLevel.SCOUTS.value,
                "grad_year": 2029,
                "bio": "First-year squad recruit completing onboarding week.",
                "ai_summary": (
                    "Promising newcomer building baseline track volume with early verified potential."
                ),
            },
        ]

        athletes: dict[str, User] = {}
        for spec in athlete_specs:
            user = User(
                name=spec["name"],
                email=spec["email"],
                password_hash=pw_hash,
                role=UserRole.ATHLETE.value,
                university="University of Moratuwa",
            )
            db.add(user)
            db.flush()
            db.add(
                AthleteProfile(
                    user_id=user.id,
                    events=spec["events"],
                    visibility=spec["visibility"],
                    grad_year=spec["grad_year"],
                    bio=spec["bio"],
                    ai_summary=spec["ai_summary"],
                )
            )
            athletes[spec["email"]] = user

        kavindu = athletes["kavindu@uom.lk"]
        nethmi = athletes["nethmi@uom.lk"]
        tharindu = athletes["tharindu@uom.lk"]
        dinithi = athletes["dinithi@uom.lk"]
        sahan = athletes["sahan@uom.lk"]
        amaya = athletes["amaya@uom.lk"]
        ravidu = athletes["ravidu@uom.lk"]
        chamodi = athletes["chamodi@uom.lk"]

        # ------------------------------------------------------------------
        # 3. 28 Days of Realistic Track Sessions
        # ------------------------------------------------------------------
        base_sessions_template = [
            # (days_ago, title, session_type, distance_m, duration_min, intervals, intensity_pct)
            (27, "Block Starts & Accel 30m", "speed", 900, 60, 8, 82),
            (25, "Tempo Strides 6x200m", "tempo", 1200, 65, 6, 70),
            (23, "Speed Endurance 4x150m", "speed_endurance", 1000, 70, 4, 85),
            (21, "Recovery Mobility & Jog", "recovery", 800, 45, None, 55),
            (20, "Flying 30m Mechanics", "speed", 1100, 65, 6, 86),
            (18, "Extensive Tempo 8x150m", "tempo", 1200, 60, 8, 72),
            (16, "Wicket Runs & Posture", "mechanics", 950, 55, 6, 78),
            (14, "Light Shakeout Strides", "recovery", 700, 40, None, 58),
            (13, "Acceleration Ladder", "speed", 1050, 65, 6, 84),
            (11, "Special Endurance 3x250m", "speed_endurance", 1100, 75, 3, 88),
            (9, "Track Circuit & Strides", "tempo", 1250, 65, 5, 72),
            (7, "Active Recovery & Drills", "recovery", 650, 40, None, 55),
            # Current acute 7-day block (normal baseline for squad)
            (6, "Race Model Starts 4x60m", "speed", 960, 60, 4, 88),
            (4, "Tempo 5x200m Controlled", "tempo", 1000, 60, 5, 72),
            (2, "Top-End Velocity 4x40m", "speed", 880, 60, 4, 90),
            (1, "Pre-Meet Tune-Up Strides", "recovery", 600, 40, 4, 65),
        ]

        # Normal squad attendance map
        for days_ago, title, s_type, dist, dur, intervals, intensity in base_sessions_template:
            s_date = today - timedelta(days=days_ago)
            sess = SquadSession(
                coach_id=coach.id,
                date=s_date,
                title=title,
                session_type=s_type,
                distance_m=dist,
                duration_min=dur,
                intervals_count=intervals,
                intensity_pct=intensity,
                load_score=calculate_session_load(dist, intensity, dur, intervals),
            )
            db.add(sess)
            db.flush()

            attendees = [kavindu, nethmi, dinithi, sahan, ravidu]
            if days_ago % 2 == 0 or days_ago <= 14:
                attendees.append(amaya)
            if days_ago != 18:
                attendees.append(tharindu)
            # Chamodi is cold-start: only attended the last 5 days
            if days_ago <= 5:
                attendees.append(chamodi)

            for a in attendees:
                db.add(
                    SessionAttendance(
                        session_id=sess.id,
                        athlete_id=a.id,
                        confirmed_by_coach=True,
                    )
                )

        # Deliberate Red-zone pre-meet volume spike for demo sprinter (Kavindu) + moderate bump for Nethmi & Tharindu
        spike_sessions = [
            (5, "Extra Pre-Meet Sprint Volume (6x150m)", "speed_endurance", 1800, 75, 6, 94, [kavindu]),
            (3, "Double Session — Heavy Block Work", "speed", 1600, 70, 8, 95, [kavindu, nethmi]),
            (0, "Unplanned Time-Trial Repeats", "speed_endurance", 1400, 60, 4, 92, [kavindu, tharindu]),
        ]
        for days_ago, title, s_type, dist, dur, intervals, intensity, group in spike_sessions:
            sess = SquadSession(
                coach_id=coach.id,
                date=today - timedelta(days=days_ago),
                title=title,
                session_type=s_type,
                distance_m=dist,
                duration_min=dur,
                intervals_count=intervals,
                intensity_pct=intensity,
                load_score=calculate_session_load(dist, intensity, dur, intervals),
                notes="Extra volume logged prior to Inter-University Trials.",
            )
            db.add(sess)
            db.flush()
            for a in group:
                db.add(
                    SessionAttendance(
                        session_id=sess.id,
                        athlete_id=a.id,
                        confirmed_by_coach=True,
                    )
                )

        # ------------------------------------------------------------------
        # 4. Sample Form Checks (including one >14 days old!)
        # ------------------------------------------------------------------
        form_check_specs = [
            # Kavindu: fresh high-severity overstriding flag
            {
                "athlete": kavindu,
                "movement_type": MovementType.RUNNING_GAIT.value,
                "days_ago": 2,
                "form_score": 71,
                "confidence": 0.91,
                "angles": {"knee_flexion_deg": 148, "trunk_lean_deg": 11, "foot_strike_offset_cm": 14.2},
                "flags": [
                    {
                        "code": "overstriding",
                        "label": "Overstriding at max velocity",
                        "severity": "high",
                        "metric": "14.2 cm ahead of CoM",
                    }
                ],
                "cues": [
                    "Strike under your hips during upright sprinting.",
                    "Cue quick ground contact with tall posture.",
                ],
                "trust_tag": TrustTag.COACH_WITNESSED.value,
                "is_public": True,
            },
            # Kavindu: older clip (>14 days old — must be flagged outdated=True, weight=0.0)
            {
                "athlete": kavindu,
                "movement_type": MovementType.SPRINT_START.value,
                "days_ago": 21,
                "form_score": 68,
                "confidence": 0.87,
                "angles": {"torso_rise_deg": 38, "shin_angle_deg": 52, "knee_drive_deg": 84},
                "flags": [
                    {
                        "code": "early_torso_rise",
                        "label": "Early torso rise out of blocks",
                        "severity": "moderate",
                        "metric": "38 deg at step 2",
                    }
                ],
                "cues": ["Stay patient through the first 10m drive phase."],
                "trust_tag": TrustTag.SELF_SUBMITTED.value,
                "is_public": True,
            },
            # Dinithi: clean recent check
            {
                "athlete": dinithi,
                "movement_type": MovementType.RUNNING_GAIT.value,
                "days_ago": 4,
                "form_score": 89,
                "confidence": 0.94,
                "angles": {"knee_flexion_deg": 159, "trunk_lean_deg": 7, "cadence_spm": 248},
                "flags": [],
                "cues": ["Maintain relaxed shoulder swing into the final 50m."],
                "trust_tag": TrustTag.COACH_WITNESSED.value,
                "is_public": True,
            },
            # Nethmi: recent moderate flag
            {
                "athlete": nethmi,
                "movement_type": MovementType.RUNNING_GAIT.value,
                "days_ago": 6,
                "form_score": 78,
                "confidence": 0.88,
                "angles": {"knee_flexion_deg": 152, "trunk_lean_deg": 14},
                "flags": [
                    {
                        "code": "late_trunk_collapse",
                        "label": "Slight forward trunk collapse under fatigue",
                        "severity": "moderate",
                        "metric": "14 deg lean",
                    }
                ],
                "cues": ["Keep eyes fixed 20m ahead in the home straight."],
                "trust_tag": TrustTag.SELF_SUBMITTED.value,
                "is_public": True,
            },
            # Ravidu: stale clip (>14 days old)
            {
                "athlete": ravidu,
                "movement_type": MovementType.SPRINT_START.value,
                "days_ago": 18,
                "form_score": 82,
                "confidence": 0.85,
                "angles": {"torso_rise_deg": 44, "shin_angle_deg": 47},
                "flags": [],
                "cues": ["Good low projection angle through step 3."],
                "trust_tag": TrustTag.COACH_WITNESSED.value,
                "is_public": True,
            },
            # Sahan: recent good check
            {
                "athlete": sahan,
                "movement_type": MovementType.RUNNING_GAIT.value,
                "days_ago": 3,
                "form_score": 86,
                "confidence": 0.90,
                "angles": {"knee_flexion_deg": 156, "trunk_lean_deg": 8},
                "flags": [],
                "cues": ["Keep aggressive lead-leg attack between hurdles."],
                "trust_tag": TrustTag.COACH_WITNESSED.value,
                "is_public": True,
            },
        ]

        for fc in form_check_specs:
            created = now - timedelta(days=fc["days_ago"])
            fresh = compute_clip_freshness(created, now)
            db.add(
                FormCheck(
                    athlete_id=fc["athlete"].id,
                    movement_type=fc["movement_type"],
                    raw_video_url=f"/uploads/raw-clips/demo_{fc['athlete'].name.split()[0].lower()}_{fc['days_ago']}d.mp4",
                    overlay_video_url=f"/uploads/overlays/demo_{fc['athlete'].name.split()[0].lower()}_{fc['days_ago']}d_overlay.mp4",
                    form_score=fc["form_score"],
                    confidence=fc["confidence"],
                    angles_json=fc["angles"],
                    flags_json=fc["flags"],
                    coaching_cues=fc["cues"],
                    trust_tag=fc["trust_tag"],
                    clip_freshness=fresh["clip_freshness"],
                    is_outdated=fresh["is_outdated"],
                    is_public=fc["is_public"],
                    created_at=created,
                )
            )

        # ------------------------------------------------------------------
        # 5. Achievements (Verified + Self-Reported)
        # ------------------------------------------------------------------
        achievement_specs = [
            (kavindu, "100m", "10.82s", "Inter-University Athletics Meet 2026", 45, AchievementStatus.COACH_VERIFIED.value),
            (kavindu, "200m", "21.95s", "SLUSA Western Trials 2026", 90, AchievementStatus.ORGANIZER_VERIFIED.value),
            (kavindu, "100m", "10.69s", "Practice Time Trial (Hand-Timed)", 7, AchievementStatus.SELF_REPORTED.value),
            (nethmi, "400m", "56.40s", "Inter-University Athletics Meet 2026", 45, AchievementStatus.COACH_VERIFIED.value),
            (nethmi, "800m", "2:12.80", "National Youth Championship 2026", 120, AchievementStatus.SELF_REPORTED.value),
            (tharindu, "100m", "11.05s", "SLUSA Western Trials 2026", 90, AchievementStatus.COACH_VERIFIED.value),
            (dinithi, "200m", "24.85s", "Inter-University Athletics Meet 2026", 45, AchievementStatus.ORGANIZER_VERIFIED.value),
            (dinithi, "400m", "55.90s", "UoM Track Classic 2026", 30, AchievementStatus.COACH_VERIFIED.value),
            (sahan, "110mH", "14.92s", "Inter-University Athletics Meet 2026", 45, AchievementStatus.COACH_VERIFIED.value),
            (amaya, "1500m", "4:48.10", "UoM Intra-Faculty Meet 2026", 60, AchievementStatus.SELF_REPORTED.value),
            (ravidu, "Long Jump", "7.18m", "Inter-University Athletics Meet 2026", 45, AchievementStatus.ORGANIZER_VERIFIED.value),
        ]
        for athlete, event_name, result_val, meet_name, days_ago, st in achievement_specs:
            is_verified = st != AchievementStatus.SELF_REPORTED.value
            db.add(
                Achievement(
                    athlete_id=athlete.id,
                    event=event_name,
                    result_value=result_val,
                    meet_name=meet_name,
                    meet_date=today - timedelta(days=days_ago),
                    proof_url=f"/uploads/proofs/{athlete.name.split()[0].lower()}_{event_name.lower().replace(' ', '_')}.pdf",
                    status=st,
                    verified_by=coach.id if is_verified else None,
                    verified_at=(now - timedelta(days=max(1, days_ago - 2))) if is_verified else None,
                )
            )

        # ------------------------------------------------------------------
        # 6. Initial Scout Shortlist Entry
        # ------------------------------------------------------------------
        db.add(
            Shortlist(
                scout_id=scout.id,
                athlete_id=dinithi.id,
                note="Strong verified 200m/400m double and consistent form trend.",
            )
        )

        db.commit()
        print("Seed complete!")
        print(f"  Coach: {coach.email} / {DEMO_PASSWORD}")
        print(f"  Scout: {scout.email} / {DEMO_PASSWORD}")
        print(f"  Demo Sprinter (Red-zone spike): {kavindu.email} / {DEMO_PASSWORD}")
        print(f"  Cold-start Athlete (<14d history): {chamodi.email} / {DEMO_PASSWORD}")
        print(f"  Coach-only Athlete (hidden from scouts): {amaya.email} / {DEMO_PASSWORD}")
        print(f"  Total Athletes seeded: {len(athletes)}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_database(reset="--reset" in sys.argv)
