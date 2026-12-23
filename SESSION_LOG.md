# Session log

A running record of what changed and, more importantly, WHY. Commit messages
carry the full reasoning; this file exists so a future session — or a reviewer
at a partner institution — can see the shape of the work without reading every
diff.

Entries are newest first. Each names the commit, what moved, and the evidence
that motivated it.

---

## 2026-12 — Where to look first: a spot against the skin around it

The owner's photograph of an ulcer on a third toe came back REVIEW with nothing
on the ulcer and boxes on nails and plain skin. Every colour rule compares with
the colour of the whole foot; the ulcer's grey centre was too dark for the
yellow rule and too light for the dark one.

`standout.py` compares a circle with the ring of skin around it, at several
sizes, and marks the one or two places that differ most. It runs only on a
photograph the rules already sent for review, is always "uncertain", and cannot
change a grade. It is arithmetic, not a trained model.

Beside such a mark, yellowness and redness that nothing could resolve are listed
in the table and no longer outlined.

199 wound photographs not used while building it (FUSeg, measurement only):

| | rules' box | rules' box or a mark |
|---|---|---|
| a box fits the wound | 46 | 129 |
| a box is mostly on it, or holds most of it | 81 | 168 |

No grade changed on these or on 138 healthy feet. The comparison is of one box
with up to three, so part of the gain is simply more boxes; on the development
photographs the first mark ALONE fitted 104 against 62 of 185.

**Limits.** Something always differs most, so a flagged healthy foot gets a mark
too (20 of 24). On the owner's photograph the ulcer is inside the second mark,
which is loose and takes in the next toe; the other mark, and the rules' red
box, are still in the wrong place. A preference for smaller marks fitted that
one photograph and did worse on the set, so it was left out. That photograph
was tested as a crop of a screenshot with earlier labels on it.

## 2026-12 — The foot is outlined by its skin

On photographs of healthy feet, 1 in 6 graded photographs came back URGENT. The
commonest causes were trousers, chairs and the shaded side of a leg, measured
as part of the foot. The same outline missed the wound in half of the clinic
photographs, or had them refused for "exposure" measured on the wrong thing.

- **Outline:** a skin-coloured seed, then GrabCut. Where no skin measures warm
  (cool light) the older border model still answers.
- **A wholly black toe or heel on the recommended blue cloth was GREEN**, on
  the live build: it has cloth round it, so it was dropped as cloth. It is kept
  now if it is joined to skin and does not look like the backdrop beside it.
- **Same-day rule for a dark area:** at least 30% of the outline that has skin
  beside it must step up to skin. A shaded leg fades into it. This can only
  turn URGENT into REVIEW.
- **A shadow no longer cancels redness** measured elsewhere on the foot.

Photographs not looked at while making the change, live version against new:

| | live | new |
|---|---|---|
| Healthy feet (268): URGENT | 35 | 24 |
| refused | 52 | 19 |
| no flag | 107 | 118 |
| Wounds (199): refused | 68 | 2 |
| wound box on the wound | 22 | 62 |
| green | 1 | 3 |

**Not good enough.** One healthy foot in ten is still sent for same-day care,
mostly for the dark gaps between toes, and most wounds are still not boxed. Of
the three green wounds, two were refused before and one was REVIEW. A black toe
on dark skin reaches only MONITOR, as before: the edge and texture limits are
absolute and dark skin has less contrast. Colour rules look close to their
limit; a model needs wound photographs licensed for commercial use.

Healthy feet: "Lower Limb and Feet Wound Image Dataset", Mendeley Data
hsj38fwnvr v3, CC BY 4.0; one country, a few hundred people, eight photographs
each, split by position in the set and not by a verified person. Wounds: FUSeg
training photographs, used to measure only. No photograph is in this
repository. Synthetic and dataset results are not clinical validation.

## 2026-12 — A place for a trained wound model, switched off

The rules were measured on real clinic photographs with expert outlines for the
first time (FUSeg validation set, 181 wounds after removing near-copies of
training photographs). **Their box was on the wound 17 times.** They had been
tuned on synthetic images, and that did not transfer.

A small trial model, trained on the 810 training photographs, was on the wound
162 times. It also missed the wound on a copy of the owner's own photograph and
marked 3 of 5 photographs without a wound. One clinic, no healthy-foot set,
patients may overlap between the two sets, and one training fault was corrected
after a first look at these test photographs. It is a reason to continue, not a
validation.

- `wound_model.py` reads BESIDE the rules. It can add a region and raise a grade
  to REVIEW. It cannot lower one, reach URGENT, or see a refused photograph.
- **Off by default, and no model, weights or photograph is in this repository.**
  The dataset states no licence, so written permission comes first. A model
  without a card stating its permission is not loaded.
- With the setting empty, no output changes.

## 2026-12 — The wound box has to be findable

A real plantar ulcer was boxed correctly and graded REVIEW, but its box was one
of nine, its label was hidden under the disclaimer band, and the first three
rows of the table were plain sole called "tissue breakdown", severity 1.00,
"not a wound".

- **Picture:** areas read as not a wound are no longer outlined. Beside a wound
  box, redness is outlined only where it is strong and elsewhere, since that
  could be a second wound. If nothing would be left, everything is outlined.
  The picture says how many areas were left out.
- The bands are outside the photograph now, and small images are enlarged so
  the text is legible.
- **Table, PDF and summary:** what may matter comes first. Dismissed areas are
  kept, last, without a severity.

No grade, threshold or measurement changes. NOT fixed: on that photo the foot
outline missed the toes and took in some backdrop, which was then called a
"dusky area". That needs the original file; a screenshot is not a fair test.

## 2026-12 — English only, and no country assumed

The owner asked for Arabic to be removed and the product to be international.

- The Arabic dictionary, the language button, the right-to-left styles and the
  Arabic module names are gone. The strings stay behind keys in one file, so
  another language can be added once a clinician has reviewed it.
- **The footer said "Data residency: UAE" and it was false.** That was the
  code's default; the live server is in Oregon. The default is now empty and
  the footer says nothing until a deployment states where its data is.
