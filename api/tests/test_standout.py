"""The place to look first: it may point, and it may not decide anything."""

from __future__ import annotations

import cv2
import numpy as np
import pytest

from app.analysis import lesion_role, standout
from app.analysis.pipeline import AnalysisJob, execute
from app.analysis.types import Grade, ModuleResult, Triage

SKIN = {"light": (180, 195, 215), "mid": (95, 125, 165), "dark": (52, 72, 105)}
SPOT = (430, 300, 34)                         # x, y, radius


def _foot(skin, centre=None, rim=None, nail=False):
    """A plain foot on blue cloth, optionally with a grey-centred, red-rimmed
    spot like the one on the real toe that every colour rule missed."""
    rng = np.random.default_rng(5)
    img = np.full((620, 860, 3), (150, 90, 40), np.float32)
    foot = np.zeros(img.shape[:2], np.uint8)
    cv2.ellipse(foot, (430, 310), (350, 210), 0, 0, 360, 255, -1)

    def paint(mask, colour):
        soft = cv2.GaussianBlur(mask.astype(np.float32) / 255, (0, 0), 2)[..., None]
        img[:] = img * (1 - soft) + np.array(colour, np.float32) * soft

    def disc(x, y, r):
        m = np.zeros(foot.shape, np.uint8)
        cv2.circle(m, (x, y), r, 255, -1)
        return m

    paint(foot, skin)
    if nail:                                  # yellowish, no darker than skin
        paint(disc(180, 300, 45), np.array(skin) + (-45, 0, 5))
    if rim:
        paint(disc(*SPOT), np.array(skin) * rim)
    if centre:
        paint(disc(SPOT[0], SPOT[1], SPOT[2] - 12), np.array(skin) * centre)
    img += rng.normal(0, 4, img.shape)
    return np.clip(img, 0, 255).astype(np.uint8), foot


def _result(grade=Grade.REVIEW, target="clinic", features=None):
    return ModuleResult(
        lesions=[], features=dict(features or {}),
        triage=Triage(grade=grade, label="x", confidence=0.5, rationale=["r"],
                      urgency="u", routing_target=target,
                      next_investigation="n"))


def _on_the_spot(box):
    x, y, w, h = box
    return (abs(x + w / 2 - SPOT[0]) < SPOT[2] and abs(y + h / 2 - SPOT[1]) < SPOT[2]
            and w < 5 * SPOT[2] and h < 5 * SPOT[2])


WOUND = {"centre": (0.72, 0.72, 0.70), "rim": (0.55, 0.62, 0.82)}


@pytest.mark.parametrize("tone", SKIN)
def test_a_grey_spot_with_a_red_rim_is_the_first_place(tone):
    img, foot = _foot(SKIN[tone], nail=True, **WOUND)
    spots = standout.find(img, foot)
    assert spots and _on_the_spot(spots[0]["bbox"])


@pytest.mark.parametrize("tone", SKIN)
def test_plain_skin_and_a_yellow_nail_give_no_place(tone):
    img, foot = _foot(SKIN[tone], nail=True)
    assert standout.find(img, foot) == []


def test_the_edge_of_the_foot_is_not_a_place():
    """Dark cloth beside the skin differs far more than any wound does."""
    img, foot = _foot(SKIN["light"])
    img[foot == 0] = (20, 20, 20)
    assert standout.find(img, foot) == []


def test_boxes_stay_inside_the_picture_and_repeat_exactly():
    img, foot = _foot(SKIN["mid"], **WOUND)
    first = standout.find(img, foot)
    assert first == standout.find(img, foot)
    for s in first:
        x, y, w, h = s["bbox"]
        assert x >= 0 and y >= 0 and w > 0 and h > 0
        assert x + w <= img.shape[1] and y + h <= img.shape[0]


