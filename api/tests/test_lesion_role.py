"""The role travels with the number, on every surface that shows the number.

WHAT THIS PINS
--------------
On a run whose own page said the measurements were meaningless, the annotated
image read

    tissue breakdown [artifact] 31.3%

and the findings table three cards below it read

    tissue breakdown | 31.3% | 1.00

Same region, same pipeline, same page. The word that made the number safe to
read was carried only by the burned-in label -- the surface a reader skims
PAST -- and dropped by the table, the PDF and the clinician summary, which are
the surfaces a reader skims.

The cause was structural: the rule lived in a private helper inside the
renderer, so only the renderer could apply it. It lives in
`analysis.lesion_role` now and every surface asks it. These tests assert the
agreement, not one copy of the rule.

Roles describe PIXELS. "possible_wound" is the strongest thing the vocabulary
can say and it still says possible.

Synthetic images only; not a clinical claim.
"""

from __future__ import annotations

import cv2
import numpy as np
import pytest

from app.analysis import lesion_role, overlay
from app.analysis.pipeline import AnalysisJob, execute
from app.analysis.types import Grade, Lesion, QualityReport, Triage
from app.sample_data import png_bytes
from app.summary import build_summary

CONFIRMED = {"wound_localization": {
    "classification": "confirmed_possible_wound",
    "box": {"x": 90, "y": 140, "w": 390, "h": 370}}}
ON_IT = (100, 150, 300, 300)
ELSEWHERE = (785, 680, 490, 160)


def test_a_shadow_is_an_artifact_and_a_slough_bed_is_not():
    """The two verdicts that carry a positive reading, in both directions."""
    shadow = {"dark_area_character": {"verdict": "shadow_like"}, **CONFIRMED}
    tissue = {"dark_area_character": {"verdict": "tissue_like"}, **CONFIRMED}
    assert lesion_role.role_for("dark_area", shadow) == lesion_role.ARTIFACT
    assert lesion_role.role_for("dark_area", tissue, ON_IT) == lesion_role.POSSIBLE_WOUND

    callus = {"yellow_area_character": {"verdict": "callus_like"}, **CONFIRMED}
    slough = {"yellow_area_character": {"verdict": "slough_like"}, **CONFIRMED}
    assert lesion_role.role_for("tissue_breakdown", callus) == lesion_role.ARTIFACT
    assert (lesion_role.role_for("tissue_breakdown", slough, ON_IT)
            == lesion_role.POSSIBLE_WOUND)


def test_no_verdict_reads_uncertain_never_artifact():
    """Absence of evidence is not a verdict either way. Defaulting to ARTIFACT
    would dismiss a finding on no evidence; POSSIBLE_WOUND would assert one."""
    for features in ({}, {"dark_area_character": {"verdict": "indeterminate"}},
                     {"dark_area_character": None}):
        assert lesion_role.role_for("dark_area", features) == lesion_role.UNCERTAIN
    # A kind this pipeline does not characterise gets no claim either.
    assert lesion_role.role_for("pigmented_lesion", CONFIRMED) == lesion_role.UNCERTAIN
    # Erythema is never a wound claim on its own.
    assert lesion_role.role_for("erythema", CONFIRMED) == lesion_role.UNCERTAIN


def test_a_role_never_over_claims_past_localisation():
    """Where localisation drew no confirmed boundary, "possible wound" is
    exactly the claim its plausibility guard exists to withhold."""
    tissue_unconfirmed = {"dark_area_character": {"verdict": "tissue_like"},
                          "wound_localization": {"classification": "uncertain"}}
    assert (lesion_role.role_for("dark_area", tissue_unconfirmed)
            == lesion_role.UNCERTAIN)
    # ARTIFACT is never upgraded away by the same guard.
    shadow_unconfirmed = {"dark_area_character": {"verdict": "shadow_like"},
                          "wound_localization": {}}
    assert (lesion_role.role_for("dark_area", shadow_unconfirmed)
            == lesion_role.ARTIFACT)


@pytest.mark.parametrize("kind, verdict", [
    ("dark_area", {"dark_area_character": {"verdict": "tissue_like"}}),
    ("tissue_breakdown", {"yellow_area_character": {"verdict": "slough_like"}}),
    ("erythema", {"erythema_character": {"verdict": "bed_like"}}),
])
def test_only_the_region_at_the_wound_is_called_a_wound(kind, verdict):
    """One verdict covers every region of a kind, so place has to decide which
    region it is about. Elsewhere is UNCERTAIN, never dismissed."""
    features = {**verdict, **CONFIRMED}
    assert lesion_role.role_for(kind, features, ON_IT) == lesion_role.POSSIBLE_WOUND
    assert lesion_role.role_for(kind, features, ELSEWHERE) == lesion_role.UNCERTAIN
    assert lesion_role.role_for(kind, features) == lesion_role.UNCERTAIN


