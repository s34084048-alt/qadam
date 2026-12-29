#!/bin/sh
# Builds site/ for Netlify and Vercel: the app plus the offline zip.
set -e
cd "$(dirname "$0")/.."
sh ./tools/package.sh
rm -rf site && mkdir site
cp -r index.html app.js data.js rules.js icons.js mirror.js bot.js pron.js styles.css sw.js manifest.webmanifest icons fonts site/
# audio: only the per-clip files (the unit sprites are build inputs for tools/split_audio.py)
mkdir -p site/audio && cp -r audio/c audio/map.js audio/packs.js audio/misc.mp3 site/audio/ && mkdir -p site/audio/p && cp audio/p/*.bin site/audio/p/
# the pattern course (its own small app, shares fonts/)
mkdir -p site/pattern && (cd pattern && cp -r index.html app.js data.js slips.js speech.js words.js lookup.js check.js memory.js book-data.js book.js book.css book why.js why-data.js profile.js say-data.js say.js say study-data.js study.js study real-data.js real.js real photo units.js place.js structures.js listening-data.js listening.js library.js library talks-data.js talk.js talks grammar styles.css sw.js manifest.webmanifest icon.svg icon-192.png icon-512.png img audio ../site/pattern/)
cp dist/Qadam-English.zip site/
echo built site/
