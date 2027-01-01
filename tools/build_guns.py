#!/usr/bin/env python3
"""Inject every tools/bl*.js listed below, each as its own <script id="...">, into
app/src/main/assets/index.html. Run from anywhere: python3 tools/build_guns.py. Re-running replaces the old blocks."""
import pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
html = root / 'app/src/main/assets/index.html'
text = html.read_bytes().decode('utf8')
for sid, name in (('blGuns', 'blguns.js'), ('blMelee2', 'blmelee2.js'), ('blMods', 'blmods.js'), ('blPowers', 'blpowers.js'), ('blPowers2', 'blpowers2.js'), ('blAfflictions', 'blafflictions.js'), ('blSignatures', 'blsignatures.js'), ('blCanon', 'blcanon.js'), ('blCanonFx', 'blcanonfx.js'), ('blFusion', 'blfusion.js'), ('blFiction', 'blfiction.js'), ('blBench', 'blbench.js'), ('blReact', 'blreact.js'), ('blQuick', 'blquick.js'), ('blFx', 'blfx.js'), ('blRoom', 'blroom.js'), ('blTraps', 'bltraps.js'), ('blSave', 'blsave.js'), ('blItems', 'blitems.js'), ('blSyr', 'blsyr.js'), ('blSurg', 'blsurg.js')):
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

# Small hooks in the game's own code for the overhaul systems. Each must match exactly once.
overhaul_patches = [
    # Two things that cannot move touching each other, or one sunk into the floor, divided by zero mass: NaN places, and then
    # everything that touched them. That was the crash with ten big props packed tight.
    ("for(const o of PROPS){let e=!1;for(const n of o.C){const a=propPt(o,n);if(a.y+n[2]>0){",
     "for(const o of PROPS){let e=!1;if(!o.fixed)for(const n of o.C){const a=propPt(o,n);if(a.y+n[2]>0){"),
    ("const o=PROPS[t],e=PROPS[n];if(!(Math.hypot(o.x-e.x,o.y-e.y)>o.R+e.R))",
     "const o=PROPS[t],e=PROPS[n];if(!(!o.im&&!e.im||Math.hypot(o.x-e.x,o.y-e.y)>o.R+e.R))"),
    # Weapon pictures are painted when somebody first looks at them, not all 240 at the start (that was half the start time).
    # The box only needs the parts list, so the menu knows the size before there is a picture.
    ("function modBlit(e,t,o,n,a,s){",
     "function modLazy(e,t,o){let n=1.5;for(const e of t.parts)n=Math.max(n,Math.abs(e[2])+e[3]+1);n=Math.max(n,t.ext||0),t.box=[-3,-n,t.L+6,2*n];const a=()=>t.cv||(t.cv=o(t)),s=(t,o)=>Object.defineProperty(t,e,{configurable:!0,enumerable:!0,get(){const n=o();return Object.defineProperty(t,e,{configurable:!0,enumerable:!0,writable:!0,value:n}),n}});s(MODX.img,a),s(MODX.url,()=>{const e=a(),t=Math.min(1,480/e.width),o=document.createElement(\"canvas\");o.width=Math.ceil(e.width*t),o.height=Math.ceil(e.height*t);const n=o.getContext(\"2d\");return n.imageSmoothingQuality=\"high\",n.drawImage(e,0,0,o.width,o.height),o.toDataURL()})}function modBlit(e,t,o,n,a,s){"),
    ("continue; // already registered\n      if (!w.cv) w.cv = sprite(w);\n", "continue; // already registered, its picture comes later\n"),
    ("      MODX.img[id] = w.cv;\n      try { MODX.url[id] = w.cv.toDataURL(); } catch (_) {}\n", "      modLazy(id, w, sprite);\n"),
    # aware(): powers and traps report to BL_SENSE, next to the guns, blades and grenades he already senses
    ("const c=null==V.thx?o>0?-1:1:Math.sign(o-V.thx)||1;",
     "{const z=window.BL_SENSE&&BL_SENSE(o,e,t);z&&(r=r||!!z.in,s=s||!!z.blast,i=i||!!z.near)}const c=null==V.thx?V.fleeD=V.fleeD&&T-(V.hurtT??-9)<9?V.fleeD:o>0?-1:1:Math.sign(o-V.thx)||1;"),
    # ^ also the "stab twitch": with no known threat he ran for the far wall, and the far wall flipped every time he
    #   crossed the middle of the room, so he shuttled back and forth. Now he keeps the way he first picked.
    # a blade bitten deep into bone held harder (up to 750) than the hand could ever pull (700)
    ("const c=Math.min(700,40*(l-3)),i=a/l,d=r/l;", "const c=Math.min(1100,40*(l-3)),i=a/l,d=r/l;"),
    # gfxFrame(): one place where powers and chain reactions add lights, and no more strobe on rapid fire
    ("let s=0;for(const t of f.values()){const o=.82+", "window.BL_GFX&&BL_GFX(l,gfxGet,gfxSize);let s=0;for(const t of f.values()){const o=.82+"),
    ("210,16760944,.75*o)", "210,16760944,(window.BL_STROBE?BL_STROBE(t):1)*.75*o)"),
]
for old, new in overhaul_patches:
    if text.count(new) == 1:
        continue
    if text.count(old) != 1:
        sys.exit('Overhaul anchor changed: ' + old[:80])
    text = text.replace(old, new, 1)
# The game looks its words up in packed tables. The lookup is meant to remember each word, but every module keeps a link to
# the first version of it, which forgets, so each word was unpacked again on every use: 60% of a snapshot, and a part of
# every frame. This gives those links a memory.
memo = 'const blMemo=f=>{const c=[];return n=>{const v=c[n];return v===void 0?c[n]=f(n):v}};'
if memo not in text:
    first = re.search(r'const (_\w+x_0x[0-9a-f]+)=(_\w+x_0x[0-9a-f]+);\(function\(', text)
    text, n = re.subn(r'const (_(\w+)x_0x[0-9a-f]+)=(_\2x_0x[0-9a-f]+);', r'const \1=blMemo(\3);', text)
    if n < 30:
        sys.exit('Word table anchor changed: %d' % n)
    i = text.rfind('<script>', 0, first.start()) + len('<script>')
    text = text[:i] + memo + text[i:]
html.write_bytes(text.encode('utf8'))
