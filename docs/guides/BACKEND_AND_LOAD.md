# Module Guide — Session Load Engine & Integration

**Owner:** Madhura Ravishan  
**Branch:** `feat/backend-core`  
**Paths:** `backend/app/core/`, `backend/app/db/`, `backend/app/api/`, `backend/app/services/load_engine.py`, `backend/app/services/storage.py`, `sample_data/seed.py`

---

## 1. Responsibilities
1. **Database & Storage (Supabase):** PostgreSQL schema + 3 Storage buckets (`raw-clips`, `overlays`, `proofs`).
2. **Auth & Security:** Password hashing (`bcrypt`), JWT tokens, RBAC guards (`require_athlete`, `require_coach`, `require_scout`).
3. **2-Layer Privacy Enforcement:** Guarantee `/api/scout/**` **never** returns private fields (`load_score`, `acwr`, `risk_zone`, `readiness_score`, `flags_json`, `coaching_cues`).
4. **Session Load Engine (`load_engine.py`):** ACWR + weekly spike calculation + 14-day clip freshness decay.
5. **Integration Prep:** Keep Swagger `/docs` updated, maintain `seed.py`, and coordinate API wiring with Inusha (`vision_engine.py`, `llm_service.py`, Docker/HF Spaces deployment).

---

## 2. Standard Database Schema (Exact Table & Column Names)

- **`users`**: `id` (UUID PK), `name`, `email` (unique), `password_hash`, `role` (`athlete` | `coach` | `scout`), `university`, `created_at`
- **`athlete_profiles`**: `user_id` (PK/FK → `users.id`), `events` (text[], e.g. `["100m", "200m"]`), `visibility` (`private` | `coach_only` | `scouts`, default `coach_only`), `ai_summary` (text, cached)
- **`squad_sessions`**: `id` (UUID PK), `coach_id` (FK → `users.id`), `date` (date), `title` (text), `distance_m` (int), `intensity_pct` (int 1–100), `load_score` (float), `created_at`
- **`session_attendance`**: `session_id` (FK), `athlete_id` (FK), `confirmed_by_coach` (bool, default `true`) — composite PK `(session_id, athlete_id)`
- **`form_checks`**: `id` (UUID PK), `athlete_id` (FK), `movement_type` (`sprint_start` | `running_gait`), `raw_video_url`, `overlay_video_url`, `form_score` (int 0–100), `confidence` (float 0–1), `angles_json` (JSONB), `flags_json` (JSONB), `coaching_cues` (JSONB, cached), `trust_tag` (`self_submitted` | `coach_witnessed`), `created_at`
- **`achievements`**: `id` (UUID PK), `athlete_id` (FK), `event`, `result_value`, `meet_name`, `proof_url`, `status` (`self_reported` | `coach_verified` | `organizer_verified`), `verified_by` (FK nullable), `created_at`
- **`shortlists`**: `scout_id` (FK), `athlete_id` (FK), `note` (text), `created_at` — composite PK `(scout_id, athlete_id)`

---

## 3. Session Load Engine Contract (`backend/app/services/load_engine.py`)

Implement pure, testable functions so they are easy to demo and unit-test:

```python
def calculate_session_load(distance_m: int, intensity_pct: int) -> float:
    """Example: distance_m * (intensity_pct / 100.0)"""

def compute_athlete_readiness(
    sessions: list[dict],          # last 28 days of confirmed sessions
    recent_form_checks: list[dict] # Form Checks with created_at & flags_json
) -> dict:
    """
    Returns:
    {
        "acute_load_7d": float,
        "chronic_weekly_avg_28d": float,
        "acwr": float | None,          # None if chronic baseline is too small
        "risk_zone": "green" | "amber" | "red",
        "readiness_score": int,        # 0-100
        "active_gait_flags": list[dict], # decayed over 14 days
        "risk_reasons": list[str]      # human-readable explanations
    }
    """
```

### Threshold Guidelines (Documented & Explainable)
- **ACWR = `acute_load_7d / chronic_weekly_avg_28d`** *(guard against division by zero if `< 2` weeks of history)*
- **Green:** `0.8 <= acwr <= 1.3`
- **Amber:** `1.3 < acwr <= 1.5` *(or `< 0.8` under-loaded)*
- **Red:** `acwr > 1.5` *(or sharp weekly jump > 30% combined with active gait flags)*
- **14-day clip freshness decay:**
  - `age_days <= 14`: `weight = exp(-age_days / 14.0)` (or linear decay `1 - age_days / 14`)
  - `age_days > 14`: `weight = 0.0`, mark `is_outdated = True` (never drive current Red alerts from stale clips)

---

## 4. Consistency & Integration Checklist
- [ ] All timestamps stored as **UTC ISO 8601** (`2026-12-27T10:30:00Z`).
- [ ] All errors return standard FastAPI JSON: `{"detail": "Clear error message"}` with proper HTTP codes (`400`, `401`, `403`, `404`, `422`).
- [ ] `/api/scout/**` uses a dedicated Pydantic **PublicScoutPassportResponse** schema so private fields cannot accidentally serialize.
- [ ] CORS allows `http://localhost:3000` (Next.js dev) and your deployed Vercel URL.
- [ ] `sample_data/seed.py` creates: **1 coach**, **1 scout**, **8–10 track athletes**, **4 weeks of squad sessions** (including at least 1 `red`, 2 `amber`, and several `green` runners), sample Form Checks, and both `coach_verified` & `self_reported` achievements.
