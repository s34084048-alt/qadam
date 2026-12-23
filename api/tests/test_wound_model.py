"""The optional trained model may add a warning and may never remove one."""

from __future__ import annotations

import json
import sys
import types

import cv2
import numpy as np
import pytest

from app.analysis import calibration, lesion_role, wound_model
from app.analysis.modules_config import routing_for
from app.analysis.pipeline import AnalysisJob, execute
from app.analysis.types import Grade, ModuleResult, Triage
from app.config import settings
from tests.test_evidence_gate import _foot
from tests.test_segmentation_interface import _analyse_slough

CARD = {"version": "test-1", "dataset": "synthetic", "permission": "test only",
        "input_size": 64, "threshold": 0.5, "min_area_pct": 0.05}


@pytest.fixture
def install(monkeypatch, tmp_path):
    """Configure a fake model. `answer(tensor)` returns its probability map."""
    calls = []

    def _install(answer, card=CARD):
        class Session:
            def __init__(self, path, providers=None):
                pass

            def get_inputs(self):
                return [types.SimpleNamespace(name="x")]

            def run(self, _, feed):
                calls.append(feed["x"])
                return [answer(feed["x"])]

        monkeypatch.setitem(sys.modules, "onnxruntime",
                            types.SimpleNamespace(InferenceSession=Session))
        path = tmp_path / "m.onnx"
        path.write_bytes(b"")
        if card is not None:
            (tmp_path / "m.onnx.json").write_text(json.dumps(card))
        monkeypatch.setattr(settings, "wound_model_path", str(path))
        wound_model._load.cache_clear()
        return calls

    yield _install
    wound_model._load.cache_clear()


def _nothing(x):
    return np.zeros((*x.shape[:3], 1), np.float32)


def _a_spot(x):
    out = _nothing(x)
    out[0, 20:26, 28:36] = 0.9
    return out


def _summary(out):
    r = out.result
    return (r.triage.to_json(), [x.to_json() for x in r.lesions],
            {k: v for k, v in r.features.items() if k != "wound_model"})


def test_it_is_off_unless_configured():
    assert settings.wound_model_path == ""
    assert wound_model.active() is None
    assert wound_model.status() == {"status": "off"}
    assert "wound_model" not in _foot().result.features


def test_a_region_raises_a_clear_foot_to_review(install):
    assert _foot().result.triage.grade is Grade.NO_FLAG
    install(_a_spot)
    out = _foot()
    triage = out.result.triage
    assert triage.grade is Grade.REVIEW
    spec = routing_for("foot", "review")
    assert (triage.label, triage.urgency, triage.next_investigation) == (
        spec["label"], spec["urgency"], spec["next_investigation"])
    assert "not clinically validated" in triage.rationale[0]
    assert "No surface red flag detected in this image." not in triage.rationale
    assert triage.confidence <= wound_model.MAX_EVIDENCE_STRENGTH
    assert out.result.features["wound_model"]["raised_from"] == "no_flag"


def test_the_region_is_outlined_but_never_called_a_wound(install):
    install(_a_spot)
    result = _foot().result
    marked = [x for x in result.lesions if x.kind == wound_model.KIND]
    assert len(marked) == 1
    assert marked[0] in lesion_role.worth_a_box(result.lesions, result.features)
    assert lesion_role.role_for(marked[0].kind, result.features,
                                marked[0].bbox) == lesion_role.UNCERTAIN


def test_finding_nothing_changes_nothing(install):
    before = _analyse_slough()
    assert before.result.triage.grade.rank >= Grade.REVIEW.rank
    install(_nothing)
    after = _analyse_slough()
    assert after.result.features["wound_model"]["regions"] == 0
    assert _summary(after) == _summary(before)


@pytest.mark.parametrize("grade", list(Grade))
def test_a_grade_is_never_lowered_and_never_raised_past_review(install, grade):
    install(_a_spot)
    result = ModuleResult(lesions=[], features={"subject_area_px": 5000.0},
                          triage=Triage(grade, "l", 0.8, routing_target="r"))
    assert wound_model.second_look(np.full((100, 100, 3), 150, np.uint8),
                                   "foot", result)
    assert result.triage.grade is max(grade, Grade.REVIEW, key=lambda g: g.rank)