- The README no longer claims alignment with UAE frameworks.

The clinical content needed no change: it follows IWGDF, uses SI units with
conversions, and names no country's emergency number.

## 2026-12 — Purple and dusky areas

Closes the gap left open in the entry below. An area 10 to 65 darker than the
skin and bluer than a shadow of that depth would be is now a "dusky area".

- **Purple (redness kept): REVIEW. Bluish (redness lost): MONITOR**, asking for
  a photograph in white light, because a shadow under blue light looks the
  same. Both say to check warmth, pulses and capillary refill now, and that a
  cold, painful or newly discoloured toe is a same-day problem.
- It is not a break in the skin, so it does not feed the wound box. A sharp
  one can still be marked uncertain by the bounded-red rule.
- **An older fault found on the way:** a greyish-purple patch on light skin was
  detected as the grey reference card. The whole image was recoloured to make
  the bruise neutral, the skin turned green and the photo was refused. A card
  must now have corners.

This is NOT cyanosis or perfusion detection. Not covered: areas under about
0.4% of the foot, a mild shift on dark skin, and a foot that is dusky all over,
because every colour is compared with the patient's own skin in the same frame.
A clinician should say whether REVIEW ("within 1 week") is soon enough.

Synthetic images only.

---

## 2026-12 — Yellow-brown wounds between the two darkness limits

Closes the green card recorded in the entry below. A yellow-brown area 15 to 65
darker than the skin, with a sharp margin on the patient's own skin, is now its
own finding: uncertain box, REVIEW, never more.

- The range overlaps the slough and dark limits on purpose. A wound sitting on
  a limit was split into specks and neither side saw one region.
- Yellowness is scaled by brightness. With a fixed step, wounds 40 or more
  darker were still missed on dark skin.
- Under about 0.4% of the foot it must also look wet, so a small mole stays
  unflagged.
- Each region is judged on its own, not one verdict for all of them.

Known cost: a sharp iodine or henna stain, and a mole near 0.4% or larger, are
sent for review. **Still open:** a dusky area that is darker but NOT yellow
(bruise-like or purplish) is graded green in the same darkness range.

Synthetic images only; no clinician has reviewed this.

---

## 2026-12 — Only the region at the wound is called a wound

A real photograph of a toe ulcer was boxed on the ulcer and graded URGENT, but
plain sole across the frame was also labelled "tissue breakdown [possible
wound]". The slough verdict is one answer for every yellow region together, and
it was applied to each of them. Redness already had a same-place check; yellow
and dark regions now have it too, on the image, table, PDF and summary.

No grade changes. A region elsewhere reads "uncertain", not "not a wound",
because it was not examined on its own.

Known limits: a genuine second wound also reads "uncertain". The label is all
that was fixed: yellowish intact skin is still counted in the breakdown
percentage, and that percentage sets the grade.

**Found while testing, NOT fixed here: a green card on a yellow-brown wound.**
Slough counts only when it is at most 25 L darker than the skin, and a dark
area starts at 55. In between, nothing measures it. A synthetic wet yellow
ulcer 30 to 40 darker than the skin was `no_flag` on all three skin tones (at
50: `no_flag` on two, refused on light skin).

---

## 2026-12 — Toes are compared with each other

Asked for: healthy pink toe tips should not be flagged. Measuring it showed
area alone was backwards. Mild, even pink on five tips was flagged, while one
strongly red toe, which matters more on a diabetic foot, was 2% and green.

- Mild and even on three or more tips: NO_FLAG. **This is the first rule here
  that LOWERS a grade**, so every condition is tested on its own.
- One strongly red area, such as a single toe: at least MONITOR.
- Strong redness on every toe is still MONITOR, on purpose. In diabetes it can
  mean infection or poor circulation.
- "Mild" and "strong" scale with the brightness of the patient's own skin. The
  same flush measures about half as much on dark skin, and one fixed number
  would have turned strong redness on dark skin green.
- The excluded-backdrop floor flagged ANY redness. It now applies only when the
  percentage reaches 4% once the excluded pixels are taken out.
- The green card said no surface feature was detected even when redness was
  listed below it. It now says nothing that needs a flag was measured.

**Known unfairness, older than this change.** The same amount of redness on
every toe is flagged from a mix of 0.5 on light and mid skin but 0.8 on dark
skin, because finding redness at all needs a fixed a* step of 8. It fails in
the direction that hides things. Changing that step moves every redness result,
so it waits for real photographs of dark skin.

The constants are guesses, checked on synthetic images. A clinician should
review whether mild even redness may be left unflagged.

---

## 2026-12 — Dry red wounds, and dark skin on the recommended cloth

Asked for: a small red ulcer on blue cloth came back "re-image" instead of
being recognised. Checking the fix on three skin tones found two worse faults,
both on the deployed build.

- **Dry wound.** `bed_like` needs a wet surface. The first real ulcer passed
  that by 0.0123 against 0.012, and a matte one fails it. A sharp edge that is
  a margin on the patient's own skin (`cv_utils.margin_on_skin`) now reads
  `bounded_dry`: localised as uncertain, at least REVIEW, never more.
- **Mid-tone skin: a green card on an open ulcer.** The MONITOR floor needs
  excluded backdrop, and here the cloth was never marked in the first place.
- **Dark skin: refused.** On a close-up the cloth is what stands out from the
  border. The rescue required skin LIGHTER than the cloth, so a dark-skinned
  foot on the cloth this product recommends was measured as cloth. A region
  whose colour is far from the skin around it now counts as backdrop.

Why not a sharp edge alone: healthy red toe tips have one where the toe meets
the cloth. In the synthetic cases a wound scores 1.0 on the margin measure and
toe tips 0.33 or less.

Known cost: nail polish, a red mole, a stain or an insect bite can read
`bounded_dry` and be sent for review. `BACKDROP_MIN_CHROMA_GAP` and
`MARGIN_MIN_SHARE` are guesses. Grey, black or white cloth is not covered by
the dark-skin fix. Synthetic images only; no real photograph of dark skin has
ever been run.

