"""
Owner: Inusha Thathsara (feat/vision-engine)
Track Vision & Biomechanics Engine (Form Check):
- MediaPipe Pose landmark extraction on side-view smartphone track clips (10-15s)
- Deterministic joint-angle & gait geometry rules for:
  1. running_gait (priority #1 MVP): overstriding, trunk posture, knee drive, cadence
  2. sprint_start: torso rise angle, push-off shin angle, knee drive
- OpenCV skeleton & angle overlay + ffmpeg H.264 MP4 re-encode for Chrome & Android playback
- Decision-support risk indicators only — not medical diagnosis.
"""

from __future__ import annotations

import json
import math
import os
import shutil
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path
from typing import Any

import cv2
import numpy as np

# BlazePose 33-landmark indices
NOSE = 0
L_SHOULDER, R_SHOULDER = 11, 12
L_ELBOW, R_ELBOW = 13, 14
L_WRIST, R_WRIST = 15, 16
L_HIP, R_HIP = 23, 24
L_KNEE, R_KNEE = 25, 26
L_ANKLE, R_ANKLE = 27, 28
L_HEEL, R_HEEL = 29, 30
L_FOOT_INDEX, R_FOOT_INDEX = 31, 32

SKELETON_EDGES = [
    (L_SHOULDER, R_SHOULDER),
    (L_SHOULDER, L_HIP),
    (R_SHOULDER, R_HIP),
    (L_HIP, R_HIP),
    (L_SHOULDER, L_ELBOW),
    (L_ELBOW, L_WRIST),
    (R_SHOULDER, R_ELBOW),
    (R_ELBOW, R_WRIST),
    (L_HIP, L_KNEE),
    (L_KNEE, L_ANKLE),
    (L_ANKLE, L_HEEL),
    (L_ANKLE, L_FOOT_INDEX),
    (R_HIP, R_KNEE),
    (R_KNEE, R_ANKLE),
    (R_ANKLE, R_HEEL),
    (R_ANKLE, R_FOOT_INDEX),
]

SUPPORTED_MOVEMENTS = ("running_gait", "sprint_start")

# Configurable deterministic rules (starting thresholds — calibrate on real track clips in Week 2)
RUNNING_GAIT_RULES = {
    "overstriding": {"max_deg": 10.0, "high_deg": 18.0},
    "trunk_collapse": {"max_deg": 12.0, "high_deg": 20.0},
    "low_knee_drive": {"min_deg": 70.0, "high_drop_deg": 55.0},
}

SPRINT_START_RULES = {
    "early_torso_rise": {"min_lean_deg": 25.0, "high_drop_deg": 15.0},
    "steep_shin_angle": {"min_shin_deg": 20.0, "high_drop_deg": 10.0},
    "low_knee_drive": {"min_deg": 75.0, "high_drop_deg": 60.0},
}

MAX_CLIP_SECONDS = 15.0
MAX_WIDTH = 1280
MAX_HEIGHT = 720
TARGET_MAX_FPS = 30.0
MIN_CONFIDENCE = 0.55
MIN_DETECTION_RATIO = 0.50

POSE_LANDMARKER_URL = (
    "https://storage.googleapis.com/mediapipe-models/pose_landmarker/"
    "pose_landmarker_lite/float16/latest/pose_landmarker_lite.task"
)
MODEL_CACHE_DIR = Path(__file__).resolve().parent / "models"


# ---------------------------------------------------------------------------
# Pure Geometry & Biomechanics Helpers (unit-testable without video/MediaPipe)
# ---------------------------------------------------------------------------

def angle_deg(a: tuple[float, float], b: tuple[float, float], c: tuple[float, float]) -> float:
    """Return interior angle at vertex b formed by points a-b-c in degrees [0, 180]."""
    va = np.array(a, dtype=float) - np.array(b, dtype=float)
    vc = np.array(c, dtype=float) - np.array(b, dtype=float)
    denom = float(np.linalg.norm(va) * np.linalg.norm(vc))
    if denom < 1e-9:
        return 0.0
    cos_val = float(np.clip(np.dot(va, vc) / denom, -1.0, 1.0))
    return math.degrees(math.acos(cos_val))


def trunk_lean_deg(
    shoulder: tuple[float, float],
    hip: tuple[float, float],
    direction: int = 1,
) -> float:
    """
    Forward torso lean from vertical in degrees (image coordinates: y increases downward).
    direction = +1 for left-to-right running, -1 for right-to-left running.
    Positive value = leaning forward in the direction of travel.
    """
    dx = (shoulder[0] - hip[0]) * float(direction)
    dy = hip[1] - shoulder[1]  # positive when shoulder is above hip
    return math.degrees(math.atan2(dx, dy))


