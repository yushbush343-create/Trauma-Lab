#!/usr/bin/env python3
"""Inject tools/blguns.js (<script id="blGuns">) and tools/blmelee2.js (<script id="blMelee2">) into
app/src/main/assets/index.html. Run from anywhere: python3 tools/build_guns.py. Re-running replaces the old blocks."""
import pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
html = root / 'app/src/main/assets/index.html'
text = html.read_bytes().decode('utf8')
for sid, name in (('blGuns', 'blguns.js'), ('blMelee2', 'blmelee2.js'), ('blMods', 'blmods.js'), ('blPowers', 'blpowers.js'), ('blPowers2', 'blpowers2.js'), ('blAfflictions', 'blafflictions.js'), ('blSignatures', 'blsignatures.js'), ('blCanon', 'blcanon.js'), ('blCanonFx', 'blcanonfx.js')):
    f = root / 'tools' / name
    if not f.exists():
        continue
    src = f.read_text(encoding='utf8')
    if '</script' in src:
        sys.exit(name + ' must not contain a closing script tag')
    block = '<script id="%s">\n' % sid + src.rstrip() + '\n</script>\n'
    pat = re.compile(r'<script id="%s">.*?</script>\r?\n?' % sid, re.S)
    if pat.search(text):
        text = pat.sub(lambda m: block, text, count=1)
    else:
        text = text.rstrip('\r\n') + '\n' + block
    print('injected', len(src), 'bytes of', name)
html.write_bytes(text.encode('utf8'))
