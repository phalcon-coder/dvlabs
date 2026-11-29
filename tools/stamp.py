#!/usr/bin/env python3
"""Cache-busting stamp. Run before every deploy:  python3 tools/stamp.py

For every local css/js/image/font reference in the site's HTML files it sets ?v=<hash of that file's content>.
Unchanged file = same URL (stays cached). Changed file = new URL (fetched fresh). No more manual ?v=3 bumps.
"""
import hashlib, os, re, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXT = r'(?:css|js|png|jpg|jpeg|gif|webp|svg|ico)'
pat = re.compile(r'''((?:src|href)=["'])((?!https?:|//|data:|mailto:|#)[^"'?#]+\.%s)(?:\?v=[0-9a-f]+)?(["'])''' % EXT, re.I)
changed = 0
for page in glob.glob(os.path.join(ROOT, '**', '*.html'), recursive=True):
    base = os.path.dirname(page)
    src = open(page, encoding='utf-8').read()
    def fix(m):
        path = os.path.normpath(os.path.join(ROOT if m.group(2).startswith('/') else base, m.group(2).lstrip('/')))
        if not os.path.isfile(path): return m.group(0)
        h = hashlib.sha1(open(path, 'rb').read()).hexdigest()[:8]
        return '%s%s?v=%s%s' % (m.group(1), m.group(2), h, m.group(3))
    out = pat.sub(fix, src)
    if out != src:
        open(page, 'w', encoding='utf-8').write(out); changed += 1; print('stamped', os.path.relpath(page, ROOT))
print('done,', changed, 'file(s) updated')