def shin_angle_deg(
    knee: tuple[float, float],
    ankle: tuple[float, float],
    direction: int = 1,
) -> float:
    """
    Forward shin angle from vertical in degrees.
    Positive = knee is ahead of ankle in the direction of travel (good drive phase).
    Negative = ankle is ahead of knee (braking / overstriding).
    """
    dx = (knee[0] - ankle[0]) * float(direction)
    dy = ankle[1] - knee[1]  # positive when knee is above ankle
    return math.degrees(math.atan2(dx, dy))


def overstride_angle_deg(
    knee: tuple[float, float],
    ankle: tuple[float, float],
    direction: int = 1,
) -> float:
    """
    Positive degrees when the ankle lands ahead of the knee in the direction of travel.
    0.0 when the shin is vertical or angled forward.
    """
    return max(0.0, -shin_angle_deg(knee, ankle, direction=direction))


def knee_drive_deg(
    shoulder: tuple[float, float],
    hip: tuple[float, float],
    knee: tuple[float, float],
) -> float:
    """
    Hip flexion / knee drive lift relative to torso line (0 = straight down, 90 = thigh perpendicular to torso).
    """
    interior = angle_deg(shoulder, hip, knee)
    return max(0.0, 180.0 - interior)


def detect_run_direction(hip_x_series: list[float]) -> int:
    """Infer travel direction (+1 left-to-right, -1 right-to-left) from hip x positions."""
    if len(hip_x_series) < 2:
        return 1
    delta = hip_x_series[-1] - hip_x_series[0]
    return -1 if delta < 0 else 1


def select_visible_side(landmarks: list[dict[str, float]]) -> str:
    """Choose 'left' or 'right' side based on average visibility of key side-view landmarks."""
    left_vis = np.mean([landmarks[i].get("visibility", 0.0) for i in (L_SHOULDER, L_HIP, L_KNEE, L_ANKLE)])
    right_vis = np.mean([landmarks[i].get("visibility", 0.0) for i in (R_SHOULDER, R_HIP, R_KNEE, R_ANKLE)])
    return "left" if left_vis >= right_vis else "right"


def estimate_cadence_spm(ankle_y_series: list[float], fps: float) -> float:
    """Rough cadence estimate (steps/min) from local minima/maxima of vertical ankle motion."""
    if len(ankle_y_series) < 10 or fps <= 0:
        return 0.0
    arr = np.array(ankle_y_series, dtype=float)
    # Smooth slightly to avoid single-frame jitter
    kernel = np.ones(3) / 3.0
    smooth = np.convolve(arr, kernel, mode="same")
    # Local maxima in image y correspond to foot near ground (lowest point)
    peaks = [
        i for i in range(1, len(smooth) - 1)
        if smooth[i] > smooth[i - 1] and smooth[i] >= smooth[i + 1]
    ]
    if len(peaks) < 2:
        return 0.0
    duration_sec = (peaks[-1] - peaks[0]) / fps
    if duration_sec <= 0.2:
        return 0.0
    # One leg's foot strikes = stride frequency; steps/min = 2 * strides/min
    strides_per_min = ((len(peaks) - 1) / duration_sec) * 60.0
    return round(float(np.clip(strides_per_min * 2.0, 100.0, 240.0)), 1)


def _severity(value: float, threshold: float, high_threshold: float, higher_is_worse: bool = True) -> str:
    if higher_is_worse:
        if value >= high_threshold:
            return "high"
        if value >= (threshold + high_threshold) / 2.0:
            return "moderate"
        return "low"
    else:
        if value <= high_threshold:
            return "high"
        if value <= (threshold + high_threshold) / 2.0:
            return "moderate"
        return "low"


