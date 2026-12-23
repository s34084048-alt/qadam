"""A small open wound is still a wound: the floors under the area cascade.

The cascade grades on AREA. After the backdrop exclusion was merged, a
synthetic foot with an open ulcer on the recommended blue cloth came back
NO_FLAG -- a green card -- because the ulcer is 2% of the frame. And a bounded,
moist red area was described on the page as "what an open wound bed looks like"
while being graded MONITOR for the same reason.

The floors only raise, and redness never passes REVIEW.

A dark area can reach URGENT below the 6% area threshold: a black plantar
lesion in a field photograph was boxed POSSIBLE WOUND and graded "within one
week" at 5.4%.

Synthetic images only; not a clinical claim.
"""

from __future__ import annotations

import pytest

from app.analysis.backends import classical
from app.analysis.pipeline import AnalysisJob, execute
from app.analysis.types import Grade
from app.sample_data import png_bytes

from .test_backdrop_exclusion import _foot_on_blue_cloth, _png
from .test_red_bed_character import _bounded_bed


def _run(image: bytes):
    out = execute(AnalysisJob(image_bytes=image, module="foot",
                              render_overlay=False))
    assert out.result is not None
    return out.result


def test_a_localised_red_bed_is_at_least_review():
    result = _run(_png(_bounded_bed()[0]))
    f = result.features
    assert f["erythema_character"]["verdict"] == "bed_like"
    assert f["erythema_pct"] < classical.T["foot"]["review_erythema_pct"], (
        "area alone reaches review; this fixture no longer pins the floor")
    assert result.triage.grade is Grade.REVIEW
    assert "Mild surface erythema only." not in result.triage.rationale


@pytest.fixture(params=["skin outline", "border outline"])
def outline(request, monkeypatch):
    """Both ways the foot can be outlined. Only the second takes in cloth."""
    if request.param == "border outline":
        from app.analysis import cv_utils
        monkeypatch.setattr(cv_utils, "skin_outline", lambda bgr: None)
    return request.param


def test_an_ulcer_on_the_recommended_cloth_is_never_green(outline):
    result = _run(_png(_foot_on_blue_cloth()))
    assert bool(result.features["backdrop_excluded"]) == (
        outline == "border outline")
    assert result.features["erythema_pct"] > 0
    assert result.triage.grade is not Grade.NO_FLAG
    assert "No surface red flag detected in this image." not in (
        result.triage.rationale)


@pytest.mark.parametrize("sample", ["foot_clean", "foot_shadow_only"])
def test_a_clean_foot_stays_green(sample):
    """The floors must not turn every photograph into a referral."""
    assert _run(png_bytes(sample)).triage.grade is Grade.NO_FLAG


def test_a_clean_foot_on_cloth_stays_green(monkeypatch, outline):
    """Excluding backdrop is not a finding. With no redness there is nothing
    to be understated."""
    import cv2

    from . import test_backdrop_exclusion as fixture
    monkeypatch.setattr(cv2, "circle", _circle_without_ulcer(cv2.circle))
    result = _run(_png(fixture._foot_on_blue_cloth()))
    assert bool(result.features["backdrop_excluded"]) == (
        outline == "border outline")
    assert result.triage.grade is Grade.NO_FLAG


def _circle_without_ulcer(real):
    def circle(img, centre, *args, **kwargs):
        return img if centre == (300, 360) else real(img, centre, *args, **kwargs)
    return circle


def test_redness_never_reaches_urgent():
    for image in (_bounded_bed()[0], _foot_on_blue_cloth()):
        assert _run(_png(image)).triage.grade.rank <= Grade.REVIEW.rank


def _foot_with(patch=None, *, soft=False, skin=(150, 175, 205), scale=1.0):
    """A foot on a pale backdrop, optionally with a dark patch on it."""
    import cv2
    import numpy as np
    rng = np.random.default_rng(23)
    img = np.full((900, 700, 3), (232, 226, 215), np.uint8)
    cv2.ellipse(img, (350, 460), (215, 370), 0, 0, 360, skin, -1)
    img = cv2.GaussianBlur(img, (0, 0), 3)
    if patch is not None:
        mask = np.zeros(img.shape[:2], np.uint8)
        axes = (int(62 * scale), int(62 * scale))
        cv2.ellipse(mask, (430, 330), axes, 0, 0, 360, 255, -1)
        if soft:
            alpha = cv2.GaussianBlur(mask, (0, 0), 28)[..., None] / 255.0
            img = (img * (1 - alpha) + np.array(patch) * alpha).astype(np.uint8)
        else:
            crust = np.array(patch) + rng.normal(0, 26, img.shape)
            img[mask > 0] = np.clip(crust, 0, 255).astype(np.uint8)[mask > 0]
    return np.clip(img + rng.normal(0, 3, img.shape), 0, 255).astype(np.uint8)


def test_a_black_crust_below_the_area_threshold_is_urgent():
    result = _run(_png(_foot_with((40, 42, 52))))
    dark = result.features["dark_area_pct"]
    t = classical.T["foot"]
    assert t["review_dark_pct"] <= dark < t["urgent_dark_pct"], dark
    assert result.triage.grade is Grade.URGENT
    text = " ".join(result.triage.rationale).lower()
    assert "does not assert that the tissue is non-viable" in text
    assert "a discrete dark area is present" not in text


def test_a_soft_shadow_of_the_same_size_is_not_urgent():
    """The false positive this module was rebuilt around."""
    result = _run(_png(_foot_with((40, 42, 52), soft=True)))
    assert result.features["dark_area_pct"] > 0
    assert result.triage.grade is not Grade.URGENT


@pytest.mark.parametrize("scale", [0.3, 0.35, 0.45])
def test_a_small_dark_spot_is_review(scale):
    """Boxed POSSIBLE WOUND and graded green, on the deployed build."""
    result = _run(_png(_foot_with((40, 42, 52), scale=scale)))
    assert 0 < result.features["dark_area_pct"] < (
        classical.T["foot"]["review_dark_pct"])
    assert result.triage.grade is Grade.REVIEW


def test_a_small_soft_shadow_is_not_sent_for_review():
    result = _run(_png(_foot_with((40, 42, 52), scale=0.45, soft=True)))
    assert result.triage.grade.rank < Grade.REVIEW.rank


@pytest.mark.parametrize("skin", [(150, 175, 205), (95, 125, 165), (52, 72, 105)])
def test_hair_and_toe_clefts_raise_nothing(skin):
    """Thin dark structures every healthy foot has."""
    import cv2
    import numpy as np
    img = _foot_with(skin=skin)
    dark = tuple(int(c * 0.25) for c in skin)
    rng = np.random.default_rng(4)
    for _ in range(40):
        x, y = int(rng.integers(260, 440)), int(rng.integers(380, 560))
        cv2.line(img, (x, y), (x + int(rng.integers(-22, 22)), y + 26), dark, 2)
    for x in (280, 350, 420):
        cv2.line(img, (x, 130), (x, 260), dark, 9)
    assert _run(_png(img)).triage.grade is Grade.NO_FLAG


@pytest.mark.parametrize("skin", [(150, 175, 205), (95, 125, 165), (52, 72, 105)])
def test_plain_skin_of_any_tone_raises_nothing(skin):
    result = _run(_png(_foot_with(skin=skin)))
    assert result.triage.grade is Grade.NO_FLAG
