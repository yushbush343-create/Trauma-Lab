// Items from scratch: a mod item may leave out `base`. It gets a neutral stand-in so every registrar works,
// and its own sprite / sound / numbers (f.*) override the look, sound and stats.
(function () {
  const DEF = { firearm: 'pistol', melee: 'knife', prop: 'crate', drug: 'painkiller', ammo: 'fmj', condition: null, outfit: null, scene: null };
  const orig = ModAPI.registerItem;
  ModAPI.registerItem = function (e) {
    if (e && !e.base && DEF[e.type]) e = Object.assign({}, e, { base: DEF[e.type], scratch: true });
    return orig.call(ModAPI, e);
  };
  window.BL_MODS = { DEF };
})();
// Phones: a finger lifted over a button (not the canvas) never reached endPointer, leaving a ghost touch that read as a pinch.
['pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, e => { try { if (e.target === cv) return; PTRS.delete(e.pointerId); if (PTRS.size < 2) pinch = null; } catch (x) {} }, true));
// What's new pop-up, shown once per update.
(function () {
  const V = 'bl.whatsnew', ID = '2026-12-05';
  try { if (localStorage.getItem(V) === ID) return; } catch (e) {}
  const T = [
    ['Mods', ['Mods can change anything. JS mods are marked CODE and stay off until you allow each one in the Mods menu.', 'A whole .html page can be a mod: press Play in the Mods menu to open it in a sealed frame that cannot touch your saves.', 'Items from scratch: a mod gun, blade, prop or drug no longer needs a base item. Give it your own picture, sound and numbers.']],
    ['Fixes', ['Fast pinch can no longer slam the zoom.', 'Phones: no ghost touch after lifting a finger over a button.', 'Nothing can fling a body faster than 40 m/s.', 'Effects no longer stay stuck on the dummy after Reset.']]
  ];
  const go = () => {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:16px';
    const b = document.createElement('div');
    b.style.cssText = 'max-width:460px;max-height:85vh;overflow:auto;background:#12171b;color:#e7ecef;border:1px solid #2a3239;border-radius:12px;padding:16px;font:14px/1.4 sans-serif';
    b.innerHTML = '<h2 style="margin:0 0 8px;font-size:18px">What’s new</h2>' + T.map(s => '<h3 style="margin:12px 0 4px;font-size:14px;color:#ffb347">' + s[0] + '</h3><ul style="margin:0;padding-left:18px">' + s[1].map(x => '<li>' + x + '</li>').join('') + '</ul>').join('') + '<button style="margin-top:14px;width:100%;padding:10px;border-radius:8px;border:1px solid #2a3239;background:#181d22;color:#e7ecef">OK</button>';
    b.querySelector('button').onclick = () => { try { localStorage.setItem(V, ID); } catch (e) {} d.remove(); };
    d.appendChild(b); document.body.appendChild(d);
  };
  setTimeout(go, 1500);
})();
// Brain matters: a brain taken out kills at once; with both lungs out he stops breathing.
(function () {
  const dm = drawMelee; let bad = 0;
  drawMelee = function () {
    const r = dm.apply(this, arguments);
    try {
      if (!V.dead && bad < 3) {
        if (ORG.brain.out && SEG.head.connected) { const g = OPT.god; OPT.god = false; die('brain removed'); OPT.god = g; }
        else if (ORG.lungL.out && ORG.lungR.out) V.resp = 0;
        if (V.eyesOut || ORG.eye.out) V.vision = 0;
      }
    } catch (e) { bad++; }
    return r;
  };
})();
// English log: say she/her for a female subject.
(function () {
  const M = { he: 'she', He: 'She', his: 'her', His: 'Her', him: 'her', Him: 'Her', himself: 'herself', Himself: 'Herself' };
  const el = emitLog;
  emitLog = function (e, i) {
    if (FEMALE && LNG === 'en' && typeof e === 'string') e = e.replace(/\b(he|He|his|His|him|Him|himself|Himself)\b/g, w => M[w]);
    return el.call(this, e, i);
  };
})();
