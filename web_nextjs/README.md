# Web App — Next.js (Coaches & External Scouts)

**Owner:** Raneesha Fernando (`feat/nextjs-coach-scout`)

*(Tip: Start Week 1 UI work immediately using the mock payloads in `../sample_data/mock_responses/`.)*

## Initialize Next.js Project Here
```bash
cd web_nextjs
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir
npm install recharts lucide-react
```

## Color Palette (Match Flutter App)
- Primary Dark Navy: `#153643`
- Accent Teal: `#0E7C8B`
- Soft Teal Surface: `#F1F9FA`
- Gold (`Organizer-Verified`): `#D4A72C`

## Core Routes Checklist
### Coach Portal (`/coach/...`)
- [ ] `/coach/dashboard` — Team readiness (`Green`/`Amber`/`Red`), risk reasons, Verification Queue
- [ ] `/coach/sessions` — Log squad track workout + 1-click attendance checklist
- [ ] `/coach/athletes/[id]` — 28-day ACWR load chart (`Recharts`) + overlay video viewer

### Scout Portal (`/scout/...`)
- [ ] `/scout/discover` — Filter verified track athletes by event, university & PB
- [ ] `/scout/athletes/[id]` — Public-only Track Athlete Passport (NO private injury/ACWR data) + print/PDF export
- [ ] `/scout/shortlist` — Saved runners & contact request

See [../docs/guides/NEXTJS_WEB_AND_LLM.md](../docs/guides/NEXTJS_WEB_AND_LLM.md), [../docs/DESIGN_SYSTEM.md](../docs/DESIGN_SYSTEM.md), and [../docs/API_CONTRACT.md](../docs/API_CONTRACT.md) for full implementation details.
