"""
Owner: Madhura Ravishan (feat/backend-core)
Session Load & Injury-Risk Engine (Load Guard):
- Session load = effective volume (distance/duration/intervals) × intensity factor
- Rolling 7-day Acute vs 28-day Chronic workload ratio (ACWR) + week-over-week volume jump
- Cold-start guard: if athlete has < 14 days of history, never trigger false Red ACWR spikes;
  use a safe baseline load threshold instead
- Risk zones: Green / Amber / Red with explainable contributing-factor strings
- 14-day clip freshness decay: form checks older than 14 days are flagged outdated=True
  with decayed weight 0.0 (stale clips never drive current Red alerts)
"""
from datetime import date, datetime, timedelta, timezone
import math
from typing import Any, Optional

FRESHNESS_WINDOW_DAYS = 14.0
COLD_START_MIN_DAYS = 14
BASELINE_HIGH_WEEKLY_LOAD = 2800.0   # conservative threshold during cold-start
BASELINE_MODERATE_WEEKLY_LOAD = 1800.0


def _ensure_utc(dt: datetime | str | None) -> datetime:
    if dt is None:
        return datetime.now(timezone.utc)
    if isinstance(dt, str):
        parsed = datetime.fromisoformat(dt.replace("Z", "+00:00"))
        return parsed if parsed.tzinfo else parsed.replace(tzinfo=timezone.utc)
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def _to_date(value: date | datetime | str) -> date:
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    return date.fromisoformat(str(value)[:10])


def calculate_session_load(
    distance_m: int = 0,
    intensity_pct: int = 70,
    duration_min: Optional[float] = None,
    intervals_count: Optional[int] = None,
) -> float:
    """Compute a deterministic track session load score.

    Primary formula (when distance is logged):
        load = distance_m * (intensity_pct / 100.0)

    Fallbacks when distance is not provided:
        - duration_min * 50.0 * (intensity_pct / 100.0)
        - intervals_count * 120.0 * (intensity_pct / 100.0)

    If both distance_m and intervals_count are logged, distance already captures
    total volume; intensity_pct scales the physiological demand.
    """
    intensity = max(1, min(100, int(intensity_pct or 70))) / 100.0

    if distance_m and distance_m > 0:
        return round(float(distance_m) * intensity, 2)
    if duration_min and duration_min > 0:
        return round(float(duration_min) * 50.0 * intensity, 2)
    if intervals_count and intervals_count > 0:
        return round(float(intervals_count) * 120.0 * intensity, 2)
    return 0.0


def compute_clip_freshness(
    created_at: datetime | str,
    reference_time: Optional[datetime] = None,
    window_days: float = FRESHNESS_WINDOW_DAYS,
) -> dict[str, Any]:
    """Compute exponential freshness weight & outdated flag for a Form Check clip."""
    now = _ensure_utc(reference_time)
    created = _ensure_utc(created_at)
    age_days = max(0.0, (now - created).total_seconds() / 86400.0)

    if age_days > window_days:
        return {
            "age_days": round(age_days, 1),
            "clip_freshness": 0.0,
            "weight": 0.0,
            "outdated": True,
            "is_outdated": True,
        }

    # Exponential decay across the 14-day window: 1.0 on day 0 -> ~0.37 on day 14
    weight = round(math.exp(-age_days / window_days), 3)
    return {
        "age_days": round(age_days, 1),
        "clip_freshness": weight,
        "weight": weight,
        "outdated": False,
        "is_outdated": False,
    }


def _evaluate_gait_flags(
    recent_form_checks: list[dict[str, Any]],
    reference_time: datetime,
) -> tuple[list[dict[str, Any]], bool]:
    """Return decayed active gait flags and whether any fresh high-severity flag exists."""
    active_flags: list[dict[str, Any]] = []
    has_fresh_critical_flag = False

    for fc in recent_form_checks:
        freshness = compute_clip_freshness(fc.get("created_at"), reference_time)
        raw_flags = fc.get("flags_json") or []
        if not isinstance(raw_flags, list):
            continue

        for flag in raw_flags:
            if not isinstance(flag, dict):
                flag_entry = {"label": str(flag), "severity": "moderate"}
            else:
                flag_entry = dict(flag)

            severity = str(flag_entry.get("severity", "moderate")).lower()
            enriched = {
                **flag_entry,
                "form_check_id": fc.get("id"),
                "movement_type": fc.get("movement_type"),
                "age_days": freshness["age_days"],
                "weight": freshness["weight"],
                "clip_freshness": freshness["clip_freshness"],
                "outdated": freshness["outdated"],
                "is_outdated": freshness["is_outdated"],
            }
            active_flags.append(enriched)

            if not freshness["outdated"] and freshness["weight"] >= 0.35 and severity in {"high", "severe", "critical"}:
                has_fresh_critical_flag = True

    # Sort fresh, higher-weight flags first
    active_flags.sort(key=lambda f: (f["outdated"], -f["weight"]))
    return active_flags, has_fresh_critical_flag


