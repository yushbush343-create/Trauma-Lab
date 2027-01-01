// Opens the real game (the built index.html) in headless Chrome and drives its own loop by hand,
// so a test runs the shipped code and never waits for real time.
// CHROME = path to a Chrome or Chromium binary (GitHub's runners have one at /usr/bin/google-chrome).
import puppeteer from 'puppeteer-core';
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const html = fileURLToPath(new URL('../../app/src/main/assets/index.html', import.meta.url));

export async function openGame({ width = 420, height = 240, scale = 0.5, map = 'hall' } = {}) {
  const server = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(readFileSync(html)); });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'shell',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    defaultViewport: { width, height, deviceScaleFactor: scale, isMobile: true, hasTouch: true },
    protocolTimeout: 120000,
  });
  const page = (await browser.pages())[0] || await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:' + server.address().port + '/', { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => window.__lab && window.BL_MELEE && window.BL_FICTION && TOOLS.some((t) => t.id === 'fiction_inferno') && window.BL_READY !== false, { timeout: 60000 });
  await page.evaluate((map) => {
    document.getElementById('hSand').click();
    document.getElementById('coachOk')?.click();
    window.requestAnimationFrame = () => 0; // from here on only adv() moves time
    let ts = performance.now() + 1000;
    window.adv = (s, dt = 0.05) => { for (let t = 0; t < s - 1e-9; t += dt) { ts = Math.max(ts, last) + dt * 1000; loopFrame(ts); } };
    window.woundCount = () => segs.reduce((a, s) => a + s.wounds.length, 0);
    window.chest = () => ({ x: P[SEG.chest.a].x, y: P[SEG.chest.a].y });
    window.cast = (id, x, y) => { selectTool(id); powerTap(0, { x, y }); };
    setMap(map); reset(); for (let i = 0; i < 100 && T < 0.5; i++) adv(0.1); // the clock only starts once the game has warmed up
  }, map);
  return {
    page, errors,
    run: (f, ...a) => page.evaluate(f, ...a),
    close: async () => { await browser.close(); server.close(); },
  };
}
