"""A yellow-brown wound must not fall between the slough and the dark rule.

Slough stopped at 25 darker than the skin and dark started at 55. A wet yellow
ulcer in between was measured by neither, and was graded NO_FLAG on every skin
tone. The two limits themselves were a second hole: a wound sitting on one was
split into specks and seen as no region at all.

Synthetic images only; not a clinical claim.
"""

from __future__ import annotations

import cv2
import numpy as np
import pytest

from app.analysis import localization
from app.analysis.types import Grade

from .test_dry_wound_and_skin_tone import (H, SKIN, W, _blend, _close_up, _run,
                                           tones)


def _with_patch(skin, darker, yellower, *, radius=70, blur=1.5, wet=False):
    """A round patch at (300, 360), given as a Lab step from the skin."""
    lab = cv2.cvtColor(np.uint8([[skin]]).astype(np.float32) / 255,
                       cv2.COLOR_BGR2Lab)[0, 0]
    patch = np.float32([[[max(2, lab[0] - darker / 2.55), lab[1],
                          lab[2] + yellower]]])
    colour = cv2.cvtColor(patch, cv2.COLOR_Lab2BGR)[0, 0] * 255
    mask = np.zeros((H, W), np.float32)
    cv2.circle(mask, (300, 360), radius, 1, -1)
    img = _blend(_close_up(skin).astype(np.float32),
                 cv2.GaussianBlur(mask, (0, 0), blur), colour)
    if wet:
        rng, reach = np.random.default_rng(5), int(radius * 0.6)
        for _ in range(40):
            x, y = (int(v) for v in rng.integers(-reach, reach, 2))
            cv2.circle(img, (300 + x, 360 + y), 3, (240, 245, 248), -1)
    return np.clip(img, 0, 255).astype(np.uint8)


@tones
@pytest.mark.parametrize("darker", [20, 24, 27, 30, 40, 50, 56, 65])
def test_a_wet_yellow_wound_is_flagged_at_every_darkness(skin, darker):
    """No seam: the sweep crosses both limits."""
    out = _run(_with_patch(skin, darker, 28, wet=True))
    assert out.result is not None, "the photograph was refused"
    assert out.result.triage.grade.rank >= Grade.REVIEW.rank
    box = out.result.features["wound_localization"]["box"]
    assert box["x"] < 300 < box["x"] + box["w"]
    assert box["y"] < 360 < box["y"] + box["h"]


@tones
def test_it_is_reviewed_and_never_confirmed(skin):
    """A colour and an edge. A stain has both, so not URGENT and no red box."""
    result = _run(_with_patch(skin, 40, 28)).result
    assert result.triage.grade is Grade.REVIEW
    assert (result.features["wound_localization"]["classification"]
            == localization.UNCERTAIN)
    assert [les.kind for les in result.lesions] == ["yellow_brown_area"]


@tones
def test_a_small_wet_one_is_reviewed_and_a_small_dry_one_is_not(skin):
    """A mole is the common small brown thing on a foot, and it is dry."""
    wet = _run(_with_patch(skin, 38, 28, radius=32, wet=True)).result
    assert wet.triage.grade is Grade.REVIEW
    mole = _run(_with_patch(skin, 45, 14, radius=12)).result
    assert mole.triage.grade is Grade.NO_FLAG


@pytest.mark.parametrize("tone", SKIN)
def test_shaded_callus_and_soft_stains_are_not_bounded_brown(tone):
    for img in (_with_patch(SKIN[tone], 38, 18, blur=14),
                _with_patch(SKIN[tone], 35, 30, radius=110, blur=10)):
        out = _run(img)
        assert out.result.features["yellow_brown_pct"] == 0


@pytest.mark.parametrize("tone", ["mid", "dark"])
@pytest.mark.parametrize("blur", [2, 18])
def test_a_shadow_is_not_yellow_brown(tone, blur):
    """A shadow darkens the skin's own yellowness along with the skin."""
    mask = np.zeros((H, W), np.float32)
    cv2.circle(mask, (300, 360), 90, 1, -1)
    mask = cv2.GaussianBlur(mask, (0, 0), blur)[..., None]
    img = _close_up(SKIN[tone]) * (1 - 0.35 * mask)
    result = _run(np.clip(img, 0, 255).astype(np.uint8)).result
    assert result.features["yellow_brown_pct"] == 0
    assert result.triage.grade is Grade.NO_FLAG
