// Adds a small button panel: Boom, Anvil, C4, Grenade. Coordinates are game-world units (x=0 is the body's centre, negative y is up).
const panel = document.createElement('div');
panel.style.cssText = 'position:fixed;right:8px;bottom:8px;z-index:90;display:flex;gap:6px;flex-wrap:wrap;max-width:60vw;justify-content:flex-end';
const add = (label, fn) => {
  const b = document.createElement('button');
  b.textContent = label;
  b.style.cssText = 'padding:8px 12px;border-radius:8px;border:1px solid #2a3239;background:#181d22;color:#e7ecef;font:600 14px sans-serif';
  b.onclick = () => { try { fn(); } catch (e) { AndroidMods.toast(label + ': ' + e); } };
  panel.appendChild(b);
};
add('Boom',    () => lab.explode(0, -90, 1.5));
add('Anvil',   () => lab.spawnObj('anvil', 0, -260, 0, 0));
add('C4',      () => lab.spawnObj('c4', 0, -200, 0, 0));
add('Grenade', () => lab.spawnObj('grenade', 0, -200, 0, 0));
document.body.appendChild(panel);
