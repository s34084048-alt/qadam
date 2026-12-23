"""A small matte wound on the recommended blue cloth, on every skin tone.

Three failures, found together:

- The bed test needs a wet surface. A wound photographed dry or in flat light
  has none, so a sharply bounded ulcer read "indeterminate" and got no box.
- On mid-tone skin that image was graded NO_FLAG, a green card.
- On skin darker than the cloth, the cloth was taken for the foot and the
  photograph was refused. The rescue only worked for skin LIGHTER than the
  cloth.

Synthetic images only; not a clinical claim.
"""

from __future__ import annotations

import cv2
import numpy as np
import pytest

from app.analysis.pipeline import AnalysisJob, execute
from app.analysis.types import Grade

from .test_backdrop_exclusion import CLOTH, FOOT

H, W = 720, 960
SKIN = {"light": (168, 186, 208), "mid": (95, 125, 165), "dark": (52, 72, 105)}
tones = pytest.mark.parametrize("skin", SKIN.values(), ids=SKIN.keys())


def _red(skin):
    b, g, r = skin
    return np.array((b * 0.55, g * 0.5, r * 0.97))


def _finish(img):
    noise = np.random.default_rng(11).normal(0, 4, img.shape)
    return np.clip(img + noise, 0, 255).astype(np.uint8)


def _blend(img, mask, colour):
    return img * (1 - mask[..., None]) + colour * mask[..., None]


def _close_up(skin, ulcer_radius=0):
    img = np.full((H, W, 3), CLOTH, np.uint8)
    cv2.fillPoly(img, [FOOT], skin)
    img = cv2.GaussianBlur(img, (0, 0), 3)
    if ulcer_radius:
        mask = np.zeros((H, W), np.float32)
        cv2.circle(mask, (300, 360), ulcer_radius, 1, -1)
        img = _blend(img, cv2.GaussianBlur(mask, (0, 0), 1.5), _red(skin))
    return _finish(img)


TOES = (250, 370, 490, 610, 730)


def _red_toe_tips(skin, strength=(1, 1, 1, 1, 1)):
    """Toes against the cloth, each tip as red as its `strength`. The redness
    fades into the toe but stops dead where the toe ends."""
    img = np.full((H, W, 3), CLOTH, np.uint8)
    cv2.ellipse(img, (480, 560), (330, 240), 0, 0, 360, skin, -1)
    glow = np.zeros((H, W), np.float32)
    for x, amount in zip(TOES, strength, strict=True):
        cv2.ellipse(img, (x, 300), (50, 120), 0, 0, 360, skin, -1)
        cv2.circle(glow, (x, 225), 48, amount, -1)
    on_foot = (img == np.array(skin, np.uint8)).all(axis=2)
    img = _blend(img, cv2.GaussianBlur(glow, (0, 0), 16) * on_foot, _red(skin))
    return _finish(cv2.GaussianBlur(img, (0, 0), 1.5))


def _run(img):
    ok, buf = cv2.imencode(".png", img)
    assert ok
    return execute(AnalysisJob(image_bytes=buf.tobytes(), module="foot",
                               render_overlay=False))


@tones
@pytest.mark.parametrize("radius", [18, 66])
def test_a_matte_ulcer_is_boxed_and_reviewed_on_every_tone(skin, radius):
    out = _run(_close_up(skin, radius))
    assert out.result is not None, "the photograph was refused"
    f = out.result.features
    assert f["erythema_character"]["verdict"] == "bounded_dry"
    box = f["wound_localization"]["box"]
    assert box["x"] < 300 < box["x"] + box["w"]
    assert box["y"] < 360 < box["y"] + box["h"]
    assert out.result.triage.grade is Grade.REVIEW


@tones
def test_a_clean_foot_on_the_cloth_is_measured_and_green_on_every_tone(skin):
    out = _run(_close_up(skin))
    assert out.result is not None, "the photograph was refused"
    assert out.result.triage.grade is Grade.NO_FLAG


@tones
def test_red_toe_tips_are_not_called_a_bounded_wound(skin):
    """The edge against the cloth is sharp, but it is not a margin on skin."""
    result = _run(_red_toe_tips(skin)).result
    f = result.features
    assert f["erythema_pct"] > 0
    assert f["erythema_character"]["verdict"] != "bounded_dry"
    assert f["wound_localization"]["box"] is None
    assert result.triage.grade.rank < Grade.REVIEW.rank


def test_redness_with_a_dry_margin_still_never_confirms():
    from app.analysis import evidence, localization
    f = _run(_close_up(SKIN["light"], 66)).result.features
    assert f["wound_localization"]["classification"] == localization.UNCERTAIN
    report = evidence.assess({"erythema_pct": 40.0, "erythema_character": {
        "verdict": "bounded_dry"}})
    assert report.ceiling is Grade.REVIEW
