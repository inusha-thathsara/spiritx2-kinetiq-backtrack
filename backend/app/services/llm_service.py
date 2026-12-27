"""
Owner: Inusha Thathsara (feat/vision-engine)
AI Coaching & Scouting Language Service (Google Gemini API):
- Structured JSON prompts turning deterministic angle flags into plain-language track cues
- Structured JSON prompts synthesizing verified PBs, form trends & confirmed attendance
  into Athlete Passport scouting summaries (PUBLIC/VERIFIED data ONLY — never ACWR or risk_zone)
- Deterministic template fallback whenever GEMINI_API_KEY is missing, rate-limited, or errors out.
- Decision-support language only — never medical diagnosis.
"""

from __future__ import annotations

import json
import os
from typing import Any

# Deterministic fallback templates (always available offline or on rate limits)
_CUE_TEMPLATES: dict[str, str] = {
    "overstriding": "Focus on landing with your foot closer underneath your hips rather than reaching forward.",
    "trunk_collapse": "Run tall through the hips with your chest upright and gaze steady down the track lane.",
    "low_knee_drive": "Add short A-skip and wicket drills during warm-ups to build quicker, higher front knee drive.",
    "early_torso_rise": "Stay patient in the first 3-5 acceleration steps and let your torso rise gradually out of the drive phase.",
    "steep_shin_angle": "Push backward firmly against the track so your shin projects forward during initial drive steps.",
}

_DEFAULT_CLEAN_CUES = [
    "Your measured running mechanics are within target ranges — keep building rhythm with relaxed shoulders and steady cadence.",
    "Re-test with a fresh 10-15 second side-view clip every 2 weeks or before major meets to track consistency.",
]


def _template_coaching_cues(flags_json: list[dict[str, Any]]) -> list[str]:
    cues: list[str] = []
    for flag in flags_json:
        code = str(flag.get("code", "")).strip().lower()
        if code in _CUE_TEMPLATES and _CUE_TEMPLATES[code] not in cues:
            cues.append(_CUE_TEMPLATES[code])
    if not cues:
        return list(_DEFAULT_CLEAN_CUES)
    if len(cues) == 1:
        cues.append("Film another 10-15 second side-view clip after 2-3 technical sessions to confirm improvement.")
    return cues[:4]


def _template_passport_summary(
    athlete_name: str,
    events: list[str],
    verified_achievements: list[dict[str, Any]],
    form_trend: list[dict[str, Any]],
    confirmed_sessions_count: int,
) -> str:
    events_str = ", ".join(events) if events else "track athletics"
    parts = [f"{athlete_name} competes in {events_str}."]

    verified_only = [
        a for a in verified_achievements
        if str(a.get("status", "")).lower() in ("coach_verified", "organizer_verified")
    ]
    if verified_only:
        highlights = ", ".join(
            f"{a.get('event', '')} ({a.get('result_value', '')})".strip()
            for a in verified_only[:2]
        )
        parts.append(f"Verified competition marks include {highlights}.")

    if len(form_trend) >= 2:
        first_score = form_trend[0].get("form_score")
        last_score = form_trend[-1].get("form_score")
        if first_score is not None and last_score is not None:
            parts.append(f"Form Check evaluations moved from {first_score} to {last_score} across recent screenings.")
    elif len(form_trend) == 1 and form_trend[0].get("form_score") is not None:
        parts.append(f"Latest Form Check score is {form_trend[0]['form_score']}/100.")

    if confirmed_sessions_count > 0:
        parts.append(f"Backed by {confirmed_sessions_count} coach-confirmed squad sessions.")

    return " ".join(parts)


def _get_gemini_config() -> tuple[str, str]:
    try:
        from app.core.config import settings
        api_key = settings.gemini_api_key or os.getenv("GEMINI_API_KEY", "")
        model = settings.gemini_model or os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
        return api_key.strip(), model.strip()
    except Exception:
        return os.getenv("GEMINI_API_KEY", "").strip(), os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()


def _call_gemini_json(prompt: str, api_key: str, model: str) -> dict[str, Any]:
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=api_key)
    response = client.models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.3,
        ),
    )
    text = (response.text or "").strip()
    return json.loads(text)


def generate_coaching_cues(
    movement_type: str,
    angles_json: dict[str, Any],
    flags_json: list[dict[str, Any]],
) -> list[str]:
    """
    Return 2-4 concise, plain-language track coaching cues grounded strictly
    in the passed deterministic angles/flags. Falls back to templates if Gemini is unavailable.
    """
    api_key, model = _get_gemini_config()
    if not api_key:
        return _template_coaching_cues(flags_json)

    payload = {
        "movement_type": movement_type,
        "angles": angles_json,
        "flags": flags_json,
    }
    prompt = (
        "You are an athletics track technique assistant. Given the deterministic biomechanical "
        "measurements below, return JSON with key 'cues' containing 2 to 4 concise, actionable, "
        "plain-language track coaching cues. Rules: stay strictly grounded in the provided numbers/flags, "
        "never make medical diagnoses or claim injuries exist, and keep each cue under 22 words.\n"
        f"Data: {json.dumps(payload)}"
    )
    try:
        data = _call_gemini_json(prompt, api_key, model)
        cues = data.get("cues")
        if isinstance(cues, list) and all(isinstance(c, str) and c.strip() for c in cues) and len(cues) >= 1:
            return [c.strip() for c in cues[:4]]
    except Exception:
        pass
    return _template_coaching_cues(flags_json)


def generate_passport_summary(
    athlete_name: str,
    events: list[str],
    verified_achievements: list[dict[str, Any]],
    form_trend: list[dict[str, Any]],
    confirmed_sessions_count: int,
) -> str:
    """
    Return a crisp 2-3 sentence scouting summary using ONLY public/verified inputs.
    Privacy rule: NEVER accept or mention ACWR, workload spikes, or injury-risk warnings.
    """
    verified_only = [
        {
            "event": a.get("event"),
            "result_value": a.get("result_value"),
            "meet_name": a.get("meet_name"),
            "status": a.get("status"),
        }
        for a in verified_achievements
        if str(a.get("status", "")).lower() in ("coach_verified", "organizer_verified")
    ]

    api_key, model = _get_gemini_config()
    if not api_key:
        return _template_passport_summary(
            athlete_name, events, verified_only, form_trend, confirmed_sessions_count
        )

    payload = {
        "athlete_name": athlete_name,
        "events": events,
        "verified_achievements": verified_only,
        "form_trend": form_trend,
        "confirmed_sessions_count": confirmed_sessions_count,
    }
    prompt = (
        "You are writing a neutral, objective 2-3 sentence scouting summary for a university "
        "Track Athlete Passport. Return JSON with key 'summary' (a single string). Rules: use ONLY "
        "the verified data provided, never invent marks or rankings, and never mention injuries, "
        "medical status, or workload spikes.\n"
        f"Data: {json.dumps(payload)}"
    )
    try:
        data = _call_gemini_json(prompt, api_key, model)
        summary = data.get("summary")
        if isinstance(summary, str) and summary.strip():
            return summary.strip()
    except Exception:
        pass

    return _template_passport_summary(
        athlete_name, events, verified_only, form_trend, confirmed_sessions_count
    )