def test_an_empty_or_tiny_outline_is_not_an_error():
    img, foot = _foot(SKIN["mid"])
    assert standout.find(img, np.zeros_like(foot)) == []
    assert standout.find(img[:3, :3], foot[:3, :3]) == []


@pytest.mark.parametrize("grade", [Grade.REVIEW, Grade.URGENT])
def test_it_points_and_changes_nothing_else(grade):
    img, foot = _foot(SKIN["mid"], **WOUND)
    result = _result(grade)
    before = (result.triage.grade, result.triage.confidence,
              list(result.triage.rationale), result.triage.urgency)
    standout.mark(img, "foot", result, foot)
    assert before == (result.triage.grade, result.triage.confidence,
                      list(result.triage.rationale), result.triage.urgency)
    lesion = result.lesions[0]
    assert lesion.kind == standout.KIND and _on_the_spot(lesion.bbox)
    assert "does not change the grade" in lesion.description


@pytest.mark.parametrize("module, result", [
    ("foot", _result(Grade.NO_FLAG)), ("foot", _result(Grade.MONITOR)),
    ("foot", _result(target="")), ("skin", _result())])
def test_it_is_silent_where_the_rules_did_not_flag(module, result):
    img, foot = _foot(SKIN["mid"], **WOUND)
    standout.mark(img, module, result, foot)
    assert result.lesions == [] and "standout" not in result.features


def test_a_failure_leaves_the_rules_answer(monkeypatch):
    monkeypatch.setattr(standout, "find", lambda *_: 1 / 0)
    img, foot = _foot(SKIN["mid"], **WOUND)
    result = _result()
    standout.mark(img, "foot", result, foot)
    assert result.lesions == [] and result.triage.grade == Grade.REVIEW


def test_a_place_the_rules_already_boxed_is_not_boxed_twice():
    img, foot = _foot(SKIN["mid"], **WOUND)
    x, y, w, h = standout.find(img, foot)[0]["bbox"]
    result = _result(features={"wound_localization": {
        "present": True, "box": {"x": x, "y": y, "w": w, "h": h}}})
    standout.mark(img, "foot", result, foot)
    assert not any(_on_the_spot(les.bbox) for les in result.lesions)


def test_it_never_claims_a_wound():
    features = {"wound_localization": {
        "classification": "confirmed_possible_wound", "present": True,
        "box": {"x": 0, "y": 0, "w": 900, "h": 900}}}
    assert lesion_role.role_for(
        standout.KIND, features, (10, 10, 20, 20)) == lesion_role.UNCERTAIN


def test_beside_a_place_only_unresolved_colour_leaves_the_picture():
    from app.analysis.types import Lesion

    def les(kind, x):
        return Lesion(kind=kind, area_pct=1.0, severity=0.1,
                      bbox=(x, 0, 10, 10), centroid=(x + 5, 5), description="")
    colour = [les("tissue_breakdown", 0), les("erythema", 50)]
    dark = [les("dark_area", 100), les("dusky_area", 150)]
    place = les(standout.KIND, 200)
    assert lesion_role.worth_a_box(colour + dark, {}) == colour + dark
    assert lesion_role.worth_a_box(colour + dark + [place], {}) == dark + [place]


def test_the_whole_analysis_carries_the_place():
    """End to end, on the case that started this: flagged, and pointed at."""
    img, _ = _foot(SKIN["light"], centre=(0.42, 0.45, 0.5), rim=(0.5, 0.55, 0.85))
    out = execute(AnalysisJob(
        image_bytes=cv2.imencode(".png", img)[1].tobytes(), module="foot"))
    assert out.result is not None
    assert out.result.triage.grade.rank >= Grade.REVIEW.rank
    box = (out.result.features["wound_localization"] or {}).get("box")
    boxes = [les.bbox for les in out.result.lesions if les.kind == standout.KIND]
    if box:
        boxes.append((box["x"], box["y"], box["w"], box["h"]))
    assert any(_on_the_spot(b) for b in boxes)
