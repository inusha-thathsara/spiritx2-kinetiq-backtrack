# Mobile App — Flutter (Android, Track Athletes)

**Owner:** Amanda Ariyawansa (`feat/flutter-athlete`)

*(Tip: Start Week 1 UI work immediately using the mock payloads in `../sample_data/mock_responses/`.)*

## Initialize Flutter Project Here
```bash
cd mobile_flutter
flutter create . --org lk.moraspirit.kinetiq --platforms android
```

## Color Palette (KinetiQ × MoraSpirit — Match Web App)
- Light Mode (65/20/10/5): BG `#FAF8F6` · Cards `#FFFFFF` · Cream `#FFFBEB` · Text `#1F0A0C` / `#6E5558` · Maroon `#6B0F1A` · Crimson `#B20016` · Gold `#F59E0B` / `#FEF08A`
- Dark Mode: BG `#140507` · Cards `#1F0B0E` / `#2A1115` · Text `#FFFFFF` / `#C7B0B3` · Crimson `#A11D2D` / `#D91A2A` · Gold `#FBBF24`
- Status (Alerts ONLY): Optimal `#EEF6EC`/`#166534` · Caution `#FEF3C7`/`#B45309` · High Risk `#FEE2E2`/`#B91C1C`
- Coach-Verified Teal: `#0E7C8B` *(see `../docs/DESIGN_SYSTEM.md` for Dark status colors & rules)*

## Core Screens Checklist
- [ ] Login / Register (Athlete role) & secure JWT storage
- [ ] Home Dashboard (latest form score, private alerts, quick actions)
- [ ] Form Check Screen (side-view camera guide overlay, `10–15s` record/upload, raw vs. overlay playback, cues, `"Outdated"` >14d badge)
- [ ] Track Athlete Passport (events `100m`–`1500m`, log meet PBs + proof photo, privacy toggle, trust badges, AI summary)

See [../docs/guides/FLUTTER_ATHLETE.md](../docs/guides/FLUTTER_ATHLETE.md), [../docs/DESIGN_SYSTEM.md](../docs/DESIGN_SYSTEM.md), and [../docs/API_CONTRACT.md](../docs/API_CONTRACT.md) for full implementation details.
