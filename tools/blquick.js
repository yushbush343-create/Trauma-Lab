// Quick bar: eight one-tap slots in the bottom bar. Pinned tools stay put, the rest fill with what was used last.
// Star pins the tool in hand, a long press pins or unpins a slot, the dice picks a surprise from the same shelf.
addEventListener('load', function go(n) {
  n = +n || 0;
  if ((!window.__lab || !document.getElementById('nowRec') || !TOOLS?.length || !window.BL_FICTION) && n < 400) return void setTimeout(go, 100, n + 1);
  'use strict';
  const KEY = 'blQuick', SLOTS = 8, box = document.getElementById('nowRec');
  let pins = [];
  try { pins = JSON.parse(localStorage.getItem(KEY) || '[]').filter((id) => typeof id === 'string').slice(0, SLOTS); } catch (_) {}
  let recent = pins.length ? [] : ['canon_spirit_bomb', 'fiction_inferno', 'rifle', 'c4'].filter((id) => TOOL[id]); // something to tap on day one
  const allowed = (id) => TOOL[id] && !(CH && CH.on && !chAllowed(id));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  const css = document.createElement('style');
  css.textContent = `#nowRec{display:flex;gap:4px;margin-left:auto;flex:0 0 auto;align-items:center}
#now{overflow:hidden}#nowCur{min-width:0;flex:1 1 auto;overflow:hidden}
#nowRec .q{position:relative;box-sizing:border-box;width:38px;height:34px;min-width:0;padding:0;display:grid;place-items:center;background:var(--panel);border:1px solid var(--edge);border-radius:7px;color:var(--ink);touch-action:manipulation;-webkit-user-select:none;user-select:none}
#nowRec .q svg{width:20px;height:20px;pointer-events:none}#nowRec .q:active{transform:scale(.94)}
#nowRec .q.pin{border-color:var(--accent)}#nowRec .q.on{background:var(--accent);color:#10140f}
#nowRec .q i{position:absolute;right:2px;bottom:0;font:700 9px/11px var(--f-mono);font-style:normal;pointer-events:none}
#nowRec .q.new{color:var(--accent);animation:blNew 1s 4 alternate}@keyframes blNew{to{transform:scale(1.15)}}
@media (prefers-reduced-motion:reduce){#nowRec .q.new{animation:none}}
.blSheet{position:fixed;inset:max(8px,env(safe-area-inset-top)) 8px 62px 84px;z-index:60;display:flex;flex-direction:column;background:#12171b;border:1px solid var(--edge);border-radius:10px;color:var(--ink);font:400 14px/1.35 var(--f-ui)}
.blSheet header{display:flex;align-items:center;gap:12px;padding:6px 6px 6px 14px;border-bottom:1px solid var(--edge)}.blSheet header b{font-size:17px}.blSheet header span{color:var(--dim);flex:1}.blSheet button{min-width:64px;height:40px;background:transparent;border:1px solid var(--edge);border-radius:8px;color:var(--ink);font:inherit}
.blSheet ul{margin:0;padding:8px;list-style:none;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
.blSheet li{padding:8px 10px;border:1px solid var(--edge);border-radius:8px;color:var(--dim)}.blSheet li b{display:block}.blSheet li em{font-style:normal;font-size:13px}.blSheet li p{margin:3px 0 0;color:var(--ink)}.blSheet li.on b{color:var(--accent)}.blSheet li div{display:flex;gap:6px;margin-top:6px}.blSheet li button{flex:1}
#nowRec .q.act{width:32px;background:transparent}
@media (max-width:860px){#nowRec .q:nth-child(n+8):not(.act){display:none}}@media (max-width:760px){#nowRec .q:nth-child(n+6):not(.act){display:none}}@media (max-width:660px){#nowRec .q:nth-child(n+4):not(.act){display:none}}`;
  document.head.appendChild(css);
  const STAR = (f) => `<svg viewBox="0 0 24 24" fill="${f ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.4l-5.7 3.1 1.2-6.4L2.8 9.7l6.4-.8z"/></svg>`;
  const DICE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 8.5h.01M15.5 15.5h.01M15.5 8.5h.01M8.5 15.5h.01M12 12h.01" stroke-width="3" stroke-linecap="round"/></svg>';
  const BOOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 6c-2-1.6-5-2-8-2v14c3 0 6 .4 8 2 2-1.6 5-2 8-2V4c-3 0-6 .4-8 2zM12 6v14"/></svg>';
  const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`, UNDO = I('M9 7H15a5 5 0 0 1 0 10H8M9 7l3-3M9 7l3 3'), DISK = I('M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6');
  const two = (name) => name.split(/[\s-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase(); // many powers share an icon

  function slots() {
    const o = pins.filter(allowed);
    for (const id of recent) if (o.length < SLOTS && !o.includes(id) && allowed(id)) o.push(id);
    return o;
  }
  function toggle(id) {
    const i = pins.indexOf(id);
    if (i >= 0) pins.splice(i, 1); else { if (pins.length >= SLOTS) { emitLog('Quick bar full · hold a pinned tool to unpin it first', 'info'); return; } pins.push(id); }
    try { localStorage.setItem(KEY, JSON.stringify(pins)); } catch (_) {}
    emitLog(TOOL[id].name + (i >= 0 ? ' unpinned' : ' pinned to the quick bar'), 'info');
    draw();
  }
  function use(id) {
    closeMenu();
    if (view !== 'side' && !TOOL[id].front) { setView('side'); emitLog(TOOL[id].name + ' works from the side · view switched', 'info'); }
    selectTool(id);
  }
  function roll() {
    const cat = TOOL[tool]?.cat || 'power', pool = TOOLS.filter((t) => t.cat === cat && t.id !== tool && allowed(t.id));
    if (pool.length) use(pool[Math.random() * pool.length | 0].id);
  }
  let sig = '';
  function draw(force) {
    const ids = slots(), s = ids.join() + '|' + pins.join() + '|' + tool;
    if (!force && s === sig && box.querySelector('.q')) return;
    sig = s;
    box.setAttribute('aria-label', 'Quick bar');
    box.innerHTML = ids.map((id) => { const t = TOOL[id]; return `<button class="q${pins.includes(id) ? ' pin' : ''}${id === tool ? ' on' : ''}" data-q="${esc(id)}" title="${esc(t.name)}" aria-label="${esc(t.name)}${pins.includes(id) ? ', pinned' : ''}">${svgI(t.icon)}<i>${esc(two(t.name))}</i></button>`; }).join('')
      + `<button class="q act" data-a="star" title="Pin this tool" aria-label="Pin ${esc(TOOL[tool]?.name || 'tool')}" aria-pressed="${pins.includes(tool)}">${STAR(pins.includes(tool))}</button><button class="q act" data-a="dice" title="Surprise me" aria-label="Pick a random tool">${DICE}</button><button class="q act${fresh ? ' new' : ''}" data-a="book" title="Chain reactions" aria-label="Chain reactions found">${BOOK}</button><button class="q act" data-a="undo" title="Undo" aria-label="Undo the last move">${UNDO}</button><button class="q act" data-a="scene" title="Scenes" aria-label="Save or load a scene">${DISK}</button>`;
  }
  // what he has set off so far; the rest only shows what to mix
  let fresh = false, sheet = null;
  function book() {
    if (sheet) { sheet.remove(); sheet = null; return; }
    fresh = false; draw(true);
    const B = BL_ROOM.BOOK, f = BL_ROOM.found(), n = B.filter((q) => f[q[0]]).length;
    sheet = document.createElement('div'); sheet.id = 'blBook'; sheet.className = 'blSheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Chain reactions');
    sheet.innerHTML = `<header><b>Chain reactions</b><span>${n} of ${B.length} found</span><button aria-label="Close">Close</button></header><ul>` + B.map((q) => f[q[0]] ? `<li class="on"><b>${esc(q[1])}</b><em>${esc(q[2])}</em><p>${esc(q[3])}</p></li>` : `<li><b>Not found yet</b><em>${esc(q[2])}</em></li>`).join('') + '</ul>';
    sheet.querySelector('button').onclick = book; document.body.appendChild(sheet);
  }
  let hold = 0, held = false;
  box.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-q]'); held = false; clearTimeout(hold); if (b) hold = setTimeout(() => { held = true; toggle(b.dataset.q); }, 450); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) box.addEventListener(n, () => clearTimeout(hold));
  box.addEventListener('contextmenu', (e) => e.preventDefault());
  box.addEventListener('click', (e) => {
    const b = e.target.closest('.q'); if (!b || held) { held = false; return; }
    if (b.dataset.q) use(b.dataset.q); else if (b.dataset.a === 'star') toggle(tool); else if (b.dataset.a === 'dice') roll(); else if (b.dataset.a === 'undo') BL_SCENE.undo(); else if (b.dataset.a === 'scene') { if (sheet) book(); BL_SCENE.panel(); } else book();
  });

  const now0 = nowUpdate;
  nowUpdate = function () {
    if (tool && TOOL[tool] && recent[0] !== tool && !pins.includes(tool)) recent = [tool, ...recent.filter((id) => id !== tool)].slice(0, SLOTS);
    const r = now0.apply(this, arguments);
    draw(true); // the game has just rewritten this box
    return r;
  };
  nowUpdate();
  window.BL_QUICK = { ping() { fresh = true; draw(true); }, book, toggle, use, roll, slots, pins: () => pins.slice() };
});
