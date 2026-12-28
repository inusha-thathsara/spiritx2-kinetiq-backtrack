# Web App — Next.js (Coaches & External Scouts)

**Owner:** Raneesha Fernando (`feat/nextjs-coach-scout`)

*(Tip: Start Week 1 UI work immediately using the mock payloads in `../sample_data/mock_responses/`.)*

## Initialize Next.js Project Here
```bash
cd web_nextjs
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir
npm install recharts lucide-react
```

## Color Palette (MoraSpirit Maroon — Match Flutter App)
- Primary MoraSpirit Maroon: `#6B0F1A` (`Deep Burgundy`: `#4A0A12`)
- Light Background / Cards: `#FBF7F7` / `#FFFFFF`
- Soft Maroon Surface: `#F7EDED`
- Dark Mode BG / Cards: `#1C090B` / `#2A1013`
- High Risk (Alerts ONLY): `#FEE2E2` / `#B91C1C`
- Coach-Verified Teal: `#0E7C8B` · Organizer-Verified Gold: `#D4A72C`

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
