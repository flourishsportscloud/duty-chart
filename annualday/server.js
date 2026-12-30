/* Annual Day on the Staff Hub: sign-in, and saving to the school's Google Sheet (see Code.gs, SETUP.md).
   index.html is the same page as the Claude version. It asks for window.claude.use('db') and gets this store. */
(function () {
  'use strict';
  var API = 'https://script.google.com/macros/s/AKfycbyNcTQ0yCvqmdPRD6GaJFEqVgXSo3j3QwZ0k0I5DjKavY1GNoj3ANMdJAjKpd-Mh6H6/exec';   /* the live /exec address goes between these quotes */
  if (location.hostname === 'localhost') API = new URLSearchParams(location.search).get('api') || API;   /* testing only */
  var KEY = 'fisAnnualDay', QKEY = 'fisAnnualDayQueue', me = read(KEY), queue = read(QKEY) || [], docs = {}, rev = 0, subs = [], loaded = false, busy = false, ready, timer, wait = 0;
  var dbReady = new Promise(function (r) { ready = r; });
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function keep(k, v) { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch (e) {} }
  function note(t) { if (window.FIS && FIS.note) FIS.note('err', t, 'ad', 7000); }
  function call(fn, args) {
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, args: args, token: me && me.token }) })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) { var e = new Error(j.err || 'Server error'); e.server = 1; e.auth = j.auth; throw e; } return j.v; });
  }
  function obj(v) { return v && typeof v === 'object' && !Array.isArray(v); }
  function mix(a, b) { var o = Object.assign({}, a); Object.keys(b).forEach(function (k) { o[k] = obj(b[k]) ? mix(obj(o[k]) ? o[k] : {}, b[k]) : b[k]; }); return o; }
  function apply(o) { if (o.m === 'delete') delete docs[o.p]; else if (o.m === 'set') docs[o.p] = o.d; else if (docs[o.p]) docs[o.p] = mix(docs[o.p], o.d); }
  function snap(c) { return { docs: Object.keys(docs).filter(function (k) { return k.indexOf(c + '/') === 0; }).sort().map(function (k) { return { id: k.slice(c.length + 1), exists: true, data: function () { return docs[k]; } }; }) }; }
  function emit(cols) { subs.forEach(function (s) { if (!cols || cols[s.c]) s.f(snap(s.c)); }); }
  var base = {};                                  /* what the server last said, without our waiting changes */
  function take(v) {
    if (v.docs) { Object.keys(v.docs).forEach(function (k) { if (v.docs[k]) base[k] = v.docs[k]; else delete base[k]; }); }
    rev = v.rev; var first = !loaded, was = JSON.stringify(docs); docs = Object.assign({}, base); queue.forEach(apply);
    loaded = true; if (first) { ready(db); emit(); } else if (JSON.stringify(docs) !== was) emit();
  }
  function pend() { keep(QKEY, queue.length ? queue : null); if (window.FIS && FIS.setPending) FIS.setPending(queue.length); }
  function sync() {
    if (busy || !me || !API) return; busy = true; clearTimeout(timer);
    var n = Math.min(queue.length, 200), p = loaded && n ? call('put', [queue.slice(0, n), rev]).then(function (v) { queue.splice(0, n); pend(); return v; }) : call('get', [rev]);
    p.then(function (v) { wait = 0; take(v); }, function (e) {
      if (e.auth) { me = null; keep(KEY, null); login(e.message); }
      else if (e.server && n && loaded && !/lock|timed? ?out|try again|quota|service/i.test(e.message)) { queue.splice(0, n); pend(); note('Not saved: ' + e.message); rev = 0; base = {}; }
      else { wait = Math.min((wait || 2000) * 2, 60000); if (!loaded) msg('The plan could not be loaded. Check the internet. Trying again…'); }
    }).then(function () { busy = false; timer = setTimeout(sync, wait || (queue.length ? 50 : document.hidden ? 60000 : 10000)); });
  }
  function write(m, p, d) { var o = { m: m, p: p }; if (d) o.d = JSON.parse(JSON.stringify(d)); queue.push(o); pend(); apply(o); var c = {}; c[p.split('/')[0]] = 1; emit(c); clearTimeout(timer); timer = setTimeout(sync, 500); return Promise.resolve(); }
  var db = {
    collection: function (c) { return { onSnapshot: function (f) { subs.push({ c: c, f: f }); if (loaded) setTimeout(function () { f(snap(c)); }); } }; },
    doc: function (p) { return { set: function (d) { return write('set', p, d); }, update: function (d) { return write('update', p, d); }, delete: function () { return write('delete', p); } }; }
  };
  var files = { save: function (o) { var a = document.createElement('a'); a.href = URL.createObjectURL(o.data); a.download = o.filename; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000); return Promise.resolve(); } };
  window.claude = { use: function (n) { return n === 'db' ? dbReady : Promise.resolve(n === 'downloads' ? files : null); } };
  function msg(t) { var v = document.getElementById('view'); if (v && !loaded) { v.innerHTML = '<p class="empty" style="margin-top:24px"></p>'; v.firstChild.textContent = t; } }
  function login(err) {
    var o = document.getElementById('ad-login') || document.body.appendChild(document.createElement('div')); o.id = 'ad-login';
    o.innerHTML = '<form><h2>Annual Day 2027</h2><p class="m">Sign in with the same name and password as the Diary app.</p><label>Name<input id="ad-n" type="text" autocomplete="username" required></label><label>Password<input id="ad-p" type="password" autocomplete="current-password" required></label><p class="bad" id="ad-e" role="alert"></p><button class="p">Sign in</button><a href="../fis/">Back to Staff Hub</a></form>';
    var n = document.getElementById('ad-n'), e = document.getElementById('ad-e'), b = o.querySelector('button'); e.textContent = err || '';
    try { n.value = localStorage.getItem('fisAnnName') || ''; } catch (x) {}
    o.firstChild.onsubmit = function (ev) { ev.preventDefault(); b.disabled = true; b.textContent = 'Signing in…'; e.textContent = '';
      call('login', [n.value, document.getElementById('ad-p').value]).then(function (v) { me = v; keep(KEY, v); o.remove(); who(); sync(); }, function (x) { e.textContent = x.server ? x.message : 'Could not reach the server. Check the internet.'; b.disabled = false; b.textContent = 'Sign in'; }); };
  }
  function who() {
    var h = document.querySelector('header .r'), s = document.getElementById('ad-who') || h.insertBefore(document.createElement('div'), h.firstChild); s.id = 'ad-who'; s.innerHTML = '<a href="../fis/">Staff Hub</a><span></span><button type="button">Sign out</button>';
    s.children[1].textContent = me ? me.name : ''; s.children[2].hidden = !me; s.children[2].onclick = function () { if (queue.length) return note('Wait, some changes are still being sent.'); keep(KEY, null); location.reload(); };
  }
  document.addEventListener('DOMContentLoaded', function () {
    var c = document.createElement('style'); c.textContent = '#ad-login{position:fixed;inset:0;z-index:50;background:var(--navy);display:grid;place-items:center;padding:16px;overflow:auto}#ad-login form{background:var(--bg);width:min(400px,100%);border-radius:12px;padding:24px;display:grid;gap:14px}#ad-login a{color:var(--sky);font-weight:600;text-align:center}#ad-who{width:100%;display:flex;gap:12px;align-items:center;font-size:14px}#ad-who a{color:#8fd3f8;font-weight:600}#ad-who span{flex:1;text-align:right;color:#c3cfe8}#ad-who button{min-height:34px;padding:4px 10px}#ad-who [hidden]{display:none}'; document.head.append(c);
    who(); if (!API) return msg('Annual Day is being set up for the Staff Hub. It will open here once its server is connected.');
    if (me) sync(); else login();
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && loaded && !busy) { clearTimeout(timer); sync(); } });
  window.addEventListener('online', function () { wait = 0; if (!busy) sync(); });
}());
