"""A bounded red bed can localise a boundary. Redness in general still cannot.

WHY
---
`localize` excluded erythema outright — "redness is a colour, not a break in
the surface" — and for diffuse colour that is right and is unchanged here.

But a granulating ulcer bed is RED. It is not yellow, so it never reaches
`slough_mask`; not dark, so it never reaches `dark_mask`. With redness excluded
outright, a wound whose entire visible signature is an open red bed could not
be localised AT ALL. On a real plantar-ulcer photograph that is exactly what
happened: the boundary was drawn on a 0.6% dark area at the far right of the
frame while the ulcer sat untouched at the left, and every downstream consumer
— the drawn box, the lesion role — inherited that.

WHAT CHANGED, AND HOW FAR IT GOES
`bed_like` is not a colour reading: it is the same margin-and-moisture pair
that makes yellow "slough_like", asked one colour axis over and measured over
the refined core. It contributes as UNCERTAIN evidence only. Yellow slough is
devitalised material and carries its own prior; a bounded wet red area does
not, and the module's standing position — redness never confirms, which is why
`evidence._erythema` caps it at REVIEW — would be contradicted by a red box.

Synthetic images only; not a clinical claim.
"""

from __future__ import annotations

import cv2
import numpy as np

from app.analysis import localization

H, W = 400, 500


def _masks():
    z = lambda: np.zeros((H, W), np.uint8)          # noqa: E731
    return z(), z(), z()


def _subject():
    m = np.zeros((H, W), np.uint8)
    m[:, :] = 255
    return m


def _blob(cx, cy, r):
    m = np.zeros((H, W), np.uint8)
    cv2.circle(m, (cx, cy), r, 255, -1)
    return m


def _localize(**kw):
    dark, slough, ery = _masks()
    base = dict(dark_mask=dark, dark_verdict=None, slough_mask=slough,
                slough_verdict=None, erythema_mask=ery, subject_mask=_subject(),
                quality_factor=1.0)
    base.update(kw)
    return localization.localize(**base)


def test_diffuse_redness_still_localises_nothing():
    """The exclusion that was there before, unchanged. This is the guard that
    stops the new path from becoming "any red area is a wound"."""
    red = _blob(200, 200, 60)
    for verdict in (None, "diffuse_like", "indeterminate"):
        wl = _localize(erythema_mask=red, erythema_core=red,
                       erythema_verdict=verdict)
        assert wl.present is False, verdict
        assert wl.box is None, verdict
        assert any("not tissue disruption" in a for a in wl.artifacts), verdict


def test_a_bounded_red_bed_localises_a_boundary():
    """FAILS against the unfixed code, which drew no box here at all."""
    red = _blob(200, 200, 60)
    wl = _localize(erythema_mask=red, erythema_core=red,
                   erythema_verdict="bed_like")
    assert wl.present is True
    assert wl.box is not None
    x, y, w, h = wl.box
    assert x < 200 < x + w and y < 200 < y + h, (
        f"the boundary is not on the bed: {wl.box}")
    assert any("bounded, moist red area" in c for c in wl.contributing)


def test_a_red_bed_alone_is_never_a_confirmed_boundary():
    """THE LIMIT. Redness never confirms — `evidence._erythema` caps it at
    REVIEW for the same reason — so the strongest a red bed alone can produce
    is an uncertain boundary."""
    red = _blob(200, 200, 60)
    wl = _localize(erythema_mask=red, erythema_core=red,
                   erythema_verdict="bed_like")
    assert wl.classification == localization.UNCERTAIN, wl.classification


def test_the_box_colour_describes_the_box_own_region():
    """A confirmed region far away must not lend its colour to an unresolved
    one. FAILS against the unfixed code: the union was taken with no test for
    whether the two regions were anywhere near each other, so a 0.6% confirmed
    speck at one edge of the frame made a large unresolved region at the other
    edge read CONFIRMED.
    """
    far_dark = _blob(460, 40, 12)               # small, confirmed, top-right
    red = _blob(120, 300, 70)                   # large, unresolved, bottom-left
    wl = _localize(dark_mask=far_dark, dark_verdict="tissue_like",
                   erythema_mask=red, erythema_core=red,
                   erythema_verdict="bed_like")
    x, y, w, h = wl.box
    assert x < 120 < x + w, "the box is not on the larger region"
    assert wl.classification == localization.UNCERTAIN, (
        "an unresolved region was confirmed by evidence 300px away")
    assert any("unresolved evidence only" in a for a in wl.artifacts)


def test_confirmed_evidence_inside_the_box_still_confirms_it():
    """The guard must only ever soften. Where the confirmed evidence IS the
    region being boxed, nothing changes."""
    dark = _blob(200, 200, 60)
    wl = _localize(dark_mask=dark, dark_verdict="tissue_like")
    assert wl.classification == localization.CONFIRMED, wl.artifacts


def test_a_red_bed_touching_confirmed_evidence_stays_confirmed():
    """The behaviour the union was written for: an eschar with an unresolved
    halo around it is one wound, not two, and the halo does not downgrade it."""
    dark = _blob(200, 200, 40)
    red = _blob(200, 200, 70)                   # concentric, so they overlap
    wl = _localize(dark_mask=dark, dark_verdict="tissue_like",
                   erythema_mask=red, erythema_core=red,
                   erythema_verdict="bed_like")
    assert wl.classification == localization.CONFIRMED, wl.artifacts
