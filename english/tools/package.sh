#!/bin/sh
# Builds dist/Qadam-English.zip: the whole app for offline use (open index.html in a browser).
set -e
cd "$(dirname "$0")/.."
OUT=dist/Qadam-English
rm -rf dist && mkdir -p "$OUT"
cp -r index.html app.js data.js icons.js mirror.js bot.js pron.js styles.css sw.js manifest.webmanifest icons fonts "$OUT/"
# audio: only the per-clip files (the unit sprites are build inputs for tools/split_audio.py)
mkdir -p "$OUT"/audio && cp -r audio/c audio/map.js audio/misc.mp3 "$OUT"/audio/
cp tools/readme-fa.txt "$OUT/راهنما.txt"
cat > "$OUT/LICENSES.txt" <<'TXT'
Qadam English
Icons: Lucide (ISC License), lucide.dev.
Fonts: Vazirmatn and Manrope (SIL Open Font License 1.1, see fonts/OFL-*.txt).
Voice: Kokoro-82M, voice af_heart (Apache License 2.0).
TXT
# Vercel's build image may lack zip; fall back to Python's zipfile.
if command -v zip >/dev/null 2>&1; then (cd dist && zip -qr -X Qadam-English.zip Qadam-English)
else (cd dist && python3 -c "import shutil; shutil.make_archive('Qadam-English', 'zip', '.', 'Qadam-English')"); fi
ls -la dist/Qadam-English.zip
