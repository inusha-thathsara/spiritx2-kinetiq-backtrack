# Parallel Development Guide (Team BackTrack)

## Golden Rules
1. **Never push directly to `main`.** Keep `main` always runnable for demos.
2. **Stay inside your owned files/folders** whenever possible to avoid merge conflicts.
3. **Never commit `.env`, API keys, `.apk` files, or large `.mp4` videos.** Share test track clips via Google Drive / WhatsApp and put them locally in `sample_data/`.
4. **Update `docs/API_CONTRACT.md` first** if you need to change a request/response JSON shape.

## Daily Git Workflow
```bash
# Start of work
git checkout <your-branch>
git fetch origin
git rebase origin/main   # or: git merge origin/main

# Save your work
git add .
git commit -m "feat(vision): add sprint start shin angle threshold"
git push -u origin <your-branch>
```
Open a Pull Request into `main` on GitHub when a vertical slice works.

## Branch Ownership (TBD)
| Track | Branch | Primary Paths |
|---|---|---|
| Backend Core & Load Engine | `feat/backend-core` | `backend/app/core/`, `backend/app/db/`, `backend/app/api/`, `backend/app/services/load_engine.py`, `backend/app/services/storage.py` |
| AI Vision & Track Biomechanics | `feat/vision-engine` | `backend/app/services/vision_engine.py`, `sample_data/` |
| Flutter Athlete App | `feat/flutter-athlete` | `mobile_flutter/` |
| Next.js Coach & Scout Web + Gemini AI | `feat/nextjs-coach-scout` | `web_nextjs/`, `backend/app/services/llm_service.py` |

## Commit Convention
Use short conventional prefixes:
- `feat(scope): ...` — new feature
- `fix(scope): ...` — bug fix
- `docs: ...` — documentation updates
- `chore: ...` — tooling/config updates
