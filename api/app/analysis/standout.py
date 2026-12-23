"""Where on the foot does a spot differ most from the skin RIGHT AROUND it?

THE GAP THIS CLOSES
-------------------
The colour rules compare every pixel with the colour of the WHOLE foot. On a
real photograph with an ulcer on the third toe, its grey centre was too dark for
the yellow rule and too light for the dark one, so nothing outlined it, while
yellowish nails and plain skin were outlined instead. The grade was REVIEW for
the wrong places.

A wound differs from its own surroundings, whatever the rest of the foot looks
like. This compares the inside of a circle with the ring of skin around it, at
several sizes, and keeps the one or two places that differ most: darker, redder,
or both.

WHAT IT MAY DO
--------------
Say where to look first, on a photograph the rules ALREADY sent for review.

WHAT IT MAY NOT DO
------------------
Change a grade, remove a finding, call a place a wound, or speak on a photograph
that was not flagged. Something always differs most, on a healthy foot too, so a
marked place is not evidence that anything is wrong. No model and no photograph
is behind it: only the arithmetic below.
"""

from __future__ import annotations

import logging

import cv2
import numpy as np

from .types import Grade, Lesion, ModuleResult

log = logging.getLogger(__name__)

KIND = "standout_area"
MAX_SPOTS = 2

SIDE = 192                                   # working size, longest side in px
RADII = (4, 5, 7, 9, 12, 16, 21, 28)         # at SIDE
MIN_SCORE = 0.6
SECOND_SHARE = 0.7                           # of the first spot's score
MIN_SUBJECT_PX = 300
SAME_PLACE = 0.5                             # overlap / union


def _disc(r: int) -> np.ndarray:
    return cv2.getStructuringElement(
        cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)).astype(np.float32)


def _ring(r: int) -> np.ndarray:
    outer, inner = round(1.8 * r), round(1.25 * r)
    ring = _disc(outer)
    ring[outer - inner:outer + inner + 1,
         outer - inner:outer + inner + 1] -= _disc(inner)
    return ring


def _sum(plane: np.ndarray, kernel: np.ndarray) -> np.ndarray:
    return cv2.filter2D(plane, cv2.CV_32F, kernel, borderType=cv2.BORDER_CONSTANT)


def _score_maps(lab: np.ndarray, skin: np.ndarray) -> list[tuple[int, np.ndarray]]:
    weight = skin.astype(np.float32)
    planes = [lab[..., c] * weight for c in range(3)]
    squares = [lab[..., c] ** 2 * weight for c in range(3)]
    maps = []
    for r in RADII:
        disc, ring = _disc(r), _ring(r)
        n_in, n_out = _sum(weight, disc), _sum(weight, ring)
        # The circle must lie on the foot, and most of the ring too. Otherwise
        # the edge of the foot is what differs most.
        usable = (n_in > 0.9 * disc.sum()) & (n_out > 0.55 * ring.sum())
        if not usable.any():
            continue
        n_in, n_out = np.maximum(n_in, 1), np.maximum(n_out, 1)
        around = [_sum(p, ring) / n_out for p in planes]
        step = [_sum(p, disc) / n_in - a for p, a in zip(planes, around)]
        # Uneven surroundings (creases, a second colour) make a step mean less.
        spread = np.sqrt(sum(np.maximum(_sum(s, ring) / n_out - a ** 2, 0)
                             for s, a in zip(squares, around)))
        score = ((0.6 * np.maximum(-step[0], 0) + 1.5 * np.maximum(step[1], 0))
                 / (spread + 12.0))
        maps.append((r, np.where(usable, score, 0)))
    return maps


