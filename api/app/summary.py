"""Structured clinician summary.

Written to be pasted into a note. Every summary states what was assessed, what
was NOT assessed, the routing decision, and the confirmation requirement.

ONE DECISION PER DOCUMENT. The routing printed here is the case's, the same one
the case page shows (app/routing.py). What the photograph showed is printed
below it as an observation. The image's own timeframe and destination appear
only while the case has no routing decision, so a forwarded summary can never
carry "within one week" under a case that is routed same day.

It is built when it is read, not when the photograph is analysed, because the
examination and the answers usually arrive afterwards.
"""

from __future__ import annotations

from .analysis import lesion_role
from .analysis.modules_config import MODULES
from .analysis.types import Grade, ModuleResult, QualityReport
from .safety import (
    DEVICE_NOTICE,
    DISCLAIMER,
    HUMAN_IN_THE_LOOP,
    MODULE_LIMITATIONS,
    NO_FLAG_CAVEAT,
)
from .routing import NOTHING_YET, Routing


def routing_lines(routing: Routing, image_grade: Grade | str) -> list[str]:
    """The case's decision, as the first thing a reader meets."""
    lines: list[str] = []
    if not routing.assessed:
        lines.append("CASE ROUTING: NOT ASSESSED")
        lines.append(f"  {NOTHING_YET}")
        return lines

    lines.append(f"CASE ROUTING: {str(routing.grade).upper()} — {routing.label}")
    lines.append("  From clinical findings and typed results, not from the "
                 "photograph.")
    lines.append(f"  Timeframe: {routing.urgency}")
    lines.append(f"  Route to: {routing.routing_target}")
    lines.append(f"  {routing.next_investigation}")
    for item in routing.basis:
        lines.append(f"  - Basis: {item['detail']}")
        for finding in item.get("triggers", []):
            lines.append(f"      * {finding}")
    for gap in routing.missing:
        lines.append(f"  - Still missing: {gap}")
    if Grade(image_grade).rank > routing.grade.rank:
        lines.append(f"  NOTE: the photograph was graded higher "
                     f"({str(image_grade).upper()}) than this routing. It does "
                     f"not set routing; compare it with the examination.")
    return lines


def build_summary(
    *,
    module: str,
    patient_ref: str,
    body_site: str | None,
    result: ModuleResult,
    quality: QualityReport,
    captured_at: str,
    routing: Routing | None = None,
) -> str:
    mod = MODULES[module]
    triage = result.triage
    lines: list[str] = []

    lines.append(f"QADAM {mod['label_en']} screening — clinician summary")
    lines.append(f"Patient reference: {patient_ref}")
    lines.append(f"Image captured: {captured_at}")
    if body_site:
        lines.append(f"Body site: {body_site}")
    lines.append(f"Model: {result.model_version} ({result.backend})")
    lines.append("")

    if routing is not None:
        lines.extend(routing_lines(routing, triage.grade))
        lines.append("")

    lines.append("IMAGE OBSERVATION (record only, does not set routing): "
                 f"{str(triage.grade).upper()}")
    lines.append(f"Confidence: {triage.confidence:.2f} (image quality "
                 f"{'passed' if quality.passed else 'degraded'}, factor "
                 f"{quality.confidence_factor:.2f})")
    lines.append("")

    # Once the case is routed, the image's own timeframe and destination are
    # left out. A withheld instruction is the exception: it has neither, and it
    # is a warning that the measurements cannot be trusted.
    withheld = not (triage.urgency or triage.routing_target)
    if routing is None or not routing.foot_assessed or withheld:
        lines.append("RECOMMENDED NEXT INVESTIGATION (from the photograph "
                     "only, not a case routing)")
        # Both are empty when the instruction was withheld -- see
        # backends/classical._withhold_the_instruction. Printing "Timeframe:"
        # with nothing after it reads as a missing value rather than a withheld
        # one, and the sentence below says which it is.
        if triage.urgency:
            lines.append(f"  Timeframe: {triage.urgency}")
        if triage.routing_target:
            lines.append(f"  Route to: {triage.routing_target}")
        lines.append(f"  {triage.next_investigation}")
        lines.append("")

    lines.append("VISIBLE SURFACE FINDINGS")
    if result.lesions:
        rows = [(lesion_role.role_for(x.kind, result.features, x.bbox), x)
                for x in result.lesions]
        rows.sort(key=lambda row: lesion_role.DISPLAY_ORDER[row[0]])
        for role, lesion in rows:
            lines.append(
                f"  - {lesion.kind.replace('_', ' ')} "
                f"[{lesion_role.ROLE_LABEL[role]}]: {lesion.area_pct:.1f}% of "
                f"the imaged region"
                # A severity, or "open wound bed", contradicts "not a wound".
                + ("" if role == lesion_role.ARTIFACT
                   else f", severity {lesion.severity:.2f}")
                + (f" — {lesion.description}"
                   if lesion.description and role != lesion_role.ARTIFACT else "")
            )
    else:
        lines.append("  - No discrete surface finding isolated in this image.")
    lines.append("")

    lines.append("BASIS FOR THE IMAGE GRADE")
    for reason in triage.rationale:
        lines.append(f"  - {reason}")
    lines.append("")

    lines.append("IMAGE QUALITY")
    for check in quality.checks:
        state = "pass" if check.passed else "FAIL"
        lines.append(f"  - {check.name}: {state} ({check.value:.1f} vs "
                     f"{check.threshold:.1f})")
    lines.append("")

    lines.append("NOT ASSESSED / LIMITATIONS")
    for limitation in MODULE_LIMITATIONS.get(module, []):
        lines.append(f"  - {limitation}")
    if triage.grade is Grade.NO_FLAG and module in NO_FLAG_CAVEAT:
        lines.append(f"  - {NO_FLAG_CAVEAT[module]}")
    lines.append("")

    lines.append(DEVICE_NOTICE)
    lines.append(DISCLAIMER)
    lines.append(HUMAN_IN_THE_LOOP)
    lines.append("")
    lines.append("Clinician confirmation: ______________________  "
                 "Date: ____________")
    return "\n".join(lines)
