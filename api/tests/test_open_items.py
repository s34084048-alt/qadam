"""Critical laboratory values route the case; a foot photograph needs a person
to say it is one; no instruction asks for the flash.

Every test here fails against the code before the change.
"""

from __future__ import annotations

import pytest

from app.analysis import clarify
from app.config import Settings, settings
from app.sample_data import png_bytes
from tests.conftest import API, make_case, make_patient


async def _case(client, auth, ref_factory, module="foot"):
    ref = ref_factory("open")
    await make_patient(client, auth, ref)
    return ref, await make_case(client, auth, ref, module)


async def _panel(client, auth, case_id, code, value, unit, collected=None):
    body = {"results": [{"code": code, "value": value, "unit": unit}]}
    if collected:
        body["collected_at"] = collected
    resp = await client.post(f"{API}/cases/{case_id}/labs", headers=auth,
                             json=body)
    assert resp.status_code == 201, resp.text


async def _routing(client, auth, case_id) -> dict:
    return (await client.get(f"{API}/cases/{case_id}",
                             headers=auth)).json()["routing"]


# --- laboratory values --------------------------------------------------------

@pytest.mark.parametrize("module", ["foot", "lab"])
async def test_a_critical_value_routes_the_case(
        client, auth, ref_factory, module):
    ref, case_id = await _case(client, auth, ref_factory, module)
    await _panel(client, auth, case_id, "k", 7.2, "mmol/L")

    decision = await _routing(client, auth, case_id)
    assert decision["grade"] == "urgent"
    assert decision["urgency"] == "Immediately"
    assert decision["basis"][0]["triggers"] == ["Potassium 7.2 mmol/L"]
    if module == "lab":
        assert decision["missing"] == []
    listed = await client.get(f"{API}/cases?patient_ref={ref}", headers=auth)
    assert listed.json()["items"][0]["routing_grade"] == "urgent"


async def test_a_lab_case_with_no_critical_value_is_not_told_to_examine_a_foot(
        client, auth, ref_factory):
    _ref, case_id = await _case(client, auth, ref_factory, "lab")
    await _panel(client, auth, case_id, "crp", 20, "mg/L")
    decision = await _routing(client, auth, case_id)
    assert decision["assessed"] is False
    assert decision["missing"] == []


async def test_the_foot_route_stays_beside_a_critical_value(
        client, auth, ref_factory):
    _ref, case_id = await _case(client, auth, ref_factory)
    resp = await client.post(
        f"{API}/cases/{case_id}/follow-up", headers=auth,
        json={"answers": {"probe_to_bone": "yes"}})
    assert resp.status_code == 201
    await _panel(client, auth, case_id, "k", 7.2, "mmol/L")

    decision = await _routing(client, auth, case_id)
    assert decision["urgency"] == "Immediately"
    assert "Same-day diabetic foot service" in decision["routing_target"]


async def test_a_later_repeat_clears_it_and_a_back_dated_one_does_not(
        client, auth, ref_factory):
    _ref, case_id = await _case(client, auth, ref_factory)
    await _panel(client, auth, case_id, "k", 7.2, "mmol/L",
                 "2026-03-02T09:00:00Z")
    await _panel(client, auth, case_id, "k", 4.1, "mmol/L",
                 "2026-03-01T09:00:00Z")          # older sample, typed later
    assert (await _routing(client, auth, case_id))["grade"] == "urgent"
    await _panel(client, auth, case_id, "k", 4.3, "mmol/L",
                 "2026-03-02T15:00:00+04:00")     # 11:00 UTC, a real repeat
    assert (await _routing(client, auth, case_id))["assessed"] is False


async def test_the_summary_keeps_the_image_suggestion_until_the_foot_is_assessed(
        client, auth, ref_factory):
    _ref, case_id = await _case(client, auth, ref_factory)
    resp = await client.post(
        f"{API}/cases/{case_id}/analyze", headers=auth,
        files={"file": ("f.png", png_bytes("foot_urgent"), "image/png")})
    assert resp.status_code == 200
    await _panel(client, auth, case_id, "k", 7.2, "mmol/L")

    detail = await client.get(f"{API}/cases/{case_id}", headers=auth)
    text = detail.json()["latest_analysis"]["summary"]
    assert "CASE ROUTING: URGENT" in text
    assert "Potassium 7.2 mmol/L" in text
    assert "from the photograph only" in text


# --- the photograph -----------------------------------------------------------

def test_confirmation_is_required_unless_switched_off():
    assert Settings.model_fields["require_subject_confirmation"].default is True


async def test_a_foot_image_is_not_analysed_until_it_is_confirmed(
        client, auth, ref_factory, monkeypatch):
    monkeypatch.setattr(settings, "require_subject_confirmation", True)
    _ref, case_id = await _case(client, auth, ref_factory)
    upload = {"file": ("f.png", png_bytes("foot_clean"), "image/png")}

    refused = await client.post(f"{API}/cases/{case_id}/analyze",
                                headers=auth, files=upload)
    assert refused.status_code == 422
    assert "subject_not_confirmed" in refused.text

    accepted = await client.post(
        f"{API}/cases/{case_id}/analyze", headers=auth, files=upload,
        data={"subject_confirmed": "true"})
    assert accepted.status_code == 200, accepted.text
    assert any("does not check that a photograph shows a foot" in line
               for line in accepted.json()["safety"]["module_limitations"])


# --- the flash ----------------------------------------------------------------

def test_no_retake_advice_asks_for_the_flash():
    questions = clarify.build({
        "dark_area_character": {"verdict": "shadow_like"},
        "dark_area_pct": 5.0,
        "lighting": {"assessable": True, "adequate": False},
    })
    text = " ".join(q["ask"] for q in questions).lower()
    assert "without flash" in text or "not the flash" in text
    assert "flash on" not in text
