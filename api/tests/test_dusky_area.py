"""A purple or dusky area must not get a green card.

It is not yellow, not red enough, and not dark enough for the dark rule, so
nothing measured it. On light skin it was worse: a greyish-purple patch was
taken for the grey reference card, the photograph was recoloured to match, and
then refused as "not skin".

What separates it from a shadow is hue. A shadow dims the skin's own colour.

Synthetic images only; not a clinical claim, and not a perfusion test.
"""

from __future__ import annotations

import cv2
import numpy as np
import pytest

from app.analysis import cv_utils, localization
from app.analysis.types import Grade

from .test_dry_wound_and_skin_tone import (CLOTH, H, SKIN, TOES, W, _blend,
                                           _close_up, _finish, _red_toe_tips,
                                           _run, tones)


def _shifted(skin, darker, da, db):
    """The skin's colour moved by a Lab step, as BGR."""
    lab = cv2.cvtColor(np.uint8([[skin]]).astype(np.float32) / 255,
                       cv2.COLOR_BGR2Lab)[0, 0]
    patch = np.float32([[[max(2, lab[0] - darker / 2.55), lab[1] + da,
                          lab[2] + db]]])
    return cv2.cvtColor(patch, cv2.COLOR_Lab2BGR)[0, 0] * 255


def _disc(radius, blur):
    mask = np.zeros((H, W), np.float32)
    cv2.circle(mask, (300, 360), radius, 1, -1)
    return cv2.GaussianBlur(mask, (0, 0), blur)


def _bruise(skin, blur=14):
    img = _blend(_close_up(skin).astype(np.float32), _disc(70, blur),
                 _shifted(skin, 40, 8, -14))
    return np.clip(img, 0, 255).astype(np.uint8)


def _shadow(skin, depth, light=(1, 1, 1)):
    """`light` is what fills the shadow: below 1, that channel is lost less."""
    loss = depth * _disc(90, 18)[..., None] * np.array(light)
    return np.clip(_close_up(skin) * (1 - loss), 0, 255).astype(np.uint8)


def _dusky_toes(skin, which):
    img = np.full((H, W, 3), CLOTH, np.uint8)
    cv2.ellipse(img, (480, 560), (330, 240), 0, 0, 360, skin, -1)
    glow = np.zeros((H, W), np.float32)
    for n, x in enumerate(TOES):
        cv2.ellipse(img, (x, 300), (50, 120), 0, 0, 360, skin, -1)
        if n in which:
            cv2.circle(glow, (x, 240), 62, 1, -1)
    on_foot = (img == np.array(skin, np.uint8)).all(axis=2)
    img = _blend(img.astype(np.float32),
                 cv2.GaussianBlur(glow, (0, 0), 14) * on_foot,
                 _shifted(skin, 35, 6, -14))
    img = np.clip(img, 0, 255).astype(np.uint8)
    return _finish(cv2.GaussianBlur(img, (0, 0), 1.5))


@tones
@pytest.mark.parametrize("blur", [1.5, 14], ids=["sharp", "soft"])
def test_a_purple_area_is_reviewed_on_every_tone(skin, blur):
    out = _run(_bruise(skin, blur))
    assert out.result is not None, "the photograph was refused"
    assert out.result.triage.grade is Grade.REVIEW
    assert "dusky_area" in [les.kind for les in out.result.lesions]
    # Not a break in the skin. A sharp one is also reddish with a margin, so
    # the bounded-red rule may mark it uncertain, but never as a wound.
    where = out.result.features["wound_localization"]
    assert where["classification"] != localization.CONFIRMED
    if blur > 10:
        assert where["box"] is None


@tones
@pytest.mark.parametrize("which", [(1,), range(5)], ids=["one", "all"])
def test_dusky_toes_are_reviewed_and_say_check_circulation(skin, which):
    triage = _run(_dusky_toes(skin, which)).result.triage
    assert triage.grade is Grade.REVIEW
    reason = " ".join(triage.rationale)
    assert "capillary refill" in reason and "same-day" in reason


@tones
@pytest.mark.parametrize("depth", [0.35, 0.5])
def test_an_ordinary_shadow_is_not_dusky(skin, depth):
    out = _run(_shadow(skin, depth))
    assert out.result is not None, "the photograph was refused"
    assert out.result.features["dusky_pct"] == 0
    assert out.result.triage.grade.rank <= Grade.MONITOR.rank


@tones
def test_a_shadow_under_blue_light_asks_for_white_light(skin):
    """Poor circulation can look the same, so not green; but not REVIEW."""
    triage = _run(_shadow(skin, 0.45, light=(0.45, 0.8, 1.05))).result.triage
    assert triage.grade is Grade.MONITOR
    assert "white light" in " ".join(triage.rationale)


@tones
def test_healthy_and_red_feet_on_blue_cloth_are_not_dusky(skin):
    """The cloth is blue, and must not tint the edge of the foot."""
    for img in (_close_up(skin), _dusky_toes(skin, ()), _red_toe_tips(skin)):
        assert _run(img).result.features["dusky_pct"] == 0


def test_a_round_grey_patch_is_not_a_reference_card():
    def frame(draw):
        img = np.full((H, W, 3), SKIN["light"], np.uint8)
        draw(img)
        return _finish(img)
    grey = (120, 118, 122)
    disc = frame(lambda i: cv2.circle(i, (300, 360), 90, grey, -1))
    assert cv_utils.find_reference_card(disc) is None
    corners = cv2.boxPoints(((300, 360), (200, 130), 12)).astype(np.int32)
    card = frame(lambda i: cv2.fillPoly(i, [corners], grey))
    assert cv_utils.find_reference_card(card) is not None
