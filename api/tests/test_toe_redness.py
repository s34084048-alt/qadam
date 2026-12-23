"""Toes are compared with each other, not only added up.

Area alone had it backwards: mildly pink tips on every toe, which healthy feet
have, passed 4% and were flagged, while ONE strongly red toe was 2% and green.

Only the mild, even pattern was relaxed. Strong redness on every toe is still
flagged: on a diabetic foot it can mean infection or poor circulation, and a
photograph cannot tell those from warm feet.

Synthetic images only; not a clinical claim.
"""

from __future__ import annotations

import cv2
import numpy as np
import pytest

from app.analysis import cv_utils
from app.analysis.types import Grade

from .test_backdrop_exclusion import CLOTH
from .test_dry_wound_and_skin_tone import (H, SKIN, W, _blend, _finish, _red,
                                           _red_toe_tips, _run, tones)

MILD = 0.4        # the same mix on every tone, or the comparison means nothing


def _grade(img):
    return _run(img).result.triage


def test_mild_even_pink_on_every_toe_is_not_flagged():
    result = _run(_red_toe_tips(SKIN["light"], (MILD,) * 5)).result
    assert result.features["erythema_pct"] >= 4.0, (
        "area alone would not flag this; it no longer pins the rule")
    assert result.triage.grade is Grade.NO_FLAG
    assert "even redness on several toe tips" in result.triage.rationale[0]


@tones
def test_mild_pink_is_green_on_every_tone(skin):
    assert _grade(_red_toe_tips(skin, (MILD,) * 5)).grade is Grade.NO_FLAG


@tones
def test_one_strongly_red_toe_is_never_green(skin):
    assert _grade(_red_toe_tips(skin, (0, 1, 0, 0, 0))).grade is Grade.MONITOR


@tones
def test_one_toe_redder_than_the_others_is_never_green(skin):
    strength = (MILD, 1, MILD, MILD, MILD)
    assert _grade(_red_toe_tips(skin, strength)).grade is Grade.MONITOR


@tones
def test_strong_redness_on_every_toe_is_still_flagged(skin):
    triage = _grade(_red_toe_tips(skin))
    assert triage.grade is Grade.MONITOR
    assert "Mild surface erythema only." not in triage.rationale


def test_mild_patches_on_the_sole_are_still_flagged():
    """The same redness somewhere healthy toes do not have it."""
    img = np.full((H, W, 3), CLOTH, np.uint8)
    cv2.ellipse(img, (480, 400), (400, 290), 0, 0, 360, SKIN["light"], -1)
    glow = np.zeros((H, W), np.float32)
    for x in (280, 480, 680):
        cv2.circle(glow, (x, 400), 70, 0.45, -1)
    img = _blend(img, cv2.GaussianBlur(glow, (0, 0), 16), _red(SKIN["light"]))
    assert _grade(_finish(img)).grade is Grade.MONITOR


def _patch(redder_by=10.0, area=1000, off_skin=0.4):
    return {"redder_by": redder_by, "area": area, "off_skin": off_skin}


@pytest.mark.parametrize("patches", [
    [_patch(), _patch()],                                   # only two
    [_patch(), _patch(), _patch(redder_by=15.0)],           # one redder
    [_patch(), _patch(), _patch(area=2500)],                # one much larger
    [_patch(), _patch(), _patch(off_skin=0.05)],            # one on the sole
    [_patch(redder_by=20.0)] * 3,                           # strong
], ids=["two", "one-redder", "one-larger", "on-sole", "strong"])
def test_each_condition_for_healthy_toes_is_needed(patches):
    assert cv_utils.even_toe_tips([_patch()] * 3, 190.0)
    assert not cv_utils.even_toe_tips(patches, 190.0)
