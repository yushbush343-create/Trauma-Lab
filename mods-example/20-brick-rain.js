// Toggle button: drops a brick from a random spot every 0.4 s, up to 40 per run.
const b = document.createElement('button');
b.textContent = 'Brick rain';
b.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:90;padding:8px 12px;border-radius:8px;border:1px solid #2a3239;background:#181d22;color:#e7ecef;font:600 14px sans-serif';
let timer = null;
b.onclick = () => {
  if (timer) { clearInterval(timer); timer = null; b.textContent = 'Brick rain'; return; }
  let n = 0;
  b.textContent = 'Stop rain';
  timer = setInterval(() => {
    try { lab.spawnObj('brick', (Math.random() - 0.5) * 120, -260, 0, 0); }
    catch (e) { AndroidMods.toast('Brick rain: ' + e); clearInterval(timer); timer = null; b.textContent = 'Brick rain'; return; }
    if (++n >= 40) { clearInterval(timer); timer = null; b.textContent = 'Brick rain'; }
  }, 400);
};
document.body.appendChild(b);
