#!/bin/sh
# Builds site/ for Netlify and Vercel: the app plus the offline zip.
set -e
cd "$(dirname "$0")/.."
sh ./tools/package.sh
rm -rf site && mkdir site
cp -r index.html app.js data.js images.js mirror.js bot.js pron.js styles.css sw.js manifest.webmanifest icons img audio fonts site/
cp dist/Qadam-English.zip site/
echo built site/
