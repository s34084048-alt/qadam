"""Annotated overlay rendering.

The overlay is an image that can be screenshotted, printed or forwarded on its
own, so the disclaimer is burned into it. Findings are labelled with what is
VISIBLE, never with a diagnosis.
"""

from __future__ import annotations

import cv2
import numpy as np

from ..safety import DEVICE_NOTICE, DISCLAIMER
from . import lesion_role
from .modules_config import GRADE_STYLE
from .types import Lesion, QualityReport, Triage

# BGR colours per finding kind.
KIND_COLOR = {
    "dark_area": (70, 70, 160),
    "tissue_breakdown": (0, 150, 235),
    "yellow_brown_area": (40, 110, 170),
    "dusky_area": (150, 60, 130),
    "model_wound_region": (40, 190, 235),
    "standout_area": (40, 190, 235),
    "erythema": (90, 90, 240),
    "pigmented_lesion": (170, 60, 40),
    "inflammation": (90, 90, 240),
    "scleral_yellowing": (0, 190, 220),
    "ocular_redness": (70, 70, 235),
    "lip_cyanosis": (190, 110, 60),
    "lip_pallor": (200, 180, 170),
    "facial_flushing": (90, 90, 240),
    "bruising": (150, 60, 130),
    "asymmetric_swelling": (200, 140, 40),
    "visible_deformity": (40, 40, 200),
}
DEFAULT_COLOR = (200, 200, 200)

KIND_LABEL = {
    "dark_area": "dark area (shadow? bruise? tissue?)",
    "tissue_breakdown": "tissue breakdown",
    "yellow_brown_area": "yellow-brown area",
    "dusky_area": "dusky area (bruise? circulation? light?)",
    "model_wound_region": "marked by model",
    "standout_area": "LOOK HERE",
    "erythema": "erythema",
    "pigmented_lesion": "pigmented lesion",
    "inflammation": "inflammation",
    "scleral_yellowing": "scleral yellowing",
    "ocular_redness": "ocular redness",
    "lip_cyanosis": "blue lips (measure SpO2)",
    "lip_pallor": "pale lips",
    "facial_flushing": "facial flushing",
    "bruising": "bruising",
    "asymmetric_swelling": "asymmetric swelling",
    "visible_deformity": "visible deformity",
}


def _ascii(text: str) -> str:
    """OpenCV's Hershey fonts are ASCII-only; anything else renders as '?'.
    Burned-in text must stay readable, so transliterate before drawing."""
    replacements = {
        "—": "-", "–": "-", "‘": "'", "’": "'",
        "“": '"', "”": '"', "…": "...", " ": " ",
    }
    for src, dst in replacements.items():
        text = text.replace(src, dst)
    return text.encode("ascii", "ignore").decode("ascii")