def _outline(lab: np.ndarray, skin: np.ndarray, x: int, y: int, r: int):
    """The box around the pixels nearer the spot's colour than the ring's."""
    yy, xx = np.ogrid[:skin.shape[0], :skin.shape[1]]
    far = np.hypot(xx - x, yy - y)
    inside = (far <= r) & skin
    around = (far > 1.25 * r) & (far <= 1.8 * r) & skin
    if inside.sum() < 5 or around.sum() < 5:
        return None
    spot, base = np.median(lab[inside], 0), np.median(lab[around], 0)
    step = spot - base
    share = ((lab - base) @ step) / max(float(step @ step), 1e-6)
    like = ((share > 0.5) & skin & (far <= 2.2 * r)).astype(np.uint8)
    like = cv2.morphologyEx(like, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    _, labels, stats, _ = cv2.connectedComponentsWithStats(like, 8)
    votes = np.bincount(labels[inside], minlength=len(stats))
    votes[0] = 0
    if votes.max() == 0:
        return None
    x0, y0, w, h, area = (int(v) for v in stats[votes.argmax()])
    return (x0, y0, w, h), area


def find(image_bgr: np.ndarray, subject_mask: np.ndarray) -> list[dict]:
    """Up to MAX_SPOTS places, the most different first, in image pixels."""
    h, w = image_bgr.shape[:2]
    k = SIDE / max(h, w)
    size = (max(1, round(w * k)), max(1, round(h * k)))
    small = cv2.resize(image_bgr, size, interpolation=cv2.INTER_AREA)
    skin = cv2.resize(subject_mask, size, interpolation=cv2.INTER_NEAREST) > 0
    subject_px = int(skin.sum())
    if subject_px < MIN_SUBJECT_PX:
        return []
    maps = _score_maps(cv2.cvtColor(small, cv2.COLOR_BGR2LAB).astype(np.float32),
                       skin)
    smooth = cv2.cvtColor(cv2.medianBlur(small, 5),
                          cv2.COLOR_BGR2LAB).astype(np.float32)
    yy, xx = np.ogrid[:size[1], :size[0]]
    spots: list[dict] = []
    while maps and len(spots) < MAX_SPOTS:
        r, best = max(maps, key=lambda m: float(m[1].max()))
        score = float(best.max())
        if score < MIN_SCORE or (
                spots and score < SECOND_SHARE * spots[0]["score"]):
            break
        y, x = (int(v) for v in np.unravel_index(best.argmax(), best.shape))
        found = _outline(smooth, skin, x, y, r)
        if found:
            (bx, by, bw, bh), area = found
        else:
            bx, by, bw, bh = x - r, y - r, 2 * r + 1, 2 * r + 1
            area = int(np.pi * r * r)
        x0, y0 = max(0, round(bx / k)), max(0, round(by / k))
        x1, y1 = min(w, round((bx + bw) / k)), min(h, round((by + bh) / k))
        spots.append({"score": round(score, 3),
                      "bbox": (x0, y0, x1 - x0, y1 - y0),
                      "area_pct": 100.0 * area / subject_px})
        maps = [(q, np.where((xx - x) ** 2 + (yy - y) ** 2 < (1.8 * r + q) ** 2,
                             0, m)) for q, m in maps]
    return spots


def _overlap_share(a, b) -> float:
    w = min(a[0] + a[2], b[0] + b[2]) - max(a[0], b[0])
    h = min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1])
    both = max(0, w) * max(0, h)
    return both / max(1, a[2] * a[3] + b[2] * b[3] - both)


def mark(image_bgr: np.ndarray, module: str, result: ModuleResult,
         subject_mask: np.ndarray | None) -> None:
    """Add the places to `result`. Grade, score and wording stay as they are.

    Never raises: the rules have already answered, and this only helps a reader
    find the place.
    """
    if (module != "foot" or subject_mask is None
            or result.triage.grade.rank < Grade.REVIEW.rank
            # Withheld because the measured region does not read as skin.
            or not result.triage.routing_target):
        return
    try:
        spots = find(image_bgr, subject_mask)
    except Exception:
        log.exception("Stand-out search failed; the rules' answer stands")
        return
    box = (result.features.get("wound_localization") or {}).get("box")
    if box:
        rules = (box["x"], box["y"], box["w"], box["h"])
        spots = [s for s in spots
                 if _overlap_share(s["bbox"], rules) < SAME_PLACE]
    for s in spots:
        x, y, w, h = s["bbox"]
        result.lesions.append(Lesion(
            kind=KIND,
            area_pct=s["area_pct"],
            severity=float(np.clip(s["area_pct"] / 8.0, 0.05, 1.0)),
            bbox=s["bbox"],
            centroid=(x + w // 2, y + h // 2),
            description=("Differs most from the skin right around it, so look "
                         "here first. A wound, a nail, a stain and a shadow can "
                         "all do this, and it does not change the grade"),
        ))
    result.features["standout"] = {
        "spots": len(spots),
        "note": ("Marked only on a photograph already flagged. Some place "
                 "always differs most, on a healthy foot too."),
    }
