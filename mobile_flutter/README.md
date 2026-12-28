# Mobile App — Flutter (Android, Track Athletes)

**Owner:** Amanda Ariyawansa (`feat/flutter-athlete`)

*(Tip: Start Week 1 UI work immediately using the mock payloads in `../sample_data/mock_responses/`.)*

## Initialize Flutter Project Here
```bash
cd mobile_flutter
flutter create . --org lk.moraspirit.kinetiq --platforms android
```

## Color Palette (MoraSpirit Maroon — Match Web App)
- Primary MoraSpirit Maroon: `#6B0F1A` (`Deep Burgundy`: `#4A0A12`)
- Light Background / Cards: `#FBF7F7` / `#FFFFFF`
- Soft Maroon Surface: `#F7EDED`
- Dark Mode BG / Cards: `#1C090B` / `#2A1013`
- High Risk (Alerts ONLY): `#FEE2E2` / `#B91C1C`
- Coach-Verified Teal: `#0E7C8B` · Organizer-Verified Gold: `#D4A72C`

## Core Screens Checklist
- [ ] Login / Register (Athlete role) & secure JWT storage
- [ ] Home Dashboard (latest form score, private alerts, quick actions)
- [ ] Form Check Screen (side-view camera guide overlay, `10–15s` record/upload, raw vs. overlay playback, cues, `"Outdated"` >14d badge)
- [ ] Track Athlete Passport (events `100m`–`1500m`, log meet PBs + proof photo, privacy toggle, trust badges, AI summary)

See [../docs/guides/FLUTTER_ATHLETE.md](../docs/guides/FLUTTER_ATHLETE.md), [../docs/DESIGN_SYSTEM.md](../docs/DESIGN_SYSTEM.md), and [../docs/API_CONTRACT.md](../docs/API_CONTRACT.md) for full implementation details.