---

## 2026-12 — A small dark spot is at least REVIEW

The rule below starts at 1.5%, so its "at any size" title is wrong. Checked on
the deployed build, a small black spot (0.6%) was boxed POSSIBLE WOUND and
graded NO_FLAG. The same reading below 1.5% is now at least REVIEW: not
same-day, because a mole or dried blood is far likelier at that size.

**Spots under about 0.4% of the imaged foot are still not seen at all.**
`drop_thin_structures` removes anything whose inscribed radius is under 3.5% of
the square root of the foot's area, which is how hair, creases and toe clefts
are kept out. On a photograph of a whole sole that is a spot of roughly 1 cm.
Lowering it brings those false positives back, so it needs data. Until then a
close-up of any suspicious spot is the way round it.

---

## 2026-12 — A confirmed dark area is a same-day look, at any size

A field photograph of a black plantar lesion was boxed POSSIBLE WOUND, exactly
on the lesion, and graded REVIEW ("within one week"). It covered 5.4% and the
urgent area is 6%. That 6% is a guess with no clinical source.

One coherent dark region that reads `tissue_like` and is itself the confirmed
box is now URGENT from the review area (1.5%) up. A shadow, a scatter, a poor
capture or an unresolved region still cannot reach it, and the evidence ceiling
still applies last.

**This reverses a recorded decision.** The `foot_dark_area` sample was REVIEW on
purpose, because a photograph cannot tell eschar from pigmentation. That is
still true and the module still never names the tissue; what changed is who
looks and how soon. Its expected grade is now `urgent`.

The cost is false alarms: a large mole, henna and dried blood can all pass.
How many is unknown, because there is no labelled data. Approved by the
maintainer; **not yet reviewed by a clinician, and it should be.**

The field photograph itself was only seen as a screenshot, so the rule has been
run on synthetic images only.

### The phone showed the previous interface after a release (PR #3)

The service worker answered page loads from its cache first, separately for
each URL. Page loads now go to the network first, with the stored copy used
offline or after 5 seconds.

---

## 2026-12 — Grade floors, a queue that can be unblocked, and CI

### A small open wound was graded green

The backdrop exclusion merged in PR #1 dropped a synthetic foot with an open
ulcer on the recommended blue cloth from MONITOR to **NO_FLAG**. The ulcer is
2% of the frame and the cascade grades on area alone. The drop was visible in
the output while that change was being built and was not recorded; it reached
the deployed demo.

The same gap graded a bounded, moist red area MONITOR while the page described
it as "what an open wound bed looks like in a photograph".

Two floors in `_foot`, both escalate-only and neither past REVIEW:

- a localised `bed_like` area is at least **REVIEW**;
- redness measured in a frame that had backdrop excluded is at least
  **MONITOR**. The excluded pixels are still in the denominator, so the
  percentage is understated.

The four sample fixtures keep their grades. No labelled data stands behind
either floor, and the first will send some harmless red areas for review.

The three real photographs were not available when this was written, so it has
NOT been run on them.

### One rejected upload blocked the offline queue for good

The drain stops at the first rejected entry by design. An entry the server will
never accept therefore held back every later capture, and the only way past it
was to discard the whole queue. `outbox.discardOne` removes one entry with
whatever depends on it, then sends the rest.

### Correction to the corrections entry below

It says the phone runs are not evidence because the queue was jammed. **That is
wrong.** Online, `NewCase.analyze` posts straight to the server and renders that
response; the queue is only a safety copy. Those runs were real analyses by the
build then deployed, including the ones that missed the ulcer.

### CI

`.github/workflows/ci.yml` runs the API suite and the web typecheck and build
on every pull request and on `main`. Until now nothing did.

---

## 2026-08 — Backdrop exclusion, rebuilt against three real photographs

One commit on `claude/product-progress-simple-laptop-j5r127`. Test suite:
**534 passing, 0 failing** (531 before). First entry in this run written
against MORE THAN ONE real image.

### What three photographs showed

| | backdrop | old rule | why it failed |
|---|---|---|---|
| plantar ulcer | blue cloth | missed | region never reached the frame edge |
| ankle lesion | grey corners | worked | corners did reach the edge |
| hallux ulcer | yellow clinical bin | missed | stock photo has a decorative white margin, so the bin never reached the edge either |

The border test was a proxy for the real idea and only half of it.

### Guard 1: not enclosed by skin, rather than touching the edge

A wound lies IN skin, so the ring immediately around it is skin. A backdrop's
surround is more backdrop. **Both halves are needed** — the ring test alone
keeps the ankle photograph's grey corners, because the ring around a corner is
mostly the skin filling the rest of the frame. So a region is backdrop if it
reaches the frame edge **OR** its surround is not skin.

This is also what keeps a lesion safe. On the ankle photograph the lesion's own
colour reads NOT skin — a bruised halo is purple — while its ring reads skin,
and it is correctly kept. A rule that only asked "is this skin?" would have
deleted it.

### Guard 2: is there skin anywhere, in tiles

The fluorescent-light guard was "the rest of the subject reads as skin", taken
as a median — and that is backwards on exactly the images it is needed for. The
more backdrop there is, the more the median IS backdrop, and the more readily
the guard switched the whole mechanism off. On the hallux photograph the
subject was 83% backdrop, the median did not read as skin, and 31,000 px of
plastic was reported as tissue breakdown covering 19% of the foot.

It now asks the weaker, correct question: is there skin ANYWHERE in this frame?
Two tiles out of an 8×8 grid, so one warm object cannot answer yes alone. A
median is a statement about the majority; the patient does not have to be the
majority of the frame.

### What moved

| image | before | after |
|---|---|---|
| plantar ulcer | urgent, dark 0.7% | **review**, dark 0.0% |
| ankle lesion | monitor, dark 10%-ish | monitor, 31,011 px excluded |
| hallux ulcer | urgent, brk 19.1%, box on the bin | **monitor**, brk 0.4%, box on the ulcer |

