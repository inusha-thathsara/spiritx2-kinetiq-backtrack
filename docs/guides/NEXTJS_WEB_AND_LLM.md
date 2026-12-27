# Module Guide — Next.js Web App (Coach & Scout)

**Owner:** Raneesha Fernando  
**Branch:** `feat/nextjs-coach-scout`  
**Paths:** `web_nextjs/`

---

## 1. Responsibilities
1. Build the **Coach Portal** (`/coach/...`) in Next.js + Tailwind CSS.
2. Build the **External Scout Portal** (`/scout/...`) showing **public verified data only**.
3. Deploy the Next.js frontend to **Vercel**.
4. *(Use `sample_data/mock_responses/` JSON fixtures during Week 1 so UI development is never blocked on the live backend.)*

> **Note:** `backend/app/services/llm_service.py` (Gemini AI) is now owned by Inusha (`feat/vision-engine`). See the contract below for the exact cue/summary fields your UI consumes.

---

## 2. Recommended Next.js Structure (`web_nextjs/src/`)

```text
src/
├── app/
│   ├── page.tsx                       # Landing page + Login link
│   ├── login/page.tsx                 # Coach / Scout login
│   ├── coach/
│   │   ├── dashboard/page.tsx         # Team readiness + Verification Queue
│   │   ├── sessions/page.tsx          # Log squad workout + 1-click attendance
│   │   └── athletes/[id]/page.tsx     # 28-day ACWR chart + overlay video viewer
│   └── scout/
│       ├── discover/page.tsx          # Filter verified runners (event/uni/PB)
│       ├── athletes/[id]/page.tsx     # Public-only Passport + print/PDF export
│       └── shortlist/page.tsx         # Saved runners & contact request
├── components/
│   ├── TrustBadge.tsx                 # Exact labels/colors from DESIGN_SYSTEM.md
│   ├── RiskChip.tsx                   # Green / Amber / Red risk pill (Coach ONLY)
│   └── AcwrChart.tsx                  # Recharts 28-day load & ACWR trend
└── lib/
    ├── api.ts                         # Typed fetch wrapper using NEXT_PUBLIC_API_URL
    └── types.ts                       # TypeScript types matching API_CONTRACT.md
```

---

## 3. UI & Privacy Rules (CRITICAL)
- Read `API_BASE_URL` strictly from `process.env.NEXT_PUBLIC_API_URL` (set in `.env.local` and Vercel env vars).
- **Coach Portal:**
  - Show exact `risk_reasons[]` beside every `amber`/`red` runner (e.g., *"+35% weekly sprint volume spike + overstriding flag"*).
  - Keep **1-click attendance** fast — checkboxes pre-loaded with the coach's squad roster.
  - Display **proof photo/PDF** inside the Verification Queue so coaches can verify PBs accurately.
  - Show the non-medical disclaimer on readiness & Form Check pages.
- **Scout Portal:**
  - Consume **only `/api/scout/**`** endpoints — never reuse `/api/readiness/**` data.
  - Never render ACWR charts, risk zones, or gait warning flags on `/scout/**`.
  - Support crisp **PDF export** using `window.print()` with Tailwind `print:` classes.

---

## 4. Gemini AI Service Contract (`backend/app/services/llm_service.py`)

Keep these two function signatures stable for Backend integration:

```python
def generate_coaching_cues(
    movement_type: str,        # "sprint_start" | "running_gait"
    angles_json: dict,
    flags_json: list[dict],
) -> list[str]:
    """
    Returns 2-4 concise, plain-language track coaching cues grounded strictly
    in the passed deterministic angles/flags. Never invent injuries or diagnoses.
    """

def generate_passport_summary(
    athlete_name: str,
    events: list[str],
    verified_achievements: list[dict],
    form_trend: list[dict],
    confirmed_sessions_count: int,
) -> str:
    """
    Returns a crisp 2-3 sentence scouting summary using ONLY verified/public
    inputs (NO ACWR, NO risk_zone, NO private injury warnings!).
    """
```

### Free-Tier & Safety Guardrails
- **Use structured JSON output** from Gemini (e.g. `response_mime_type="application/json"`).
- **Cache in PostgreSQL** (`form_checks.coaching_cues`, `athlete_profiles.ai_summary`) — never call Gemini on every GET request!
- **Fallback on rate-limit/timeout:** Return deterministic template cues/summaries if the Gemini API call fails so demos never crash.
- **Privacy in prompts:** Never pass `acwr`, `risk_zone`, or `readiness_score` into `generate_passport_summary(...)`.

---

## 5. Build & Demo Checklist
- [ ] All Tailwind colors & badge labels match [../DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md) and Amanda's Flutter app.
- [ ] `npm run build` succeeds with zero TypeScript errors before opening a PR.
- [ ] Deployed cleanly on **Vercel** with `NEXT_PUBLIC_API_URL` configured.
