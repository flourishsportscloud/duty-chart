/* FIS shell: shared reliability layer for every FIS staff app (ES5, no dependencies).
   Loaded first in <head>. Does not change features or data. */
(function (w, d) {
  'use strict';
  if (w.FIS && w.FIS._v) return;
  /* staff whose access has been removed (fis/block.js) — loaded before the app starts */
  if (!w.__fisBlock) { try { var bsrc = ((d.currentScript && d.currentScript.src) || '../fis/shell.js').replace(/shell\.js.*$/, 'block.js?v=2'); if (d.readyState === 'loading') d.write('<script src="' + bsrc + '"><\/script>'); else { var bj = d.createElement('script'); bj.src = bsrc; (d.head || d.documentElement).appendChild(bj); } } catch (e) {} }
  var FIS = w.FIS = { _v: 6, pending: 0 };
  /* sharp WhatsApp report pictures (pages / PDF) */
  if (!w.FISShare) { var sj = d.createElement('script'); sj.src = '../fis/share.js?v=1'; (d.head || d.documentElement).appendChild(sj); }
  var lastTouch = 0, overlays = 0, ownsHistory = false, bar;
  var OVERLAY = '.sheet,.modal,.dlg,.drawer,.overlay,.sheet-bg,[role=dialog]';
  function ls(f) { try { return f(); } catch (e) { return undefined; } }

  /* ---- 0. detect apps that manage history themselves (leave them alone) ---- */
  var oAdd = w.addEventListener;
  w.addEventListener = function (t) { if (t === 'popstate' || t === 'hashchange') ownsHistory = true; return oAdd.apply(this, arguments); };
  var oPush = history.pushState;
  history.pushState = function () { if (!FIS._own) ownsHistory = true; return oPush.apply(this, arguments); };

  /* ---- 1. touch: no pull-to-refresh, no long-press menus on buttons/tiles ---- */
  var css = d.createElement('style');
  css.textContent =
    'html,body{overscroll-behavior-y:none}' +
    '.sheet,.modal,.dlg,.drawer,.panel,[class*=scroll]{overscroll-behavior:contain}' +
    'button,.btn,[role=button],.tab,.tile,.chip,.fchip,.card,.lc,nav a,summary,label.opt,.seg label{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
    'input,textarea,select,[contenteditable],[contenteditable] *{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}' +
    '#fis-bar{position:fixed;left:0;right:0;top:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none;padding:4px 8px;font:600 13px/1.3 system-ui,sans-serif}' +
    '#fis-bar>div{pointer-events:auto;max-width:520px;width:100%;padding:8px 12px;border-radius:10px;color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.3);text-align:center}' +
    '#fis-bar .off{background:#8a5a00}#fis-bar .err{background:#a32a22}#fis-bar .new{background:#1E3560;cursor:pointer}#fis-bar .pend{background:#355c9a}#fis-bar .info{background:#2d3a4d}';
  (d.head || d.documentElement).appendChild(css);
  var SEL = 'button,.btn,[role=button],.tab,.tile,.chip,.fchip,.card,.lc,nav a,summary';
  function editable(t) { return t && t.closest && t.closest('input,textarea,select,[contenteditable]'); }
  d.addEventListener('contextmenu', function (e) {
    if (editable(e.target)) return;
    if (e.target.closest && e.target.closest(SEL)) e.preventDefault();
  }, true);
  ['touchstart', 'touchmove', 'pointerdown', 'keydown', 'input'].forEach(function (n) {
    d.addEventListener(n, function () { lastTouch = Date.now(); }, { passive: true, capture: true });
  });

  /* ---- status bar (offline / pending / errors / new version) ---- */
  function ensureBar() {
    if (bar && bar.parentNode) return bar;
    bar = d.createElement('div'); bar.id = 'fis-bar';
    (d.body || d.documentElement).appendChild(bar); return bar;
  }
  function note(cls, text, key, ms, onTap) {
    var b = ensureBar(), old = key && b.querySelector('[data-k="' + key + '"]');
    if (old) { old.textContent = text; return old; }
    var n = d.createElement('div'); n.className = cls; n.textContent = text; if (key) n.setAttribute('data-k', key);
    if (onTap) n.onclick = onTap;
    b.appendChild(n); if (ms) setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, ms); return n;
  }
  function drop(key) { var n = bar && bar.querySelector('[data-k="' + key + '"]'); if (n && n.parentNode) n.parentNode.removeChild(n); }
  FIS.note = note;
  function net() { if (navigator.onLine === false) note('off', 'Offline. Your changes will wait on this phone and send when the internet is back.', 'off'); else drop('off'); }
  w.addEventListener('online', net); w.addEventListener('offline', net);
  d.addEventListener('DOMContentLoaded', net);
  FIS.setPending = function (n) {
    FIS.pending = n | 0;
    if (FIS.pending > 0) note('pend', FIS.pending + (FIS.pending === 1 ? ' change' : ' changes') + ' waiting to send', 'pend'); else drop('pend');
  };
  FIS.dirty = function () { return FIS.pending > 0; };
  w.addEventListener('beforeunload', function (e) { if (FIS.dirty()) { e.preventDefault(); e.returnValue = ''; return ''; } });

  /* ---- 2. global error handler + storage warnings ---- */
  var lastErr = 0;
  function logErr(kind, msg, src) {
    ls(function () {
      var a = JSON.parse(localStorage.getItem('fis_errlog') || '[]'); a.push({ t: new Date().toISOString(), k: kind, m: String(msg).slice(0, 300), s: String(src || '').slice(0, 120), u: location.pathname });
      localStorage.setItem('fis_errlog', JSON.stringify(a.slice(-30)));
    });
  }
  function friendly(kind, msg, src) {
    logErr(kind, msg, src);
    var now = Date.now(); if (now - lastErr < 10000) return; lastErr = now;
    note('err', 'Something went wrong. Your saved data is safe. Tap to reload.', 'err', 8000, function () { location.reload(); });
  }
  w.addEventListener('error', function (e) {
    var m = e && e.message || ''; if (/ResizeObserver|^Script error\.?$/.test(m) && !e.filename) return; if (m === 'Script error.') return;
    friendly('error', m, e.filename + ':' + e.lineno);
  });
  w.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason, m = r && (r.message || r) || 'rejection'; if (/Failed to fetch|NetworkError|Load failed/i.test(String(m))) { logErr('net', m); return; }
    friendly('promise', m, '');
  });
  /* ---- storage limit: saved copies of server data that are safe to drop (each app downloads them again) ---- */
  var quotaShown = false;
  function isQuota(e) { return e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014); }
  function isCache(k) {
    if (/^pc2_(fu|cs|rm|ak|cq|ad|rt)$/.test(k)) return true;                       /* Parent Connect copies of shared records (also kept in IndexedDB) */
    if (/^cd_c\d+$/.test(k) || k === 'cd_boot') return true;
    if (k === 'fisTA:gcache') return true;                                        /* Student Entry Exit copy: downloaded again on next open */                     /* Class Desk class copies */
    if (/^fis-cc-(v2|base|ver)$/.test(k)) {                                      /* Co-curricular copy: only when nothing is waiting to send */
      if (/\/cocurricular\//.test(location.pathname)) return false;
      return ls(function () { return localStorage.getItem('fis-cc-dirty') !== '1'; }) === true;
    }
    return false;
  }
  function freeCaches(keep) {
    var list = [], i, k, n = 0;
    ls(function () { for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (k && k !== keep && isCache(k)) list.push([k, (localStorage.getItem(k) || '').length]); } });
    list.sort(function (a, b) { return b[1] - a[1]; });
    list.forEach(function (x) { ls(function () { localStorage.removeItem(x[0]); n++; }); });
    if (n) logErr('quota', 'freed ' + n + ' saved copies', keep);
    return n > 0;
  }
  /* on open: if storage is nearly at the limit, drop the saved copies before any app hits the wall */
  ls(function () { var t = 0, i, k; for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); t += k.length + (localStorage.getItem(k) || '').length; } if (t > 4200000) freeCaches(''); });
  var sProto = w.Storage && Storage.prototype, oSet = sProto && sProto.setItem, oRem = sProto && sProto.removeItem;
  var SESSION_KEY = /tok|token|(^|[-_])me$|key$|_me$/i;
  if (sProto) {
    sProto.setItem = function (k, v) {
      try { oSet.call(this, k, v); }
      catch (e) {
        if (!isQuota(e)) throw e;
        /* The browser gives all FIS apps together about 5 MB (not the phone's free space).
           First drop saved copies that can be downloaded again, then try once more. Only warn if it still fails. */
        var ok = false;
        if (this === w.localStorage && freeCaches(k)) { try { oSet.call(this, k, v); ok = true; } catch (e2) {} }
        if (!ok) {
          if (!quotaShown) { quotaShown = true; ls(function () { var z = [], i, kk; for (i = 0; i < localStorage.length; i++) { kk = localStorage.key(i); z.push([kk, (localStorage.getItem(kk) || '').length]); } z.sort(function (p, q) { return q[1] - p[1]; }); logErr('quota-full', z.slice(0, 6).map(function (x) { return x[0] + ':' + x[1]; }).join(' '), k); }); note('err', 'This app could not keep an offline copy (browser limit, not phone space). Stay online until it shows Saved.', 'quota', 10000); }
          throw e;
        }
      }
      if (this === w.localStorage && SESSION_KEY.test(k) && String(v).length < 2048) idb('put', k, String(v));
    };
    sProto.removeItem = function (k) { oRem.call(this, k); if (this === w.localStorage && SESSION_KEY.test(k)) idb('del', k); };
  }

  /* ---- 3. keep the login: ask the phone not to evict storage, mirror session keys to IndexedDB ---- */
  ls(function () { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); });
  var DBN = 'fis-session-' + location.pathname.split('/').slice(0, 3).join('/');
  function idb(op, k, v, cb) {
    try {
      var rq = indexedDB.open(DBN, 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore('kv'); };
      rq.onerror = function () { cb && cb(); };
      rq.onsuccess = function () {
        var db = rq.result, tx = db.transaction('kv', op === 'all' ? 'readonly' : 'readwrite'), st = tx.objectStore('kv');
        if (op === 'put') st.put(v, k); else if (op === 'del') st.delete(k);
        else if (op === 'all') { var o = {}, c = st.openCursor(); c.onsuccess = function () { var x = c.result; if (x) { o[x.key] = x.value; x.continue(); } else cb && cb(o); }; }
        tx.oncomplete = function () { db.close(); }; tx.onerror = function () { db.close(); cb && cb(); };
      };
    } catch (e) { cb && cb(); }
  }
  (function restore() {
    if (!w.indexedDB) return;
    idb('all', 0, 0, function (o) {
      if (!o) return; var n = 0;
      Object.keys(o).forEach(function (k) { if (ls(function () { return localStorage.getItem(k); }) === null) { ls(function () { oSet.call(localStorage, k, o[k]); n++; }); } });
      if (n && !ls(function () { return sessionStorage.getItem('fis_restored'); })) { ls(function () { sessionStorage.setItem('fis_restored', '1'); }); location.reload(); }
    });
  })();

  /* ---- 4. no surprise refresh: hold timers while the user is touching, typing or has a popup open ---- */
  var oInt = w.setInterval;
  function busy() {
    var a = d.activeElement;
    return (Date.now() - lastTouch < 4000) || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || (a && a.isContentEditable)) || overlays > 0;
  }
  FIS.busy = busy;   /* apps can ask before redrawing */
  w.setInterval = function (fn, ms) {
    if (typeof fn !== 'function' || !(ms >= 8000)) return oInt.apply(w, arguments);
    var extra = Array.prototype.slice.call(arguments, 2), waiting = false;
    return oInt.call(w, function () {
      if (d.hidden) return;
      if (busy()) { if (waiting) return; waiting = true; (function wait() { setTimeout(function () { if (d.hidden) { waiting = false; return; } if (busy()) wait(); else { waiting = false; try { fn.apply(w, extra); } catch (e) { friendly('timer', e && e.message, ''); } } }, 1500); })(); return; }
      fn.apply(w, extra);
    }, ms);
  };
  /* new version: show a banner, reload only when the user taps (never mid-edit) */
  FIS.newVersion = function (url) { note('new', 'New version ready. Tap to refresh.', 'ver', 0, function () { if (url) location.replace(url); else location.reload(); }); };

  /* ---- 5. phone Back: one popup at a time, and "press back again" at home ---- */
  function visible(el) { var r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; var s = getComputedStyle(el); return s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0'; }
  /* a popup counts once: fixed/absolute overlays, and dialogs (role=dialog / aria-modal) even when laid out inside a fixed backdrop */
  function openOverlays() { var out = []; [].forEach.call(d.querySelectorAll(OVERLAY + ',[aria-modal=true]'), function (el) {
      if (el.closest('#fis-bar') || !visible(el) || el.getBoundingClientRect().height <= 80) return;
      if (getComputedStyle(el).position === 'static' && !el.matches('[role=dialog],[aria-modal=true]')) return;
      if (out.some(function (o) { return o.contains(el) || el.contains(o); })) return;
      out.push(el); }); return out; }
  function closeTop() {
    var list = openOverlays(); if (!list.length) return false; var el = list[list.length - 1];
    var b = el.querySelector('[data-close],[data-x],.close,.x,[aria-label="Close"],[aria-label="Back"],#close');
    if (!b) { [].some.call(el.querySelectorAll('button,[role=button]'), function (c) { if (/^\s*(close|cancel|back|done|×|✕|x)\s*$/i.test(c.textContent)) { b = c; return true; } }); }
    if (b) { b.click(); return true; } return false;
  }
  var pushedFor = 0, exitArmed = false, scanT;
  function scan() {
    if (ownsHistory) return; var n = openOverlays().length;
    if (n > overlays) { for (var i = overlays; i < n; i++) { FIS._own = 1; oPush.call(history, { fisOv: 1 }, ''); FIS._own = 0; pushedFor++; } }
    else if (n < overlays && pushedFor > 0 && !FIS._popping) { var k = overlays - n; pushedFor -= k; FIS._popping = 1; history.go(-k); setTimeout(function () { FIS._popping = 0; }, 400); }
    overlays = n;
  }
  function queueScan() { clearTimeout(scanT); scanT = setTimeout(scan, 60); }
  d.addEventListener('DOMContentLoaded', function () {
    new MutationObserver(queueScan).observe(d.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'open'] });
    setTimeout(function () { if (ownsHistory) return; ls(function () { history.replaceState({ fisBase: 1 }, ''); FIS._own = 1; oPush.call(history, { fisHome: 1 }, ''); FIS._own = 0; }); }, 400);
  });
  oAdd.call(w, 'popstate', function (e) {
    if (ownsHistory) return;
    if (FIS._popping) return;
    if (overlays > 0 && pushedFor > 0) { FIS._popping = 1; pushedFor--; closeTop(); setTimeout(function () { FIS._popping = 0; scan(); }, 150); return; }
    var st = e.state || {};
    if (st.fisBase) {
      if (exitArmed) { exitArmed = false; history.back(); return; }
      exitArmed = true; note('info', 'Press back again to exit', 'exit', 2500); setTimeout(function () { exitArmed = false; }, 2500);
      FIS._own = 1; oPush.call(history, { fisHome: 1 }, ''); FIS._own = 0;
    }
  });

  /* ---- 5b. home-screen app (iPhone / iPad): no browser bar, so give a small Hub / Refresh button ---- */
  var SHELL_SRC = (d.currentScript && d.currentScript.src) || '';
  var standalone = w.navigator.standalone === true || (w.matchMedia && w.matchMedia('(display-mode: standalone)').matches);
  if (standalone) d.addEventListener('DOMContentLoaded', function () {
    var onHub = /\/fis\/(index\.html)?$/.test(location.pathname);
    var st = d.createElement('style');
    st.textContent = '#fis-nav{position:fixed;left:10px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147482000;font:600 14px/1 system-ui,sans-serif}' +
      '#fis-nav>button{width:40px;height:40px;border-radius:20px;border:1px solid rgba(255,255,255,.5);background:rgba(20,35,75,.82);color:#fff;font-size:18px;box-shadow:0 2px 8px rgba(0,0,0,.25)}' +
      '#fis-nav .m{position:absolute;left:0;bottom:48px;background:#fff;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.25);padding:6px;display:none;min-width:170px}' +
      '#fis-nav.on .m{display:block}#fis-nav .m a{display:block;padding:12px 14px;border-radius:8px;color:#14234B;text-decoration:none}#fis-nav .m a:active{background:#EEF1F8}';
    d.head.appendChild(st);
    var n = d.createElement('div'); n.id = 'fis-nav';
    n.innerHTML = '<div class="m">' + (onHub ? '' : '<a href="#" data-a="hub">⌂ Staff Hub</a>') + '<a href="#" data-a="re">⟳ Refresh this page</a></div><button type="button" aria-label="Staff Hub and refresh">' + (onHub ? '⟳' : '⌂') + '</button>';
    d.body.appendChild(n);
    n.querySelector('button').onclick = function (e) { e.stopPropagation(); n.classList.toggle('on'); };
    d.addEventListener('click', function () { n.classList.remove('on'); });
    n.querySelector('.m').onclick = function (e) { var a = e.target.getAttribute('data-a'); if (!a) return; e.preventDefault();
      if (a === 'hub') location.href = SHELL_SRC ? new URL('../fis/', SHELL_SRC).href : '../fis/';
      else { var h = location.hash, b = location.href.split('#')[0].replace(/([?&])_r=\d+(&|$)/, function (m, x, y) { return y ? x : ''; }); location.replace(b + (b.indexOf('?') < 0 ? '?' : '&') + '_r=' + Date.now() + h); } };
  });

  /* ---- 6. service worker: versioned app-shell cache, network first ---- */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    var me = d.currentScript && d.currentScript.src;
    if (me) {
      var swUrl = new URL('../sw.js', me).href;
      navigator.serviceWorker.register(swUrl).then(function (reg) {
        function swTap(r) { note('new', 'New version ready. Tap to refresh.', 'ver', 0, function () { var w2 = r.waiting; if (w2) { navigator.serviceWorker.addEventListener('controllerchange', function () { location.reload(); }); w2.postMessage('SKIP_WAITING'); setTimeout(function () { location.reload(); }, 1500); } else location.reload(); }); }
        function watch(sw) { sw.addEventListener('statechange', function () { if (sw.state === 'installed' && navigator.serviceWorker.controller) swTap(reg); }); }
        if (reg.waiting && navigator.serviceWorker.controller) swTap(reg);
        reg.addEventListener('updatefound', function () { if (reg.installing) watch(reg.installing); });
        var had = !!navigator.serviceWorker.controller;
                d.addEventListener('visibilitychange', function () { if (!d.hidden) reg.update().catch(function () {}); });
      }).catch(function () {});
    }
  }

  /* ---- WhatsApp text → image card (copy as picture; share sheet or download as fallback) ---- */
  function waCanvas(text, opt) {
    opt = opt || {};
    var W = 1080, P = 64, FS = 34, LH = 50, cv = d.createElement('canvas'), x = cv.getContext('2d');
    var font = function (b, i, sz) { return (i ? 'italic ' : '') + (b ? '700 ' : '400 ') + (sz || FS) + 'px system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Color Emoji",sans-serif'; };
    var lines = String(text || '').replace(/\r/g, '').split('\n'), title = opt.title || '';
    if (!title && /^\*[^*]+\*/.test(lines[0] || '')) { title = lines.shift(); }
    title = title.replace(/[*_]/g, '');
    /* lay out: each line → runs {t,b,i}; wrap to width */
    var rows = [];
    lines.forEach(function (ln) {
      var head = /^\*[^*]+\*\s*$/.test(ln.trim()), sub = /^_[^_]+_\s*$/.test(ln.trim()), bullet = /^\*\s/.test(ln);
      var txt = bullet ? ln.replace(/^\*\s/, '') : ln, ind = bullet ? 38 : 0;
      if (!ln.trim()) { rows.push({gap: 1}); return; }
      var runs = [], re = /(\*[^*\n]+\*|_[^_\n]+_)/g, last = 0, m;
      while ((m = re.exec(txt))) { if (m.index > last) runs.push({t: txt.slice(last, m.index)}); runs.push({t: m[0].slice(1, -1), b: m[0][0] === '*', i: m[0][0] === '_'}); last = re.lastIndex; }
      if (last < txt.length) runs.push({t: txt.slice(last)});
      if (head) runs = [{t: txt.trim().slice(1, -1), b: 1}]; if (sub) runs = [{t: txt.trim().slice(1, -1), b: 1, i: 0}];
      var words = []; runs.forEach(function (r) { r.t.split(/(\s+)/).forEach(function (w) { if (w) words.push({t: w, b: r.b, i: r.i}); }); });
      var max = W - 2 * P - ind - (head ? 36 : 0), cur = [], wd = 0, first = true;
      var push = function () { rows.push({runs: cur, ind: ind, head: head, sub: sub, bullet: bullet && first}); first = false; cur = []; wd = 0; };
      words.forEach(function (w) { x.font = font(w.b || head || sub, w.i, head ? 36 : FS); var ww = x.measureText(w.t).width;
        if (wd + ww > max && cur.length && !/^\s+$/.test(w.t)) push(); if (!cur.length && /^\s+$/.test(w.t)) return; cur.push({t: w.t, b: w.b, i: w.i, w: ww}); wd += ww; });
      if (cur.length) push();
    });
    var HH = 168, body = rows.reduce(function (h, r) { return h + (r.gap ? 18 : r.head ? LH + 26 : LH); }, 0);
    var H = HH + body + P + 70, sc = 1;
    cv.width = W * sc; cv.height = H * sc; x.scale(sc, sc);
    x.fillStyle = '#F7F5F0'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#1F2D5A'; x.fillRect(0, 0, W, HH); x.fillStyle = '#C9A227'; x.fillRect(0, HH - 8, W, 8);
    x.fillStyle = '#C9A227'; x.font = font(1, 0, 24); x.fillText('FLOURISH INTERNATIONAL SCHOOL', P, 58);
    x.fillStyle = '#FFFFFF'; x.font = font(1, 0, 44); var tt = title || 'FIS Update'; while (x.measureText(tt).width > W - 2 * P && tt.length > 4) tt = tt.slice(0, -2); x.fillText(tt, P, 122);
    var y = HH + 30;
    rows.forEach(function (r) {
      if (r.gap) { y += 18; return; }
      if (r.head) { y += 26; x.fillStyle = '#1F2D5A'; x.fillRect(P, y - 4, 6, LH - 8); }
      var cx = P + r.ind + (r.head ? 22 : 0), by = y + 36;
      if (r.bullet) { x.fillStyle = '#C9A227'; x.beginPath(); x.arc(P + 14, by - 11, 6, 0, 7); x.fill(); }
      r.runs.forEach(function (w) { x.font = font(w.b || r.head || r.sub, w.i, r.head ? 36 : FS); x.fillStyle = r.head ? '#1F2D5A' : r.sub ? '#9B1B30' : '#1d2433'; x.fillText(w.t, cx, by); cx += w.w; });
      y += LH;
    });
    x.fillStyle = '#8a8f9c'; x.font = font(0, 0, 22); x.fillText('FIS Staff Hub · ' + new Date().toLocaleString('en-IN', {day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'}), P, H - 34);
    return cv;
  }
  FIS.waCanvas = waCanvas;
  /* copies the picture; returns 'image' | 'shared' | 'saved' | 'text' */
  FIS.waImage = function (text, opt) {
    opt = opt || {};
    var cv = waCanvas(text, opt), name = (opt.file || 'FIS-update') + '.png';
    var blobP = new Promise(function (ok, no) { cv.toBlob(function (b) { b ? ok(b) : no(new Error('no image')); }, 'image/png'); });
    var copy = function () {
      if (!(w.ClipboardItem && navigator.clipboard && navigator.clipboard.write)) return Promise.reject(new Error('no clipboard image'));
      return navigator.clipboard.write([new w.ClipboardItem({'image/png': blobP})]).then(function () { return 'image'; });
    };
    var share = function () { return blobP.then(function (b) { var f = new File([b], name, {type: 'image/png'});
      if (navigator.canShare && navigator.canShare({files: [f]})) return navigator.share({files: [f]}).then(function () { return 'shared'; });
      var a = d.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; d.body.appendChild(a); a.click(); a.remove(); return 'saved'; }); };
    return copy().catch(share).catch(function (e) {
      if (e && e.name === 'AbortError') return 'cancel';
      return origWT(String(text)).then(function () { return 'text'; }); });
  };
  /* Every app: a "Copy … for WhatsApp" button now copies a picture card instead of plain text.
     The app's own text is turned into the card, so no app needs changing. Links and one-line copies stay text. */
  var origWT = function (t) { return navigator.clipboard && nativeWT ? nativeWT.call(navigator.clipboard, t) : Promise.reject(new Error('no clipboard')); };
  var nativeWT = navigator.clipboard && navigator.clipboard.writeText, waClickAt = 0;
  var isWaBtn = function (el) { el = el && el.closest && el.closest('button,a,[role=button]'); if (!el) return false; var t = (el.textContent || '') + ' ' + (el.getAttribute('aria-label') || '');
    return /whats ?app/i.test(t) && /copy/i.test(t) && !/link/i.test(t); };
  d.addEventListener('click', function (e) { if (isWaBtn(e.target)) waClickAt = Date.now(); }, true);
  if (nativeWT) {
    try {
      navigator.clipboard.writeText = function (t) {
        t = String(t == null ? '' : t);
        if (Date.now() - waClickAt < 4000 && t.split('\n').length > 2 && !/^https?:\/\/\S+$/.test(t.trim())) {
          waClickAt = 0;
          return FIS.waImage(t).then(function (r) { if (r !== 'image' && r !== 'text' && FIS.waMsg[r]) note('info', FIS.waMsg[r], 'wa', 3500); });
        }
        return nativeWT.call(navigator.clipboard, t);
      };
    } catch (e) {}
  }
  /* relabel the buttons so staff know a picture is copied */
  var relabel = function (root) { try { var it = d.createTreeWalker(root || d.body, NodeFilter.SHOW_TEXT, null), n; while ((n = it.nextNode())) {
      if (/Copy( all)? for WhatsApp/.test(n.nodeValue) && n.parentNode && n.parentNode.closest && n.parentNode.closest('button')) n.nodeValue = n.nodeValue.replace(/Copy( all)? for WhatsApp/, 'Copy image for WhatsApp'); } } catch (e) {} };
  var relT = 0; var relQ = function () { clearTimeout(relT); relT = setTimeout(function () { relabel(); }, 60); };
  if (w.MutationObserver) d.addEventListener('DOMContentLoaded', function () { relabel(); new MutationObserver(relQ).observe(d.body, {childList: true, subtree: true, characterData: true}); });
  FIS.waMsg = { image: 'Image copied – paste it in WhatsApp', shared: 'Shared', saved: 'Image saved – send it in WhatsApp', text: 'Copied as text – paste it in WhatsApp', cancel: '' };
})(window, document);
/* Transport Operations: dashboard tick lists (tdaily/ticks.js) */
(function(){var p=location.pathname;if(!/\/tdaily\/(index\.html)?$/.test(p)||/driver=1/.test(location.search))return;
  document.addEventListener('DOMContentLoaded',function(){var s=document.createElement('script');s.src='ticks.js?v=202612261400';document.body.appendChild(s)})})();