def _hex_to_bgr(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    r, g, b = (int(value[i: i + 2], 16) for i in (0, 2, 4))
    return (b, g, r)


# Narrower images are enlarged before drawing, so the burned-in text is legible.
MIN_DRAW_WIDTH = 900


def _band(img: np.ndarray, y0: int, y1: int, color) -> None:
    img[max(0, y0):min(img.shape[0], y1)] = color


# The wound-localization palette, applied on top of the per-feature boxes.
# RED   — a boundary with evidence of actual tissue disruption
# YELLOW — a surface change whose nature is unresolved
# BLUE   — shadow / callus / lighting artifact: explicitly NOT a wound
WOUND_RED = (60, 60, 220)
UNCERTAIN_YELLOW = (40, 190, 235)
ARTIFACT_BLUE = (220, 150, 40)


ROLE_COLOR = {
    lesion_role.POSSIBLE_WOUND: WOUND_RED,
    lesion_role.UNCERTAIN: UNCERTAIN_YELLOW,
    lesion_role.ARTIFACT: ARTIFACT_BLUE,
}


def _role_color(kind: str, features: dict, bbox=None) -> tuple[int, int, int]:
    """Colour a per-feature box by its role, so a shadow reads BLUE and a
    slough bed reads RED even though both are 'a mask'.

    The role decision itself is NOT made here. It lives in `lesion_role`
    because the findings table needs the same answer, and when this function
    owned the rule the table could not reach it -- so it rendered a region
    already classified as an artifact as a bare measurement. A renderer is the
    wrong place for a claim about what the pixels mean.
    """
    if kind not in lesion_role.CLASSIFIED_KINDS:
        return KIND_COLOR.get(kind, DEFAULT_COLOR)
    return ROLE_COLOR[lesion_role.role_for(kind, features, bbox)]


def render_overlay(
    image_bgr: np.ndarray,
    lesions: list[Lesion],
    triage: Triage,
    quality: QualityReport,
    module: str,
    features: dict | None = None,
) -> np.ndarray:
    # On a small image the burned-in text came out as solid blobs, so draw on an
    # enlarged copy. At most doubled: enlarging adds no detail.
    zoom = float(np.clip(MIN_DRAW_WIDTH / image_bgr.shape[1], 1.0, 2.0))
    img = (cv2.resize(image_bgr, None, fx=zoom, fy=zoom,
                      interpolation=cv2.INTER_CUBIC)
           if zoom > 1.0 else image_bgr.copy())
    h, w = img.shape[:2]
    features = features or {}

    def scaled(box) -> tuple[int, int, int, int]:
        x, y, bw, bh = (int(round(v * zoom)) for v in box)
        return x, y, bw, bh

    # Text size tracks image width so the burned-in notice keeps a constant
    # RELATIVE size. Capping this at 1.0 made the disclaimer about a fifth of
    # its intended height on a 4000 px phone capture -- effectively unreadable
    # on the one artefact most likely to be forwarded on its own.
    scale = float(np.clip(w / 900.0, 0.4, 4.0))
    font = cv2.FONT_HERSHEY_SIMPLEX
    thin = max(1, int(round(1.4 * scale)))

    # Subject outline, faint.
    if quality.mask is not None:
        contours, _ = cv2.findContours(
            cv2.resize(quality.mask, (w, h), interpolation=cv2.INTER_NEAREST),
            cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
        )
        cv2.drawContours(img, contours, -1, (180, 180, 180), thin)

    # A per-feature box must never claim MORE than the wound-localisation
    # decision. If localisation downgraded the region (plausibility guard, poor
    # quality) or drew no wound box at all, a feature box may not stay RED
    # "possible wound" — that is exactly the guard the overlay would otherwise
    # visually undo.
    # Per-feature boxes, coloured by role: RED tissue disruption, YELLOW
    # unresolved, BLUE shadow/callus/artifact. Drawn thin, because the wound
    # boundary below is the primary annotation.
    drawn = lesion_role.worth_a_box(lesions, features)
    for lesion in drawn:
        color = _role_color(lesion.kind, features, lesion.bbox)
        x, y, bw, bh = scaled(lesion.bbox)
        cv2.rectangle(img, (x, y), (x + bw, y + bh), color,
                      thin + 2 if lesion.kind == "standout_area" else max(1, thin))
        # The same role the findings table shows. Reading it back out of the
        # colour, as this once did, meant the two could drift apart silently.
        tag = lesion_role.ROLE_LABEL[
            lesion_role.role_for(lesion.kind, features, lesion.bbox)]
        label = _ascii(
            f"{KIND_LABEL.get(lesion.kind, lesion.kind)} [{tag}] "
            f"{lesion.area_pct:.1f}%"
        )
        (tw, th), _ = cv2.getTextSize(label, font, 0.42 * scale, thin)
        ty = max(th + 4, y - 4)
        x = max(0, min(x, w - tw - 6))      # keep the whole label in the frame
        cv2.rectangle(img, (x, ty - th - 4), (x + tw + 6, ty + 2), color, cv2.FILLED)
        cv2.putText(img, label, (x + 3, ty - 2), font, 0.42 * scale,
                    (255, 255, 255), thin, cv2.LINE_AA)

    # The wound boundary: one box, drawn only where there is evidence of tissue
    # disruption. RED for a confirmed possible wound, YELLOW for an uncertain
    # surface abnormality. Absent entirely on a healthy foot, a shadow or a
    # callus — see localization.py.
    wl = features.get("wound_localization") or {}
    box = wl.get("box")
    if wl.get("present") and box:
        confirmed = wl.get("classification") == "confirmed_possible_wound"
        wcolor = WOUND_RED if confirmed else UNCERTAIN_YELLOW
        bx, by, bw2, bh2 = scaled(
            (box["x"], box["y"], box["w"], box["h"]))
        cv2.rectangle(img, (bx, by), (bx + bw2, by + bh2), wcolor,
                      max(2, thin + 2))
        wlabel = _ascii(
            "POSSIBLE WOUND - CLINICAL ASSESSMENT REQUIRED" if confirmed
            else "UNCERTAIN SURFACE CHANGE - CLINICAL ASSESSMENT REQUIRED")
        (tw, th), _ = cv2.getTextSize(wlabel, font, 0.5 * scale, thin + 1)
        # Below the box, or above it when there is no room: never over it.
        ly = by + bh2 + th + 8
        if ly > h - 4:
            ly = max(th + 6, by - 8)
        bx = max(0, min(bx, w - tw - 8))
        cv2.rectangle(img, (bx, ly - th - 6), (bx + tw + 8, ly + 4), wcolor,
                      cv2.FILLED)
        cv2.putText(img, wlabel, (bx + 4, ly - 2), font, 0.5 * scale,
                    (255, 255, 255), max(1, thin + 1), cv2.LINE_AA)

    # The bands go OUTSIDE the photograph. Drawn over it, they hid the toes and
    # the lower edge of a real wound, together with its label.
    band_h = int(38 * scale) + 14
    left_out = len(lesions) - len(drawn)
    foot_h = int((62 if left_out else 46) * scale) + 16
    img = cv2.copyMakeBorder(img, band_h, foot_h, 0, 0, cv2.BORDER_CONSTANT)
    h = img.shape[0]

    # Grade band, top.
    style = GRADE_STYLE[str(triage.grade)]
    grade_color = _hex_to_bgr(style["color"])
    _band(img, 0, band_h, grade_color)
    grade_text = _ascii(f"{style['label_en'].upper()} - {triage.label}")
    cv2.putText(img, grade_text, (10, int(band_h * 0.45) + 4), font,
                0.62 * scale, (255, 255, 255), max(1, thin + 1), cv2.LINE_AA)
    meta = (f"module: {module} | evidence {triage.confidence:.2f} (uncal.) | "
            f"quality {'PASS' if quality.passed else 'DEGRADED'}")
    cv2.putText(img, meta, (10, band_h - int(8 * scale)), font, 0.42 * scale,
                (255, 255, 255), thin, cv2.LINE_AA)

    # Disclaimer band, bottom -- burned in, two lines.
    _band(img, h - foot_h, h, (25, 25, 25))
    if left_out:
        cv2.putText(img, f"{left_out} more measured area(s) not outlined - "
                    "listed in the findings table.",
                    (10, h - int(27 * scale)), font, 0.40 * scale,
                    (235, 235, 235), thin, cv2.LINE_AA)
    cv2.putText(img, _ascii(DEVICE_NOTICE), (10, h - foot_h + int(20 * scale)), font,
                0.44 * scale, (60, 190, 255), max(1, thin + 1), cv2.LINE_AA)
    cv2.putText(img,
                "Research/decision-support tool - not a diagnosis. "
                "Not a substitute for clinical assessment.",
                (10, h - int(10 * scale)), font, 0.40 * scale,
                (235, 235, 235), thin, cv2.LINE_AA)
    return img


__all__ = ["render_overlay", "DISCLAIMER"]