def build_daily_load_series(
    sessions: list[dict[str, Any]],
    reference_date: Optional[date] = None,
    days: int = 28,
) -> list[dict[str, Any]]:
    """Build a contiguous daily load series for charts (last N days)."""
    end_date = reference_date or datetime.now(timezone.utc).date()
    start_date = end_date - timedelta(days=days - 1)
    by_day: dict[date, dict[str, Any]] = {
        start_date + timedelta(days=i): {
            "date": (start_date + timedelta(days=i)).isoformat(),
            "load_score": 0.0,
            "distance_m": 0,
            "session_count": 0,
        }
        for i in range(days)
    }

    for s in sessions:
        s_date = _to_date(s["date"])
        if s_date not in by_day:
            continue
        load = float(
            s.get("load_score")
            if s.get("load_score") is not None
            else calculate_session_load(
                distance_m=int(s.get("distance_m") or 0),
                intensity_pct=int(s.get("intensity_pct") or 70),
                duration_min=s.get("duration_min"),
                intervals_count=s.get("intervals_count"),
            )
        )
        by_day[s_date]["load_score"] = round(by_day[s_date]["load_score"] + load, 2)
        by_day[s_date]["distance_m"] += int(s.get("distance_m") or 0)
        by_day[s_date]["session_count"] += 1

    return [by_day[start_date + timedelta(days=i)] for i in range(days)]


