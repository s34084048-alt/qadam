"""An optional trained model that looks for the wound BESIDE the rules.

WHY IT EXISTS
-------------
On 181 real clinic photographs with expert outlines, the rules put their box on
the wound 17 times. A small trial model did it 162 times. The same trial model
missed the wound on the owner's own photograph, which the rules had found, and
marked 3 of 5 photographs without a wound. So neither may replace the other.

WHAT IT MAY DO
--------------
Add its regions to the findings, and raise a lower grade to REVIEW.

WHAT IT MAY NOT DO
------------------
Lower a grade, remove or re-label a finding, reach URGENT, call a region a
wound, or analyse a photograph that was refused. "The model found nothing" is
recorded and changes nothing: it is not evidence of a healthy foot.

This is not `segmentation.WoundSegmentationProvider`. That seam REPLACES the
rules' localisation, which several grade floors read, so a model that missed a
wound there could lower a grade.

OFF BY DEFAULT
--------------
No model ships with QADAM. With `WOUND_MODEL_PATH` empty, nothing here runs and
no output changes. To load, an ONNX file needs a card beside it, `<file>.json`:

    {"version": "...", "dataset": "...", "permission": "who allowed this use",
     "input_size": 320, "threshold": 0.5, "min_area_pct": 0.05}

`permission` is required because public medical photographs are often released
without a licence. The code can check that someone wrote it down, not that it is
true.

The model contract: one input, float32 RGB 0..255, shape (1, N, N, 3), the
photograph scaled to fit and padded with zeros at the right and bottom. One
output, wound probability 0..1, shape (1, N, N, 1).
"""

from __future__ import annotations

import json
import logging
from functools import lru_cache
from pathlib import Path
from typing import Any

import cv2
import numpy as np

from ..config import settings
from .modules_config import routing_for
from .types import Grade, Lesion, ModuleResult

log = logging.getLogger(__name__)

KIND = "model_wound_region"
MAX_REGIONS = 3
MAX_EVIDENCE_STRENGTH = 0.25

# Lines that would argue against the grade once this has raised it.
_REASSURING = (
    "No surface red flag detected in this image.",
    "Mild surface erythema only.",
    "Strong surface redness over a small area.",
)


class WoundModelUnavailable(RuntimeError):
    pass


