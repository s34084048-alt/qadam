"""What a per-feature box MEANS — in one place, so the picture and the table
cannot disagree about it.

THE DEFECT THIS CLOSES
----------------------
The overlay has tagged every box with its role since the localisation layer
landed: `[artifact]` for a shadow or a callus, `[uncertain]` for a surface
change whose nature is unresolved, `[possible wound]` only where localisation
confirmed tissue disruption. The JSON carried none of it. So on an image whose
own result page said "the photographed area does not read as skin — every
measurement below is meaningless", the annotated picture read

    tissue breakdown [artifact] 31.3%

and the findings table, three cards below it, read

    tissue breakdown | 31.3% | 1.00

The word that made the number safe to read was dropped by the surface that is
easier to read. A table is skimmed; a burned-in label on a photograph is not.

The rule was a private helper inside the renderer, which is why only the
renderer could apply it. It lives here now, and `overlay.render_overlay` and
the API serializer both ask this module. Adding a role or changing a verdict
mapping changes both, or neither.

Roles are about the PIXELS, never about a patient. `POSSIBLE_WOUND` is the
strongest thing this vocabulary can say, and it still says "possible".
"""

from __future__ import annotations

from typing import Any

# A region localisation confirmed as tissue disruption.
POSSIBLE_WOUND = "possible_wound"
# A surface change the character tests could not resolve either way.
UNCERTAIN = "uncertain"
# Explicitly NOT a wound: cast light, or thickened keratin.
ARTIFACT = "artifact"

# The kinds whose character the foot pipeline actually measures. A kind outside
# this set has no verdict to read, so it gets no role claim -- see `role_for`.
CLASSIFIED_KINDS = frozenset({"dark_area", "tissue_breakdown", "erythema"})

# Human-readable, for a burned-in label or a table cell.
ROLE_LABEL = {
    POSSIBLE_WOUND: "possible wound",
    UNCERTAIN: "uncertain",
    ARTIFACT: "artifact",
}


def _wound_confirmed(features: dict[str, Any]) -> bool:
    return (features.get("wound_localization") or {}).get(
        "classification") == "confirmed_possible_wound"


def _overlaps_the_localised_wound(features: dict[str, Any],
                                  bbox: tuple[int, int, int, int] | None) -> bool:
    """Is this region in the SAME PLACE as the boundary localisation drew?

    `erythema_character` is one verdict for the whole redness mask, so applying
    it to every red region put "possible wound" on three separate patches at
    once -- including two under 1% that were nowhere near the ulcer. A verdict
    about the redness in general is not a claim about each patch of it.
    """
    box = (features.get("wound_localization") or {}).get("box")
    if not box or not bbox:
        return False
    x, y, w, h = bbox
    bx, by, bw, bh = box["x"], box["y"], box["w"], box["h"]
    return not (x + w <= bx or bx + bw <= x or y + h <= by or by + bh <= y)


def role_for(kind: str, features: dict[str, Any] | None,
             bbox: tuple[int, int, int, int] | None = None) -> str:
    """The role of a `kind` box, given the run's features.

    UNCERTAIN is the answer whenever the evidence does not positively support
    another one -- including for a kind this pipeline does not characterise.
    Defaulting to ARTIFACT would dismiss a finding on no evidence; defaulting
    to POSSIBLE_WOUND would assert one. Neither is a reading of the image.
    """
    features = features or {}
    dark = (features.get("dark_area_character") or {}).get("verdict")
    yellow = (features.get("yellow_area_character") or {}).get("verdict")

    if kind == "dark_area":
        role = {"tissue_like": POSSIBLE_WOUND,
                "shadow_like": ARTIFACT}.get(dark, UNCERTAIN)
    elif kind == "tissue_breakdown":
        role = {"slough_like": POSSIBLE_WOUND,
                "callus_like": ARTIFACT}.get(yellow, UNCERTAIN)
    elif kind == "erythema":
        # A granulating wound bed is RED, so it arrives here rather than in
        # `tissue_breakdown` -- which measures YELLOWNESS -- and the table then
        # reported an open plantar ulcer as "erythema, uncertain". The bed test
        # asks whether the redness has a MARGIN.
        #
        # "bed_like" is the only verdict that lifts erythema off UNCERTAIN, and
        # it still cannot change the grade: `evidence._erythema` caps erythema
        # at REVIEW whatever this says. Three things must hold before the word
        # "wound" appears beside a red region: the redness reads as a bounded
        # bed, localisation drew a confirmed boundary independently (the guard
        # at the end of this function), and THIS region is in the same place as
        # that boundary. Without a bbox the answer is UNCERTAIN -- a caller
        # that cannot say where the region is cannot be told it is a wound.
        bed = ((features.get("erythema_character") or {}).get("verdict")
               == "bed_like")
        role = (POSSIBLE_WOUND
                if bed and _overlaps_the_localised_wound(features, bbox)
                else UNCERTAIN)
    else:
        role = UNCERTAIN

    # A box may never claim MORE than the wound-localisation decision. Where
    # localisation drew no confirmed boundary -- the plausibility guard fired,
    # or quality was too poor -- "possible wound" is exactly the claim that
    # guard exists to withhold.
    if role == POSSIBLE_WOUND and not _wound_confirmed(features):
        role = UNCERTAIN
    return role
