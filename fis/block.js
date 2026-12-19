/* FIS: staff whose access to the FIS staff apps has been removed.
   16 Dec 2026: Shaan (Shaan Siddiqui), on the Director's instruction.
   19 Dec 2026: Renu (Renu Harsh), on the Director's instruction. (Not Renuka Tak.)
   Loaded by fis/shell.js (and directly by apps that do not load the shell).
   - A sign-in with a blocked name is refused before it reaches the app's server.
   - If a blocked name is already signed in on a phone, the app is covered by an "access removed" screen
     and stops talking to its server. Another staff member can sign in on that phone with "Sign in as someone else". */
(function (w, d) {
  'use strict';
  if (w.__fisBlock) return; w.__fisBlock = 1;
  var BLOCK = ['shaan', 'shaan siddiqui', 'renu', 'renu harsh'];
  var MSG = 'Your access to the FIS staff apps has been removed. Please contact the office.';
  function bad(n) {
    n = String(n == null ? '' : n).trim().toLowerCase().replace(/\s+/g, ' ');
    if (!n) return false;
    return BLOCK.indexOf(n) >= 0 || BLOCK.indexOf(n.split(' ')[0]) >= 0;
  }
  function namesIn(v) {
    if (v == null || v.length > 4000) return [];
    var j; try { j = JSON.parse(v); } catch (e) { j = v; }
    if (typeof j === 'string') return [j];
    if (j && typeof j === 'object') return [j.name, j.n, j.me, j.user, j.who && j.who.name].filter(function (x) { return typeof x === 'string'; });
    return [];
  }
  var KEY = /(name|(^|[_:\-.])me$|who|user|staff|login)/i, NOT = /teacher|tch|filter|sel|pick|last|search|student|stu/i;
  function blockedKeys() {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i); if (!KEY.test(k) || NOT.test(k)) continue;
        var ns = namesIn(localStorage.getItem(k));
        for (var x = 0; x < ns.length; x++) if (bad(ns[x])) { out.push(k); break; }
      }
    } catch (e) {}
    return out;
  }
  var isOn = false;
  function cover() {
    if (isOn || !d.body) return; isOn = true;
    var o = d.createElement('div');
    o.id = 'fisBlocked';
    o.setAttribute('style', 'position:fixed;inset:0;z-index:2147483647;background:#14284B;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;font:16px/1.5 system-ui,-apple-system,Roboto,Arial,sans-serif;text-align:center');
    o.innerHTML = '<div style="max-width:340px"><div style="font-size:20px;font-weight:700;margin-bottom:8px">Access removed</div><div style="color:#D6DCEA;margin-bottom:20px">' + MSG + '</div><button id="fisBlkOut" style="background:#fff;color:#14284B;border:0;border-radius:10px;padding:10px 16px;font:600 15px system-ui,sans-serif">Sign in as someone else</button></div>';
    d.body.appendChild(o);
    d.getElementById('fisBlkOut').onclick = function () {
      blockedKeys().forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
      try { Object.keys(localStorage).forEach(function (k) { if (/tok|token|sess|auth/i.test(k)) localStorage.removeItem(k); }); } catch (e) {}
      location.reload();
    };
  }
  function check() { if (blockedKeys().length) { if (d.body) cover(); else d.addEventListener('DOMContentLoaded', cover); return true; } return false; }
  /* refuse a blocked sign-in, and stop all server calls once a blocked name is signed in */
  var of = w.fetch;
  if (of) w.fetch = function (u, o) {
    var b = o && typeof o.body === 'string' ? o.body : '';
    if ((b && /login/i.test(b) && /(^|[^a-z])(shaan|renu)([^a-z]|$)/i.test(b)) || isOn || blockedKeys().length) {
      setTimeout(check, 0);
      return Promise.resolve(new Response(JSON.stringify({ ok: false, auth: true, error: MSG, err: MSG }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    }
    return of.apply(this, arguments);
  };
  check();
  setInterval(check, 4000);
})(window, document);
