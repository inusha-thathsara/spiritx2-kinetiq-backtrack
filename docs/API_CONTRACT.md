# KinetiQ — API Contract (Day-1 Parallel Dev Reference)

Both `mobile_flutter/` (Athlete) and `web_nextjs/` (Coach & Scout) talk to `backend/` over REST JSON.
Base URL (local): `http://localhost:8000`
Interactive OpenAPI docs: `http://localhost:8000/docs`

## Auth Header
All protected endpoints expect:
```http
Authorization: Bearer <jwt_access_token>
```

## Trust Badge Enum Values
- `achievements.status`: `"self_reported"` | `"coach_verified"` | `"organizer_verified"`
- `form_checks.trust_tag`: `"self_submitted"` | `"coach_witnessed"`

## Privacy Boundary (CRITICAL)
- **Private (Athlete & Coach only):** `load_score`, `acwr`, `risk_zone`, `readiness_score`, `flags_json`, `coaching_cues`
- **Public (External Scouts via `/api/scout/**`):** identity, university, events, verified PBs/achievements, form score trends, public clips, coach-confirmed attendance summary, `ai_summary`
- `/api/scout/**` must **NEVER** return private ACWR, volume-spike, or injury-risk fields.

## Endpoints

### Health
- `GET /health` → `{ "status": "ok" }`

### Auth (`/api/auth`)
- `POST /api/auth/register` — `{ name, email, password, role, university }`
- `POST /api/auth/login` — `{ email, password }` → `{ access_token, token_type, user }`
- `GET /api/auth/me` → current user profile

### Form Check (`/api/form-checks`) — Athlete & Coach
- `POST /api/form-checks/upload` — `multipart/form-data`: `file` (`.mp4`/`.mov`, max 15s), `movement_type` (`sprint_start` | `running_gait`)
  - Returns: `{ id, movement_type, raw_video_url, overlay_video_url, form_score, confidence, angles_json, flags_json, coaching_cues, trust_tag, is_outdated, created_at }`
- `GET /api/form-checks/me` — athlete's own Form Check history
- `GET /api/form-checks/athlete/{athlete_id}` — coach-only view

### Squad Sessions (`/api/sessions`) — Coach
- `POST /api/sessions` — `{ date, title, distance_m, intensity_pct, attendee_ids[] }`
- `GET /api/sessions` — list squad sessions with confirmed attendance counts

### Readiness Dashboard (`/api/readiness`) — Coach Only
- `GET /api/readiness/team` — list athletes with `risk_zone` (`green` | `amber` | `red`), `acwr`, `active_gait_flags`, `risk_reasons[]`, `readiness_score`
- `GET /api/readiness/athlete/{athlete_id}` — 28-day load chart + Form Check history

### Athlete Passport & Verification (`/api/passport`)
- `GET /api/passport/me` — athlete's own passport + privacy setting
- `PATCH /api/passport/me/visibility` — `{ visibility: "private" | "coach_only" | "scouts" }`
- `POST /api/passport/achievements` — `multipart/form-data`: `event`, `result_value`, `meet_name`, `proof_file`
- `GET /api/passport/verification-queue` — *(Coach)* pending `self_reported` achievements & `self_submitted` clips
- `POST /api/passport/achievements/{id}/verify` — *(Coach)* `{ approve: true | false }`

### Scout Discovery (`/api/scout`) — Public Verified Layer Only
- `GET /api/scout/athletes?event=100m&university=&verified_only=true`
- `GET /api/scout/athletes/{athlete_id}` — **public-only** Track Athlete Passport (no ACWR/injury alerts)
- `POST /api/scout/shortlist` — `{ athlete_id, note }`
- `GET /api/scout/shortlist` — scout's saved runners
