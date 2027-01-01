// Scenes: six save slots and undo. The game's own multiplayer snapshot packs the world; this adds what it leaves out
// (point velocities, typed arrays, joints, the floor) so a loaded scene carries on exactly where it was saved.
addEventListener('load', function go(n) {
  n = +n || 0;
  if ((!window.__lab || !window.BL_TRAPS || !window.BL_QUICK) && n < 400) return void setTimeout(go, 100, n + 1);
  'use strict';
  const KEY = 'blScene', SLOTS = 6, all = (f) => [BODY0, ...BODIES].map((b) => withBody(b, f));
  const pack = (s) => JSON.stringify(s, (k, v) => ArrayBuffer.isView(v) ? { $ta: v.constructor.name, d: Array.from(v, (x) => +x.toPrecision(7)) } : typeof v === 'number' && !Number.isInteger(v) ? +v.toPrecision(8) : v);
  const unpack = (s) => JSON.parse(s, (k, v) => v && v.$ta ? new window[v.$ta](v.d) : v);
  const online = () => { try { return typeof MP !== 'undefined' && !!(MP && MP.on); } catch (_) { return false; } };

  function take() {
    return pack({ v: 1, map: MAP, s: snapTake(), px: all(() => P.map((q) => [q.px, q.py, q.x, q.y])), room: BL_ROOM.save(), jo: BL_TRAPS.JO(), items: window.BL_ITEMS?.save() });
  }
  function put(text) {
    const d = unpack(text); grab = null; drag = null; HK = null; MWH = null;
    if (d.map && d.map !== MAP) setMap(d.map);
    reset(); STRANDS.length = 0; SNAP.canon = null; SNAP.inst = null; SNAP.sticky = null; // or it only applies the difference to an older scene
    snapInstall(d.s); SNAP.canon = null; SNAP.inst = null;
    let i = 0; all(() => { const L = d.px[i++] || []; P.forEach((q, k) => { const o = L[k] || [q.x, q.y]; q.px = o[0]; q.py = o[1]; if (o.length > 2) { q.x = o[2]; q.y = o[3]; } }); });
    STRANDS.length = 0; BL_ROOM.load(d.room); BL_TRAPS.setJO(d.jo || []); window.BL_ITEMS?.load(d.items); nowUpdate(); return true;
  }

  // ---- undo: a picture of the room just before every move. A move is one touch, however long it lasts; quick taps with the
  // same tool (a burst of shots) are one move too, or a burst would cost a picture per shot.
  const U = [], BURST = 400; let cost = 0, lastT = -1e9, lastTool = '', seen = new WeakSet(), busy = false;
  function mark(d) {
    if (busy || STORY.on || online() || paused || (d && seen.has(d))) return false;
    if (d) seen.add(d);
    const now = performance.now(), same = lastTool === tool && now - lastT < BURST; lastT = now; lastTool = tool; if (same) return false;
    try { U.push(take()); if (U.length > 6) U.shift(); } catch (e) { console.error(e); return false; } cost = performance.now() - now; return true;
  }
  function undo() {
    const s = U.pop(); if (!s) { emitLog('Nothing to undo yet', 'info'); return false; }
    busy = true; try { put(s); emitLog('Undone · back to just before your last move', 'info'); } catch (e) { console.error(e); reset(); } busy = false; lastT = -1e9; return true;
  }
  const u0 = useTool; useTool = function (d, w) {
    const hand = TOOL[tool]?.cat === 'hand', n = w && view && mark(d), r = u0.apply(this, arguments);
    if (n && hand && !grab) { U.pop(); lastT = -1e9; } // the hand touched nothing: no move
    return r;
  };

  // ---- slots
  const read = (i) => { try { return JSON.parse(localStorage.getItem(KEY + i) || 'null'); } catch (_) { return null; } };
  function save(i) {
    try { localStorage.setItem(KEY + i, JSON.stringify({ t: Date.now(), n: BODIES.length + 1, p: PROPS.length, map: MAP, d: take() })); emitLog('Scene saved in slot ' + (i + 1), 'good'); return true; }
    catch (e) { emitLog('Could not save: the phone’s storage for the game is full. Delete a slot and try again', 'bad'); return false; }
  }
  function load(i) { const s = read(i); if (!s) return false; try { lastT = -1e9; mark(); put(s.d); lastT = -1e9; emitLog('Scene ' + (i + 1) + ' loaded', 'good'); return true; } catch (e) { console.error(e); reset(); emitLog('That scene could not be loaded', 'bad'); return false; } }
  let sheet = null;
  function panel() {
    if (sheet) { sheet.remove(); sheet = null; return; }
    sheet = document.createElement('div'); sheet.id = 'blScenes'; sheet.className = 'blSheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Scenes');
    const when = (t) => new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    const fill = () => {
      sheet.innerHTML = '<header><b>Scenes</b><span>Everything stays as it is: wounds, props, traps, fire</span><button data-x="close">Close</button></header><ul>' + Array.from({ length: SLOTS }, (_, i) => { const s = read(i); return `<li class="${s ? 'on' : ''}"><b>Slot ${i + 1}</b><em>${s ? `${when(s.t)}, ${s.n} ${s.n > 1 ? 'people' : 'person'}, ${s.p} props` : 'Empty'}</em><div><button data-x="save" data-i="${i}">${s ? 'Save over' : 'Save here'}</button>${s ? `<button data-x="load" data-i="${i}">Load</button>` : ''}</div></li>`; }).join('') + '</ul>';
    };
    let sure = -1;
    sheet.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; if (b.dataset.x === 'close') return panel(); if (b.dataset.x === 'load') { panel(); load(i); return; } if (read(i) && sure !== i) { sure = i; b.textContent = 'Replace it?'; return; } sure = -1; save(i); fill(); };
    fill(); document.body.appendChild(sheet);
  }
  window.BL_SCENE = { take, put, undo, save, load, panel, mark, get undos() { return U.length; }, get cost() { return cost; } };
});
