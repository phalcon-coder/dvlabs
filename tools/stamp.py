#!/usr/bin/env python3
import hashlib, os, re, glob, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXT = r'(?:css|js|png|jpg|jpeg|gif|webp|svg|ico)'
pat = re.compile(r'''((?:src|href)=["'])((?!https?:|//|data:|mailto:|#)[^"'?#]+\.%s)(?:\?v=[0-9a-f]+)?(["'])''' % EXT, re.I)
meta = re.compile(r'\s*<meta name="dvl-build" content="[0-9a-f]*">')
SKIP = {'.git', 'node_modules', '.netlify'}

def h(path, n=8):
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:n]

pages = [p for p in glob.glob(os.path.join(ROOT, '**', '*.html'), recursive=True)
         if not any(part in SKIP for part in p.split(os.sep))]

for page in pages:
    base = os.path.dirname(page)
    src = open(page, encoding='utf-8').read()
    def fix(m):
        path = os.path.normpath(os.path.join(ROOT if m.group(2).startswith('/') else base, m.group(2).lstrip('/')))
        if not os.path.isfile(path): return m.group(0)
        return '%s%s?v=%s%s' % (m.group(1), m.group(2), h(path), m.group(3))
    out = pat.sub(fix, src)
    if out != src:
        open(page, 'w', encoding='utf-8').write(out); print('stamped', os.path.relpath(page, ROOT))

d = hashlib.sha1()
for dirpath, dirs, files in os.walk(ROOT):
    dirs[:] = sorted(x for x in dirs if x not in SKIP)
    for f in sorted(files):
        p = os.path.join(dirpath, f)
        if f == 'version.json': continue
        data = open(p, 'rb').read()
        if f.endswith('.html'): data = meta.sub('', data.decode('utf-8')).encode('utf-8')
        d.update(os.path.relpath(p, ROOT).encode() + b'\0' + data)
build = d.hexdigest()[:12]
for page in pages:
    src = open(page, encoding='utf-8').read()
    out = meta.sub('', src).replace('</head>', '<meta name="dvl-build" content="%s">\n</head>' % build, 1)
    if out != src: open(page, 'w', encoding='utf-8').write(out)
json.dump({'build': build}, open(os.path.join(ROOT, 'version.json'), 'w'))
print('build', build)
