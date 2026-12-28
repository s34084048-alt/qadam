"""Copies the web app into the Android project and shrinks its sound (MP3 64k -> Opus 24k), so that every lesson
fits inside the app and works without internet. File names stay the same; the app serves them as audio/ogg.
Usage: python3 tools/build_assets.py <folder of vosk-model-small-en-us-0.15>
(needs ffmpeg with libopus; finished files are not made again. The model, Apache 2.0: https://alphacephei.com/vosk/models)"""
import os, shutil, struct, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.dirname(HERE)
MODEL = os.path.join(HERE, 'app/src/main/assets/model-en-small-0.15')
if not os.path.isdir(MODEL):
    if len(sys.argv) < 2 or not os.path.isfile(os.path.join(sys.argv[1], 'am/final.mdl')): sys.exit(__doc__)
    shutil.copytree(sys.argv[1], MODEL)
OUT = os.path.join(HERE, 'app/src/main/assets/www')
SKIP = {'tools', 'README.md', '__pycache__', 'sw.js', 'manifest.webmanifest', 'SOURCES.md'}

def opus(b):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'pipe:0', '-map_metadata', '-1', '-c:a', 'libopus', '-b:a', '24k',
                        '-application', 'voip', '-threads', '1', '-f', 'ogg', 'pipe:1'], input=b, capture_output=True)
    if p.returncode or len(p.stdout) < 200: raise RuntimeError(p.stderr.decode()[:300])
    return p.stdout

def unpack(b):  # a pack: the sizes (uint32), then the clips; the first clip starts with an ID3 tag or an MP3 frame
    for n in range(1, 65):
        z = struct.unpack('<%dI' % n, b[:4 * n])
        if 4 * n + sum(z) == len(b): return [b[4 * n + sum(z[:i]):4 * n + sum(z[:i + 1])] for i in range(n)]
    raise RuntimeError('unknown pack')

# In the app there is no browser and no address bar.
WORDS = [('مرورگر داخل این برنامه به میکروفون دسترسی ندارد. همین صفحه را در Chrome یا Safari باز کن.', 'برنامه به میکروفون دسترسی ندارد.'),
         ('روی قفل کنار آدرس بزن، میکروفون را روشن کن و صفحه را دوباره باز کن.', 'تنظیمات گوشی، برنامه‌ها، قدم الگو، مجوزها: میکروفون را روشن کن.'),
         ('قفل کنار آدرس، بعد Microphone، بعد Allow', 'تنظیمات گوشی، برنامه‌ها، قدم الگو، مجوزها، میکروفون'),
         ('از قفل کنار آدرس روشنش کن', 'از تنظیمات گوشی، مجوزهای برنامه، روشنش کن'),
         (' در Chrome یا Safari میکروفون هم کار می‌کند.', ''), (' لینک را در Chrome یا Safari باز کن.', ' برنامه را ببند و دوباره باز کن.'),
         ('مرورگر (گوگل یا اپل)', 'گوشی (معمولاً گوگل)'), ('سرویس مرورگر', 'سرویس گفتار گوشی'), ('مرورگر', 'گوشی')]
def for_app(name, t):
    if name == 'index.html':
        t = t.replace('<script src="data.js">', '<script src="native.js"></script>\n<script src="data.js">', 1).replace('<link rel="manifest" href="manifest.webmanifest">\n', '')
        assert 'native.js' in t
    for a, b in WORDS: t = t.replace(a, b)
    return t

def one(job):
    src, dst = job
    if os.path.exists(dst) and os.path.getmtime(dst) >= max(os.path.getmtime(src), ME if src.endswith(('.js', '.html')) else 0): return
    b = open(src, 'rb').read()
    if src.endswith('.mp3'): b = opus(b)
    elif src.endswith('.bin'):
        c = [opus(x) if x else b'' for x in unpack(b)]; b = struct.pack('<%dI' % len(c), *map(len, c)) + b''.join(c)
    elif os.path.dirname(src).endswith('/pattern') and src.endswith(('.js', '.html')): b = for_app(os.path.basename(src), b.decode()).encode()
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    open(dst + '.part', 'wb').write(b); os.replace(dst + '.part', dst)

jobs = []
for top in ('pattern', 'fonts'):
    for d, dirs, files in os.walk(os.path.join(WEB, top)):
        dirs[:] = [x for x in dirs if x not in SKIP]
        jobs += [(os.path.join(d, f), os.path.join(OUT, os.path.relpath(os.path.join(d, f), WEB))) for f in files if f not in SKIP]
jobs.append((os.path.join(HERE, 'web/native.js'), os.path.join(OUT, 'pattern/native.js')))
ME = os.path.getmtime(os.path.abspath(__file__))
with ThreadPoolExecutor(4) as ex:
    for i, _ in enumerate(ex.map(one, jobs), 1):
        if i % 1000 == 0: print(i, len(jobs), flush=True)
want = {d for _, d in jobs}
for d, _, files in os.walk(OUT):
    for f in files:
        if os.path.join(d, f) not in want: os.remove(os.path.join(d, f))
print('done', len(jobs), round(sum(os.path.getsize(d) for d in want) / 1e6), 'MB')
