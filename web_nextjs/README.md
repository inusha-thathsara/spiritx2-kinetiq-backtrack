# Web App — Next.js (Coaches & External Scouts)

**Owner:** Raneesha Fernando (`feat/nextjs-coach-scout`)

*(Tip: Start Week 1 UI work immediately using the mock payloads in `../sample_data/mock_responses/`.)*

## Initialize Next.js Project Here
```bash
cd web_nextjs
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir
npm install recharts lucide-react
```

## Color Palette (KinetiQ × MoraSpirit — Match Flutter App)
- Light Mode (65/20/10/5): BG `#FAF8F6` · Cards `#FFFFFF` · Cream `#FFFBEB` · Text `#1F0A0C` / `#6E5558` · Maroon `#6B0F1A` · Crimson `#B20016` · Gold `#F59E0B` / `#FEF08A`
- Dark Mode: BG `#140507` · Cards `#1F0B0E` / `#2A1115` · Text `#FFFFFF` / `#C7B0B3` · Crimson `#A11D2D` / `#D91A2A` · Gold `#FBBF24`
- Status (Alerts ONLY): Optimal `#EEF6EC`/`#166534` · Caution `#FEF3C7`/`#B45309` · High Risk `#FEE2E2`/`#B91C1C`
- Coach-Verified Teal: `#0E7C8B` *(see `../docs/DESIGN_SYSTEM.md` for Dark status colors & rules)*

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
