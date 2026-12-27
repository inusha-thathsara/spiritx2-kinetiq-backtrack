import app.services.llm_service as llm_service


def test_coaching_cues_fallback_without_key(monkeypatch):
    monkeypatch.setattr(llm_service, "_get_gemini_config", lambda: ("", "gemini-2.5-flash"))
    flags = [
        {"code": "overstriding", "label": "Overstriding at foot strike", "severity": "moderate"},
        {"code": "trunk_collapse", "label": "Excessive trunk lean", "severity": "low"},
    ]
    cues = llm_service.generate_coaching_cues("running_gait", {"trunk_lean_deg": 14.0}, flags)
    assert len(cues) == 2
    assert any("underneath your hips" in c.lower() for c in cues)
    assert any("run tall" in c.lower() for c in cues)


def test_coaching_cues_fallback_on_api_error(monkeypatch):
    monkeypatch.setattr(llm_service, "_get_gemini_config", lambda: ("fake-key", "gemini-2.5-flash"))

    def _boom(*args, **kwargs):
        raise RuntimeError("429 rate limit")

    monkeypatch.setattr(llm_service, "_call_gemini_json", _boom)
    cues = llm_service.generate_coaching_cues("sprint_start", {}, [{"code": "early_torso_rise"}])
    assert len(cues) >= 2
    assert any("drive phase" in c.lower() for c in cues)


def test_passport_summary_filters_unverified_and_works_offline(monkeypatch):
    monkeypatch.setattr(llm_service, "_get_gemini_config", lambda: ("", "gemini-2.5-flash"))
    achievements = [
        {"event": "100m", "result_value": "11.18s", "status": "coach_verified"},
        {"event": "200m", "result_value": "19.99s", "status": "self_reported"},  # must NOT appear!
    ]
    summary = llm_service.generate_passport_summary(
        athlete_name="Kasun Perera",
        events=["100m", "200m"],
        verified_achievements=achievements,
        form_trend=[{"form_score": 68}, {"form_score": 74}],
        confirmed_sessions_count=14,
    )
    assert "Kasun Perera" in summary
    assert "11.18s" in summary
    assert "19.99s" not in summary
    assert "68 to 74" in summary
    assert "14 coach-confirmed" in summary
