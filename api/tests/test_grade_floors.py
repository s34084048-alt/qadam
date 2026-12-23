"""A small open wound is still a wound: the floors under the area cascade.

The cascade grades on AREA. After the backdrop exclusion was merged, a
synthetic foot with an open ulcer on the recommended blue cloth came back
NO_FLAG -- a green card -- because the ulcer is 2% of the frame. And a bounded,
moist red area was described on the page as "what an open wound bed looks like"
while being graded MONITOR for the same reason.

Both floors only raise, and neither passes REVIEW: redness never supports an
urgent grade from a photograph.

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


def test_an_ulcer_on_the_recommended_cloth_is_never_green():
    result = _run(_png(_foot_on_blue_cloth()))
    assert result.features["backdrop_excluded"]
    assert result.features["erythema_pct"] > 0
    assert result.triage.grade is not Grade.NO_FLAG
    assert "No surface red flag detected in this image." not in (
        result.triage.rationale)


@pytest.mark.parametrize("sample", ["foot_clean", "foot_shadow_only"])
def test_a_clean_foot_stays_green(sample):
    """The floors must not turn every photograph into a referral."""
    assert _run(png_bytes(sample)).triage.grade is Grade.NO_FLAG


def test_a_clean_foot_on_cloth_stays_green(monkeypatch):
    """Excluding backdrop is not a finding. With no redness there is nothing
    to be understated."""
    import cv2

    from . import test_backdrop_exclusion as fixture
    monkeypatch.setattr(cv2, "circle", _circle_without_ulcer(cv2.circle))
    result = _run(_png(fixture._foot_on_blue_cloth()))
    assert result.features["backdrop_excluded"]
    assert result.triage.grade is Grade.NO_FLAG


def _circle_without_ulcer(real):
    def circle(img, centre, *args, **kwargs):
        return img if centre == (300, 360) else real(img, centre, *args, **kwargs)
    return circle


def test_the_floor_never_reaches_urgent():
    for image in (_bounded_bed()[0], _foot_on_blue_cloth()):
        assert _run(_png(image)).triage.grade.rank <= Grade.REVIEW.rank
