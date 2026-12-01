// Injected by MainActivity after the page loads. window.__folderMods = [[name, code], ...] from the phone's mods folder.
(function () {
  var KEY = 'bl.jsmods', BOOT = 'bl.boot', OFF = 'bl.off', MAX = 512 * 1024;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function toast(t) { try { AndroidMods.toast(t); } catch (e) {} }
  function load() { try { return JSON.parse(get(KEY)) || {}; } catch (e) { return {}; } }
  function isMod(f) { return /\.(js|css)$/i.test(f.name); }

  function run(name, code) {
    try {
      if (/\.css$/i.test(name)) {
        var s = document.createElement('style');
        s.textContent = code;
        document.head.appendChild(s);
      } else new Function('lab', code)(window.__lab);
    } catch (e) { toast('Mod ' + name + ': ' + e); }
  }

  function importMod(f) {
    if (f.size > MAX) return toast(f.name + ' is too big (max 512 KB)');
    var r = new FileReader();
    r.onerror = function () { toast('Could not read ' + f.name); };
    r.onload = function () {
      var m = load(), existed = f.name in m;
      m[f.name] = r.result;
      if (!set(KEY, JSON.stringify(m))) return toast('Not enough storage for ' + f.name);
      del(OFF);
      if (existed) toast(f.name + ' updated. Restart the app to apply.');
      else { run(f.name, r.result); toast(f.name + ' imported.'); }
      render();
    };
    r.readAsText(f);
  }

  // A small "JS mods" box under the Mods tab's import button.
  function render() {
    var old = document.querySelector('[data-bl]');
    if (old) old.remove();
    var inp = document.getElementById('modsFile');
    if (!inp) return;
    var m = load(), box = document.createElement('div');
    box.dataset.bl = '1';
    box.style.cssText = 'margin:10px 0;padding:10px;border:1px solid #2a3239;border-radius:8px;font:14px sans-serif;color:#e7ecef';
    function row(text, btn, fn) {
      var d = document.createElement('div');
      d.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin:4px 0';
      var t = document.createElement('span');
      t.textContent = text;
      d.appendChild(t);
      if (btn) {
        var b = document.createElement('button');
        b.textContent = btn;
        b.style.cssText = 'padding:4px 10px;border-radius:6px;border:1px solid #2a3239;background:#181d22;color:#e7ecef';
        b.onclick = fn;
        d.appendChild(b);
      }
      box.appendChild(d);
    }
    row('JS mods (.js / .css): import them with the button above');
    if (get(OFF) === '1') row('OFF: the last start failed', 'Turn on', function () { del(OFF); toast('Restart the app to turn JS mods on.'); render(); });
    Object.keys(m).sort().forEach(function (n) {
      row(n, 'Remove', function () {
        var x = load();
        delete x[n];
        set(KEY, JSON.stringify(x));
        toast(n + ' removed. Restart the app to unload it.');
        render();
      });
    });
    inp.insertAdjacentElement('afterend', box);
  }

  // The Mods tab's own picker only takes .zip: widen it, and keep .js/.css away from its zip importer.
  document.addEventListener('click', function (e) {
    if (e.target.id === 'modsFile') e.target.accept = '.zip,.js,.css,application/zip,application/x-zip-compressed';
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
    // If the last run never got 4 s past mod start, assume a mod broke the game and skip all JS mods.
    if (get(BOOT) === '1') { set(OFF, '1'); del(BOOT); toast('JS mods turned off: the last start failed. Remove the bad mod in the Mods tab.'); }
    if (get(OFF) === '1') return;
    set(BOOT, '1');
    (window.__folderMods || []).forEach(function (m) { run(m[0], m[1]); });
    var m = load();
    Object.keys(m).sort().forEach(function (n) { run(n, m[n]); });
    function ok() { del(BOOT); }
    setTimeout(ok, 4000);
    window.addEventListener('pagehide', ok); // a normal exit is not a failed start
    document.addEventListener('visibilitychange', function () { if (document.hidden) ok(); });
  })();
})();