def compute_athlete_readiness(
    sessions: list[dict[str, Any]],
    recent_form_checks: list[dict[str, Any]],
    reference_time: Optional[datetime] = None,
) -> dict[str, Any]:
    """Compute ACWR, weekly jump, risk zone, readiness score, and explainable reasons.

    Cold-start protection:
        If the athlete's confirmed session history spans < 14 days (oldest to today),
        ACWR is returned as None and risk is evaluated against a baseline weekly load
        threshold instead of triggering false Red spikes.
    """
    now = _ensure_utc(reference_time)
    today = now.date()
    acute_start = today - timedelta(days=6)
    prev_week_start = today - timedelta(days=13)
    prev_week_end = today - timedelta(days=7)
    chronic_start = today - timedelta(days=27)

    acute_load_7d = 0.0
    previous_week_load = 0.0
    chronic_load_28d = 0.0
    earliest_date: Optional[date] = None

    for s in sessions:
        s_date = _to_date(s["date"])
        if earliest_date is None or s_date < earliest_date:
            earliest_date = s_date

        load = float(
            s.get("load_score")
            if s.get("load_score") is not None
            else calculate_session_load(
                distance_m=int(s.get("distance_m") or 0),
                intensity_pct=int(s.get("intensity_pct") or 70),
                duration_min=s.get("duration_min"),
                intervals_count=s.get("intervals_count"),
            )
        )

        if chronic_start <= s_date <= today:
            chronic_load_28d += load
        if prev_week_start <= s_date <= prev_week_end:
            previous_week_load += load
        if acute_start <= s_date <= today:
            acute_load_7d += load

    acute_load_7d = round(acute_load_7d, 2)
    previous_week_load = round(previous_week_load, 2)
    chronic_weekly_avg_28d = round(chronic_load_28d / 4.0, 2)

    history_span_days = ((today - earliest_date).days + 1) if earliest_date else 0
    is_cold_start = history_span_days < COLD_START_MIN_DAYS or chronic_weekly_avg_28d < 200.0

    # Week-over-week volume jump %
    weekly_jump_pct: Optional[float] = None
    if previous_week_load > 0:
        weekly_jump_pct = round(((acute_load_7d - previous_week_load) / previous_week_load) * 100.0, 1)

    active_gait_flags, has_fresh_critical_flag = _evaluate_gait_flags(recent_form_checks, now)
    fresh_flags = [f for f in active_gait_flags if not f["outdated"]]
    stale_flags = [f for f in active_gait_flags if f["outdated"]]

    risk_reasons: list[str] = []
    acwr: Optional[float] = None

    if is_cold_start:
        # Cold-start guard: never emit false Red ACWR spikes with <14 days of history
        if acute_load_7d > BASELINE_HIGH_WEEKLY_LOAD:
            risk_zone = "amber"
            readiness_score = 68
            risk_reasons.append(
                f"Cold-start baseline active ({history_span_days}d history): 7-day load "
                f"({acute_load_7d:.0f}) exceeds safe baseline threshold ({BASELINE_HIGH_WEEKLY_LOAD:.0f})."
            )
        elif acute_load_7d > BASELINE_MODERATE_WEEKLY_LOAD:
            risk_zone = "green"
            readiness_score = 84
            risk_reasons.append(
                f"Cold-start baseline active ({history_span_days}d history): workload is within "
                f"expected early-season range ({acute_load_7d:.0f})."
            )
        else:
            risk_zone = "green"
            readiness_score = 90
            risk_reasons.append(
                f"Cold-start baseline active ({history_span_days}d history < {COLD_START_MIN_DAYS}d): "
                "using baseline threshold instead of ACWR to avoid false spikes."
            )
        if has_fresh_critical_flag:
            risk_zone = "amber"
            readiness_score = min(readiness_score, 65)
            risk_reasons.append("Recent Form Check flagged a high-severity biomechanical issue.")
    else:
        acwr = round(acute_load_7d / chronic_weekly_avg_28d, 2)

        if acwr > 1.5:
            risk_zone = "red"
            readiness_score = max(25, int(75 - (acwr - 1.3) * 70))
            risk_reasons.append(
                f"Elevated ACWR of {acwr:.2f} (7d load {acute_load_7d:.0f} vs 28d weekly avg "
                f"{chronic_weekly_avg_28d:.0f}) exceeds the 1.50 high-risk threshold."
            )
        elif weekly_jump_pct is not None and weekly_jump_pct > 30.0 and fresh_flags:
            risk_zone = "red"
            readiness_score = 42
            risk_reasons.append(
                f"Sharp week-over-week load jump of +{weekly_jump_pct:.1f}% combined with "
                f"{len(fresh_flags)} active Form Check gait flag(s)."
            )
        elif acwr > 1.3:
            risk_zone = "amber"
            readiness_score = max(55, int(85 - (acwr - 1.2) * 55))
            risk_reasons.append(
                f"Moderate ACWR spike of {acwr:.2f} (above optimal 0.80–1.30 band). Monitor recovery."
            )
        elif weekly_jump_pct is not None and weekly_jump_pct > 25.0:
            risk_zone = "amber"
            readiness_score = 66
            risk_reasons.append(
                f"Week-over-week volume jumped +{weekly_jump_pct:.1f}% compared to last week."
            )
        elif acwr < 0.8:
            risk_zone = "amber"
            readiness_score = 72
            risk_reasons.append(
                f"Under-loaded ACWR of {acwr:.2f} (below 0.80 optimal band). Consider gradual build."
            )
        else:
            risk_zone = "green"
            readiness_score = min(98, int(92 - abs(acwr - 1.05) * 18))
            risk_reasons.append(
                f"Optimal ACWR of {acwr:.2f} within the 0.80–1.30 sweet spot."
            )

        if has_fresh_critical_flag and risk_zone != "red":
            risk_zone = "amber"
            readiness_score = min(readiness_score, 62)
            risk_reasons.append("Recent Form Check shows a high-severity mechanical flag requiring review.")
        elif fresh_flags:
            risk_reasons.append(
                f"{len(fresh_flags)} active Form Check flag(s) factored with 14-day freshness decay."
            )

    if stale_flags and not fresh_flags:
        risk_reasons.append(
            f"{len(stale_flags)} older Form Check flag(s) (>14 days) are marked outdated with 0.0 weight."
        )

    return {
        "acute_load_7d": acute_load_7d,
        "previous_week_load": previous_week_load,
        "chronic_weekly_avg_28d": chronic_weekly_avg_28d,
        "acwr": acwr,
        "weekly_jump_pct": weekly_jump_pct,
        "history_span_days": history_span_days,
        "cold_start_guard": is_cold_start,
        "risk_zone": risk_zone,
        "readiness_score": readiness_score,
        "active_gait_flags": active_gait_flags,
        "risk_reasons": risk_reasons,
    }
