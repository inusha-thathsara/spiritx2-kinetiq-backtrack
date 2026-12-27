# Module Guide — Flutter Android App (Track Athletes)

**Owner:** Amanda Ariyawansa  
**Branch:** `feat/flutter-athlete`  
**Paths:** `mobile_flutter/`

---

## 1. Responsibilities
Build the **Android mobile app** for **Track Athletes** covering:
1. Auth (Register / Login with JWT stored securely).
2. Home Dashboard (latest form score, private alerts, quick actions).
3. **Form Check** (side-view camera framing guide, `10–15s` record/upload, raw vs. overlay video playback, cues, `"Outdated"` >14-day badge).
4. **Track Athlete Passport** (events `100m`–`1500m`, PB/achievement submission + proof photo upload, privacy toggle, Trust Badges, AI summary).

---

## 2. Recommended Folder Structure (`mobile_flutter/lib/`)

```text
lib/
├── main.dart
├── core/
│   ├── theme.dart          # Exact hex palette from docs/DESIGN_SYSTEM.md
│   └── config.dart         # API_BASE_URL via --dart-define
├── models/                 # Dart classes matching docs/API_CONTRACT.md
├── services/
│   ├── api_client.dart     # Dio/http wrapper attaching Bearer JWT
│   └── auth_storage.dart   # flutter_secure_storage
├── widgets/
│   ├── trust_badge.dart    # Self-Reported / Coach-Verified / etc.
│   ├── risk_chip.dart      # Green / Amber / Red risk pill
│   └── outdated_badge.dart # "Outdated — re-check recommended"
└── screens/
    ├── login_screen.dart
    ├── home_dashboard_screen.dart
    ├── form_check_screen.dart
    ├── form_result_screen.dart
    └── passport_screen.dart
```

---

## 3. Recommended Packages (`pubspec.yaml`)
- `dio` or `http` — REST & `multipart/form-data` uploads
- `flutter_secure_storage` — JWT token persistence
- `image_picker` / `camera` — record/pick `10–15s` side-view video & proof photos
- `video_player` — play raw clip & pose-annotated `H.264 MP4` overlay

---

## 4. API & Environment Consistency
- **Never hardcode `localhost`!** Use `--dart-define=API_BASE_URL=...`:
  - Android emulator talking to local FastAPI: `http://10.0.2.2:8000`
  - Physical phone on same Wi-Fi/tunnel: `https://<tunnel-or-cloud-url>`
- Follow exact enum values from [../API_CONTRACT.md](../API_CONTRACT.md):
  - `movement_type`: `"sprint_start"` | `"running_gait"`
  - `visibility`: `"private"` | `"coach_only"` | `"scouts"`
  - `trust_tag`: `"self_submitted"` | `"coach_witnessed"`
  - `status`: `"self_reported"` | `"coach_verified"` | `"organizer_verified"`

---

## 5. UX & Consistency Rules
- Match exact colors and badge labels from [../DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md).
- On **Form Check**, show a clear **side-view framing guide** (*"4–5m perpendicular to lane · full body in frame · max 15 seconds · steady shot"*).
- Show a **loading/progress state** during video upload & analysis (server processing may take 5–15 seconds).
- Include the short footer note on Form Check results: *"Decision-support indicator only — not medical diagnosis."*
- Remember: **no daily athlete check-in form** anywhere in the app!

---

## 6. Build & Demo Checklist
- [ ] Works smoothly on a real Android phone (`flutter build apk --release --dart-define=API_BASE_URL=...`).
- [ ] Handles backend errors (`401` redirects to login, `422`/`500` shows readable snackbar).
- [ ] Never commit `*.apk` or `local.properties` (already in `.gitignore`).
