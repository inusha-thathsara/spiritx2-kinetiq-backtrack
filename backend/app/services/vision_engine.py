"""
Track: AI Vision & Track Biomechanics (feat/vision-engine)
Track Vision & Biomechanics Engine (Form Check):
- MediaPipe Pose Landmarker (VIDEO mode) landmark extraction
- OpenCV H.264 MP4 annotated overlay rendering
- Deterministic track rules for:
  1. sprint_start (torso rise angle, push-off shin angle, knee drive)
  2. running_gait (overstriding extension, trunk posture, knee flexion, cadence)
Return structured dict: {form_score, confidence, angles_json, flags_json, overlay_path}.
"""
