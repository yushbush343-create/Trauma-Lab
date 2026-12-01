// Bloody Lab – Lab Expansion weapon mod
// Import this .js file from the in-game Mods tab.
// Requires the built-in 10-melee-pack.js (window.BL_MELEE).

(function () {
  'use strict';

  if (window.BL_EXTRA_MELEE) {
    try { AndroidMods.toast('Lab Expansion is already loaded.'); } catch (_) {}
    return;
  }

  const pack = window.BL_MELEE;
  if (!pack || !pack.REG || !pack.E) {
    try { AndroidMods.toast('Lab Expansion: built-in melee pack was not found.'); } catch (_) {}
    return;
  }

  const REG = pack.REG;
  const E = pack.E;
  const TAG = 'Lab Expansion';
  const PIXELS = 12;

  // Visible, self-contained hit feedback. This does not depend on undocumented game FX.
  const VISUAL_CSS = `
    #blx-fx-layer { position:fixed; inset:0; z-index:2147483000; pointer-events:none; overflow:hidden; }
    .blx-flash { position:absolute; inset:0; opacity:0; animation:blx-flash .72s ease-out forwards; }
    .blx-banner { position:absolute; left:50%; top:14%; transform:translate(-50%,-12px) scale(.92);
      min-width:190px; max-width:86vw; padding:12px 18px; border:1px solid var(--fx);
      border-radius:14px; background:rgba(8,15,28,.88); color:#fff; text-align:center;
      font:700 14px/1.35 system-ui,sans-serif; letter-spacing:.08em;
      box-shadow:0 0 24px var(--fx), inset 0 0 18px rgba(255,255,255,.08);
      text-shadow:0 0 12px var(--fx); animation:blx-banner 1.8s ease-out forwards; }
    .blx-icon { display:block; font-size:30px; line-height:1.2; margin-bottom:4px; }
    .blx-frost-patch { position:absolute; width:58px; height:42px; transform:translate(-50%,-50%); border-radius:48% 52% 44% 56%; background:radial-gradient(ellipse,rgba(225,250,255,.82),rgba(112,211,255,.48) 34%,rgba(40,139,210,.18) 66%,transparent 74%); border:1px solid rgba(207,247,255,.9); box-shadow:0 0 10px #73dfff,inset 0 0 12px rgba(225,250,255,.8); animation:blx-frost-form .35s ease-out,blx-frost-fade 4.8s ease-out forwards; }
    .blx-frost-patch:before,.blx-frost-patch:after { content:''; position:absolute; left:50%; top:50%; width:34px; height:2px; background:linear-gradient(90deg,transparent,#fff,#8be7ff,transparent); box-shadow:0 0 5px #8be7ff; }
    .blx-frost-patch:before { transform:translate(-50%,-50%) rotate(32deg); }
    .blx-frost-patch:after { transform:translate(-50%,-50%) rotate(-32deg); }
    .blx-frost-patch i { position:absolute; left:50%; top:50%; width:2px; height:30px; background:linear-gradient(transparent,#fff,#8be7ff,transparent); transform:translate(-50%,-50%); }
    @keyframes blx-frost-form { from{opacity:0;scale:.35} to{opacity:1;scale:1} }
    @keyframes blx-frost-fade { 0%,65%{opacity:1} 100%{opacity:0} }
    .blx-shard { position:absolute; width:9px; height:34px; border-radius:8px;
      background:linear-gradient(180deg,transparent,var(--fx),#fff,transparent);
      filter:drop-shadow(0 0 7px var(--fx)); animation:blx-shard 1.25s ease-out forwards; }
    @keyframes blx-flash { 0%{opacity:.32} 100%{opacity:0} }
    @keyframes blx-banner { 0%{opacity:0;transform:translate(-50%,-12px) scale(.92)}
      12%{opacity:1;transform:translate(-50%,0) scale(1)} 72%{opacity:1}
      100%{opacity:0;transform:translate(-50%,-18px) scale(.98)} }
    @keyframes blx-shard { 0%{opacity:0;transform:translateY(-20px) rotate(0)}
      20%{opacity:1} 100%{opacity:0;transform:translateY(70px) rotate(100deg)} }
  `;
  function ensureVisualLayer() {
    if (!document.getElementById('blx-fx-style')) {
      const style = document.createElement('style');
      style.id = 'blx-fx-style'; style.textContent = VISUAL_CSS;
      (document.head || document.documentElement).appendChild(style);
    }
    let layer = document.getElementById('blx-fx-layer');
    if (!layer) { layer = document.createElement('div'); layer.id = 'blx-fx-layer'; document.body.appendChild(layer); }
    return layer;
  }
  function showVisual(kind, title, subtitle, color, icon) {
    try {
      const layer = ensureVisualLayer();
      const flash = document.createElement('div');
      flash.className = 'blx-flash';
      flash.style.background = 'radial-gradient(ellipse at center, transparent 30%, ' + color + ' 160%)';
      const banner = document.createElement('div');
      banner.className = 'blx-banner'; banner.style.setProperty('--fx', color);
      banner.innerHTML = '<span class="blx-icon"></span><span class="blx-title"></span><small class="blx-sub"></small>';
      banner.querySelector('.blx-icon').textContent = icon;
      banner.querySelector('.blx-title').textContent = title;
      banner.querySelector('.blx-sub').textContent = subtitle;
      layer.append(flash, banner);
      if (kind === 'frost') {
        for (let i = 0; i < 12; i++) {
          const shard = document.createElement('i'); shard.className = 'blx-shard';
          shard.style.setProperty('--fx', color);
          shard.style.left = (5 + Math.random() * 90) + '%';
          shard.style.top = (8 + Math.random() * 75) + '%';
          shard.style.animationDelay = (Math.random() * .18) + 's';
          shard.style.transform = 'rotate(' + (Math.random() * 90 - 45) + 'deg)';
          layer.appendChild(shard);
          setTimeout(() => shard.remove(), 1500);
        }
      }
      setTimeout(() => { flash.remove(); banner.remove(); }, 2100);
    } catch (err) { console.warn('Lab Expansion visual:', err); }
  }

  // Place the frost decal at the actual hit coordinate on the character canvas.
  function showLocalizedFrost(hit) {
    try {
      const canvases = Array.from(document.querySelectorAll('canvas')).filter(c => {
        const r = c.getBoundingClientRect(); return r.width > 80 && r.height > 80;
      }).sort((a,b) => {
        const x=a.getBoundingClientRect(), y=b.getBoundingClientRect();
        return (y.width*y.height)-(x.width*x.height);
      });
      const canvas = canvases[0];
      if (!canvas) { showVisual('frost','FROSTBITE','ICE CRYSTALS FORMING','#8ce8ff','❄️'); return; }
      const rect = canvas.getBoundingClientRect();
      const px = rect.left + (hit.x / canvas.width) * rect.width;
      const py = rect.top + (hit.y / canvas.height) * rect.height;
      const patch = document.createElement('div');
      patch.className = 'blx-frost-patch';
      patch.style.left = px + 'px'; patch.style.top = py + 'px';
      patch.innerHTML = '<i></i>';
      ensureVisualLayer().appendChild(patch);
      setTimeout(() => patch.remove(), 5200);
    } catch (err) { console.warn('Localized frost visual:', err); }
  }

  // These are game-only status effects provided by Bloody Lab's existing systems.
  const WEAPONS = [
    {
      key: 'arc_saber', name: 'Arc Saber', base: 'katana', kind: 'katana',
      length: 92, mass: 1.05, grip: 12, com: 34, cooldown: 0.45,
      parts: [[0, 24, 0, 1.2, 'handle'], [26, 26, 0, 2.4, 'guard'], [29, 87, 0, 0.5, 'edge'], [92, 92, 0, 0.35, 'tip']],
      desc: 'A neon energy blade that releases an electric pulse.',
      draw(c) {
        c.fillStyle = '#17283a'; c.fillRect(0, -1.3, 24, 2.6);
        c.strokeStyle = '#55dfff'; c.lineWidth = 0.45;
        for (let x = 3; x < 23; x += 4) { c.beginPath(); c.moveTo(x, -1.2); c.lineTo(x + 1.5, 1.2); c.stroke(); }
        c.fillStyle = '#d5f8ff'; c.fillRect(24, -3, 3, 6);
        c.shadowColor = '#40dfff'; c.shadowBlur = 12;
        c.fillStyle = '#bdf8ff'; c.beginPath(); c.moveTo(28, -0.8); c.lineTo(87, -0.45); c.lineTo(92, 0); c.lineTo(87, 0.45); c.lineTo(28, 0.8); c.closePath(); c.fill();
        c.shadowBlur = 0;
        c.strokeStyle = '#35bfff'; c.lineWidth = 0.35;
        for (let x = 36; x < 82; x += 11) { c.beginPath(); c.moveTo(x, -1); c.lineTo(x + 3, 0.7); c.lineTo(x + 6, -0.8); c.stroke(); }
      },
      fx(h) { E.zap(h); showVisual('arc', 'ARC DISCHARGE', 'ELECTRIC SHOCK', '#42dfff', '⚡'); E.say(h, 'arc pulse discharged', 1); }
    },
    {
      key: 'cryo_fang', name: 'Cryo Fang', base: 'knife', kind: 'knife',
      length: 46, mass: 0.22, grip: 5, com: 14, cooldown: 0.35,
      parts: [[0, 13, 0, 1.1, 'handle'], [14, 42, 0, 0.5, 'edge'], [46, 46, 0, 0.3, 'tip']],
      desc: 'A frost-coated dagger that chills on contact.',
      draw(c) {
        c.fillStyle = '#24425e'; c.fillRect(0, -1.1, 13, 2.2);
        c.strokeStyle = '#a7eaff'; c.lineWidth = 0.25;
        for (let x = 2; x < 12; x += 3) { c.beginPath(); c.moveTo(x, -1); c.lineTo(x + 1, 1); c.stroke(); }
        c.fillStyle = '#dffaff'; c.fillRect(13, -2, 2, 4);
        c.shadowColor = '#80ddff'; c.shadowBlur = 9;
        c.fillStyle = '#b9f1ff'; c.beginPath(); c.moveTo(15, -1.2); c.lineTo(39, -0.8); c.lineTo(46, 0); c.lineTo(39, 0.8); c.lineTo(15, 1.2); c.closePath(); c.fill();
        c.shadowBlur = 0;
        c.strokeStyle = '#fff'; c.lineWidth = 0.2; c.beginPath(); c.moveTo(20, -0.7); c.lineTo(28, 0.6); c.lineTo(34, -0.5); c.stroke();
      },
      fx(h) { E.cold(h, 0.7); showLocalizedFrost(h); showVisual('frost', 'FROSTBITE', 'LOCALIZED FREEZE', '#8ce8ff', '❄️'); E.say(h, 'frost spreads', 1); }
    },
    {
      key: 'gravity_edge', name: 'Gravity Edge', base: 'machete', kind: 'machete',
      length: 74, mass: 1.65, grip: 7, com: 38, cooldown: 0.65,
      parts: [[0, 16, 0, 1.3, 'handle'], [17, 68, -1.7, 0.8, 'rod'], [17, 70, 2, 0.9, 'edge'], [74, 74, 0, 0.4, 'tip']],
      desc: 'A dense experimental blade with a short-range gravity shock.',
      draw(c) {
        c.fillStyle = '#242033'; c.fillRect(0, -1.3, 16, 2.6);
        c.strokeStyle = '#9a72ed'; c.lineWidth = 0.3;
        for (let x = 2; x < 15; x += 3) { c.beginPath(); c.moveTo(x, -1.2); c.lineTo(x + 1, 1.2); c.stroke(); }
        c.fillStyle = '#5b4a80'; c.fillRect(16, -3, 3, 6);
        c.shadowColor = '#9c6cff'; c.shadowBlur = 11;
        c.fillStyle = '#4c3b70'; c.beginPath(); c.moveTo(19, -2.7); c.lineTo(67, -2.4); c.lineTo(74, 0); c.lineTo(67, 3); c.lineTo(19, 2.6); c.closePath(); c.fill();
        c.strokeStyle = '#d9c7ff'; c.lineWidth = 0.35; c.stroke();
        c.shadowBlur = 0;
        c.strokeStyle = '#b08aff'; c.lineWidth = 0.25;
        for (let x = 28; x < 65; x += 10) { c.beginPath(); c.ellipse(x, 0, 2.2, 1.1, 0, 0, Math.PI * 2); c.stroke(); }
      },
      fx(h) { E.knock(h, 70); showVisual('gravity', 'GRAVITY PULSE', 'KINETIC FORCE RELEASED', '#ad8aff', '◉'); E.say(h, 'gravity pulse', 1); }
    },
    {
      key: 'phantom_rapier', name: 'Phantom Rapier', base: 'katana', kind: 'katana',
      length: 88, mass: 0.65, grip: 9, com: 28, cooldown: 0.6,
      parts: [[0, 22, 0, 1.1, 'handle'], [24, 24, 0, 2.3, 'guard'], [27, 84, 0, 0.35, 'edge'], [88, 88, 0, 0.25, 'tip']],
      desc: 'A spectral duelling blade that causes a brief fear effect.',
      draw(c) {
        c.fillStyle = '#211b36'; c.fillRect(0, -1.1, 22, 2.2);
        c.strokeStyle = '#b9a0ff'; c.lineWidth = 0.25;
        for (let x = 3; x < 20; x += 4) { c.beginPath(); c.moveTo(x, -1); c.lineTo(x + 1, 1); c.stroke(); }
        c.fillStyle = '#bca5ff'; c.fillRect(22, -2.8, 5, 5.6);
        c.shadowColor = '#a47aff'; c.shadowBlur = 10;
        c.fillStyle = '#e6dcff'; c.beginPath(); c.moveTo(27, -0.55); c.lineTo(82, -0.25); c.lineTo(88, 0); c.lineTo(82, 0.25); c.lineTo(27, 0.55); c.closePath(); c.fill();
        c.shadowBlur = 0;
        c.strokeStyle = '#8c66d9'; c.lineWidth = 0.3;
        c.beginPath(); c.moveTo(37, -1.2); c.quadraticCurveTo(51, 1.4, 64, -1); c.stroke();
      },
      fx(h) { E.fear(h, 0.8); showVisual('phantom', 'PHANTOM AURA', 'FEAR RESPONSE', '#bca5ff', '✧'); E.say(h, 'phantom aura', 1); }
    },
    {
      key: 'solar_cleaver', name: 'Solar Cleaver', base: 'machete', kind: 'machete',
      length: 70, mass: 1.35, grip: 7, com: 36, cooldown: 0.7,
      parts: [[0, 15, 0, 1.3, 'handle'], [16, 65, -1.8, 0.7, 'rod'], [16, 67, 2, 0.9, 'edge'], [70, 70, 0, 0.4, 'tip']],
      desc: 'A heated plasma cleaver that leaves a brief burn effect.',
      draw(c) {
        c.fillStyle = '#3b2417'; c.fillRect(0, -1.3, 15, 2.6);
        c.strokeStyle = '#ffb35a'; c.lineWidth = 0.3;
        for (let x = 2; x < 14; x += 3) { c.beginPath(); c.moveTo(x, -1.2); c.lineTo(x + 1, 1.2); c.stroke(); }
        c.fillStyle = '#d08b35'; c.fillRect(15, -2.8, 3, 5.6);
        c.shadowColor = '#ff7b22'; c.shadowBlur = 12;
        c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(18, -2.3); c.lineTo(63, -2.2); c.lineTo(70, 0); c.lineTo(65, 2.8); c.lineTo(18, 2.5); c.closePath(); c.fill();
        c.fillStyle = '#fff1b0'; c.fillRect(23, -0.35, 39, 0.7);
        c.shadowBlur = 0;
      },
      fx(h) { E.ignite(h, 3); showVisual('solar', 'SOLAR BURN', 'THERMAL FLARE', '#ff9a36', '☀️'); E.say(h, 'solar heat flares', 1); }
    }
  ];

  function makeSprite(w) {
    let ext = 2;
    for (const p of w.parts) ext = Math.max(ext, Math.abs(p[2]) + p[3] + 1);
    w.box = [-3, -ext, w.length + 6, ext * 2];
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(w.box[2] * PIXELS);
    canvas.height = Math.ceil(w.box[3] * PIXELS);
    const c = canvas.getContext('2d');
    c.setTransform(PIXELS, 0, 0, PIXELS, -w.box[0] * PIXELS, -w.box[1] * PIXELS);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    w.draw(c);
    return canvas;
  }

  function register() {
    for (const w of WEAPONS) {
      const id = 'mod.blx_' + w.key;
      if (TOOL[id]) continue;
      const base = w.base;
      const cv = w.canvas || (w.canvas = makeSprite(w));
      modAdd(MWDEF, id, {
        n: w.name, L: w.length, m: w.mass, mat: 'steel',
        xg: w.grip, com: w.com, kind: w.kind,
        parts: w.parts.map(p => p.slice())
      });
      modAdd(SWINGE, id, 360);
      MODX.base[id] = base;
      MODX.img[id] = cv;
      try { MODX.url[id] = cv.toDataURL(); } catch (_) {}
      REG[id] = {
        id, n: w.name, L: w.length, box: w.box, cd: w.cooldown,
        fx: w.fx, once: false
      };
      modTool({
        id, cat: 'melee', name: w.name, icon: TOOL[base].icon,
        desc: w.desc, front: false, mod: TAG, modBase: base
      });
    }
  }

  // Re-register after the game's mod reset, just like the built-in melee pack.
  const originalReset = ModAPI.unregisterAll;
  if (originalReset && !originalReset.__blxWrapped) {
    const wrappedReset = function () {
      const result = originalReset.apply(this, arguments);
      setTimeout(register, 0);
      return result;
    };
    wrappedReset.__blxWrapped = true;
    ModAPI.unregisterAll = wrappedReset;
  }

  register();
  window.BL_EXTRA_MELEE = { weapons: WEAPONS.map(w => w.name) };
  try { AndroidMods.toast('Lab Expansion loaded: ' + WEAPONS.length + ' new weapons.'); } catch (_) {}
})();
