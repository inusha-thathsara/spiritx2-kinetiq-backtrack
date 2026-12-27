# Module Guide — AI Vision, Gemini AI & Deployment

**Owner:** Inusha Thathsara  
**Branch:** `feat/vision-engine`  
**Paths:** `backend/app/services/vision_engine.py`, `backend/app/services/llm_service.py`, `backend/Dockerfile`, `sample_data/`

---

## 1. Responsibilities
1. Build the **MediaPipe Pose Landmarker** (`VIDEO` mode) + **OpenCV** pipeline for straight-lane side-view track clips (`10–15s`).
2. Prioritize **`running_gait` first** (guaranteed polished MVP), then **`sprint_start`**.
3. Render browser- and Android-playable **`H.264 MP4`** overlay videos showing the skeleton and highlighted faults.
4. Build **`llm_service.py` (Google Gemini API)** with structured JSON outputs, DB caching, and **deterministic template fallback** so rate limits never break demos.
5. Own **backend Docker / Hugging Face Spaces deployment**, `sample_data/mock_responses/`, cross-team PR reviews, API contract sync, and the live-demo backup laptop.
6. Start Week 1 development with public/stock side-view track clips, then calibrate thresholds with real teammate track clips in Week 1–2.

---

## 2. Exact Integration Contract (`vision_engine.py`)

Backend calls one single entry function—keep this signature stable so `feat/backend-core` integrates with zero friction:

```python
def analyze_track_clip(
    input_video_path: str,
    movement_type: str,        # "sprint_start" | "running_gait"
    output_overlay_path: str,  # where to write H.264 MP4 overlay
) -> dict:
    """
    Returns:
    {
        "form_score": int,             # 0-100 deterministic score
        "confidence": float,           # 0.0-1.0 average landmark visibility
        "angles_json": {               # summary metrics
            ...
        },
        "flags_json": [                # 0 or more structured faults
            {
                "code": "overstriding",
                "label": "Overstriding at foot strike",
                "severity": "low" | "moderate" | "high",
                "measured_deg": 18.4,
                "threshold_deg": 10.0,
                "detail": "Foot lands ahead of hip center with near-straight knee."
            }
        ],
        "quality_warning": str | None, # e.g. low lighting, runner too far/cropped
        "overlay_path": str
    }
    """
```

---

## 3. MVP Movement Metrics & Rules

### `sprint_start` (Drive Phase)
- **Torso rise angle:** track shin-to-torso parallelism during first 3–5 steps (flag `early_torso_rise` if upright too soon).
- **Push-off shin angle:** low forward shin angle at toe-off.
- **Knee drive:** front hip flexion angle at swing peak.

### `running_gait` (Max Velocity / Steady Running)
- **Overstriding:** horizontal ankle-to-hip offset & knee extension at foot strike (flag `overstriding`).
- **Trunk posture:** forward/backward torso lean relative to vertical (flag `trunk_collapse`).
- **Knee flexion & cadence:** approximate step frequency (steps/min) and leg recovery angle; flag `low_knee_drive` or noticeable `stride_asymmetry` when visible.

---

## 4. Video Processing & Free-Tier Rules
- **Resize & cap frames:** Downscale input clips to max **`720p` (`1280×720`)** and **`30 fps`**, reject clips longer than **`15 seconds`** (prevents OOM crashes on free cloud tiers).
- **Browser/Android-safe codec:** OpenCV's default `mp4v` often fails to play in Chrome/Flutter! Re-encode the final overlay using `ffmpeg` to **`H.264` (`libx264`, `-pix_fmt yuv420p`, `-movflags +faststart`)** — `ffmpeg` is already installed in `backend/Dockerfile`.
- **Low-confidence guard:** If average pose visibility `< 0.55` or runner detected in `< 50%` of frames, return `quality_warning` telling the user to re-film perpendicular to the lane with the full body visible.
- **No medical wording:** Flag labels describe *mechanics* (e.g., `"Overstriding at foot strike"`), never diagnoses.

---

## 5. Testing Checklist
- [ ] CLI test works standalone (`python -m app.services.vision_engine sample.mp4 running_gait out.mp4`).
- [ ] Output `out.mp4` plays cleanly in **both Chrome and Android**.
- [ ] Returns valid JSON matching the schema above for both `sprint_start` and `running_gait`.
- [ ] Gracefully handles clips with no person or poor framing (no unhandled crash).
