# Sample Data & Local Test Clips

**Owners:** Inusha Thathsara (`feat/vision-engine`) & Madhura Ravishan (`feat/backend-core`)

- Raw video files (`*.mp4`, `*.mov`, etc.) are **gitignored** to keep the repository lightweight.
- Share `2–3` short `10–15s` straight-lane side-view track clips (`sprint_start` & `running_gait`) via Google Drive / WhatsApp and drop them here locally for testing.
- Use `mock_responses/` JSON fixtures (`form_check_result.json`, `coach_readiness_team.json`, `scout_passport_public.json`) so Flutter and Next.js can be built in parallel from Day 1 without waiting for live APIs.
- Use `seed.py` to populate PostgreSQL with realistic demo data (1 coach, 1 scout, 8–10 track athletes, 4 weeks of squad sessions, verified PBs).
