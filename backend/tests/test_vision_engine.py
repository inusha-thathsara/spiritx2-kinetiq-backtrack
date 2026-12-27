import math
import pytest

from app.services.vision_engine import (
    L_ANKLE,
    L_HIP,
    L_KNEE,
    L_SHOULDER,
    R_ANKLE,
    R_HIP,
    R_KNEE,
    R_SHOULDER,
    angle_deg,
    detect_run_direction,
    evaluate_running_gait,
    evaluate_sprint_start,
    knee_drive_deg,
    overstride_angle_deg,
    select_visible_side,
    shin_angle_deg,
    trunk_lean_deg,
)


def test_angle_deg_right_angle():
    assert math.isclose(angle_deg((0, 1), (0, 0), (1, 0)), 90.0, abs_tol=1e-4)
    assert math.isclose(angle_deg((-1, 0), (0, 0), (1, 0)), 180.0, abs_tol=1e-4)


def test_trunk_lean_upright_and_forward():
    # Image coords: y grows downward -> shoulder above hip means shoulder.y < hip.y
    assert math.isclose(trunk_lean_deg((0.5, 0.2), (0.5, 0.5), direction=1), 0.0, abs_tol=1e-4)
    # Leaning forward to the right (+x) when running left-to-right (+1)
    lean = trunk_lean_deg((0.6, 0.2), (0.5, 0.5), direction=1)
    assert lean > 15.0
    # Same posture running right-to-left (-1) is backward lean
    assert trunk_lean_deg((0.6, 0.2), (0.5, 0.5), direction=-1) < -15.0


def test_shin_and_overstride_angles():
    # Knee ahead of ankle (+x) -> positive shin angle, zero overstriding
    assert shin_angle_deg((0.6, 0.6), (0.5, 0.9), direction=1) > 15.0
    assert overstride_angle_deg((0.6, 0.6), (0.5, 0.9), direction=1) == 0.0
    # Ankle ahead of knee (+x) -> positive overstriding
    assert overstride_angle_deg((0.5, 0.6), (0.62, 0.9), direction=1) > 15.0


def test_knee_drive_deg():
    # Straight down leg -> 0 deg drive
    assert math.isclose(knee_drive_deg((0.5, 0.2), (0.5, 0.5), (0.5, 0.8)), 0.0, abs_tol=1e-4)
    # Thigh horizontal forward -> 90 deg drive
    assert math.isclose(knee_drive_deg((0.5, 0.2), (0.5, 0.5), (0.8, 0.5)), 90.0, abs_tol=1e-4)


def test_detect_run_direction():
    assert detect_run_direction([0.1, 0.3, 0.6, 0.8]) == 1
    assert detect_run_direction([0.8, 0.6, 0.3, 0.1]) == -1


def test_select_visible_side():
    lms = [{"visibility": 0.2} for _ in range(33)]
    for i in (R_SHOULDER, R_HIP, R_KNEE, R_ANKLE):
        lms[i]["visibility"] = 0.95
    assert select_visible_side(lms) == "right"
    for i in (L_SHOULDER, L_HIP, L_KNEE, L_ANKLE):
        lms[i]["visibility"] = 0.99
    assert select_visible_side(lms) == "left"


def test_evaluate_running_gait_flags_and_clean():
    clean_frames = [
        {"trunk_lean_deg": 6.0, "shin_angle_deg": 4.0, "overstride_deg": 3.0, "knee_drive_deg": 82.0}
        for _ in range(15)
    ]
    res_clean = evaluate_running_gait(clean_frames, cadence_spm=178.0)
    assert res_clean["form_score"] == 100
    assert res_clean["flags_json"] == []

    bad_frames = [
        {"trunk_lean_deg": 19.0, "shin_angle_deg": -16.0, "overstride_deg": 16.0, "knee_drive_deg": 58.0}
        for _ in range(15)
    ]
    res_bad = evaluate_running_gait(bad_frames, cadence_spm=165.0)
    codes = {f["code"] for f in res_bad["flags_json"]}
    assert codes == {"overstriding", "trunk_collapse", "low_knee_drive"}
    assert res_bad["form_score"] < 70


def test_evaluate_sprint_start_early_rise():
    early_rise_frames = [
        {"trunk_lean_deg": 14.0, "shin_angle_deg": 12.0, "overstride_deg": 0.0, "knee_drive_deg": 65.0}
        for _ in range(12)
    ]
    res = evaluate_sprint_start(early_rise_frames)
    codes = {f["code"] for f in res["flags_json"]}
    assert "early_torso_rise" in codes
    assert "steep_shin_angle" in codes
    assert "low_knee_drive" in codes