def evaluate_running_gait(frame_metrics: list[dict[str, float]], cadence_spm: float = 0.0) -> dict[str, Any]:
    """Aggregate per-frame metrics and apply deterministic running_gait rules."""
    if not frame_metrics:
        return {"form_score": 0, "angles_json": {}, "flags_json": []}

    trunk_vals = [m["trunk_lean_deg"] for m in frame_metrics]
    overstride_vals = [m["overstride_deg"] for m in frame_metrics]
    knee_drive_vals = [m["knee_drive_deg"] for m in frame_metrics]

    median_trunk = round(float(np.median(trunk_vals)), 1)
    p90_overstride = round(float(np.percentile(overstride_vals, 90)), 1)
    p90_knee_drive = round(float(np.percentile(knee_drive_vals, 90)), 1)

    flags: list[dict[str, Any]] = []
    penalty = 0

    ov_rule = RUNNING_GAIT_RULES["overstriding"]
    if p90_overstride > ov_rule["max_deg"]:
        sev = _severity(p90_overstride, ov_rule["max_deg"], ov_rule["high_deg"], higher_is_worse=True)
        penalty += {"low": 8, "moderate": 15, "high": 24}[sev]
        flags.append({
            "code": "overstriding",
            "label": "Overstriding at foot strike",
            "severity": sev,
            "measured_deg": p90_overstride,
            "threshold_deg": ov_rule["max_deg"],
            "detail": "Foot lands ahead of the hip/knee line, increasing braking force.",
        })

    tr_rule = RUNNING_GAIT_RULES["trunk_collapse"]
    if abs(median_trunk) > tr_rule["max_deg"]:
        sev = _severity(abs(median_trunk), tr_rule["max_deg"], tr_rule["high_deg"], higher_is_worse=True)
        penalty += {"low": 6, "moderate": 12, "high": 18}[sev]
        flags.append({
            "code": "trunk_collapse",
            "label": "Excessive trunk lean",
            "severity": sev,
            "measured_deg": median_trunk,
            "threshold_deg": tr_rule["max_deg"],
            "detail": "Torso posture deviates from upright running alignment.",
        })

    kd_rule = RUNNING_GAIT_RULES["low_knee_drive"]
    if p90_knee_drive < kd_rule["min_deg"]:
        sev = _severity(p90_knee_drive, kd_rule["min_deg"], kd_rule["high_drop_deg"], higher_is_worse=False)
        penalty += {"low": 6, "moderate": 12, "high": 18}[sev]
        flags.append({
            "code": "low_knee_drive",
            "label": "Low front knee drive",
            "severity": sev,
            "measured_deg": p90_knee_drive,
            "threshold_deg": kd_rule["min_deg"],
            "detail": "Peak front thigh lift is below target range for efficient stride length.",
        })

    form_score = int(np.clip(100 - penalty, 20, 100))
    return {
        "form_score": form_score,
        "angles_json": {
            "trunk_lean_deg": median_trunk,
            "foot_strike_extension_deg": p90_overstride,
            "peak_knee_drive_deg": p90_knee_drive,
            "estimated_cadence_spm": round(float(cadence_spm), 1),
        },
        "flags_json": flags,
    }


