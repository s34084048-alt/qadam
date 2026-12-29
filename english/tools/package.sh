#!/bin/sh
# Builds dist/Qadam-English.zip: the whole app for offline use (open index.html in a browser).
set -e
cd "$(dirname "$0")/.."
OUT=dist/Qadam-English
rm -rf dist && mkdir -p "$OUT"
cp -r index.html app.js data.js rules.js icons.js mirror.js bot.js pron.js styles.css sw.js manifest.webmanifest icons fonts "$OUT/"
# the book of rules is shared with the pattern course (read aloud by the computer's own voice here)
mkdir -p "$OUT"/pattern && cp pattern/book-data.js pattern/book.js pattern/book.css pattern/why.js pattern/why-data.js pattern/profile.js pattern/slips.js "$OUT"/pattern/
mkdir -p "$OUT"/pattern/img && for f in 1f9d1 1f981 1f43c 1f989 1f42c 1f431 1f438 1f984 1f680 1f33b 1f3af 1f4da; do cp pattern/img/$f.svg "$OUT"/pattern/img/; done
# audio: only the per-clip files (the unit sprites are build inputs for tools/split_audio.py)
mkdir -p "$OUT"/audio && cp -r audio/c audio/map.js audio/packs.js audio/misc.mp3 "$OUT"/audio/
# opened as a file the app cannot read the packs: their clips one by one
PYTHONDONTWRITEBYTECODE=1 python3 tools/build_audio_packs.py unpack "$OUT"/audio/p
cp tools/readme-fa.txt "$OUT/راهنما.txt"
cat > "$OUT/LICENSES.txt" <<'TXT'
Qadam English
Icons: Lucide (ISC License), lucide.dev.
Fonts: Vazirmatn and Manrope (SIL Open Font License 1.1, see fonts/OFL-*.txt).
Voice: Kokoro-82M, voices af_heart and am_michael (Apache License 2.0).
TXT
# Vercel's build image may lack zip; fall back to Python's zipfile.
if command -v zip >/dev/null 2>&1; then (cd dist && zip -qr -X Qadam-English.zip Qadam-English)
else (cd dist && python3 -c "import shutil; shutil.make_archive('Qadam-English', 'zip', '.', 'Qadam-English')"); fi
ls -la dist/Qadam-English.zip
