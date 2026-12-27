# KinetiQ — SpiritX 2.0 (Team BackTrack)

AI Biomechanics, Session Load & Verified Athlete Passport for Track Sports.

Built for **SpiritX 2.0** by **Team BackTrack** (University of Moratuwa).

## Architecture (Hybrid Monorepo)

| Folder | Stack | Track | Audience |
|---|---|---|---|
| `backend/` | Python FastAPI + Supabase (PostgreSQL & Storage) | Backend Core, Load Engine, Vision & LLM | Shared API for all clients |
| `mobile_flutter/` | Flutter (Android) | Mobile App | Track Athletes |
| `web_nextjs/` | Next.js + Tailwind CSS | Web App | Track Coaches & External Scouts |
| `sample_data/` | Seed scripts & local test clips *(videos gitignored)* | Data & Testing | Dev & Demo |
| `docs/` | API contract & architecture notes | All | Parallel development |

## Parallel Branching Model

Never commit directly to `main`. Each teammate works on their own branch and opens a Pull Request into `main`:

- `feat/backend-core` — **Backend Core & Load Engine** (FastAPI core, DB schema, JWT/RBAC, 2-layer privacy, `load_engine.py`, storage, deployment)
- `feat/vision-engine` — **AI Vision & Track Biomechanics** (`backend/app/services/vision_engine.py`, track gait/sprint rules, test clips)
- `feat/flutter-athlete` — **Flutter Athlete App** (`mobile_flutter/` — Athlete dashboard, Form Check camera guide & upload, Passport)
- `feat/nextjs-coach-scout` — **Next.js Coach & Scout Web + Gemini AI** (`web_nextjs/` — Coach & Scout portals + `backend/app/services/llm_service.py`)

See [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/API_CONTRACT.md](docs/API_CONTRACT.md) before starting.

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