def test_a_withheld_instruction_stays_withheld(install):
    install(_a_spot)
    result = ModuleResult(
        lesions=[], features={"subject_area_px": 5000.0},
        triage=Triage(Grade.MONITOR, "l", 0.8, next_investigation="WITHHELD"))
    wound_model.second_look(np.full((100, 100, 3), 150, np.uint8), "foot", result)
    assert result.triage.grade is Grade.REVIEW
    assert (result.triage.urgency, result.triage.routing_target,
            result.triage.next_investigation) == ("", "", "WITHHELD")


def test_poor_light_does_not_undo_the_models_warning(install, monkeypatch):
    monkeypatch.setattr(calibration, "lighting_from_card", lambda *_: {
        "assessable": True, "adequate": False, "note": "dark"})
    real = wound_model.second_look

    def with_dark_area(image, module, result):
        result.features["dark_area_pct"] = 1.0
        return real(image, module, result)

    monkeypatch.setattr(wound_model, "second_look", with_dark_area)
    install(_a_spot)
    assert _foot().result.triage.grade is Grade.REVIEW


@pytest.mark.parametrize("card", [
    None, {**CARD, "permission": " "},
    {k: v for k, v in CARD.items() if k != "permission"},
    {**CARD, "threshold": 0}, {**CARD, "input_size": "big"}, ["not a card"],
])
def test_a_model_without_a_complete_card_is_not_used(install, card):
    before = _summary(_foot())
    calls = install(_a_spot, card)
    after = _foot()
    assert calls == []
    assert after.result.features["wound_model"] == {"status": "unavailable"}
    assert _summary(after) == before
    assert wound_model.status()["status"] == "unavailable"


def _crash(x):
    raise RuntimeError("boom")


@pytest.mark.parametrize("answer", [
    _crash, lambda x: np.zeros((1, 2, 2, 1), np.float32),
    lambda x: _nothing(x) + np.nan, lambda x: _nothing(x) + 7,
])
def test_a_broken_model_leaves_the_rules_answer(install, answer):
    before = _summary(_foot())
    install(answer)
    after = _foot()
    assert after.result.features["wound_model"] == {"status": "failed"}
    assert _summary(after) == before


def test_a_refused_photograph_never_reaches_the_model(install):
    calls = install(_a_spot)
    ok, buf = cv2.imencode(".png", np.zeros((600, 600, 3), np.uint8))
    out = execute(AnalysisJob(image_bytes=buf.tobytes(), module="foot"))
    assert ok and out.result is None and calls == []


def test_only_the_foot_module_uses_it(install):
    calls = install(_a_spot)
    result = ModuleResult([], Triage(Grade.NO_FLAG, "l", 0.5))
    assert not wound_model.second_look(np.zeros((9, 9, 3), np.uint8), "skin", result)
    assert calls == [] and result.features == {}


@pytest.mark.parametrize("h,w", [(400, 200), (200, 400), (300, 300)])
def test_the_box_lands_where_the_model_looked(install, h, w):
    """A model that marks white pixels must be boxed on the white square."""
    install(lambda x: (x.min(axis=3, keepdims=True) > 200).astype(np.float32))
    image = np.full((h, w, 3), 90, np.uint8)
    image[120:160, 50:100] = 255
    result = ModuleResult([], Triage(Grade.NO_FLAG, "l", 0.5),
                          {"subject_area_px": float(h * w)})
    wound_model.second_look(image, "foot", result)
    [lesion] = result.lesions
    assert np.allclose(lesion.bbox, (50, 120, 50, 40), atol=8)


def test_the_model_sees_red_green_blue(install):
    calls = install(_nothing)
    image = np.zeros((64, 64, 3), np.uint8)
    image[..., 2] = 200                      # red, in OpenCV's order
    wound_model.second_look(image, "foot",
                            ModuleResult([], Triage(Grade.NO_FLAG, "l", 0.5)))
    assert calls[0][0, 0, 0].tolist() == [200.0, 0.0, 0.0]
