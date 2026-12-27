# KinetiQ — SpiritX 2.0 (Team BackTrack)

AI Biomechanics, Session Load & Verified Athlete Passport for Track Sports.

Built for **SpiritX 2.0** by **Team BackTrack** (University of Moratuwa).

## Architecture (Hybrid Monorepo)

| Folder | Stack | Owner | Audience |
|---|---|---|---|
| `backend/` | Python FastAPI + Supabase (PostgreSQL & Storage) | Madhura *(Core & Load Engine)*, Inusha *(Vision, LLM & Docker)* | Shared API for all clients |
| `mobile_flutter/` | Flutter (Android) | Amanda | Track Athletes |
| `web_nextjs/` | Next.js + Tailwind CSS | Raneesha | Track Coaches & External Scouts |
| `sample_data/` | Seed scripts, mock JSON fixtures & local test clips *(videos gitignored)* | Inusha & Madhura | Dev & Demo |
| `docs/` | API contract & architecture notes | All | Parallel development |

## Parallel Branching Model

Never commit directly to `main`. Each teammate works on their own branch and opens a Pull Request into `main`:

- `feat/backend-core` — **Madhura Ravishan** (FastAPI core, DB schema, JWT/RBAC, 2-layer privacy, `load_engine.py`, storage, `seed.py`)
- `feat/vision-engine` — **Inusha Thathsara** (`vision_engine.py`, `llm_service.py`, Docker/HF Spaces deployment, mock fixtures, integration checks & demo coordination)
- `feat/flutter-athlete` — **Amanda Ariyawansa** (`mobile_flutter/` — Athlete dashboard, Form Check camera guide & upload, Passport)
- `feat/nextjs-coach-scout` — **Raneesha Fernando** (`web_nextjs/` — Coach & Scout portals, Vercel deploy)

See [CONTRIBUTING.md](CONTRIBUTING.md), [docs/API_CONTRACT.md](docs/API_CONTRACT.md), and [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) before starting.

## Module Guides
- [Shared Design System & Terminology](docs/DESIGN_SYSTEM.md) — colors, Trust Badges, Risk Zones & naming rules for all clients
- [Session Load Engine & Integration Guide](docs/guides/BACKEND_AND_LOAD.md) — `feat/backend-core` (Madhura Ravishan)
- [AI Vision, Gemini & Deployment Guide](docs/guides/VISION_ENGINE.md) — `feat/vision-engine` (Inusha Thathsara)
- [Flutter Android App Guide](docs/guides/FLUTTER_ATHLETE.md) — `feat/flutter-athlete` (Amanda Ariyawansa)
- [Next.js Web App Guide](docs/guides/NEXTJS_WEB_AND_LLM.md) — `feat/nextjs-coach-scout` (Raneesha Fernando)

## Quick Start

### 1. Backend (`FastAPI`)
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp ../.env.example .env   # fill in your Supabase & Gemini keys
uvicorn app.main:app --reload
```
Interactive API docs: `http://localhost:8000/docs`

### 2. Web App (`Next.js` — Coach & Scout)
See `web_nextjs/README.md`.

### 3. Mobile App (`Flutter` — Athlete)
See `mobile_flutter/README.md`.

## Responsible-Use Note
KinetiQ provides **decision-support risk indicators, not medical diagnosis**. External scouts never receive private workload or injury-risk alerts (enforced strictly on the backend).