**Two grades DROPPED, and both drops are corrections.**

- The plantar ulcer's URGENT was coming from a **796 px patch of blue cloth**
  read as a `tissue_like` dark area. With it gone the evidence is
  `callus_like` yellow and a red bed — neither of which the module lets reach
  urgent. Earlier entries in this log describing that image as "urgent at 0.85,
  working well" were reading a result the backdrop partly produced.
- The hallux ulcer's URGENT was the **yellow bin**, at 19% "tissue breakdown".

**Say this plainly: neither photograph is now detected as urgent, and the
module cannot see either ulcer well.** The change removed two false reasons; it
did not supply a true one. A drop from a wrong urgent to an honest monitor is
the right direction and is not progress on detection.

All four synthetic fixtures are unchanged in grade, confidence and all three
percentages.

**Notes for a future reader.**
- `test_withheld_instruction`'s fixture had to be rebuilt: its warm yellow
  patch made `frame_contains_skin` true, so its features were correctly
  excluded as backdrop and it graded NO_FLAG. The fixture is now cool
  throughout, which is what "an image with no skin in it" actually means.
- Every dropped region records `why` — "reaches the frame edge" or "its
  surround is not skin either".

---

## 2026-08 — Localisation can now land on a red wound bed

One commit on `claude/product-progress-simple-laptop-j5r127`. Test suite:
**531 passing, 0 failing** (525 before). This closes the top outstanding item
from the entry below.

### The root cause was one deliberate line

`localization.localize` excluded erythema outright:

    if ery_present:
        # Redness is a colour, not a break in the surface. It never localises
        # a wound; it is listed as excluded so the overlay can label it BLUE.
        artifacts.append("surface redness — not tissue disruption")

Right for diffuse colour, and unchanged for it. But a granulating ulcer bed is
**red**: not yellow so it never reaches `slough_mask`, not dark so it never
reaches `dark_mask`. With redness excluded outright, a wound whose entire
visible signature is an open red bed could not be localised **at all**.

On the real plantar-ulcer photograph the boundary was drawn at **x=504**, on a
0.6% dark area at the far right, while the ulcer sat untouched at
**x≈161–308**. Everything downstream inherited it.

### What was opened, and how far

`bed_like` is not a colour reading. It is the same **margin and moisture** pair
that makes yellow `slough_like`, asked one colour axis over, measured over the
refined core rather than the loose colour mask.

**Contributed as `uncertain` evidence, deliberately not `confirmed`.** Yellow
slough is devitalised material and carries its own prior; a bounded wet red
area does not, and the module's standing position — redness never confirms,
which is why `evidence._erythema` caps it at REVIEW — would be contradicted by
a red box. A yellow one says "there is a bounded surface change HERE, look at
it", which is the point and is all the evidence carries.

Result on the real photograph: box at **(217, 222, 75, 81)**, squarely on the
ulcer, classified `uncertain_surface_abnormality`.

### A pre-existing bug this made consequential

The union step reads `cv2.bitwise_or(confirmed, uncertain)`, and the comment
beside it says *"any unresolved region **touching** it — an eschar with an
unresolved dark halo is one wound, not two"*. **The code never tested for
touching.** That did not matter while unresolved evidence was only ever a halo
around confirmed evidence.

It matters now. With the red path open, the confirmed 0.6% dark speck at the
right of the frame and the unresolved red bed at the left became one region;
the largest component was the bed, and it was labelled CONFIRMED on the
strength of something 300 px away.

**Fix: if the component actually boxed carries no confirmed evidence, the box
is UNCERTAIN.** This can only soften a claim, never strengthen one, and the
grade is untouched either way. Tested in both directions — a red bed that
overlaps confirmed evidence still confirms.

### What this does NOT do

The ulcer still does not read `possible_wound` in `lesion_role`, and that is
correct rather than a shortfall. The role gate requires
`confirmed_possible_wound`, a red bed alone yields `uncertain`, and the two
conservatisms compound exactly as each was designed to. **The substantive win
is that the drawn boundary is now on the wound.** The word is withheld because
redness alone does not earn it.

No grade, confidence or percentage moved on any fixture. `foot_dark_area` keeps
`confirmed_possible_wound`; `foot_urgent` keeps `uncertain_surface_abnormality`.

**Still fitted to ONE real photograph.** Every threshold and every decision in
this entry and the two below was checked against a single ulcer image plus
synthetics. That is not validation.

---

## 2026-08 — The bed test was being asked about the wrong region

One commit on `claude/product-progress-simple-laptop-j5r127`. Test suite:
**525 passing, 0 failing** (523 before). This closes correction #2 in the entry
below.

### What was wrong

`red_region_character` measures a MARGIN, and a margin can only be measured on
a region that has one. The a\* threshold does not produce one: on the real
plantar-ulcer photograph it selected the bed together with the pink skin it
fades into, and the soft outer boundary of that merged blob was what got
measured.

    erythema mask as it stood   66% of it is ulcer   edge 18.5   diffuse_like
    largest blob                76%                  edge 18.9   diffuse_like
    Otsu core + close + fill   100%                  edge 60.8   bed_like

The threshold is 25.0. The test was never the problem.

### The refinement

`cv_utils.refine_red_core`: per blob, split a\* by **Otsu**, keep the upper
mode, then **close and fill**. No new constant — the level comes from the
blob's own histogram, and the codebase already makes this move twice
(`_skin_reference` re-measures over what is left; `_refuse_if_the_reference_is_
the_lesion` splits L the same way). The close kernel tracks the blob, so the
same shape at any capture distance is closed the same way.

Closing and filling matter for a stated reason: a granulating bed is granular
so the threshold returns it speckled, and its specular highlights are
near-white — neutral, not red — so every wet spot is punched out. Both are
holes in one region.

