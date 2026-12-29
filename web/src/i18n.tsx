type Dict = Record<string, string>

/**
 * Every interface string, in one place, looked up by key.
 *
 * English only. Adding a language means adding a reviewed dictionary here;
 * routing advice must not be shown in a translation no clinician has checked.
 */
const en: Dict = {
  'app.name': 'QADAM',
  'app.tagline': 'Surface screening and triage routing',
  'banner.device': 'NOT A MEDICAL DEVICE — not for clinical use.',
  'banner.disclaimer':
    'Research/decision-support tool — not a diagnosis. Not a substitute for clinical assessment.',
  'banner.human': 'A qualified clinician must confirm every clinically significant output.',

  'nav.new': 'New case',
  'nav.cases': 'Cases',
  'nav.emergency': 'Emergency',
  'nav.fairness': 'Fairness',
  'nav.signout': 'Sign out',

  'demo.title': 'Try QADAM',
  'demo.intro':
    'No account and no password. One click starts a private session, and everything you capture stays in it.',
  'demo.start': 'Start a demo session',
  'demo.starting': 'Starting…',
  'demo.privacy':
    'Your session is isolated: nobody else using this link can see your patients, cases or images — and you cannot see theirs.',
  'demo.noPatients':
    'Use test images only. Do not photograph a real patient. This is an unvalidated prototype on a public server, and anything captured here is lost when the server restarts.',
  'demo.haveAccount': 'Or sign in with an account',

  'login.title': 'Sign in',
  'login.email': 'Email',
  'login.password': 'Password',
  'login.submit': 'Sign in',
  'login.working': 'Signing in…',
  'login.role': 'Trained health worker access only.',
  'login.demoAccounts':
    'Local demo build — seeded accounts, click to sign in. These do not exist in a deployed instance.',

  'new.step.module': '1. Choose a module',
  'new.step.patient': '2. Patient record and consent',
  'new.step.capture': '3. Capture or upload',
  'new.step.result': '4. Result',
  'new.patient.ref': 'Patient reference (pseudonymous code)',
  'new.patient.refHint':
    'A site-local code only. Do not enter a name, an MRN, or any contact detail.',
  'new.patient.site': 'Body site',
  'new.patient.tone': 'Monk Skin Tone (optional, patient-declared)',
  'new.patient.toneHint':
    'Recorded only so performance can be reported per skin-tone group. It is never used as an analysis input.',
  'new.patient.consent': 'The patient has consented to their image being stored and analysed.',
  'new.patient.consentRequired': 'Consent is required before any image is stored.',
  'new.patient.create': 'Create / open record',
  'new.patient.ready': 'Record ready',
  'crop.title': 'Crop to the area being assessed',
  'crop.help': 'Drag a box around the area you are assessing.',
  'crop.tooSmall': 'That selection is too small to analyse. Drag a larger box, or use the whole image.',
  'crop.failed': 'The crop could not be produced. Use the whole image instead.',
  'crop.apply': 'Use this area',
  'crop.skip': 'Use the whole image',
  'crop.reopen': 'Crop',
  'crop.why':
    'Every measurement is a percentage of the segmented subject, so what else is in frame changes the numbers. Background that leaks in shifts the skin reference that every threshold is relative to, and a lesion filling 4% of a wide shot fills 30% of a tight one. Cropping is the single most effective thing you can do to make the result mean something.',
  'capture.blocked':
    'Capture is switched off until step 2 is complete. Enter the patient reference above, tick the consent box, and press "Create / open record" — no image may be taken or stored before consent is recorded.',
  'capture.preparing': 'Preparing the image…',
  'capture.prepared': 'Resized for upload',
  'diag.open': 'Camera not working? Run a check',
  'diag.origin': 'Address',
  'diag.secure': 'Secure context',
  'diag.permission': 'Camera permission',
  'diag.api': 'Camera API available',
  'diag.devices': 'Cameras found',
  'diag.lastTest': 'Last test result',
  'diag.test': 'Test the camera now',
  'diag.testing': 'Testing…',
  'diag.copy': 'Copy this report',
  'diag.fixInsecure':
    'The address is not a secure context, so the browser has removed the camera API entirely. Open the app over HTTPS or on localhost. This is the usual cause when a phone is opened on an http://192.168.x.x address.',
  'diag.fixNoApi':
    'This browser does not expose a camera API here. Use the "Take photo (device camera app)" button instead — it needs no permission.',
  'diag.fixDenied':
    'Camera access is BLOCKED for this address. Click the camera or lock icon in the address bar, set Camera to Allow, then reload. On a phone also check the browser app itself has camera permission in system settings.',
  'diag.fixNoDevice':
    'No camera was found on this device. Use "Take photo (device camera app)" or upload an image taken elsewhere.',
  'diag.fixBusy':
    'The camera is in use by another application. Close any video call or camera app and test again.',
  'diag.fixPrompt':
    'Permission has not been asked for yet. Press "Test the camera now" and accept the prompt.',
  'diag.fixUnknown':
    'The camera failed for a reason this check could not classify. Copy the report and send it on — the "Last test result" line names the exact browser error.',
  'diag.fixNone':
    'Everything needed is present. If capture still fails, press "Test the camera now" and read the result line.',
  'camera.starting': 'Starting camera…',
  'camera.denied':
    'Camera access is blocked for this site. Click the camera or lock icon in the browser address bar, set Camera to Allow, then press "Use camera" again. On a phone, also check the browser app has camera permission in system settings.',
  'camera.notFound':
    'No camera was found on this device.',
  'camera.busy':
    'The camera is already in use by another application. Close the other app — video call, camera app — and try again.',
  'camera.insecure':
    'The camera only works over HTTPS or on localhost. You appear to be on a plain http:// address, so the browser has disabled it. Open the app via localhost or an HTTPS address, or upload an image instead.',
  'camera.failed': 'The camera could not be started.',
  'camera.notReady':
    'The camera has not produced a picture yet. Wait a moment for the preview to appear, then press Capture again — or use the device camera app below, which always works.',
  'camera.fellBack':
    'The device camera app was opened instead — it needs no permission and captures at full resolution. Nothing is lost.',
  'camera.uploadInstead':
    'You can still upload a photo taken with the device camera app — the analysis is identical.',
  'new.capture.camera': 'Live preview instead',
  'new.capture.stop': 'Stop camera',
  'new.capture.shoot': 'Capture',
  'new.capture.deviceCamera': 'Take photo',
  'new.capture.upload': 'Upload an image',
  'new.capture.retake': 'Retake',
  'new.capture.confirmFoot':
    'This is a photograph of this patient’s foot. QADAM does not check that.',
  'new.capture.analyze': 'Analyse',
  'new.capture.analysing': 'Analysing…',
  'new.guidance.title': 'Capture guidance',
  'new.guidance.distance': 'Hold the camera 20–30 cm from the area and tap to focus.',
  'new.guidance.framing': 'Fill about half the frame with the area of interest.',
  'new.guidance.light': 'Use even, indirect light. Avoid flash, glare and shadows.',
  'new.guidance.background': 'Use a plain background and keep the camera steady.',
  'new.guidance.scale': 'Include a size marker where possible for comparison over time.',

  'offline.offline': 'No connection — working offline',
  'offline.online': 'Connected',
  'offline.queued': 'item(s) waiting to send',
  'offline.showQueue': 'Show what is waiting',
  'offline.syncNow': 'Send now',
  'offline.syncing': 'Sending…',
  'offline.notAnalysed':
    'Queued captures have NOT been analysed — the analysis runs on the server. A waiting item has no triage grade, and no grade is not the same as no flag. Act on your own clinical judgement; do not wait for this to send.',
  'offline.failed':
    'An item was rejected by the server and everything after it is held back, because later items depend on it. Open the queue to see why.',
  'offline.stopped': 'Sending stopped',
  'offline.failedItem': 'rejected',
  'offline.discard': 'Discard everything waiting',
  'offline.discardConfirm': 'This permanently deletes the captures and findings waiting on this device. ',
  'offline.discardYes': 'Yes, delete them',
  'offline.discardNo': 'Cancel',
  'offline.discardItem': 'Remove this item',
  'offline.discardItemConfirm':
    'This permanently deletes it from this device, with anything waiting that depends on it.',
  'offline.queuedCapture': 'Saved on this device — not yet sent or analysed',
  'offline.willQueue':
    'No connection. This will be saved on this device and sent when you are back online.',
  'foot.title': 'Diabetic foot risk assessment (IWGDF)',
  'foot.intro':
    'Structured examination, not image analysis. Loss of protective sensation, arterial disease, deformity and history are what set the risk category and the screening interval — and none of them is visible in a photograph.',
  'foot.none': 'No foot risk assessment recorded for this case yet.',
  'foot.record': 'Record foot examination',
  'foot.side': 'Foot',
  'foot.lops': 'Loss of protective sensation (10 g monofilament)',
  'foot.pad': 'Peripheral artery disease (pulses / ankle or toe pressures)',
  'foot.deformity': 'Foot deformity',
  'foot.previousUlcer': 'Previous foot ulcer',
  'foot.previousAmputation': 'Previous lower-extremity amputation',
  'foot.esrd': 'End-stage renal disease / dialysis',
  'foot.requiredTest': 'required for stratification',
  'foot.finding.present': 'Present',
  'foot.finding.absent': 'Absent (tested)',
  'foot.finding.not_tested': 'Not tested',
  'foot.willNotStratify':
    'No risk category will be produced, because these required tests are marked as not performed:',
  'foot.save': 'Save assessment',
  'foot.saving': 'Saving…',
  'foot.category': 'IWGDF category',
  'foot.notStratified': 'Not stratified',
  'foot.incompleteTitle': 'No category was produced. An absent test is not a negative test.',
  'foot.nextScreening': 'Next screening',
  'foot.interval': 'Interval',
  'inv.title': 'Investigation results',
  'inv.notInterpreted':
    'STORED, NOT INTERPRETED. QADAM has not read these documents and has produced no finding, grade or opinion from them. They are filed here so the clinician who ordered the investigation sees the result next to the referral that prompted it.',
  'inv.closesLoop':
    'Reading a radiology study needs the whole study, the clinical context, prior imaging and a trained reporter. This platform has none of those, so it files the result rather than pretending to read it.',
  'inv.none': 'No results filed against this case yet.',
  'inv.add': 'File a result',
  'inv.category': 'Category',
  'inv.modality': 'Modality',
  'inv.bodySite': 'Body site',
  'inv.service': 'Reporting service',
  'inv.serviceHint': 'The department or service — not a named individual.',
  'inv.reportText': 'Report text',
  'inv.file': 'Document (PDF, JPEG, PNG, WebP or text)',
  'inv.fileHint':
    'DICOM is not accepted: its headers carry the patient name, date of birth and accession number, which would break the pseudonymity of this record. Export a de-identified PDF or image from the PACS instead.',
  'inv.ack':
    'I confirm identifiers have been removed or covered. Reports and screenshots routinely show the patient name, date of birth and accession number, and this platform stores pseudonymous records only.',
  'inv.save': 'File result',
  'inv.saving': 'Filing…',
  'inv.openFile': 'Open document',
  'lab.panelName': 'Panel name (optional)',
  'lab.age': 'Age',
  'lab.sex': 'Sex',
  'lab.ageHint':
    'Age and sex are used for sex-specific reference ranges and for eGFR and FIB-4. Left blank, they are taken from the patient record; those indices are simply not produced if age is unknown.',
  'lab.addAnalyte': 'Add an analyte',
  'lab.choose': 'Choose…',
  'lab.noRows': 'No analytes added yet. Pick one above.',
  'lab.reference': 'Reference',
  'lab.save': 'Save and interpret',
  'lab.saving': 'Saving…',
  'lab.results': 'Results',
  'lab.analyte': 'Analyte',
  'lab.value': 'Value',
  'lab.flag': 'Flag',
  'lab.asEntered': 'As entered',
  'lab.critical': 'critical',
  'lab.notFlagged': 'not flagged',
  'lab.analytes': 'analytes',
  'lab.flagged': 'flagged',
  'lab.derived': 'Derived indices',
  'lab.unrecognised': 'Stored but not interpreted',
  'lab.addPanel': 'Add laboratory results',
  'lab.needCase': 'Create the patient record above first.',
  'lab.panels': 'Laboratory panels',
  'lab.noPanels': 'No laboratory results attached to this case yet.',
  'lab.attachHint':
    'Results can be attached to any case, so an imaging case that routed to bloods can hold what came back.',
  'emergency.whyStatic': 'Why this page shows nothing about your patient',
  'emergency.moveOnlyIf': 'Move them ONLY if',
  'clinical.title': 'Clinical considerations for the reviewing clinician',
  'clinical.considerations': 'What this pattern is compatible with',
  'clinical.overlapsWith': 'This pattern overlaps with all of these:',
  'clinical.distinguishedBy': 'Distinguished by',
  'clinical.immediateActions': 'Immediate protective steps, pending review',
  'clinical.immediateActionsNote':
    'Protective measures only, to be taken while the referral is arranged. No medication or procedure is recommended, and these do not replace the clinician’s plan.',
  'clinical.askAndCheck': 'Ask and examine — these are not in the result',
  'clinical.askAndCheckNote':
    'These often matter more than the image. Record the answers with the case.',
  'clinical.notAssessable': 'Not assessable from what was supplied',

  'followUp.title': 'Answers the camera cannot give',
  'followUp.intro':
    'These are the findings that decide the case and that no photograph contains. Answer what you actually examined; leave the rest blank.',
  'followUp.rule':
    'Answers can raise the urgency of this case. They never lower it — a measured image flag is not withdrawn because a test was reported as normal.',
  'followUp.notes': 'Clinical notes',
  'followUp.notesHint':
    'Free text. Stored and shown exactly as written, and included in the PDF. It is never parsed, scored, or used as an input to any model.',
  'followUp.notesPlaceholder':
    'History, examination findings, what you have already done, what you are asking the reviewing clinician…',
  'followUp.submit': 'Save and re-assess',
  'followUp.outOfRange': 'Not a possible value. Accepted:',
  'followUp.saving': 'Re-assessing…',
  'followUp.reset': 'Clear answers',
  'followUp.open': 'Answer follow-up questions',
  'followUp.why': 'Why this is asked',
  'followUp.answered': 'answered',
  'followUp.unanswered': 'not answered',
  'followUp.imageGrade': 'From the image',
  'followUp.answerGrade': 'From your answers',
  'followUp.combined': 'Combined grade',
  'followUp.escalated': 'Escalated by your answers',
  'followUp.notEscalated': 'Your answers did not raise the grade.',
  'followUp.triggers': 'What your answers raised',
  'followUp.because': 'Why it matters',
  'followUp.consider': 'Consider',
  'followUp.distinguishedBy': 'Distinguished by',
  'followUp.history': 'Previous follow-up entries',
  'followUp.recordedBy': 'Recorded',
  'followUp.noEntries': 'No follow-up answers have been recorded for this case.',
  'followUp.emptyAnswers':
    'Answer at least one question, or write a note, before saving.',
  'followUp.queued':
    'No connection — your answers are saved on this device and will be sent when you reconnect. The re-assessment runs on the server, so no combined grade is shown yet.',
  'followUp.blank': '—',
  'followUp.opt.yes': 'Yes',
  'followUp.opt.no': 'No',
  'followUp.opt.unknown': 'Not known',
  'followUp.opt.not_tested': 'Not tested',
  'followUp.opt.not_applicable': 'Not applicable',
  'followUp.opt.both_palpable': 'Both palpable',
  'followUp.opt.one_absent': 'One absent',
  'followUp.opt.both_absent': 'Both absent',
  'followUp.opt.intact': 'Intact',
  'followUp.opt.reduced': 'Reduced',
  'followUp.opt.absent': 'Absent',

  'calib.title': 'Colour reference',
  'calib.applied': 'Calibrated against a reference card',
  'calib.notDetected': 'No reference card in this image',
  'calib.unusable': 'Reference card found but not usable',
  'calib.shift': 'Illuminant shift corrected',
  'calib.howTo': 'How to use a reference card',
  'calib.why':
    'Colour in a phone photograph is set more by the light in the room than by the patient. A neutral grey or white card in the frame makes today’s image comparable with last week’s.',

  'delete.title': 'Delete this case',
  'delete.warn':
    'This permanently destroys the images and every assessment derived from them. There is no recycle bin and this cannot be undone.',
  'delete.keeps':
    'The pseudonymous patient record is kept, and so is the audit entry recording that this case was deleted. Neither holds a patient identifier or any clinical content.',
  'delete.button': 'Delete case',
  'delete.confirmPrompt': 'Type DELETE to confirm',
  'delete.confirmWord': 'DELETE',
  'delete.confirm': 'Permanently delete',
  'delete.cancel': 'Cancel',
  'delete.working': 'Deleting…',
  'delete.done': 'Case deleted.',
  'delete.removed': 'Removed',

  'routing.notAssessed': 'Not assessed',
  'routing.stale':
    'This decision may be out of date: it could not be refreshed after the last save. Reload the page.',
  'routing.missing': 'What is missing',
  'routing.basis': 'What this decision rests on',
  'routing.source.iwgdf_risk_category': 'Foot examination (IWGDF risk category)',
  'routing.source.follow_up_answers': 'Clinician follow-up answers',
  'routing.source.laboratory_critical_value': 'Laboratory results',
  'case.photoRecord': 'The photograph — record, not decision',
  'case.photoRecordHint':
    'What the camera measured, kept so the wound can be compared over time. It is not the routing decision above and takes no part in it.',
  'result.role': 'Read as',
  'result.finding': 'Finding',
  'result.dismissed': 'Also measured, and read as not a wound',
  'result.onlyDismissed':
    'Every area measured in this image was read as not a wound. They are listed below.',
  'result.role.artifact': 'not a wound',
  'result.role.uncertain': 'unresolved',
  'result.role.possible_wound': 'possible wound',
  'result.subjectCheck': 'This invalidates every measurement below',
  'result.backdropExcluded': 'Part of the frame was excluded before measuring',
  'result.observationOnly': 'OBSERVED IN THE PHOTOGRAPH — NOT THE ROUTING DECISION',
  'result.imageOnly': 'What the image alone would suggest',
  'result.imageOnlyHint':
    'Shown for completeness only. The case is routed on the examination, the answers and critical laboratory values, not on this.',
  'followUp.imageObserved': 'Photograph observed',
  'followUp.triggered': 'These answers raised a red flag',
  'followUp.noTrigger': 'These answers raised no red flag.',

  'progress.title': 'Is the wound closing?',
  'progress.intro':
    'Area measured in cm² against a card of known size, across visits. Only photographs that carried a size reference are compared — a percentage of the frame changes when the camera moves and the wound does not.',
  'progress.notEnough': 'Not enough calibrated measurements to compare yet.',
  'progress.change': 'Area reduction',
  'progress.absolute': 'Absolute change',
  'progress.over': 'Over',
  'progress.days': 'days',
  'progress.excluded': 'Photographs that could not be compared',

  'labUpload.title': 'Upload the laboratory report',
  'labUpload.storedNotRead':
    'Stored, never read. No value is extracted from this document and no grade comes out of it — the interpretation above works on the numbers you type, with the unit stated. It is filed here so the referral carries its source and a reviewer can check the typed values against the original.',
  'labUpload.choose': 'Choose a PDF or photo',
  'labUpload.service': 'Reporting laboratory (optional)',
  'labUpload.servicePlaceholder': 'e.g. Central Laboratory',
  'labUpload.serviceHint': 'The service, never a named person.',
  'labUpload.ack':
    'I have removed the patient’s name, date of birth and any other identifier from this document. A laboratory printout normally carries them across the top, and this record is pseudonymous.',
  'labUpload.file': 'File the report',
  'labUpload.filing': 'Filing…',
  'labUpload.filed': 'Report filed against this case.',

  'clarify.title': 'Worth asking before anything else',
  'clarify.intro':
    'One or two questions chosen from what this image actually showed. Each names what its answer would settle — the point is an experiment with a result, not advice.',
  'clarify.settles': 'What the answer settles',

  'evidence.title': 'What the photograph shows, and what it cannot',
  'evidence.observed': 'Observed in the image',
  'evidence.observedHint':
    'A description of pixels. None of these is a diagnosis, and none names a disease.',
  'evidence.cannot': 'Not determinable from a photograph',
  'evidence.cannotHint':
    'These require hands, instruments or imaging. Nothing below was assessed, and no result on this page implies otherwise.',
  'evidence.means': 'What this result means',
  'evidence.ceiling': 'Most urgent grade the visual evidence supports',
  'evidence.capped':
    'The measured areas crossed a higher threshold, but the visual evidence did not support it. The grade shown was lowered to what the evidence carries — the reasons are listed in the rationale below.',
  'evidence.limits': 'Why the evidence does not carry more',
  'evidence.appearance.no_significant_visual_abnormality': 'No significant visual abnormality detected',
  'evidence.appearance.potentially_abnormal_appearance': 'Potentially abnormal appearance',
  'evidence.appearance.insufficient_image_quality': 'Insufficient image quality for reliable visual assessment',
  'evidence.params':
    'Configurable research parameters — not clinically validated thresholds',

  // Collapsible summaries — used to hide long detail behind a toggle rather
  // than remove it. The detail is one tap away; nothing is deleted.
  'result.aboutScore': 'About this score',
  'clinical.moreDetail': 'Clinical detail — differentials, what to ask and examine',
  'result.moreLimits': 'More on what a photograph cannot assess',

  'feedback.title': 'Was this right?',
  'feedback.intro':
    'Every real defect this platform has had was found by someone looking at a real photograph — never by its tests. If it got this wrong, saying so here is the most useful thing you can do with it.',
  'feedback.groundTruth': 'What was actually there?',
  'feedback.groundTruthHint':
    'Optional, but it is what turns a complaint into a measurement.',
  'feedback.notePlaceholder': 'Anything that would help — what you saw, what it missed…',
  'feedback.send': 'Send',
  'feedback.sending': 'Sending…',
  'feedback.thanks': 'Recorded. Thank you — this is how the thresholds get fixed.',
  'feedback.previous': 'Previously recorded',

  'result.triage': 'Triage',
  // NOT "Confidence". The number is an uncalibrated distance-from-boundary
  // heuristic, not a probability — there is no clinical calibration behind it,
  // and "confidence 55%" reads as "55% sure", which is a claim this platform
  // cannot make. See app/analysis/evidence.py and _conf() in classical.py.
  'result.confidence': 'Evidence strength (uncalibrated)',
  'result.distance': 'Evidence strength (uncalibrated)',
  'result.evidenceStrengthHint':
    'A heuristic score, not a probability. It reflects how far the measurement sits from a decision threshold, discounted by image quality — it is NOT calibrated against clinical outcomes and must not be read as a percentage chance of anything.',
  'result.scoreAdjustments':
    'This score was reduced because the image did not meet the conditions the measurement depends on:',
  'result.scoreCap': 'Capped',
  'result.scorePenalty': 'Reduced',
  'result.noFlagMeaning':
    'Nothing that needs a flag was measured — that is all this means. It is not a measure of how healthy the foot is, and it does not exclude ischaemia, neuropathy, infection or anything beneath the skin.',
  'result.nextStep': 'Recommended next step',
  'result.routeTo': 'Route to',
  'result.timeframe': 'Timeframe',
  'result.findings': 'Detected surface features',
  'result.noFindings': 'No discrete surface finding was isolated in this image.',
  'result.rationale': 'Basis for this grade',
  'result.quality': 'Image quality',
  'result.limitations': 'Not assessed / limitations',
  'result.overlay': 'Annotated image',
  'result.pdf': 'Download clinician summary (PDF)',
  'result.summary': 'Clinician summary',
  'result.model': 'Model',
  'result.newCase': 'Start another case',
  'result.openCase': 'Open case',
  'result.area': 'Area',
  'result.severity': 'Severity',

  'quality.rejected': 'Image rejected — please re-capture',
  'quality.passed': 'Passed',
  'quality.degraded': 'Degraded',
  'quality.check.resolution': 'Resolution',
  'quality.check.focus': 'Focus',
  'quality.check.exposure': 'Exposure',
  'quality.check.subject_present': 'Subject in frame',
  'quality.measured': 'Measured',
  'quality.threshold': 'Threshold',

  'cases.title': 'Cases',
  'cases.module': 'Module',
  'cases.grade': 'Photo grade',
  'cases.routing': 'Routing',
  'cases.patient': 'Patient reference',
  'cases.created': 'Created',
  'cases.status': 'Status',
  'cases.analyses': 'Analyses',
  'cases.none': 'No cases match these filters.',
  'cases.all': 'All',
  'cases.filter': 'Filter',

  'case.title': 'Case',
  'case.latest': 'Latest analysis',
  'case.history': 'Earlier analyses',
  'case.compare': 'Compare over time',
  'case.compareHint':
    'Side-by-side comparison of the same case. Differences may reflect the condition, the lighting, or the framing — a clinician decides which.',
  'case.noHistory': 'No earlier analysis to compare against yet.',
  'case.back': 'Back to cases',

  'fairness.title': 'Fairness (placeholder)',
  'fairness.group': 'Monk Skin Tone group',
  'fairness.analyses': 'Analyses',
  'fairness.meanConfidence': 'Mean evidence strength (uncalibrated)',
  'fairness.qualityPass': 'Quality pass rate',
  'fairness.coverage': 'Skin tone recorded for',
  'fairness.ofAnalyses': 'of analyses',

  'common.loading': 'Loading…',
  'common.error': 'Something went wrong',
  'common.hint': 'What to do',
  'common.close': 'Close',
  'common.required': 'required',
  'common.notRecorded': 'not recorded',
  'common.intendedUse': 'Intended use',
}

const t = (key: string): string => en[key] ?? key

export function useI18n(): { t: (key: string) => string } {
  return { t }
}
