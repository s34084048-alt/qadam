# Build brief: "Qadam English" (قدم)

> Paste everything below this line into Claude. Attach `Qadam-English.zip` (download it from the app: «من» → «نسخه‌ی آفلاین») so you can reuse the existing course content, audio and pronunciation data instead of inventing them.

---

## 0. Your role and the bar

You are a senior product designer and front-end engineer building a **premium, market-ready English-learning web app for Persian-speaking adults** (Iran and the diaspora in the UAE, Europe and Canada: work, migration, IELTS). The product is called **Qadam English** («قدم»; "step").

The bar: a user who has tried the well-known language apps must say within 30 seconds, **"this is different, and it was made for my mind."** Do **not** reproduce the look, mascots, layouts, colour schemes or mechanics of any existing language app. No cartoon owl-style mascot, no lives/hearts, no leagues, no green-button gamification clichés.

Deliver a working, installable app, not a mock-up. Every screen must work end to end.

## 1. Audience and tone

- Adults 18–60, busy, often learning on a phone in short sessions (5–15 minutes).
- UI language: **Persian, right-to-left**, with English content left-to-right inside it. Handle bidi correctly: isolate every English fragment (`<span lang="en" dir="ltr">`), never let punctuation jump sides.
- Feel: **premium and calm**: deep indigo/ink base, one warm accent (coral/orange), generous white space, strong typography, few elements per screen, confident and quiet. Light and dark mode.
- Fonts: Vazirmatn for Persian, Manrope (or similar geometric sans) for English. **Self-host the fonts**; Google Fonts is unreliable from Iran.

## 2. Course structure (keep this exactly)

- Four levels: **A1, A2, B1, B2**, all unlocked from day one. A placement test at onboarding suggests a level, and the learner can also pick one directly.
- 9 units per level (36 units). Each unit is one everyday theme (greetings, family, food, work, travel, health, money, emotions, opinions…), with about 15–25 words and chunks, about 8 sentences and one grammar pattern.
- Reuse the content in the attached zip (`data.js`: 880 items, `English|Persian` format). Keep its format so content can grow without code changes.

## 3. The learning method: the differentiator (build all of it)

Each unit is a guided session of steps that run in order. The learner sees one task per screen, with a progress bar and a "check" button. Feedback slides up from the bottom.

1. **Meet (آشنایی)**: large animated illustration, the English word, the Persian-script pronunciation (section 5), the meaning, and audio. Items come in small batches (chunking, max 7 per batch).
2. **Timed repetition (تکرار با تایمر)**: hands-free loop: play → pause for the learner to repeat aloud → play again, N times (3/5/7), with a visible countdown ring. Speed selectable. Works with the screen locked off as much as the browser allows.
3. **Word builder**: build the word from letter or syllable tiles, guided by the image and the Persian meaning.
4. **Mirror Puzzle (پازل آینه): the signature method, branded «روش ویژه‌ی قدم»**:
   - The Persian sentence appears with its chunks colour-coded by role: subject, verb, object, place, time. **The colours stay identical across the whole course.**
   - The learner rebuilds the English sentence from the same-coloured chunks.
   - Animated lines then connect each Persian chunk to its English twin, **visibly showing the word-order flip** (Persian SOV → English SVO, time/place at the end).
   - The first time, a 10-second animated demo shows «من / قهوه / می‌نوشم» → I / drink / coffee.
   - The goal: after a few units the learner *feels* where the verb goes, without memorising a rule.
5. **Match**: pair English with Persian against a gentle timer; images on the cards.
6. **Listen**: hear audio and pick the right image or meaning. Never show the answer's image in the question.
7. **Speaking partner (گفت‌وگو)**: a short role-play chat with an AI character tied to the unit's scene. Section 7 covers it.

After the session, items enter **spaced repetition**: a Leitner system with 6 boxes and intervals of 1, 2, 4, 8, 16 and 35 days, plus a daily "Review" queue.

Also build:
- A **Repeat Studio** that plays any unit, or "my hard words", as an audio playlist.
- A **Progress** screen: streak, XP, Leitner box chart and a 7-day review forecast.
- **Settings**: voice speed, repeat count, text size for older learners, the Persian-pronunciation toggle, and theme.

## 4. Images: must be animated and high quality (non-negotiable)

- **Every word must have its own image, and no two items in the same unit may share an image** (otherwise matching and listening become ambiguous). The image must match the meaning in context: "cold" in the health unit is a sick person, not a snowflake; "save" in the money unit is a piggy bank, not a disk icon.
- **Images must be animated**, subtly and purposefully: a 1–2 second loop that plays when the card appears, then rests. No constant jitter. Respect `prefers-reduced-motion`.
- Preferred source: **Google Noto Animated Emoji** (Lottie JSON, licence CC BY 4.0, attribution required) rendered with `lottie-web`, or hand-built SVG/CSS animations in one consistent style. Fall back to a high-resolution static 3D emoji (Microsoft Fluent Emoji 3D, MIT) when no animation exists.
- For abstract B1–B2 concepts ("nevertheless", "bias"), build a small **animated scene** (2–3 SVG elements in motion that tell the idea) instead of a lone symbol.
- One visual style across the whole app. Lazy-load images, keep each animation under about 60 KB, and never block the first paint.
- Do **not** use copyrighted characters or images scraped from the web. Include a `LICENSES` file listing every asset source.