def _read_card(path: str) -> dict[str, Any]:
    card_path = Path(path + ".json")
    try:
        card = json.loads(card_path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        raise WoundModelUnavailable("the model card is missing or unreadable") from exc
    if not isinstance(card, dict):
        raise WoundModelUnavailable("the model card is not an object")
    for key in ("version", "dataset", "permission"):
        if not isinstance(card.get(key), str) or not card[key].strip():
            raise WoundModelUnavailable(f"the model card does not state its {key}")
    try:
        size = int(card["input_size"])
        threshold = float(card["threshold"])
        min_area = float(card["min_area_pct"])
    except (KeyError, TypeError, ValueError) as exc:
        raise WoundModelUnavailable(
            "the model card needs input_size, threshold and min_area_pct") from exc
    if not (32 <= size <= 2048 and 0 < threshold < 1 and 0 <= min_area < 100):
        raise WoundModelUnavailable("a number in the model card is out of range")
    return {**card, "input_size": size, "threshold": threshold,
            "min_area_pct": min_area}


class WoundModel:
    def __init__(self, path: str) -> None:
        self.card = _read_card(path)
        try:
            import onnxruntime as ort
        except ImportError as exc:
            raise WoundModelUnavailable(
                "onnxruntime is not installed (requirements-onnx.txt)") from exc
        try:
            self._session = ort.InferenceSession(
                path, providers=["CPUExecutionProvider"])
        except Exception as exc:  # onnxruntime raises its own exception types
            raise WoundModelUnavailable("the model file could not be loaded") from exc
        self._input = self._session.get_inputs()[0].name

    def probability(self, image_bgr: np.ndarray) -> np.ndarray:
        """Wound probability per pixel, at the size of `image_bgr`."""
        n = self.card["input_size"]
        h, w = image_bgr.shape[:2]
        k = n / max(h, w)
        sw, sh = max(1, round(w * k)), max(1, round(h * k))
        tensor = np.zeros((1, n, n, 3), np.float32)
        tensor[0, :sh, :sw] = cv2.resize(
            image_bgr, (sw, sh), interpolation=cv2.INTER_AREA)[..., ::-1]
        out = np.asarray(self._session.run(None, {self._input: tensor})[0])
        if out.shape != (1, n, n, 1):
            raise ValueError(f"unexpected model output shape {out.shape}")
        if not np.isfinite(out).all() or out.min() < -1e-3 or out.max() > 1.001:
            raise ValueError("model output is not a probability")
        return cv2.resize(out[0, :sh, :sw, 0].astype(np.float32), (w, h))


@lru_cache(maxsize=2)
def _load(path: str) -> WoundModel | WoundModelUnavailable:
    # The failure is cached too: a bad path should not be retried, and logged,
    # on every photograph.
    try:
        return WoundModel(path)
    except WoundModelUnavailable as exc:
        log.warning("Wound model not used: %s", exc)
        return exc


def active() -> WoundModel | WoundModelUnavailable | None:
    """The configured model, why it could not be used, or None when off."""
    path = settings.wound_model_path.strip()
    return _load(path) if path else None


def status() -> dict[str, Any]:
    """For the admin page: which model is in force, if any."""
    model = active()
    if model is None:
        return {"status": "off"}
    if isinstance(model, WoundModelUnavailable):
        return {"status": "unavailable", "reason": str(model)}
    return {"status": "on", **_provenance(model)}


def _provenance(model: WoundModel) -> dict[str, Any]:
    return {
        "model_version": model.card["version"],
        "dataset": model.card["dataset"],
        "permission": model.card["permission"],
        "threshold": model.card["threshold"],
        "is_calibrated": False,
        "note": ("Not clinically validated. It can add a region and raise a "
                 "grade to review. It cannot lower a grade, and finding "
                 "nothing is not evidence of a healthy foot."),
    }


def _regions(prob: np.ndarray, model: WoundModel, subject_px: float) -> list[Lesion]:
    found = (prob >= model.card["threshold"]).astype(np.uint8)
    count, _, stats, centres = cv2.connectedComponentsWithStats(found, 8)
    floor_px = model.card["min_area_pct"] / 100.0 * prob.size
    keep = sorted((i for i in range(1, count)
                   if stats[i, cv2.CC_STAT_AREA] >= max(1.0, floor_px)),
                  key=lambda i: -stats[i, cv2.CC_STAT_AREA])[:MAX_REGIONS]
    out = []
    for i in keep:
        x, y, w, h, area = (int(v) for v in stats[i])
        # Of the same region as every other finding. The model can mark skin the
        # outline missed, so this is capped.
        pct = min(100.0, 100.0 * area / max(subject_px, 1.0))
        out.append(Lesion(
            kind=KIND,
            area_pct=pct,
            # From the area, like the other findings. The model's score is not
            # how pronounced a feature is, and is not shown as if it were.
            severity=float(np.clip(pct / 8.0, 0.05, 1.0)),
            bbox=(x, y, w, h),
            centroid=(int(centres[i][0]), int(centres[i][1])),
            description=("Marked by a trained model that is not clinically "
                         "validated. It can mark healthy skin and miss a "
                         "wound"),
        ))
    return out


def second_look(image_bgr: np.ndarray, module: str, result: ModuleResult) -> bool:
    """Let the model add to `result`. True when it marked a region.

    Never raises: the rules have already answered, and a model that fails must
    not take that answer away.
    """
    if module != "foot":
        return False
    model = active()
    if model is None:
        return False
    if isinstance(model, WoundModelUnavailable):
        result.features["wound_model"] = {"status": "unavailable"}
        return False
    try:
        regions = _regions(model.probability(image_bgr), model,
                           float(result.features.get("subject_area_px", 0.0)))
    except Exception:
        log.exception("Wound model failed; the rules' answer stands")
        result.features["wound_model"] = {"status": "failed"}
        return False

    triage = result.triage
    raised_from = None
    if regions:
        result.lesions.extend(regions)
        if triage.grade.rank < Grade.REVIEW.rank:
            raised_from = str(triage.grade)
            _raise_to_review(result)
    result.features["wound_model"] = {
        "status": "ran", **_provenance(model),
        "regions": len(regions), "raised_from": raised_from,
    }
    return bool(regions)


def _raise_to_review(result: ModuleResult) -> None:
    triage = result.triage
    spec = routing_for("foot", str(Grade.REVIEW))
    # Blank means the instruction was withheld because the measured region does
    # not read as skin. The grade may still rise; the instruction stays withheld.
    withheld = not triage.routing_target
    triage.grade = Grade.REVIEW
    triage.label = spec["label"]
    if not withheld:
        triage.urgency = spec["urgency"]
        triage.routing_target = spec["routing_target"]
        triage.next_investigation = spec["next_investigation"]
    triage.rationale = [r for r in triage.rationale if r not in _REASSURING]
    triage.rationale.insert(0, (
        "A trained model marked an area that may be a wound. The colour rules "
        "alone graded this image lower. The model is not clinically validated, "
        "so a clinician looks at the foot."))
    if triage.confidence > MAX_EVIDENCE_STRENGTH:
        triage.confidence_adjustments.append({
            "kind": "cap", "reason": "raised_by_unvalidated_model",
            "detail": ("The grade was raised by a model that is not clinically "
                       "validated, so the evidence strength is capped."),
            "from": round(triage.confidence, 3), "to": MAX_EVIDENCE_STRENGTH,
        })
        triage.confidence = MAX_EVIDENCE_STRENGTH
