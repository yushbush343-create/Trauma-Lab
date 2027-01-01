// Speed test (Options > Display): three people and five big powers for 12 seconds, then the frame rate on screen.
// It exists because nobody can measure the owner's phone from outside it.
addEventListener('load', function go(n) {
  n = +n || 0;
  if ((!window.__lab || typeof OPTUI === 'undefined' || !window.BL_FICTION) && n < 400) return void setTimeout(go, 100, n + 1);
  const POWERS = ['fiction_inferno', 'canon_spirit_bomb', 'p2_kaiju_crown', 'tidal', 'bees'];
  const SECONDS = 12;
  OPT.blBench = false; // never starts by itself
  const at = OPTUI.findIndex((r) => r[0] === 'powerParticleOpt');
  OPTUI.splice(at < 0 ? OPTUI.length : at + 1, 0, ['blBench', 'Speed test', 'Clears the room, runs 3 people and 5 big powers for 12 seconds, then shows your frame rate. Screenshot the result.']);

  // Frame times in ms to what a player feels: the average, and the rate during the slowest 5% of frames.
  const stats = (ms) => {
    const s = [...ms].sort((a, b) => b - a), slow = s.slice(0, Math.max(1, Math.round(s.length / 20)));
    const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    return { fps: Math.round(1000 / mean(ms)), low: Math.round(1000 / mean(slow)), worst: Math.round(s[0]), frames: ms.length };
  };

  function show(html, done) {
    let el = document.getElementById('blBench');
    if (!el) {
      el = document.createElement('div');
      el.id = 'blBench';
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;z-index:70;left:50%;top:50%;transform:translate(-50%,-50%);width:min(340px,calc(100vw - 32px));box-sizing:border-box;background:var(--panel);border:1px solid var(--edge);border-radius:12px;padding:16px;font:500 15px/1.45 var(--f-ui);color:var(--ink)';
      document.body.appendChild(el);
    }
    el.style.top = done ? '50%' : 'auto'; el.style.bottom = done ? 'auto' : '60px'; el.style.transform = done ? 'translate(-50%,-50%)' : 'translateX(-50%)';
    el.innerHTML = html;
    return el;
  }

  function run() {
    OPT.blBench = false; saveOpt();
    document.getElementById('optClose')?.click();
    if (NET.on || STORY.on) return void emitLog('Speed test · leave multiplayer or story first', 'info');
    setMap('hall'); reset(); addPerson('f'); addPerson('m');
    const ms = []; let t0 = performance.now(), prev = t0, next = 0, k = 0;
    show('Speed test running…');
    (function tick(now) {
      if (now > prev) ms.push(now - prev);
      prev = now;
      const s = (now - t0) / 1000;
      if (s >= next) { // one power every 0.4 s, so all five overlap, again every 4 s
        const x = ((k % 3) - 1) * 90;
        try { selectTool(POWERS[k % 5]); powerTap(0, { x, y: -90 }); } catch (e) { console.error(e); }
        k++; next = k % 5 ? next + 0.4 : Math.ceil(s / 4) * 4;
      }
      if (s < SECONDS) return void requestAnimationFrame(tick);
      const r = window.BL_BENCH.last = stats(ms.slice(5));
      const el = show('<b style="font-size:40px;line-height:1;color:var(--accent)">' + r.fps + ' fps</b><br>' + r.low + ' fps in the slowest moments<br>Longest freeze: ' + r.worst + ' ms<br>'
        + '<span style="color:var(--dim)">' + innerWidth + '×' + innerHeight + ' at ' + DPR.toFixed(2) + 'x · ' + (GPUR.on ? 'GPU' : 'Classic') + ' · quality ' + OPT.quality + '</span>'
        + '<br><button style="margin-top:12px;min-height:44px;width:100%;border-radius:8px;border:0;background:var(--accent);color:#14181b;font-weight:700">Close</button>', true);
      el.querySelector('button').onclick = () => { el.remove(); reset(); };
    })(t0);
  }

  const applyOpt0 = applyOpt;
  applyOpt = function (k) { if (k === 'blBench') return OPT.blBench ? run() : undefined; return applyOpt0.apply(this, arguments); };
  window.BL_BENCH = { run, stats };
});