## 5. Pronunciation: must be excellent (non-negotiable)

**Audio**
- Use **pre-recorded, natural neural audio files**, never the browser's built-in speech as the main voice (it is silent or robotic on many phones and inside embedded viewers). Reuse the audio in the attached zip (`audio/*.mp3` + `audio/map.js`), or regenerate it with a **commercially licensed** neural TTS (Azure Neural TTS, Google Cloud TTS or ElevenLabs), keeping the same map format. The browser voice is only a last-resort fallback.
- American English, one consistent speaker for the course content. Natural pace about 140 words per minute, which is slower than native speed but still natural.
- **Four speeds, each a separate recording rather than a slowed-down clip**: natural (≈140 wpm), slow (≈110), slower (≈85), and **word-by-word** (each word separated by a pause, so the learner hears word boundaries; this is the biggest listening problem for Persian speakers).
- Audio must start within 150 ms of a tap: preload the unit's audio sprite, and use Range requests or seeking for sprites. It must play on iPhone in silent mode (media playback, not system sound).

**Persian-script pronunciation (آوانویسی فارسی)**
- Under every English word and sentence, show its pronunciation in Persian letters, generated from the same phonemes as the audio (see `pron.js` in the zip).
- **Bold and underline the stressed syllable** (Persian speakers tend to stress the last syllable).
- **Colour the sounds Persian does not have** (th /θ ð/, w, and the vowel contrasts ship/sheep and cat/cut) in the accent colour, with a tooltip saying «این صدا در فارسی نیست؛ به صدای اصلی گوش کن».
- A toggle in settings. Suggest fading it out after A1, so learners do not lock in a Persian accent.

## 6. Onboarding (under 60 seconds)

Welcome → goal (work, migration, travel, IELTS, general) → daily minutes → either a placement test (about 12 adaptive questions) or a direct pick of A1, A2, B1 or B2 → first lesson. No sign-up wall before value.

## 7. Speaking partner (AI)

- A server function (Netlify Functions or similar) calls the Claude API. **Never put the API key in the browser.** Scenarios live on the server.
- Each reply returns structured JSON: `{reply, reply_fa, fix:{needed, wrong, right, note_fa}, suggestions[], done}`.
- The character stays strictly within the unit's level grammar (A1 means present simple, be, can, there is/are; no perfect tenses).
- Corrections appear as a small card **in natural Persian**, explaining the specific Persian-to-English interference: for example «در انگلیسی بعد از I حتماً فعل لازم است».
- Text input always works. Microphone input is a bonus and must fail gracefully, because browser speech recognition may not work in Iran.
- Limits: 280 characters per message, about 12 turns per conversation, and a daily cap per user to control cost.
- When there is no server (offline or file mode), a scripted demo still works.

## 8. Technical requirements

- An installable **PWA**: manifest, icons and a service worker. Works offline after the first visit; audio is cached per unit after it is first played.
- Plain, fast front end: either vanilla JS or a light framework. First load under 300 KB before media. Lighthouse above 90.
- Progress is stored locally (localStorage or IndexedDB), with an export/import button. Design the data layer so a sync backend (for example Supabase) can be added later.
- Mobile-first (360–430 px) and equally polished on desktop: a side navigation on desktop, a bottom tab bar on mobile. Keep 64 px of clearance at the bottom for hosting badges, safe areas and the home indicator.
- Accessibility: full keyboard control in every exercise, visible focus, 4.5:1 contrast, screen-reader labels in Persian, and reduced-motion support.
- No external requests at runtime except the AI function. Everything else is bundled.

## 9. Quality gate: test before you say it is done

1. Run the whole path in a real browser at 390 px and at 1280 px: onboarding → every step of one unit → review → repeat studio → progress → settings.
2. Report: zero console errors, zero broken images, zero 404s, and every one of the 880 items has audio, an image and a pronunciation.
3. Verify that each speed button plays its own recording from the correct offset.
4. Screenshot each screen and check it against section 1 (premium, calm, RTL correct, nothing clipped, nothing overlapping).
5. List anything you could not verify, such as how the audio sounds to a human ear, instead of claiming it.

## 10. What not to do

- Don't copy any existing language app's visuals, mascots or flows.
- Don't use the browser's text-to-speech as the main voice.
- Don't use static, clip-art or mismatched images, or the same image for two words in one unit.
- Don't lock levels.
- Don't use English-only UI text, or let RTL/LTR text jumble.
- Don't use assets without a clear commercial licence.