**A BUG FOUND WHILE BUILDING IT, worth recording.** The first version read
`a[blob].astype(np.uint8)`. `lab_planes` re-centres a\* on zero, so it goes
NEGATIVE, and the bare cast wrapped every negative pixel to 250-plus. Otsu's
level came back at **81** on a blob whose real range was 5–40, leaving a core
of **two pixels**. It happened to work on the real photograph, where the
subject is warm and a\* is positive throughout — which is exactly how a bug
like this survives. Caught by a synthetic fixture, not by the real case.

### Nothing about the grade moved, deliberately

`erythema_pct` and every threshold that reads it are unchanged. The refined
core feeds the DESCRIPTION only: `erythema_character` and its new
`core_area_pct`. All four fixtures return identical grades, confidences and
percentages.

On the real photograph the character is now **`bed_like`** — edge 31.0,
specular 0.0123, core 6.1% of the imaged region — where it read `diffuse_like`
before.

### An over-claim caught in the same pass

`erythema_character` is ONE verdict for the whole redness mask. Applying it per
region put `possible_wound` on all three red regions of the real photograph at
once, including two under 1% nowhere near the ulcer.

So `lesion_role.role_for` now takes an optional `bbox`, and erythema reads
`possible_wound` only when three things hold: the redness reads as a bounded
bed, localisation drew a confirmed boundary independently, and **this region is
in the same place as that boundary**. A caller that cannot say where the region
is gets `uncertain` — the conservative answer, not an error. Every call site
passes the bbox; a stored row without one falls back to `uncertain`.

### The bottleneck this exposes, and does not fix

With the spatial guard in place the ulcer STILL does not read `possible_wound`
on the real photograph — because `wound_localization` puts its box at
**x=504**, on a 0.6% dark area at the right of the frame, while the ulcer is at
**x≈161–308**. The two mechanisms genuinely do not agree, and the guard is
right to withhold the word.

**Localisation not landing on the wound is now the top outstanding item.**
Everything downstream — the box drawn on the picture, the role, any future
per-wound measurement — waits on it.

---

## 2026-08 — CORRECTIONS to the three entries below

No code change. Recorded because this file is the reviewer-facing record and
its standing rule is that nothing is claimed as verified that was not run. Two
claims below do not meet that bar, and a third is a limitation found after the
commit that stated the opposite optimism.

### 1. "A photograph that was not a foot" — NOT ESTABLISHED

Commit `7991f81` and the entry *"Three defects one photograph exposed"* both
describe the run they were built from as a photograph that was **not a foot**.
That was an inference from two things: the page's own message *"the photographed
area does not read as skin"*, and this author's reading of a phone screenshot.

A later run on the deployed build produced an identical result — `dark area
41.3% / 1.00`, `tissue breakdown 31.3% / 1.00`, `erythema 1.3%`, evidence
`0.20`, REVIEW, and the same three overlay labels — on what was reported as a
photograph of the ulcerated foot. Two different photographs cannot agree to one
decimal place across three features, so the earlier image was most likely the
same foot photograph in a close frame.

**What is actually established is only the weaker statement: the measured
region did not read as skin.** That is the system's own claim about its own
measurement, not ground truth about the subject.

**The fix in `7991f81` stands unchanged and needs nothing stronger.** It
withholds a clinical instruction when the measurements it would be chosen from
have been declared unreliable — which is exactly the weaker statement. Only the
description of the evidence was wrong.

It also means the skin check may FALSE-POSITIVE on a real foot in a close
frame. That is not investigated here and is listed below as outstanding.

### 2. The red-bed test does not fire on the one real ulcer available

Commit `5db8aee` demonstrated `red_region_character` on two synthetic images
and recorded its constants as guesses. It did not say what it does on real
data, because at that point there was none. There is now — one photograph of an
open plantar ulcer — and on it the test returns **`diffuse_like`**. It misses.

Diagnosed, and **the constants are not the cause**:

| region measured | edge | specular | verdict |
|---|---|---|---|
| ulcer alone, hand-marked r=40 | **48.8** | **0.041** | `bed_like` |
| ulcer + surrounding pink skin, r=62 | 11.2 | 0.009 | `diffuse_like` |
| whole erythema mask | 18.5 | 0.009 | `diffuse_like` |
| largest erythema blob | 18.9 | 0.010 | `diffuse_like` |

Thresholds are `edge ≥ 25.0` and `specular ≥ 0.012`. On the ulcer itself both
clear comfortably. The a\* threshold merges the bed with the pink skin around
it, and the soft outer boundary of that merged region is what gets measured.

The synthetic fixtures were far more extreme than reality — edge **149** where
a real ulcer gives **48.8** — which is why they passed and hid this.

**Attempted and reverted:** measuring over the region `wound_localization`
isolated instead of the raw colour mask. Localisation is not on the ulcer
either — its box is at `x=302` where the ulcer is at `x≈255`, and the overlap
with the erythema mask is **0 px**. The change was a no-op that added a branch,
so it was not committed.

**The next step is region delineation, not constant tuning.** Nothing in the
pipeline currently isolates the wound tightly enough for a boundary test to
mean anything.

### 3. What the pipeline does on that photograph, for the record

Run locally on the file as supplied, 600×398:

    grade urgent | evidence 0.85 | not-skin=no
    dark 0.7%  breakdown 6.9%  erythema 13.7%
    localisation = confirmed_possible_wound
    ULCER BOXED: YES

