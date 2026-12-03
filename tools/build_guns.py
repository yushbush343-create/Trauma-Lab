#!/usr/bin/env python3
"""Inject tools/blguns.js into app/src/main/assets/index.html as <script id="blGuns">.
Run from anywhere: python3 tools/build_guns.py. Re-running replaces the old block."""
import pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
html = root / 'app/src/main/assets/index.html'
src = (root / 'tools/blguns.js').read_text(encoding='utf8')
text = html.read_bytes().decode('utf8')
block = '<script id="blGuns">\n' + src.rstrip() + '\n</script>\n'
if '</script' in src:
    sys.exit('blguns.js must not contain a closing script tag')
pat = re.compile(r'<script id="blGuns">.*?</script>\r?\n?', re.S)
if pat.search(text):
    text = pat.sub(lambda m: block, text, count=1)
else:
    text = text.rstrip('\r\n') + '\n' + block
html.write_bytes(text.encode('utf8'))
print('injected', len(src), 'bytes into', html)
