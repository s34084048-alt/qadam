"""The annotated picture must show the wound, not bury it.

A real plantar ulcer was boxed correctly, inside eight other boxes: plain sole
marked "tissue breakdown [artifact]", each pink toe, the backdrop. The bands
were painted over the photograph and hid the lower edge of the wound box with
its label, and on a small image the text was unreadable blobs.
"""

from __future__ import annotations

import cv2
import numpy as np
import pytest

from app.analysis import lesion_role, overlay
from app.analysis.pipeline import AnalysisJob, execute
from app.analysis.types import Grade, Lesion, QualityReport, Triage

from .test_dry_wound_and_skin_tone import (SKIN, _blend, _close_up, _finish,
                                           _red, _run)

WOUND = {"wound_localization": {
    "present": True, "classification": "uncertain",
    "box": {"x": 300, "y": 300, "w": 120, "h": 120}},
    "yellow_area_character": {"verdict": "callus_like"}}


def _lesion(kind, bbox):
    return Lesion(kind=kind, area_pct=3.0, severity=0.4, bbox=bbox,
                  centroid=(bbox[0], bbox[1]))


SOLE = _lesion("tissue_breakdown", (400, 300, 300, 150))
FLUSH = _lesion("erythema", (250, 200, 200, 300))       # around the wound
PINK_TOE = _lesion("erythema", (600, 40, 80, 80))
DUSKY = _lesion("dusky_area", (760, 40, 80, 80))


def _render(photo, lesions, features):
    h, w = photo.shape[:2]
    quality = QualityReport(passed=True, checks=[], width=w, height=h,
                            subject_fraction=0.5, focus_var=100.0,
                            exposure_mean=128.0, confidence_factor=1.0)
    return overlay.render_overlay(
        photo, lesions, Triage(grade=Grade.REVIEW, label="Clinician review",
                               confidence=0.2), quality, "foot", features)


def test_beside_a_wound_only_what_may_matter_is_outlined():
    kept = lesion_role.worth_a_box([SOLE, FLUSH, PINK_TOE, DUSKY], WOUND)
    assert kept == [DUSKY]


def test_strong_redness_away_from_the_wound_is_still_outlined():
    """It could be a second wound."""
    features = {**WOUND, "strong_redness_boxes": [[605, 45, 60, 60]]}
    assert lesion_role.worth_a_box([PINK_TOE], features) == [PINK_TOE]


def test_without_a_wound_box_redness_is_outlined():
    assert lesion_role.worth_a_box([SOLE, PINK_TOE], {
        "yellow_area_character": WOUND["yellow_area_character"]}) == [PINK_TOE]


def test_a_picture_is_never_left_looking_clear():
    only = {"yellow_area_character": WOUND["yellow_area_character"]}
    assert lesion_role.worth_a_box([SOLE], only) == [SOLE]


def test_two_ulcers_are_both_outlined():
    """End to end: localisation draws one wound box; the other ulcer must not
    be dropped with the harmless redness."""
    img = _close_up(SKIN["mid"]).astype(np.float32)
    mask = np.zeros(img.shape[:2], np.float32)
    ulcers = [(230, 330), (420, 400)]
    for centre in ulcers:
        cv2.circle(mask, centre, 38, 1, -1)
    out = _run(_finish(_blend(img, cv2.GaussianBlur(mask, (0, 0), 1.5),
                              _red(SKIN["mid"]))))
    features = out.result.features
    boxes = [x.bbox for x in lesion_role.worth_a_box(out.result.lesions, features)]
    where = features["wound_localization"]["box"]
    if where:
        boxes.append((where["x"], where["y"], where["w"], where["h"]))
    for cx, cy in ulcers:
        assert any(x <= cx <= x + w and y <= cy <= y + h for x, y, w, h in boxes)


@pytest.mark.parametrize("width", [480, 1200])
def test_the_bands_do_not_cover_the_photograph(width):
    photo = np.random.default_rng(3).integers(
        90, 160, (width * 3 // 4, width, 3), np.uint8)
    out = _render(photo, [], {})
    zoom = out.shape[1] / width
    h = int(round(photo.shape[0] * zoom))
    top = int(38 * out.shape[1] / 900) + 14
    assert out.shape[0] > h
    expected = cv2.resize(photo, (out.shape[1], h), interpolation=cv2.INTER_CUBIC)
    assert np.array_equal(out[top:top + h], expected)


def test_a_small_image_gets_legible_text():
    assert _render(np.full((360, 480, 3), 150, np.uint8), [], {}).shape[1] == 900


def test_the_wound_label_is_not_drawn_over_the_wound():
    """Even when the wound reaches the bottom of the photograph."""
    photo = np.full((720, 960, 3), 150, np.uint8)
    low = {"wound_localization": {"present": True, "classification": "uncertain",
                                  "box": {"x": 300, "y": 560, "w": 140, "h": 155}}}
    out = _render(photo, [], low)
    top = int(38 * 960 / 900) + 14
    inside = out[top + 570:top + 705, 310:430]
    assert (inside == 150).all()


def test_what_is_not_outlined_is_said():
    photo = np.full((720, 960, 3), 150, np.uint8)
    assert (_render(photo, [SOLE, DUSKY], WOUND).shape[0]
            > _render(photo, [DUSKY], WOUND).shape[0])


def test_a_real_run_still_renders():
    ok, buf = cv2.imencode(".png", _close_up(SKIN["light"], 55))
    assert ok
    out = execute(AnalysisJob(image_bytes=buf.tobytes(), module="foot"))
    assert cv2.imdecode(np.frombuffer(out.overlay_png, np.uint8), 1) is not None


def test_a_dismissed_area_is_listed_last_and_not_described_as_a_wound():
    from app.summary import build_summary

    out = _run(_close_up(SKIN["light"], 55))
    out.result.lesions[:] = [
        Lesion(kind="tissue_breakdown", area_pct=8.7, severity=1.0,
               bbox=(600, 500, 90, 90), centroid=(645, 545),
               description="Open wound bed / slough on the surface")
    ] + [x for x in out.result.lesions if x.kind == "erythema"]
    out.result.features["yellow_area_character"] = {"verdict": "callus_like"}
    text = build_summary(
        result=out.result, quality=out.quality, module="foot",
        patient_ref="TEST-1", captured_at="2026-01-01T00:00:00", body_site=None)
    line = next(x for x in text.splitlines() if "tissue breakdown [artifact]" in x)
    assert "severity" not in line and "Open wound bed" not in line
    assert text.index("erythema [") < text.index("tissue breakdown [")