def _ulcer_and_a_yellowish_sole():
    """A wet, yellow, sharp-edged ulcer, and far from it an intact area of
    sole that is merely yellower than the rest."""
    h, w = 720, 960
    img = np.full((h, w, 3), (168, 186, 208), np.float32)
    ulcer, sole = np.zeros((h, w), np.float32), np.zeros((h, w), np.float32)
    cv2.circle(ulcer, (260, 300), 110, 1, -1)
    cv2.ellipse(sole, (680, 560), (100, 45), 0, 0, 360, 1, -1)
    for mask, blur, colour in ((sole, 4, (125, 180, 208)),
                               (ulcer, 0.8, (90, 164, 198))):
        mask = cv2.GaussianBlur(mask, (0, 0), blur)[..., None]
        img = img * (1 - mask) + np.array(colour) * mask
    rng = np.random.default_rng(5)
    for _ in range(90):
        x, y = (int(v) for v in rng.integers(-65, 65, 2))
        cv2.circle(img, (260 + x, 300 + y), 5, (245, 250, 252), -1)
    foot = np.zeros((h, w), np.float32)
    cv2.ellipse(foot, (480, 370), (460, 330), 0, 0, 360, 1, -1)
    foot = cv2.GaussianBlur(foot, (0, 0), 2)[..., None]
    img = img * foot + np.array((150, 90, 40)) * (1 - foot)
    return np.clip(img + rng.normal(0, 4, img.shape), 0, 255).astype(np.uint8)


def test_intact_sole_beside_a_real_ulcer_is_not_called_a_wound():
    """From a real photograph: the toe ulcer was boxed correctly, and plain
    sole at the other side of the frame was labelled "possible wound" too."""
    ok, buf = cv2.imencode(".png", _ulcer_and_a_yellowish_sole())
    assert ok
    result = execute(AnalysisJob(image_bytes=buf.tobytes(), module="foot",
                                 render_overlay=False)).result
    regions = [les for les in result.lesions if les.kind == "tissue_breakdown"]
    roles = {("ulcer" if les.bbox[0] < 480 else "sole"): lesion_role.role_for(
        les.kind, result.features, les.bbox) for les in regions}
    assert roles == {"ulcer": lesion_role.POSSIBLE_WOUND,
                     "sole": lesion_role.UNCERTAIN}
    assert result.triage.grade is Grade.URGENT, "the label must not move the grade"


def test_the_overlay_colour_and_the_role_cannot_disagree():
    """The picture's colour is DERIVED from the role now. This is the coupling
    that keeps the burned-in label and the table in step."""
    for features, expected in (
        ({"dark_area_character": {"verdict": "shadow_like"}}, overlay.ARTIFACT_BLUE),
        ({"dark_area_character": {"verdict": "tissue_like"}, **CONFIRMED},
         overlay.WOUND_RED),
        ({}, overlay.UNCERTAIN_YELLOW),
    ):
        role = lesion_role.role_for("dark_area", features, ON_IT)
        assert overlay.ROLE_COLOR[role] == expected


def _foot_analysis(sample: str):
    out = execute(AnalysisJob(image_bytes=png_bytes(sample), module="foot",
                              render_overlay=False))
    assert out.result is not None
    return out


def test_every_reported_lesion_carries_a_role():
    """Across the real fixtures: no lesion reaches a reader without one."""
    seen = set()
    for sample in ("foot_urgent", "foot_dark_area", "foot_shadow_only"):
        out = _foot_analysis(sample)
        for lesion in out.result.lesions:
            role = lesion_role.role_for(
                lesion.kind, out.result.features, lesion.bbox)
            assert role in lesion_role.ROLE_LABEL, f"{sample}: {role!r}"
            seen.add(role)
    assert seen, "no lesions were produced; this test asserts nothing"


def test_the_clinician_summary_states_the_role():
    """FAILS against the unfixed summary, which printed the area and severity
    of an artifact with nothing to say it was one."""
    out = _foot_analysis("foot_urgent")
    text = build_summary(
        result=out.result, quality=out.quality, module="foot",
        patient_ref="TEST-1", captured_at="2026-01-01T00:00:00", body_site=None,
    )
    for lesion in out.result.lesions:
        role = lesion_role.role_for(
                lesion.kind, out.result.features, lesion.bbox)
        assert f"[{lesion_role.ROLE_LABEL[role]}]" in text, (
            f"{lesion.kind} appears in the summary without its role")


def test_the_overlay_label_states_the_role():
    """The burned-in label keeps saying it -- this is the behaviour that was
    already right, and the refactor must not lose it."""
    img = np.full((260, 340, 3), 180, np.uint8)
    lesions = [Lesion(kind="dark_area", area_pct=31.3, severity=1.0,
                      bbox=(40, 40, 90, 70), centroid=(85, 75))]
    triage = Triage(grade=Grade.REVIEW, label="Clinician review", confidence=0.2)
    quality = QualityReport(passed=True, checks=[], width=340, height=260,
                            subject_fraction=0.5, focus_var=100.0,
                            exposure_mean=128.0, confidence_factor=1.0)
    rendered = overlay.render_overlay(
        img, lesions, triage, quality, "foot",
        features={"dark_area_character": {"verdict": "shadow_like"}})
    # The label is drawn, so assert on the colour it is drawn in: BLUE is the
    # palette's "explicitly NOT a wound".
    blue = np.all(rendered == np.array(overlay.ARTIFACT_BLUE, np.uint8), axis=-1)
    assert blue.any(), "the artifact box lost its BLUE role colour"
