"""The outline of the foot, and what it must neither take in nor leave out.

Measured on photographs of healthy feet, most false same-day alarms were
trousers, chairs and the shaded side of a leg. Everything here is synthetic;
the photographs are not in this repository. Not a clinical claim.
"""

from __future__ import annotations

import cv2
import numpy as np
import pytest

from app.analysis import cv_utils
from app.analysis.pipeline import AnalysisJob, execute
from app.analysis.types import Grade

W, H = 700, 900
SKIN = {"light": (180, 195, 215), "mid": (95, 125, 165), "dark": (52, 72, 105)}
BACKDROP = {"pale": (228, 224, 216), "blue": (150, 90, 40),
            "grey": (120, 122, 125)}
TOES = [(215, 250, 46, 110), (300, 215, 36, 102), (370, 225, 34, 98),
        (436, 250, 32, 92), (495, 290, 30, 86)]

tones = pytest.mark.parametrize("skin", list(SKIN.values()), ids=list(SKIN))
backdrops = pytest.mark.parametrize("backdrop", list(BACKDROP.values()),
                                    ids=list(BACKDROP))


def _soft(mask, blur=2):
    return cv2.GaussianBlur(mask.astype(np.float32) / 255, (0, 0),
                            blur)[..., None]


def _shape():
    shape = np.zeros((H, W), np.uint8)
    cv2.ellipse(shape, (350, 480), (185, 260), 0, 0, 360, 255, -1)
    cv2.ellipse(shape, (350, 700), (135, 140), 0, 0, 360, 255, -1)
    for x, y, rx, ry in TOES:
        cv2.ellipse(shape, (x, y), (rx, ry), 0, 0, 360, 255, -1)
    return shape


def _foot(skin, backdrop, *, black=None):
    rng, shape = np.random.default_rng(3), _shape()
    end = np.zeros((H, W), np.uint8)
    if black == "toe":
        x, y, rx, _ry = TOES[0]
        cv2.ellipse(end, (x, y - 8), (rx + 4, 94), 0, 0, 360, 255, -1)
    elif black == "heel":
        cv2.rectangle(end, (180, 755), (520, H), 255, -1)
    end &= shape
    img = np.full((H, W, 3), backdrop, np.float32)
    img = img * (1 - _soft(shape)) + np.float32(skin) * _soft(shape)
    crust = np.float32((34, 34, 40)) + cv2.GaussianBlur(
        rng.normal(0, 60, img.shape).astype(np.float32), (0, 0), 2)
    img = img * (1 - _soft(end)) + crust * _soft(end)
    img += rng.normal(0, 4, img.shape)
    return np.clip(img, 0, 255).astype(np.uint8), shape > 0, end > 0


def _run(img):
    ok, png = cv2.imencode(".png", img)
    assert ok
    out = execute(AnalysisJob(image_bytes=png.tobytes(), module="foot",
                              render_overlay=False))
    assert out.result is not None, "the photograph was refused"
    return out.result


@tones
@backdrops
def test_the_outline_is_the_foot(skin, backdrop):
    img, truth, _ = _foot(skin, backdrop)
    got = cv_utils.skin_outline(img) > 0
    assert (got & truth).sum() / (got | truth).sum() > 0.93


@tones
@backdrops
@pytest.mark.parametrize("part", ["toe", "heel"])
def test_a_wholly_black_toe_or_heel_is_never_green(skin, backdrop, part):
    """It is not skin-coloured and it has backdrop round it, so it was taken
    for backdrop: on the recommended blue cloth the grade was NO_FLAG."""
    img, _truth, end = _foot(skin, backdrop, black=part)
    mask, _ = cv_utils.estimate_subject_mask(img)
    assert (mask[end] > 0).mean() > 0.7
    assert _run(img).triage.grade.rank > Grade.NO_FLAG.rank


def test_the_dark_gap_between_two_toes_is_not_a_black_toe():
    img, truth, _ = _foot(SKIN["mid"], BACKDROP["pale"])
    gap = np.zeros((H, W), np.uint8)
    cv2.ellipse(gap, (262, 240), (16, 110), 0, 0, 360, 255, -1)
    img[gap > 0] = (22, 22, 26)
    inside = cv_utils.estimate_subject_mask(img)[0] > 0
    assert inside[gap > 0].mean() < 0.35
    assert inside[truth & ~(gap > 0)].mean() > 0.93


