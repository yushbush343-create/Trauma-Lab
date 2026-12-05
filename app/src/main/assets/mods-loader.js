// Injected by MainActivity after the page loads. window.__folderMods = [[name, code], ...] from the phone's mods folder.
// JS mods are CODE: they stay off until you allow them one by one. .html mods are whole pages, played in a sealed frame.
(function () {
  var KEY = 'bl.jsmods', PAGES = 'bl.pages', ALLOW = 'bl.allow', BOOT = 'bl.boot', OFF = 'bl.off', MAX = 512 * 1024, MAXP = 2 * 1024 * 1024;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function toast(t) { try { AndroidMods.toast(t); } catch (e) {} }
  function jget(k) { try { return JSON.parse(get(k)) || {}; } catch (e) { return {}; } }
  function load() { return jget(KEY); }
  function allowed(n) { return !!jget(ALLOW)[n]; }
  function setAllow(n, on) { var a = jget(ALLOW); if (on) a[n] = 1; else delete a[n]; set(ALLOW, JSON.stringify(a)); }
  function kind(f) { return /\.css$/i.test(f) ? 'css' : /\.html?$/i.test(f) ? 'page' : /\.js$/i.test(f) ? 'code' : ''; }
  function isMod(f) { return !!kind(f.name); }

  function run(name, code) {
    try {
      if (kind(name) === 'css') {
        var s = document.createElement('style');
        s.textContent = code;
        document.head.appendChild(s);
      } else new Function('lab', code)(window.__lab);
    } catch (e) { toast('Mod ' + name + ': ' + e); }
  }

  // A page mod opens over the game in a sealed frame: scripts run, but no access to the game, its saves or the network origin.
  function play(name) {
    var html = jget(PAGES)[name];
    if (html == null) return toast(name + ' not found');
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;flex-direction:column';
    var bar = document.createElement('div');
    bar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:#12171b;color:#e7ecef;font:13px sans-serif';
    var t = document.createElement('span');
    t.textContent = name + ' (sealed page)';
    var x = document.createElement('button');
    x.textContent = 'Close';
    x.style.cssText = 'padding:6px 14px;border-radius:6px;border:1px solid #2a3239;background:#181d22;color:#e7ecef';
    x.onclick = function () { d.remove(); };
    bar.appendChild(t); bar.appendChild(x);
    var fr = document.createElement('iframe');
    fr.setAttribute('sandbox', 'allow-scripts allow-pointer-lock');
    fr.style.cssText = 'flex:1;border:0;width:100%;background:#fff';
    fr.srcdoc = html;
    d.appendChild(bar); d.appendChild(fr);
    document.body.appendChild(d);
  }

  function importMod(f) {
    var k = kind(f.name);
    if (f.size > (k === 'page' ? MAXP : MAX)) return toast(f.name + ' is too big (max ' + (k === 'page' ? '2 MB' : '512 KB') + ')');
    var r = new FileReader();
    r.onerror = function () { toast('Could not read ' + f.name); };
    r.onload = function () {
      var store = k === 'page' ? PAGES : KEY, m = jget(store), existed = f.name in m;
      m[f.name] = r.result;
      if (!set(store, JSON.stringify(m))) return toast('Not enough storage for ' + f.name);
      del(OFF);
      if (k === 'page') toast(f.name + (existed ? ' updated.' : ' imported.') + ' Press Play in the Mods menu.');
      else if (k === 'code') toast(f.name + ' is CODE: allow it in the Mods menu to run it.');
      else if (existed) toast(f.name + ' updated. Restart the app to apply.');
      else { run(f.name, r.result); toast(f.name + ' imported.'); }
      render();
    };
    r.readAsText(f);
  }

  function chip(text, col) {
    var c = document.createElement('b');
    c.textContent = text;
    c.style.cssText = 'font:700 10px sans-serif;letter-spacing:.06em;padding:2px 6px;border-radius:4px;margin-right:6px;color:#0b0e10;background:' + col;
    return c;
  }

  // A small "Mods" box under the Mods tab's import button.
  function render() {
    var old = document.querySelector('[data-bl]');
    if (old) old.remove();
    var inp = document.getElementById('modsFile');
    if (!inp) return;
    var m = load(), pg = jget(PAGES), box = document.createElement('div');
    box.dataset.bl = '1';
    box.style.cssText = 'margin:10px 0;padding:10px;border:1px solid #2a3239;border-radius:8px;font:14px sans-serif;color:#e7ecef';
    function row(label, tag, col, btns) {
      var d = document.createElement('div');
      d.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin:4px 0';
      var t = document.createElement('span');
      if (tag) t.appendChild(chip(tag, col));
      t.appendChild(document.createTextNode(label));
      d.appendChild(t);
      var w = document.createElement('span');
      (btns || []).forEach(function (b) {
        var e = document.createElement('button');
        e.textContent = b[0];
        e.style.cssText = 'margin-left:6px;padding:4px 10px;border-radius:6px;border:1px solid #2a3239;background:#181d22;color:#e7ecef';
        e.onclick = b[1];
        w.appendChild(e);
      });
      d.appendChild(w);
      box.appendChild(d);
    }
    row('Import .js (CODE), .css, or a whole .html page with the button above. CODE stays off until you allow it.');
    if (get(OFF) === '1') row('OFF: the last start failed', '', '', [['Turn on', function () { del(OFF); toast('Restart the app to turn code mods on.'); render(); }]]);
    Object.keys(pg).sort().forEach(function (n) {
      row(n, 'PAGE', '#6ab0ff', [['Play', function () { play(n); }], ['Remove', function () {
        var x = jget(PAGES); delete x[n]; set(PAGES, JSON.stringify(x)); render();
      }]]);
    });
    Object.keys(m).sort().forEach(function (n) {
      var cs = kind(n) === 'css', on = cs || allowed(n);
      row(n, cs ? 'CSS' : 'CODE', cs ? '#9ad87a' : on ? '#ffb347' : '#ff6a5a', [
        cs ? null : [on ? 'Block' : 'Allow', function () { setAllow(n, !on); toast(n + (on ? ' blocked.' : ' allowed.') + ' Restart the app to apply.'); render(); }],
        ['Remove', function () {
          var x = load(); delete x[n]; set(KEY, JSON.stringify(x)); setAllow(n, false);
          toast(n + ' removed. Restart the app to unload it.'); render();
        }]
      ].filter(Boolean));
    });
    inp.insertAdjacentElement('afterend', box);
  }

  // The Mods tab's own picker only takes .zip: widen it, and keep our files away from its zip importer.
  document.addEventListener('click', function (e) {
    if (e.target.id === 'modsFile') e.target.accept = '.zip,.js,.css,.html,.htm,application/zip,application/x-zip-compressed,text/html';
  }, true);
  document.addEventListener('change', function (e) {
    var inp = e.target;
    if (inp.id !== 'modsFile') return;
    var files = Array.prototype.slice.call(inp.files), mine = files.filter(isMod);
    if (!mine.length) return;
    var rest = files.filter(function (f) { return !isMod(f); }), dt = new DataTransfer();
    rest.forEach(function (f) { dt.items.add(f); });
    inp.files = dt.files;
    if (!rest.length) e.stopImmediatePropagation();
    mine.forEach(importMod);
  }, true);
  new MutationObserver(function () {
    if (document.getElementById('modsFile') && !document.querySelector('[data-bl]')) render();
  }).observe(document.body, { childList: true, subtree: true });

  var tries = 0;
  (function go() {
    if (!window.__lab && tries++ < 300) return setTimeout(go, 100);
    (window.__builtin || []).forEach(function (m) { run(m[0], m[1]); }); // built-in packs are not user mods: always on
    // If the last run never got 4 s past mod start, assume a mod broke the game and skip all code mods.
    if (get(BOOT) === '1') { set(OFF, '1'); del(BOOT); toast('Code mods turned off: the last start failed. Remove the bad mod in the Mods tab.'); }
    if (get(OFF) === '1') return;
    set(BOOT, '1');
    (window.__folderMods || []).forEach(function (m) { if (kind(m[0]) === 'css' || allowed('folder/' + m[0])) run(m[0], m[1]); else toast('Folder mod ' + m[0] + ' is CODE and not allowed.'); });
    var m = load();
    Object.keys(m).sort().forEach(function (n) { if (kind(n) === 'css' || allowed(n)) run(n, m[n]); });
    function ok() { del(BOOT); }
    setTimeout(ok, 4000);
    window.addEventListener('pagehide', ok); // a normal exit is not a failed start
    document.addEventListener('visibilitychange', function () { if (document.hidden) ok(); });
  })();
})();