def evaluate_sprint_start(frame_metrics: list[dict[str, float]]) -> dict[str, Any]:
    """Aggregate per-frame metrics (focusing on initial drive phase) and apply sprint_start rules."""
    if not frame_metrics:
        return {"form_score": 0, "angles_json": {}, "flags_json": []}

    # Use first half of detected frames as drive phase
    drive_n = max(1, len(frame_metrics) // 2)
    drive = frame_metrics[:drive_n]

    drive_trunk = round(float(np.median([m["trunk_lean_deg"] for m in drive])), 1)
    drive_shin = round(float(np.percentile([m["shin_angle_deg"] for m in drive], 75)), 1)
    peak_knee = round(float(np.percentile([m["knee_drive_deg"] for m in drive], 90)), 1)

    flags: list[dict[str, Any]] = []
    penalty = 0

    tr_rule = SPRINT_START_RULES["early_torso_rise"]
    if drive_trunk < tr_rule["min_lean_deg"]:
        sev = _severity(drive_trunk, tr_rule["min_lean_deg"], tr_rule["high_drop_deg"], higher_is_worse=False)
        penalty += {"low": 8, "moderate": 15, "high": 22}[sev]
        flags.append({
            "code": "early_torso_rise",
            "label": "Early torso rise out of drive phase",
            "severity": sev,
            "measured_deg": drive_trunk,
            "threshold_deg": tr_rule["min_lean_deg"],
            "detail": "Torso rises upright too early during initial acceleration steps.",
        })

    sh_rule = SPRINT_START_RULES["steep_shin_angle"]
    if drive_shin < sh_rule["min_shin_deg"]:
        sev = _severity(drive_shin, sh_rule["min_shin_deg"], sh_rule["high_drop_deg"], higher_is_worse=False)
        penalty += {"low": 6, "moderate": 12, "high": 18}[sev]
        flags.append({
            "code": "steep_shin_angle",
            "label": "Insufficient forward shin projection",
            "severity": sev,
            "measured_deg": drive_shin,
            "threshold_deg": sh_rule["min_shin_deg"],
            "detail": "Shin angle is too vertical at push-off, reducing horizontal drive force.",
        })

    kd_rule = SPRINT_START_RULES["low_knee_drive"]
    if peak_knee < kd_rule["min_deg"]:
        sev = _severity(peak_knee, kd_rule["min_deg"], kd_rule["high_drop_deg"], higher_is_worse=False)
        penalty += {"low": 6, "moderate": 12, "high": 18}[sev]
        flags.append({
            "code": "low_knee_drive",
            "label": "Low acceleration knee drive",
            "severity": sev,
            "measured_deg": peak_knee,
            "threshold_deg": kd_rule["min_deg"],
            "detail": "Front knee lift during initial drive steps is below target range.",
        })

    form_score = int(np.clip(100 - penalty, 20, 100))
    return {
        "form_score": form_score,
        "angles_json": {
            "drive_trunk_lean_deg": drive_trunk,
            "push_off_shin_angle_deg": drive_shin,
            "peak_knee_drive_deg": peak_knee,
        },
        "flags_json": flags,
    }


# ---------------------------------------------------------------------------
# MediaPipe Pose Backend + Overlay Renderer + H.264 Re-Encode
# ---------------------------------------------------------------------------

def _ensure_pose_landmarker_model() -> Path:
    MODEL_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    model_path = MODEL_CACHE_DIR / "pose_landmarker_lite.task"
    if not model_path.exists():
        urllib.request.urlretrieve(POSE_LANDMARKER_URL, str(model_path))
    return model_path


def _extract_landmarks_from_video(video_path: str) -> tuple[list[list[dict[str, float]] | None], float, tuple[int, int], bool]:
    """
    Decode video (capped at 720p, 30fps, 15s) and extract BlazePose 33 landmarks per frame.
    Returns: (per_frame_landmarks, effective_fps, (width, height), was_trimmed).
    """
    import mediapipe as mp

    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise ValueError(f"Could not open video file: {video_path}")

    src_fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    frame_step = max(1, int(round(src_fps / TARGET_MAX_FPS))) if src_fps > TARGET_MAX_FPS else 1
    eff_fps = src_fps / frame_step
    max_frames = int(MAX_CLIP_SECONDS * eff_fps)

    # Prefer MediaPipe Tasks API (0.10+), fall back to legacy mp.solutions.pose if available
    use_tasks = hasattr(mp, "tasks") and hasattr(mp.tasks, "vision")
    detector = None
    legacy_pose = None

    if use_tasks:
        from mediapipe.tasks import python as mp_python
        from mediapipe.tasks.python import vision as mp_vision

        model_path = _ensure_pose_landmarker_model()
        options = mp_vision.PoseLandmarkerOptions(
            base_options=mp_python.BaseOptions(model_asset_path=str(model_path)),
            running_mode=mp_vision.RunningMode.VIDEO,
            num_poses=1,
            min_pose_detection_confidence=0.5,
            min_pose_presence_confidence=0.5,
            min_tracking_confidence=0.5,
        )
        detector = mp_vision.PoseLandmarker.create_from_options(options)
    else:
        legacy_pose = mp.solutions.pose.Pose(
            static_image_mode=False,
            model_complexity=1,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5,
        )

    per_frame: list[list[dict[str, float]] | None] = []
    out_w, out_h = 0, 0
    raw_idx = 0
    processed = 0
    was_trimmed = False

    try:
        while True:
            ok, frame = cap.read()
            if not ok:
                break
            if raw_idx % frame_step != 0:
                raw_idx += 1
                continue
            raw_idx += 1

            if processed >= max_frames:
                was_trimmed = True
                break

            h, w = frame.shape[:2]
            scale = min(1.0, MAX_WIDTH / float(w), MAX_HEIGHT / float(h))
            if scale < 1.0:
                frame = cv2.resize(frame, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
            out_h, out_w = frame.shape[:2]

            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            lm_list = None

            if detector is not None:
                mp_img = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
                ts_ms = int((processed / eff_fps) * 1000)
                res = detector.detect_for_video(mp_img, ts_ms)
                if res.pose_landmarks:
                    lm_list = [
                        {
                            "x": float(lm.x),
                            "y": float(lm.y),
                            "z": float(lm.z),
                            "visibility": float(getattr(lm, "visibility", 1.0)),
                        }
                        for lm in res.pose_landmarks[0]
                    ]
            else:
                res = legacy_pose.process(rgb)
                if res.pose_landmarks:
                    lm_list = [
                        {
                            "x": float(lm.x),
                            "y": float(lm.y),
                            "z": float(lm.z),
                            "visibility": float(lm.visibility),
                        }
                        for lm in res.pose_landmarks.landmark
                    ]

            per_frame.append(lm_list)
            processed += 1
    finally:
        cap.release()
        if detector is not None:
            detector.close()
        if legacy_pose is not None:
            legacy_pose.close()

    return per_frame, eff_fps, (out_w, out_h), was_trimmed


def _reencode_h264(temp_mp4: Path, final_mp4: Path) -> None:
    """Re-encode OpenCV output to H.264 yuv420p with +faststart for Chrome & Android playback."""
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        shutil.move(str(temp_mp4), str(final_mp4))
        return
    cmd = [
        ffmpeg, "-y",
        "-i", str(temp_mp4),
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        "-preset", "fast",
        "-crf", "24",
        str(final_mp4),
    ]
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if proc.returncode == 0 and final_mp4.exists():
        temp_mp4.unlink(missing_ok=True)
    else:
        shutil.move(str(temp_mp4), str(final_mp4))


def _render_overlay_video(
    input_video_path: str,
    output_overlay_path: str,
    per_frame_landmarks: list[list[dict[str, float]] | None],
    eff_fps: float,
    size: tuple[int, int],
    movement_type: str,
    form_score: int,
    flags: list[dict[str, Any]],
) -> None:
    """Draw skeleton overlay & HUD bar and encode to H.264 MP4."""
    out_w, out_h = size
    if out_w <= 0 or out_h <= 0:
        return

    cap = cv2.VideoCapture(input_video_path)
    src_fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    frame_step = max(1, int(round(src_fps / TARGET_MAX_FPS))) if src_fps > TARGET_MAX_FPS else 1

    final_path = Path(output_overlay_path)
    final_path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(suffix=".mp4")
    os.close(fd)
    temp_path = Path(tmp_name)

    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    writer = cv2.VideoWriter(str(temp_path), fourcc, eff_fps, (out_w, out_h))

    has_flags = len(flags) > 0
    bone_color = (245, 240, 240)  # High-contrast warm white (visible on red synthetic tracks)
    joint_color = (44, 167, 212)  # BGR for #D4A72C Gold
    warn_color = (28, 28, 185)    # BGR for #B91C1C High-Risk Red

    raw_idx = 0
    idx = 0
    try:
        while idx < len(per_frame_landmarks):
            ok, frame = cap.read()
            if not ok:
                break
            if raw_idx % frame_step != 0:
                raw_idx += 1
                continue
            raw_idx += 1

            if (frame.shape[1], frame.shape[0]) != (out_w, out_h):
                frame = cv2.resize(frame, (out_w, out_h), interpolation=cv2.INTER_AREA)

            lms = per_frame_landmarks[idx]
            if lms:
                pts = [(int(lm["x"] * out_w), int(lm["y"] * out_h)) for lm in lms]
                for a, b in SKELETON_EDGES:
                    if lms[a]["visibility"] > 0.4 and lms[b]["visibility"] > 0.4:
                        cv2.line(frame, pts[a], pts[b], bone_color, 3, cv2.LINE_AA)
                for j in (L_SHOULDER, R_SHOULDER, L_HIP, R_HIP, L_KNEE, R_KNEE, L_ANKLE, R_ANKLE):
                    if lms[j]["visibility"] > 0.4:
                        c = warn_color if (has_flags and j in (L_KNEE, R_KNEE, L_ANKLE, R_ANKLE)) else joint_color
                        cv2.circle(frame, pts[j], 5, c, -1, cv2.LINE_AA)

            # Top HUD banner — MoraSpirit Maroon (#6B0F1A -> BGR 26, 15, 107)
            cv2.rectangle(frame, (0, 0), (out_w, 42), (26, 15, 107), -1)
            hud = f"KinetiQ Form Check | {movement_type} | Score: {form_score}/100"
            if has_flags:
                hud += f" | Flags: {len(flags)}"
            cv2.putText(frame, hud, (14, 27), cv2.FONT_HERSHEY_SIMPLEX, 0.62, (255, 255, 255), 2, cv2.LINE_AA)

            writer.write(frame)
            idx += 1
    finally:
        cap.release()
        writer.release()

    _reencode_h264(temp_path, final_path)


def analyze_track_clip(
    input_video_path: str,
    movement_type: str,
    output_overlay_path: str,
) -> dict[str, Any]:
    """
    Main integration entry point called by FastAPI (/api/form-checks/upload).
    Matches the contract in docs/guides/VISION_ENGINE.md.
    """
    if movement_type not in SUPPORTED_MOVEMENTS:
        raise ValueError(f"Unsupported movement_type '{movement_type}'. Expected one of {SUPPORTED_MOVEMENTS}.")

    per_frame, eff_fps, size, was_trimmed = _extract_landmarks_from_video(input_video_path)
    total_frames = len(per_frame)
    detected_frames = [lms for lms in per_frame if lms is not None]

    if total_frames == 0 or not detected_frames:
        return {
            "form_score": 0,
            "confidence": 0.0,
            "angles_json": {},
            "flags_json": [],
            "quality_warning": "No runner detected. Re-film 4-5m perpendicular to the track lane with full body visible.",
            "overlay_path": output_overlay_path,
        }

    detection_ratio = len(detected_frames) / float(total_frames)
    side = select_visible_side(detected_frames[len(detected_frames) // 2])
    s_idx, h_idx, k_idx, a_idx = (
        (L_SHOULDER, L_HIP, L_KNEE, L_ANKLE) if side == "left" else (R_SHOULDER, R_HIP, R_KNEE, R_ANKLE)
    )

    hip_x_series = [lms[h_idx]["x"] for lms in detected_frames]
    direction = detect_run_direction(hip_x_series)

    frame_metrics: list[dict[str, float]] = []
    ankle_y_series: list[float] = []
    vis_scores: list[float] = []

    for lms in detected_frames:
        vis = float(np.mean([lms[i]["visibility"] for i in (s_idx, h_idx, k_idx, a_idx)]))
        vis_scores.append(vis)
        shoulder = (lms[s_idx]["x"], lms[s_idx]["y"])
        hip = (lms[h_idx]["x"], lms[h_idx]["y"])
        knee = (lms[k_idx]["x"], lms[k_idx]["y"])
        ankle = (lms[a_idx]["x"], lms[a_idx]["y"])

        ankle_y_series.append(ankle[1])
        frame_metrics.append({
            "trunk_lean_deg": trunk_lean_deg(shoulder, hip, direction=direction),
            "shin_angle_deg": shin_angle_deg(knee, ankle, direction=direction),
            "overstride_deg": overstride_angle_deg(knee, ankle, direction=direction),
            "knee_drive_deg": knee_drive_deg(shoulder, hip, knee),
        })

    avg_conf = round(float(np.mean(vis_scores)), 2)
    warnings: list[str] = []
    if was_trimmed:
        warnings.append("Clip exceeded 15s and was trimmed to the first 15 seconds.")
    if detection_ratio < MIN_DETECTION_RATIO or avg_conf < MIN_CONFIDENCE:
        warnings.append(
            "Low pose visibility or partial framing detected. Re-film 4-5m perpendicular to the lane with good lighting."
        )

    if movement_type == "running_gait":
        cadence = estimate_cadence_spm(ankle_y_series, eff_fps)
        eval_res = evaluate_running_gait(frame_metrics, cadence_spm=cadence)
    else:
        eval_res = evaluate_sprint_start(frame_metrics)

    _render_overlay_video(
        input_video_path=input_video_path,
        output_overlay_path=output_overlay_path,
        per_frame_landmarks=per_frame,
        eff_fps=eff_fps,
        size=size,
        movement_type=movement_type,
        form_score=eval_res["form_score"],
        flags=eval_res["flags_json"],
    )

    return {
        "form_score": eval_res["form_score"],
        "confidence": avg_conf,
        "angles_json": eval_res["angles_json"],
        "flags_json": eval_res["flags_json"],
        "quality_warning": " ".join(warnings) if warnings else None,
        "overlay_path": str(output_overlay_path),
    }


if __name__ == "__main__":
    if len(sys.argv) != 4:
        print("Usage: python -m app.services.vision_engine <input.mp4> <running_gait|sprint_start> <output_overlay.mp4>")
        sys.exit(1)
    result = analyze_track_clip(sys.argv[1], sys.argv[2], sys.argv[3])
    print(json.dumps(result, indent=2))
