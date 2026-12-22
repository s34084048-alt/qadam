#!/bin/sh
# Builds site/ for Netlify and Vercel: the app plus the offline zip.
set -e
cd "$(dirname "$0")/.."
sh ./tools/package.sh
rm -rf site && mkdir site
cp -r index.html app.js data.js icons.js mirror.js bot.js pron.js styles.css sw.js manifest.webmanifest icons fonts site/
# audio: only the per-clip files (the unit sprites are build inputs for tools/split_audio.py)
mkdir -p site/audio && cp -r audio/c audio/map.js audio/misc.mp3 site/audio/
cp dist/Qadam-English.zip site/
echo built site/