So the misses reported from the phone were not reproduced on the image itself.
The deployed build is several commits behind and its offline queue was jammed
throughout ("an item was rejected by the server and everything after it is held
back"), so what it analysed is not known to be what was uploaded. **No
conclusion about detection should be drawn from those runs**, including the
favourable ones.

### Outstanding after these corrections

- The skin check may fire on a real foot in a close frame. Suspected from the
  identical-results finding above; not reproduced under controlled conditions,
  because an arbitrary crop of the same photograph fails the exposure check
  before reaching it.
- `red_region_character` is unvalidated against real data and currently misses
  the only real case available. It changes no grade, so the cost of the miss is
  a weaker description, not a weaker safety property.

---

## 2026-08 — A red wound bed was being reported as "surface redness"

One commit on `claude/product-progress-simple-laptop-j5r127`. Test suite:
**523 passing, 0 failing** (518 before).

### The question this answers

Asked directly, of a field photograph of an open plantar ulcer: *why did it not
recognise the wound?* It had. The page said `erythema — uncertain — 10.7%`,
inside a bounding box far larger than the ulcer, and nothing distinguished it
from a flush.

The cause is structural, not a threshold. This module measures three things:

| feature | rule | i.e. |
|---|---|---|
| `erythema` | `a* ≥ a_med + 8` | RED things |
| `tissue_breakdown` | `b* ≥ b_med + 12` | YELLOW things |
| `dark_area` | `L ≤ L_med − 55` | DARK things |

A granulating bed is red. `tissue_breakdown` measures **yellowness** — that is
slough — so it could never have caught it. There is no wound model anywhere in
the classical backend: three colour buckets, no shape and no texture.

A hypothesis that was checked and is NOT the cause: the backdrop poisoning the
skin reference. Measured on the reproduction — whole frame `L_med 194.0,
b_med 10.0` versus foot only `196.0, 12.0`. The median is robust; the reference
was fine.

### What was added

`cv_utils.red_region_character` — the same two measurements that separate
slough from callus, one colour axis over: a **margin** (boundary gradient) and
**moisture** (specular fraction). Verdicts `bed_like` / `diffuse_like` /
`indeterminate`, mirroring the two character tests that already existed.

Separation on the two synthetic cases it exists for: edge **149.1** and
specular **0.133** for a bounded wet bed, against **9.1** and **0.0** for a dry
flush.

### What it deliberately does not do

**It cannot raise the grade.** `evidence._erythema` still returns
`ceiling=Grade.REVIEW, sufficient_for_urgent=False` for every verdict including
the strongest, for the reason recorded there: redness in a photograph is a
colour, and a *bounded* red area is still a colour. None of these measurements
establishes warmth, infection or depth. `test_erythema_can_never_reach_urgent_
whatever_the_character_says` asserts it across all four verdict values, and is
marked in that file as the test that must not be deleted.

The one place the claim moves at all is `lesion_role`: erythema can now read
`possible_wound` instead of `uncertain` — but only when `bed_like` AND
localisation independently drew a `confirmed_possible_wound` boundary. Two
mechanisms must agree before the word "wound" appears next to a red region, and
the grade is unaffected either way. On `foot_urgent` the character is
`bed_like` but localisation is only `uncertain_surface_abnormality`, so the
role stays `uncertain` — the guard holds on the fixture most likely to trip it.

**Notes for a future reader.**
- `diffuse_like` carries its own limit line, because "no margin" could be read
  as the all-clear and spreading erythema is itself a red flag a single
  photograph cannot rule out. Tested.
- Interior holes are filled before measuring, for the reason
  `yellow_region_character` documents: a specular highlight is near-white and
  therefore not red, so the a\* threshold punches every wet spot out of the
  region — and moisture is the thing being measured. A wetter bed would score
  as drier.
- The two constants are copied from the slough test rather than newly fitted.
  They are guesses, as those are.
- Fixtures unmoved: `foot_urgent` still `urgent` at `erythema 9.44%` /
  `breakdown 6.05%`, asserted numerically.

**This is a new detection capability**, which the standing constraints below
otherwise rule out. It was added at the explicit request of the maintainer,
after the limitation was demonstrated on a real photograph. It describes; it
does not grade.

---

## 2026-08 — The recommended backdrop was being scored as a finding

One commit on `claude/product-progress-simple-laptop-j5r127`. Test suite:
**518 passing, 0 failing** (512 before). Frontend typecheck clean.

### The failure

A field close-up of a real ulcerated foot on a blue cloth graded URGENT, and
the grade was substantially right. The annotated image was not: a red
**POSSIBLE WOUND** box was drawn on the cloth, two `tissue breakdown` boxes sat
on the fabric, and the real ulcer was boxed as *erythema* rather than tissue
breakdown. The `6.0%` behind the urgent bullet was largely backdrop pixels.

Reproduced synthetically. On a close-up where the foot **runs off the frame
edges** — which is what a good close-up looks like — the border band that
`estimate_subject_mask` models the background from is itself mostly skin.
Everything then inverts: the reproduction's mask came back **99.9%
background**, and the cloth was measured as a `dark_area` covering 33.1% of
the imaged region.

### Why the fix is not in the mask

The wideners are not broken and were not changed. `_widen_if_the_lesion_became_
the_subject` detected this correctly and fell back to the whole frame, which is
right — a stable, interpretable denominator beats an arbitrary fragment. The
defect is downstream: with the whole frame as the subject, the backdrop is
inside it, and the feature masks scored it.

So the exclusion is per feature region, in `_foot`, via
`cv_utils.drop_backdrop_regions`.

### The two guards, and why neither is optional

A wound bed, an eschar and a bruise are not skin-coloured either, so "not
skin" alone would delete the finding this module exists to report.

1. **The region touches the frame edge.** A backdrop reaches the edge; a
   lesion on a foot that is fully in frame does not. This is the same
   protection `estimate_subject_mask` already gives by filling interior holes.
2. **The rest of the subject reads as skin.** Light skin under a cool
   fluorescent tube measures a\* and b\* NEGATIVE — the exact failure
   `looks_like_skin` was rewritten to avoid. Under that lamp a real foot's own
   regions could satisfy guard 1 and fail the skin test both. But under that
   lamp *nothing* in frame reads as skin, so the rule disables itself entirely.

Both guards have their own test, in the direction that hides things.

### What it moved

**Nothing, on every real fixture.** `foot_clean`, `foot_shadow_only`,
`foot_dark_area` and `foot_urgent` come back with the identical grade,
confidence and all three percentages — the values recorded above for
`92bda3b`, asserted numerically by `test_backdrop_exclusion.py` so a future
change cannot move them quietly. The concern that "every percentage on every
image will change" was wrong: the rule fires only on the failure case.

**Notes for a future reader.**
- No new constant was introduced. The rule reuses `looks_like_skin`, whose
  thresholds already carry their own justification, rather than adding a
  "blueness" cut that would need defending on its own.
- The reference for guard 2 is the subject MINUS the feature. Including the
  feature would let a large backdrop region drag the very test meant to
  exclude it.
- Every excluded region is recorded on `features.backdrop_excluded` and stated
  on the page. A measurement that silently shrank is worse than one that is
  wrong — the reader has to see that something was removed, and how much.
- The exclusion note is lifted above the basis list rather than placed in it,
  for the reason the not-skin warning was: it explains why the numbers below
  are smaller than the pixels, so it cannot be one of them.
- **Not addressed:** in the field image the real ulcer was labelled `erythema`
  rather than `tissue_breakdown`. That is a detection question, not a masking
  one, and it is untouched here.

---

## 2026-08 — Three defects one photograph exposed

One commit on `claude/product-progress-simple-laptop-j5r127`. Test suite:
**512 passing, 0 failing** (499 before). Frontend typecheck clean.

### `7991f81` — What the mechanisms found did not reach the reader

**Where this came from.** Three field runs on a phone, against the deployed
build: a healthy foot, a real ulcerated diabetic foot, and a photograph that
was not a foot at all. The third exposed all three defects at once, and it is
worth stating plainly what it did NOT expose: every safety mechanism fired
correctly. The skin check caught a non-foot image. The prerequisites gate
dropped evidence strength to 0.20. Wound localisation classified the regions
as artifacts. Not one of those findings reached the part of the page a reader
reads.

**1. A non-foot image issued a clinical instruction.** The page recommended a
podiatry assessment within one week with three named investigations, three
cards above its own sentence saying every measurement on it was meaningless.

The narrow refusal in `aea514c` covers the reassuring direction only —
`NO_FLAG` from a non-skin region is refused outright, review/urgent are
surfaced. That asymmetry is right and is unchanged. Its recorded justification
was that a photograph of a desk becomes *"visible nonsense rather than a
clinical decision"*; a one-week referral with named tests is a clinical
decision. So the grade is kept and the instruction is withheld, `urgency` and
`routing_target` with it — a timeframe and a destination **are** the
instruction. `summary.py` and `pdf.py` now skip an empty label rather than
printing `Timeframe:` with nothing after it.

**2. The role was dropped by every surface except the picture.** The overlay
read `tissue breakdown [artifact] 31.3%`; the findings table read
`tissue breakdown | 31.3% | 1.00`. The rule lived in a private helper inside
the renderer, so only the renderer could apply it. It is now
`analysis/lesion_role.py`, and the overlay colour, `LesionOut.role`, the PDF
table and the summary text all ask it — the agreement is what the tests
assert, not one copy of the rule. Derived at serialisation from `features`,
not stored: no migration, and an older analysis re-read today gets today's
rule instead of a stale copy.

**3. The not-skin warning was a peer bullet.** "Basis for this grade" listed
*"every measurement below is meaningless"*, *"the measured areas reach the
urgent threshold"* and *"visible tissue breakdown meets the urgent threshold"*
as three items of one list. The first governs the other two. It is lifted
above the list and no longer repeated inside it.

**Notes for a future reader.**
- `UNCERTAIN` is the default for every kind with no positive verdict,
  including kinds this pipeline does not characterise. Defaulting to
  `ARTIFACT` would dismiss a finding on no evidence; `POSSIBLE_WOUND` would
  assert one. Neither is a reading of the image.
- The over-claim guard (a box may never claim more than localisation
  confirmed) moved into `lesion_role` with the rest of the rule. The wound
  boundary box in `render_overlay` computes its own `confirmed` locally and
  was not touched.
- Six of the thirteen new tests fail against the unfixed code. The rest are
  narrowness guards and pass either way by design — a test that the grade is
  not quietly downgraded has nothing to fail against.

**Not fixed, deliberately.** `severity` is `area_pct / severity_ref` clipped
to `[0.05, 1.00]`, with `severity_ref` of 12.0 / 8.0 / 30.0 chosen the same
way the old `severity_index` weights were. On this run both regions saturated
at **1.00** and every value on the earlier ulcer run was the **0.05 floor** —
in neither case a measurement. It is not independent information: it is area
divided by a guess. This is the same defect `19fe436` removed `severity_index`
for, and like that one it is a decision about what to publish rather than a
bug to patch. Left standing and recorded here so the next session does not
rediscover it.

---

## 2026-08 — Scoring integrity and two latent defects

Four commits on `claude/recover-session-2-remove-burden-fezrok`. Test suite:
**499 passing, 0 failing.** Frontend typecheck clean.

### `92bda3b` — Evidence strength is coupled to its own prerequisites

**What.** New `api/app/analysis/prerequisites.py`. Evidence strength now passes
through a gate that can only reduce it: a hard cap at **0.30** when any of three
segmentation failures fired, **−0.10** when a reference card was seen but
unusable, **−0.05** when there is no size reference in frame. Every adjustment
is itemised onto `Triage.confidence_adjustments` and rendered under "About this
score" (English and Arabic).

**Why.** `_conf` scored how far a measurement sat from its decision boundary and
read nothing about whether that measurement was possible. It returned **0.85 on
a run where the segmentation had explicitly failed**, and **0.53 on a healthy
foot whose "dark area" was background pixels**. Both numbers were arithmetically
correct and neither meant anything. A score that cannot fall when its own
preconditions fail is not a confidence signal.

**Notes for a future reader.**
- All three segmentation failure modes trigger the cap: background the same
  colour as skin, a degenerate subject mask replaced by the whole frame, and no
  wound region isolated. The middle one was previously *silent* — `analyze()`
  substituted the whole frame and nothing downstream said so.
- The `frame_share >= 0.55` early return is deliberately **not** a failure. It
  means the subject already fills over half the frame — a well-framed close-up.
  Flagging it would cap almost every good photograph.
- The two card penalties are mutually exclusive; a card is either absent or
  present-and-rejected. Card-unusable is the larger penalty because a rejected
  card means the frame holds a known object the pipeline could not interpret,
  so the capture geometry bears on everything measured from it.
- **The constants are guesses and say so in their own comments.** There is no
  labelled clinical data to fit them to. The defensible part is the ordering and
  the direction, not the values.
- Effect on the fixtures: `foot_urgent` 0.85 → 0.80 and `foot_dark_area`
  0.66 → 0.61 (size-reference penalty only); `foot_clean` and `foot_shadow_only`
  capped to 0.25. The cap lands on the reassuring `no_flag` results where no
  wound region was isolated — the direction that hides things — and leaves real
  detections with what the evidence earned.
- `no_flag` results do not display the itemisation, because they do not display
  a confidence number at all. Explaining a reduction to a hidden number would be
  worse than not showing it. Revisit if a clinician asks.
- `OnnxBackend` applies the size-reference penalties (a property of the capture,
  not of whichever model read it) but deliberately **not** the segmentation
  prerequisites — it does not run the steps those are read from, and inventing
  an equivalent would fabricate a check that never happened.

### `860bd2e` — Per-analysis state removed from the shared backend singleton

**What.** `_widen_if_the_segmentation_split_skin` returns `(mask, warning)`
instead of writing `self._background_warning`; `analyze()` holds it as a local.

**Why.** `get_backend` returns a module-level `ClassicalCVBackend()`, and
analyses run concurrently in a worker thread pool (`anyio.to_thread.run_sync`).
The framing warning was mutable state on that shared object: reset at the top of
`analyze()`, written during the widen step, read back after measurement. A
second analysis entering `analyze()` reset it while the first was still
measuring, two lines from reading it.

The lost warning reads *"the foot could not be separated from the background, so
every percentage below is UNDERSTATED"*. Understated areas are the direction that
hides things. The loss produced no error and no missing field — just a result
that looked sound.

**Notes.** `_background_warning` was the only per-analysis attribute on the
class; `name`/`version`/`backend_id` are immutable config, and `OnnxBackend`'s
attributes are set once in `__init__` and never written during analyze, so it
was never affected. The test forces the interleaving rather than racing for it,
so it asserts rather than flakes.

### `19fe436` — Surface burden index removed

**What.** The `_foot()` producer of `severity_index` is gone; it now returns
`None`, which is already the idiom in `_clinical_incomplete`.

**Why.** The formula was `min(100, nec*12 + brk*6 + ery*1.2)`, banded
minimal/mild/moderate/extensive, with weights chosen because they felt
proportionate rather than derived from anything. Across three runs:

| input | score |
|---|---|
| healthy foot, light background | 100% |
| lesion image, ~17% detected surface | 80.8%, then 89.2% on re-run |
| multi-region fixture, ~20% surface | 72.1% |

A 12× weight on `dark_area_pct` hits the cap at 8.3% dark pixels, and dark
pixels are also what a shadow, a callus, pigmentation and henna produce. The
band it printed most often was "extensive", and nothing a user could photograph
would have contradicted it.

**Removed, not reweighted.** A summary figure here would have to be designed
against validated data, and there is none; better constants would only move the
saturation point. If a summary number is wanted later it gets designed from
data, not from weights.

**Scope.** `severity_index`, its TypeScript type, and its UI card all stay —
`labs/interpret.py` counts results outside their reference range and
`foot_risk.py` reports an IWGDF category set from clinical findings. Both are
countable or externally defined. `ClinicalPanel` renders the card only when the
field is non-null, so no frontend change was needed; the PDF and text outputs
never rendered it.

### `9dc1d25` — Path traversal fallback no longer 500s

**What.** `resolve_web_asset()` checks containment before touching the
filesystem, and the `is_file()` probe moved inside the `try`.

**Why.** The guard read `if candidate.is_file() and
candidate.is_relative_to(web_root)`. `is_file()` stats the path, so a component
over `NAME_MAX` raised `OSError(ENAMETOOLONG)` before the containment half of
the `and` was evaluated — and the `except` sat around `resolve()` alone, which
does not raise for that input. An over-long path escaped as an unhandled
`OSError`: a 500 with a traceback, on a path an attacker chooses freely, in
front of the single-origin mount that also serves patient images.

**Notes.** Real assets, client-side routes and all eight `..` traversal cases
were untouched. The new test covers the class rather than the two literals
(over-long by component, by depth, by `NAME_MAX` per segment; null bytes; paths
both escaping and over-long) and five of its seven cases fail against the
unfixed function.

---

## Standing constraints these sessions worked under

Recorded because they shaped what was *not* done as much as what was:

- No new clinical claim, label or timeframe.
- No new detection capability.
- No existing disclaimer weakened or removed.
- Every change ships with a test, and a test for a bug fix must fail against the
  unfixed code.
- Nothing is claimed as verified that was not actually run.

## Known and deliberately not fixed

- **`severity` is area divided by a guessed constant** (`7991f81`). Saturates
  at 1.00 and floors at 0.05; both were observed on real runs. Removing or
  redesigning it is the same call that was made for `severity_index`, and it
  needs data rather than better constants.
- **The skin check may false-positive on a real foot in a close frame.** See
  the corrections entry at the top of this file. Not reproduced under
  controlled conditions yet.
- **A red bed alone never produces `possible_wound` on a lesion.** By design:
  it localises as `uncertain`, and the role gate requires `confirmed`. The box
  lands on the wound; the word is withheld. Revisit only with data.
- **Everything here is fitted to ONE real photograph.** `red_region_character`
  and `refine_red_core` were built and checked against a single ulcer image
  plus synthetics. That is not validation and the constants remain guesses.
- **The findings table and the "observed" text report different quantities**
  under the same label — the text totals the whole mask, the table lists the
  largest three blobs above 0.15%. Not a bug; nothing on the page says which
  is which. Observed as 5.1% vs 2.5%+1.9% on a field run.

Tasks 6 (answer form) and 7 (skin tone) are untouched and belong to a future
session.