@tones
def test_trousers_are_not_the_foot(skin):
    img, truth, _ = _foot(skin, BACKDROP["pale"])
    rng = np.random.default_rng(9)
    img[640:] = np.clip(np.float32((38, 26, 150))
                        + rng.normal(0, 14, img[640:].shape), 0, 255)
    mask = cv_utils.estimate_subject_mask(img)[0] > 0
    assert mask[660:].mean() < 0.05
    assert mask[:620][truth[:620]].mean() > 0.93
    result = _run(img)
    assert result.triage.grade.rank <= Grade.MONITOR.rank
    assert not [les for les in result.lesions if les.centroid[1] > 660]


def _leg(shade):
    """A leg running out of the frame, with one side falling into shade."""
    rng = np.random.default_rng(11)
    img = np.full((H, W, 3), BACKDROP["pale"], np.float32)
    leg = np.zeros((H, W), np.uint8)
    cv2.rectangle(leg, (180, 0), (520, 700), 255, -1)
    cv2.ellipse(leg, (350, 700), (170, 120), 0, 0, 360, 255, -1)
    light = np.ones((H, W), np.float32)
    ramp = np.clip((np.arange(W) - 180) / 170.0, 0, 1)
    light[:420] = 1 - shade * (1 - ramp)
    light = cv2.GaussianBlur(light, (0, 0), 25)
    grain = cv2.GaussianBlur(rng.normal(0, 60, (H, W)).astype(np.float32),
                             (0, 0), 1.2)
    skin = np.float32(SKIN["light"]) * light[..., None] + grain[..., None]
    img = img * (1 - _soft(leg, 1)) + skin * _soft(leg, 1)
    return np.clip(img, 0, 255).astype(np.uint8)


def test_the_shaded_side_of_a_leg_is_not_a_same_day_finding():
    """One sharp side, where the leg ends, carried the average over the whole
    outline. It is still raised for a look: only the same-day grade goes."""
    result = _run(_leg(0.7))
    character = result.features["dark_area_character"]
    assert result.features["dark_area_pct"] >= 1.5
    assert character["edge_on_skin"] < cv_utils.MIN_EDGE_ON_SKIN
    assert result.triage.grade is Grade.REVIEW


def test_a_crust_keeps_its_edge_on_every_side():
    img, truth, _ = _foot(SKIN["mid"], BACKDROP["pale"])
    crust = np.zeros((H, W), np.uint8)
    cv2.circle(crust, (350, 520), 60, 255, -1)
    img[crust > 0] = (30, 30, 34)
    assert cv_utils.edge_on_skin(img, crust, truth) > 0.9


def test_a_shadow_does_not_cancel_redness_elsewhere():
    """An ulcer photograph with 11% redness and a shaded heel came back green,
    because the shadow rule set the grade for the whole photograph."""
    img, _truth, _ = _foot(SKIN["light"], BACKDROP["pale"])
    out = img.astype(np.float32)
    red, shade = np.zeros((H, W), np.uint8), np.zeros((H, W), np.uint8)
    cv2.ellipse(red, (350, 430), (120, 75), 0, 0, 360, 255, -1)
    cv2.circle(shade, (350, 700), 62, 255, -1)
    out += _soft(red, 22) * np.float32((-62, -52, 10))
    out *= 1 - 0.62 * _soft(shade, 22)
    result = _run(np.clip(out, 0, 255).astype(np.uint8))
    assert result.features["dark_area_character"]["verdict"] == "shadow_like"
    assert result.features["erythema_pct"] >= 12.0
    assert result.triage.grade is Grade.REVIEW


def test_the_same_photograph_gives_the_same_outline():
    img, _truth, _ = _foot(SKIN["mid"], BACKDROP["grey"])
    first = cv_utils.skin_outline(img)
    cv2.setRNGSeed(12345)
    assert (cv_utils.skin_outline(img) == first).all()


def test_no_warm_skin_leaves_it_to_the_border_model():
    """Under a cool tube light skin does not measure warm."""
    img, _truth, _ = _foot((205, 196, 188), BACKDROP["pale"])
    assert cv_utils.skin_outline(img) is None
    assert cv_utils.estimate_subject_mask(img)[0].any()
