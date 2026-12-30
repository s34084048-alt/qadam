"""One case, one decision, everywhere it is printed.

A case routed same day used to be exported as "within one week": the banner was
built from the examination and the answers, while the summary, the PDF heading
and the case list were built from the photograph. Alongside it: lab and
follow-up values that no sample could produce were accepted, and HbA1c typed in
% was converted to mmol/mol without the offset between the two scales.

Every test here fails against the code before the fix.
"""

from __future__ import annotations

import pytest
from reportlab import rl_config

from app.analysis.scale import Scale
from app.labs.catalog import ANALYTES
from app.labs.interpret import interpret
from app.sample_data import png_bytes
from tests.conftest import API, make_case, make_patient

URGENT_ANSWERS = {"pedal_pulses": "both_absent", "open_ulcer": "yes"}


async def _analysed(client, auth, ref_factory):
    ref = ref_factory("one")
    await make_patient(client, auth, ref)
    case_id = await make_case(client, auth, ref, "foot")
    resp = await client.post(
        f"{API}/cases/{case_id}/analyze", headers=auth,
        files={"file": ("f.png", png_bytes("foot_clean"), "image/png")},
    )
    assert resp.status_code == 200, resp.text
    return ref, case_id, resp.json()


async def _answer_urgent(client, auth, case_id):
    resp = await client.post(f"{API}/cases/{case_id}/follow-up", headers=auth,
                             json={"answers": URGENT_ANSWERS})
    assert resp.status_code == 201, resp.text


async def _summary(client, auth, case_id) -> str:
    resp = await client.get(f"{API}/cases/{case_id}", headers=auth)
    return resp.json()["latest_analysis"]["summary"]


async def test_summary_says_not_assessed_before_any_examination(
        client, auth, ref_factory):
    _ref, _case_id, body = await _analysed(client, auth, ref_factory)
    assert "CASE ROUTING: NOT ASSESSED" in body["summary"]
    assert "NOT a low-risk result" in body["summary"]
    assert "from the photograph only" in body["summary"]


async def test_summary_follows_the_case_routing(client, auth, ref_factory):
    _ref, case_id, _body = await _analysed(client, auth, ref_factory)
    await _answer_urgent(client, auth, case_id)

    text = await _summary(client, auth, case_id)
    assert "CASE ROUTING: URGENT" in text
    assert text.index("CASE ROUTING") < text.index("IMAGE OBSERVATION")
    # Exactly one timeframe: the case's.
    assert [x.strip() for x in text.splitlines() if "Timeframe:" in x] == [
        "Timeframe: Same day"]
    assert "TRIAGE:" not in text


async def test_pdf_leads_with_the_case_routing(
        client, auth, ref_factory, monkeypatch):
    monkeypatch.setattr(rl_config, "pageCompression", 0)
    _ref, case_id, _body = await _analysed(client, auth, ref_factory)
    await _answer_urgent(client, auth, case_id)

    resp = await client.get(f"{API}/cases/{case_id}/summary.pdf", headers=auth)
    assert resp.status_code == 200, resp.text
    assert b"CASE ROUTING: URGENT" in resp.content
    assert b"TRIAGE:" not in resp.content
    assert resp.content.index(b"CASE ROUTING") < resp.content.index(
        b"Image observation")


async def test_case_list_carries_the_routing(client, auth, ref_factory):
    ref, case_id, _body = await _analysed(client, auth, ref_factory)

    async def row():
        resp = await client.get(f"{API}/cases?patient_ref={ref}", headers=auth)
        return resp.json()["items"][0]

    assert (await row())["routing_grade"] is None
    await _answer_urgent(client, auth, case_id)
    assert (await row())["routing_grade"] == "urgent"


@pytest.mark.parametrize("percent,mmol", [(5.4, 35.5), (7.0, 53.0),
                                          (9.0, 74.9)])
def test_hba1c_percent_uses_both_factor_and_offset(percent, mmol):
    assert ANALYTES["hba1c"].to_canonical(percent, "%") == pytest.approx(
        mmol, abs=0.2)


def test_a_normal_hba1c_percent_is_not_flagged():
    out = interpret([{"code": "hba1c", "value": 5.4, "unit": "%"}])
    assert out.results[0].flag == "normal"


@pytest.mark.parametrize("path", ["labs/interpret", "cases/{case}/labs"])
@pytest.mark.parametrize("code,value,unit", [
    ("hba1c", 8.5, "mmol/mol"),     # a % typed into the mmol/mol box
    ("hba1c", 45, "%"),
    ("k", 72, "mmol/L"),            # a lost decimal point
    ("crp", -4, "mg/L"),
])
async def test_an_impossible_lab_value_is_refused(
        client, auth, ref_factory, path, code, value, unit):
    ref = ref_factory("lim")
    await make_patient(client, auth, ref)
    case_id = await make_case(client, auth, ref, "lab")
    resp = await client.post(
        f"{API}/{path.format(case=case_id)}", headers=auth,
        json={"results": [{"code": code, "value": value, "unit": unit}]})
    assert resp.status_code == 422, resp.text
    assert "implausible_value" in resp.text


@pytest.mark.parametrize("answers", [
    {"glycaemic_control": 45}, {"glycaemic_control": 1},
    {"glycaemic_control": "nan"}, {"duration_weeks": -3},
])
async def test_an_impossible_follow_up_number_is_refused(
        client, auth, ref_factory, answers):
    _ref, case_id, _body = await _analysed(client, auth, ref_factory)
    resp = await client.post(f"{API}/cases/{case_id}/follow-up", headers=auth,
                             json={"answers": answers})
    assert resp.status_code == 400, resp.text


def test_nobody_is_asked_to_photograph_a_bank_or_id_card():
    how_to = Scale().to_json()["how_to"]
    assert "never a real bank or ID card" in how_to
    assert "Lay a bank or ID card" not in how_to
