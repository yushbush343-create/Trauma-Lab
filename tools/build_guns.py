#!/usr/bin/env python3
"""Inject every tools/bl*.js listed below, each as its own <script id="...">, into
app/src/main/assets/index.html. Run from anywhere: python3 tools/build_guns.py. Re-running replaces the old blocks."""
import pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
html = root / 'app/src/main/assets/index.html'
text = html.read_bytes().decode('utf8')
for sid, name in (('blGuns', 'blguns.js'), ('blMelee2', 'blmelee2.js'), ('blMods', 'blmods.js'), ('blPowers', 'blpowers.js'), ('blPowers2', 'blpowers2.js'), ('blAfflictions', 'blafflictions.js'), ('blSignatures', 'blsignatures.js'), ('blCanon', 'blcanon.js'), ('blCanonFx', 'blcanonfx.js'), ('blFusion', 'blfusion.js'), ('blFiction', 'blfiction.js'), ('blBench', 'blbench.js')):
    f = root / 'tools' / name
    if sid in ("blFusion","blFiction") and not f.exists():
        sys.exit("Missing power renderer")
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
# Elementals reuses the native Powers submenu. Patch the shipped menu implementation
# without reclassifying tools or changing game permissions. Fail loudly if the base UI changes.
elemental_patches = [
  [
    "const _0x501c8e=new Set(_0x464f96",
    "if(window.BL_ELEMENTALS?.isTab(_0x1069dd,SECNOW[_0x1069dd])){_0x464f96=window.BL_ELEMENTALS.collect(TOOL);return;}const _0x501c8e=new Set(_0x464f96"
  ],
  [
    "_0x584ad9=>_0x367d81(_0x584ad9)<0x9&&",
    "_0x584ad9=>(!window.BL_ELEMENTALS?.isTab(_0x1069dd,SECNOW[_0x1069dd])||window.BL_ELEMENTALS.contains(_0x584ad9))&&_0x367d81(_0x584ad9)<0x9&&"
  ],
  [
    "_0x25073a=_0xa7ce10[_0x47d472(0x54e)](_0x597664[_0x47d472(0x242)]);",
    "_0x25073a=_0xa7ce10[_0x47d472(0x54e)](_0x597664[_0x47d472(0x242)])&&(!window.BL_ELEMENTALS?.isTab(_0x1069dd,SECNOW[_0x1069dd])||window.BL_ELEMENTALS.contains(_0x597664));"
  ],
  [
    "_0xaa0796[_0x47d472(0x54e)](TOOL[tool][_0x47d472(0x242)])&&_0x3a03ae!==SECNOW[_0x1069dd]",
    "_0xaa0796[_0x47d472(0x54e)](TOOL[tool][_0x47d472(0x242)])&&(!window.BL_ELEMENTALS?.isTab(_0x1069dd,_0x3a03ae)||window.BL_ELEMENTALS.contains(TOOL[tool]))&&_0x3a03ae!==SECNOW[_0x1069dd]"
  ],
  [
    "_0x22ac6f[_0x47d472(0x54e)](TOOL[tool]['cat'])&&_0x3d5782!==SECNOW[_0x1069dd]",
    "_0x22ac6f[_0x47d472(0x54e)](TOOL[tool]['cat'])&&(!window.BL_ELEMENTALS?.isTab(_0x1069dd,_0x3d5782)||window.BL_ELEMENTALS.contains(TOOL[tool]))&&_0x3d5782!==SECNOW[_0x1069dd]"
  ]
]
# Migrate already-generated copies as well as pristine checkouts.
def section_filter(block):
    for arg, section in [('_0x584ad9','SECNOW[_0x1069dd]'), ('_0x597664','SECNOW[_0x1069dd]'),
                         ('TOOL[tool]', '_0x3a03ae'), ('TOOL[tool]', '_0x3d5782')]:
        if section in block:
            block = block.replace('window.BL_ELEMENTALS.contains('+arg+')',
                                  'window.BL_ELEMENTALS.contains('+arg+','+section+')')
    return block.replace('window.BL_ELEMENTALS.collect(TOOL)', 'window.BL_ELEMENTALS.collect(TOOL,SECNOW[_0x1069dd])')

for old, previous in elemental_patches:
    new = section_filter(previous)
    if previous in text and previous != new:
        text = text.replace(previous, new, 1)
    if new in text:
        if text.count(new) != 1:
            sys.exit('Duplicate Elementals menu patch')
        continue
    if text.count(old) != 1:
        sys.exit('Elementals menu anchor changed: ' + old[:80])
    text = text.replace(old, new, 1)

# Power particle optimization: independent native Options switch, default off.
# The native save/reset machinery handles the new option like other booleans.
particle_option_patches = [
    ("const OPT_DEF={renderer:", "const OPT_DEF={powerParticleOpt:false,renderer:"),
    ("['Display'],['quality','Quality',", "['Display'],['powerParticleOpt','Power particle optimization','Optional: limit shared cosmetic power particles to 300. Off preserves original effects. No change to damage or physics.'],['quality','Quality',"),
    ("function applyOpt(_0x284556){const _0x8bcdbc=", "function applyOpt(_0x284556){if(_0x284556==='powerParticleOpt'){saveOpt();return;}const _0x8bcdbc="),
]
for old, new in particle_option_patches:
    if new in text:
        if text.count(new) != 1:
            sys.exit('Duplicate power particle option patch')
        continue
    if text.count(old) != 1:
        sys.exit('Power particle option anchor changed: ' + old[:80])
    text = text.replace(old, new, 1)
html.write_bytes(text.encode('utf8'))
