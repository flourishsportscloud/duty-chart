<script>
/* ================= Diary & Remarks · FIS =================
   Same Google Sheet backend as before (Apps Script web app). Roles: cm = Class Manager (CM),
   pl = Class incharge (PL), admin = Front Office (FO). */
function EMPTY_ROSTER(){ const r = {}; for (let c = 1; c <= 11; c++) r[c] = {A: []}; return r; }
let ROSTER = EMPTY_ROSTER(), rosterVer = "";
const rosterReady = () => Object.keys(ROSTER).some(c => Object.values(ROSTER[c]).some(l => l.length));
const ORD = ["","1st","2nd","3rd","4th","5th","6th","7th","8th","9th","10th","11th"];
const $ = id => document.getElementById(id);
const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };
const btn = (c, txt, fn, title) => { const b = el("button", c, txt); b.type = "button"; if (fn) b.onclick = fn; if (title) b.setAttribute("aria-label", title); return b; };
const ICON = {
  check:'<path d="M5 12.5l4.2 4.2L19 7"/>',
  bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z"/>',
  note:'<path d="M5 4h14v12H9l-4 4z"/><path d="M8.5 8.5h7M8.5 12h4.5"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'
};
const svg = k => '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + '</svg>';

const API_URL = new URLSearchParams(location.search).get("api") || "https://script.google.com/macros/s/AKfycbyvWTDOKOQ8F0vD-oy9vchmq04GdhfZfgtpomgWg73rIa13gmkrFkpZsvQl9ISZKrSFQw/exec";
let token = ""; try { token = localStorage.getItem("diary-token") || ""; } catch(e){}
let me = null, ready = false, authMode = "login", users = [], refreshing = false;
/* Class Desk view (?cd=1): only Diary Record, Remarks and Defaulters */
const CD = /[?&]cd=1\b/.test(location.search); if (CD) document.body.classList.add("cd");
const ROLE_LABEL = {cm:"CM · Class Manager", cmh:"CMH · CM Head", tp:"Teacher · Primary (1–5)", tpp:"Teacher · Pre Primary (PG–UKG)", ts:"Teacher · Classes 6–11", teacher:"Teacher · All classes", coach:"Coach", manager:"Manager", coord:"Coordinator", pm:"PM · Primary Manager (1–5)", pl:"PL · Class incharge", admin:"FO · Front Office"};
const SIGNUP_ROLES = ["cm","cmh","tpp","tp","ts","coach","manager","coord","pm","pl","admin"], ALL_ROLES = ["cm","cmh","tpp","tp","ts","teacher","coach","manager","coord","pm","pl","admin"];
// which classes each role works with: primary staff see 1–5, senior teachers 6–11, everyone else the whole school
function myClasses(){ const r = me && me.role; const a = []; if (r === "tpp") return a; for (let c = 1; c <= 11; c++) if ((r === "tp" || r === "pm") ? c <= 5 : r === "ts" ? c >= 6 : true) a.push(c); return a; }
const myCls = c => myClasses().includes(Number(c));
const limited = () => myClasses().length < 11;
const ROLE_SHORT = {cm:"CM", cmh:"CMH", tp:"TR", tpp:"TR", ts:"TR", teacher:"TR", coach:"CO", manager:"MGR", coord:"CRD", pm:"PM", pl:"PL", admin:"FO"};
const canMark = () => !!me && myClasses().length > 0;   // the CM (marking) tab is open to every role, limited to the role's classes
const canPL = () => !!me && (me.role === "pl" || me.role === "pm" || me.role === "admin");
const canAdmin = () => !!me && me.role === "admin";
function setToken(t){ token = t || ""; try { if (token) localStorage.setItem("diary-token", token); else localStorage.removeItem("diary-token"); } catch(e){} }
async function api(fn, args){
  let r;
  try { r = await fetch(API_URL, {method:"POST", redirect:"follow", headers:{"Content-Type":"text/plain;charset=utf-8"}, body:JSON.stringify({fn, args:args || []})}); }
  catch(e){ throw new Error("Can't reach the server. Check your internet and try again."); }
  const txt = await r.text(); let j;
  try { j = JSON.parse(txt); } catch(e){ throw new Error("The server didn't answer properly. Please try again."); }
  if (!j.ok) { if (/log in again/i.test(j.err || "")) { setToken(""); me = null; render(); } throw new Error(j.err || "Something went wrong."); }
  return j.v;
}
function banner(msg, info){ const b = $("banner"); b.textContent = msg || ""; b.hidden = !msg; b.className = "banner" + (info ? " info" : ""); }
let toastT;
function toast(t){ const e = $("toast"); e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, 2400); }
async function copyText(t, ok){ try { await navigator.clipboard.writeText(t); toast(ok || "Copied"); } catch(e){ toast("Copy is blocked here. Long-press to select."); } }

/* ---------- dates & times ---------- */
/* server clock: phones with a wrong date or time must not mark the wrong day */
let clockOff = 0;
const now = () => Date.now() + clockOff;
function todayStr(){
  const d = new Date(now()), p = n => String(n).padStart(2,"0");
  try { const t = d.toLocaleDateString("en-CA", {timeZone:"Asia/Kolkata"}); if (/^\d{4}-\d\d-\d\d$/.test(t)) return t; } catch(e){}
  return d.getFullYear() + "-" + p(d.getMonth()+1) + "-" + p(d.getDate());
}
function shiftDate(s, n){ const [y,m,d] = s.split("-").map(Number); const t = new Date(Date.UTC(y, m-1, d + n)), p = x => String(x).padStart(2,"0"); return t.getUTCFullYear() + "-" + p(t.getUTCMonth()+1) + "-" + p(t.getUTCDate()); }
function dayGap(a, b){ return Math.round((new Date(b + "T00:00:00Z") - new Date(a + "T00:00:00Z")) / 864e5); }
const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], WD = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
function dmy(s){ const [y,m,d] = s.split("-"); return d + "-" + m + "-" + y; }
function nice(s){ const [y,m,d] = s.split("-").map(Number); const w = new Date(Date.UTC(y,m-1,d)).getUTCDay(); return WD[w] + ", " + d + " " + MON[m-1]; }
function hm(ms){ const d = new Date(ms); let h = d.getHours(); const ap = h >= 12 ? "pm" : "am"; h = h % 12 || 12; return h + ":" + String(d.getMinutes()).padStart(2,"0") + " " + ap; }
function fmtT(ms){ if (!ms) return "time not recorded"; const d = new Date(ms); const ds = d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0"); return (ds === todayStr() ? "Today" : d.getDate() + " " + MON[d.getMonth()]) + ", " + hm(ms); }
function gap(from, to){ if (!from || !to) return ""; const m = Math.max(0, Math.round((to - from) / 60000)); return m < 1 ? "within a minute" : m < 60 ? m + " min" : m < 1440 ? Math.floor(m/60) + " h " + (m%60 ? (m%60) + " min" : "") : Math.floor(m/1440) + " d " + Math.floor((m%1440)/60) + " h"; }
function until(ms){ const m = Math.round((ms - now()) / 60000), a = Math.abs(m); const t = a < 60 ? a + " min" : a < 1440 ? Math.floor(a/60) + " h" + (a%60 ? " " + (a%60) + " min" : "") : Math.floor(a/1440) + " d"; return m >= 0 ? "in " + t : t + " overdue"; }

let date = todayStr();
let cls = 1, sec = "A";
let docs = {};            // "date_cls" -> {date, cls, m:{}}
let acts = {};            // "date_1A9" -> {log:[...]}
let smsRec = {};          // "1A9_def" -> {sentOn, sentAt, remark, by}
const timers = {}, writing = {}, aBusy = {};
const openRem = new Set();

function docId(c, dt){ return (dt || date) + "_" + c; }
function getDoc(c){ const id = docId(c); if (!docs[id]) docs[id] = {date, cls:c, m:{}}; return docs[id]; }
function sections(c){ return Object.keys(ROSTER[c] || {}); }
function key(s, i){ return s + "-" + (i+1); }
function mark(c, s, i, dt){ const d = docs[docId(c, dt)]; return (d && d.m[key(s,i)]) || {}; }
function firstName(n){ return n.trim().split(/\s+/)[0].toUpperCase(); }
function title(n){ return n.trim().split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" "); }

/* ---------- saving marks ----------
   Every change is kept in a per-class "pending" list until the server confirms it. The list is also kept
   on the phone (localStorage), so a reload, a closed app or a lost connection never loses a mark.
   Only the boxes that changed are sent; the server merges them box by box. */
const PEND_KEY = "diary-pending-v1", CACHE_KEY = "diary-cache-v1";
const pend = {};          // docId -> {k -> Set(fields)} not yet sent
const inflight = {};      // docId -> {k -> Set(fields)} being sent now
const lastWrite = {};     // docId -> time our last save finished (older server copies are ignored)
let caps = {}, opsPending = 0, retryN = 0, retryT = null, storeWarned = false, saveErr = "";
function pendCount(){ let n = opsPending; [pend, inflight].forEach(P => Object.keys(P).forEach(id => { n += Object.keys(P[id]).length; })); return n; }
function patchOf(id, k, fields){
  const m = (docs[id] && docs[id].m[k]) || {};
  if (k.charAt(0) === "_") return m.k ? m : null;
  const o = {__p:1}; fields.forEach(f => { o[f] = f === "r" ? (m.r || "") : (m[f] || 0); });
  if (m.t) o.t = m.t;
  return o;
}
function persistPend(){
  const out = {};
  [inflight, pend].forEach(P => Object.keys(P).forEach(id => {
    const d = docs[id]; if (!d) return;
    Object.keys(P[id]).forEach(k => { const o = out[id] = out[id] || {date:d.date, cls:d.cls, set:{}}; const f = Array.from(P[id][k]); o.set[k] = {f, v: patchOf(id, k, f)}; });
  }));
  try { if (Object.keys(out).length) localStorage.setItem(PEND_KEY, JSON.stringify(out)); else localStorage.removeItem(PEND_KEY); storeWarned = false; }
  catch(e){ if (!storeWarned) { storeWarned = true; banner("Phone storage is full, so unsent marks are kept only while this page stays open. Keep the app open until it says Saved."); } }
}
function restorePend(){
  let o = null; try { o = JSON.parse(localStorage.getItem(PEND_KEY) || "null"); } catch(e){}
  if (!o) return;
  Object.keys(o).forEach(id => {
    const x = o[id]; if (!x || !x.set) return;
    const d = docs[id] = docs[id] || {date:x.date, cls:Number(x.cls), m:{}};
    Object.keys(x.set).forEach(k => {
      const it = x.set[k], v = it.v, f = it.f || [];
      if (k.charAt(0) === "_") { if (v) d.m[k] = v; }
      else {
        const m = Object.assign({}, d.m[k] || {}), t = Object.assign({}, m.t || {}, (v && v.t) || {});
        f.forEach(fl => { const val = v ? v[fl] : 0; if (val) m[fl] = val; else { delete m[fl]; delete t[fl]; } });
        m.t = t; if (!Object.keys(t).length) delete m.t;
        if (["a","d","e","s","b","v","y","p","r"].some(fl => m[fl])) d.m[k] = m; else delete d.m[k];
      }
      const P = pend[id] = pend[id] || {}; P[k] = new Set(f.length ? f : ["_"]);
    });
  });
}
function scheduleSave(c, k, fields){
  const id = docId(c), P = pend[id] = pend[id] || {};
  const s = P[k] = P[k] || new Set(); (fields || ["a","d","e","s","b","v","y","p","r"]).forEach(f => s.add(f));
  persistPend(); updateSync();
  clearTimeout(timers[id]); timers[id] = setTimeout(() => flush(id), 600);
}
async function flush(id){
  if (!me || !token) return;
  const P = pend[id]; if (!P || !Object.keys(P).length) return;
  if (writing[id]) { clearTimeout(timers[id]); timers[id] = setTimeout(() => flush(id), 400); return; }
  writing[id] = true; inflight[id] = P; pend[id] = {};
  const d = docs[id], set = {}, del = [];
  Object.keys(P).forEach(k => {
    const f = Array.from(P[k]);
    if (caps.patch || k.charAt(0) === "_") { const v = patchOf(id, k, f); if (v) set[k] = v; }
    else if (d.m[k]) set[k] = d.m[k]; else del.push(k);
  });
  updateSync();
  try {
    await api("saveMarks", [token, d.date, d.cls, set, del]);
    lastWrite[id] = Date.now(); retryN = 0; saveErr = ""; delete inflight[id];
    persistPend(); updateSync();
  } catch(e){
    // put the unsent boxes back (newer edits made meanwhile are already in pend)
    const back = inflight[id]; delete inflight[id];
    const Q = pend[id] = pend[id] || {};
    Object.keys(back).forEach(k => { const s = Q[k] = Q[k] || new Set(); back[k].forEach(f => s.add(f)); });
    saveErr = e.message; persistPend(); updateSync(); scheduleRetry();
  } finally { writing[id] = false; }
  if (pend[id] && Object.keys(pend[id]).length) { clearTimeout(timers[id]); timers[id] = setTimeout(() => flush(id), 300); }
}
function scheduleRetry(){
  clearTimeout(retryT);
  const wait = Math.min(60000, 2000 * Math.pow(2, retryN++)) + Math.random() * 1000;   // 2 s, 4 s, 8 s … up to 1 min
  retryT = setTimeout(retryDirty, wait);
}
function retryDirty(){ Object.keys(pend).forEach(id => { if (Object.keys(pend[id]).length && !writing[id]) flush(id); }); }
window.addEventListener("online", () => { retryN = 0; retryDirty(); updateSync(); refresh(); });
window.addEventListener("offline", updateSync);
window.addEventListener("beforeunload", e => { if (pendCount()) { persistPend(); e.preventDefault(); e.returnValue = "Some marks are not saved yet."; return e.returnValue; } });
window.addEventListener("pagehide", persistPend);

/* one status chip for the whole app: Saved · Saving · Offline · N changes pending · Save failed – retrying */
let statusText = "", lastSyncAt = 0;
function syncText(){
  const n = pendCount(), off = navigator.onLine === false;
  if (n && off) return ["Offline · " + n + " change" + (n > 1 ? "s" : "") + " pending", "bad"];
  if (off) return ["Offline", "bad"];
  if (n && saveErr) return ["Save failed – retrying · " + n + " pending", "bad"];
  if (Object.keys(inflight).length || opsPending) return ["Saving…", "busy"];
  if (n) return [n + " change" + (n > 1 ? "s" : "") + " pending", "busy"];
  if (lastSyncAt) return ["Saved · " + hm(lastSyncAt), "ok"];
  return ["", ""];
}
function updateSync(){
  const [t, k] = syncText(), e = $("sync");
  if (e) { e.textContent = t; e.className = "sync " + k; e.hidden = !t; }
  setStatus(t);
}
function setStatus(t){ statusText = t; const s = $("cmStatus"); if (s) s.textContent = t; }

/* last good copy kept on the phone: the app opens at once, and still opens when the network is down */
function saveCache(){
  if (!me) return;
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({me, roster:ROSTER, rosterVer, caps, users})); } catch(e){}
}
function loadCache(){
  try { const c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); if (!c || !c.me) return false;
    me = c.me; caps = c.caps || {}; users = c.users || [];
    if (c.roster) { const r = EMPTY_ROSTER(); Object.keys(c.roster).forEach(x => { if (r[x]) r[x] = c.roster[x]; }); ROSTER = r; rosterVer = c.rosterVer || ""; }
    return true;
  } catch(e){ return false; }
}

/* ---------- live data from the server ---------- */
let syncFor = "", syncSince = 0, lastTouch = 0, renderHeld = false;
["pointerdown","touchstart","keydown","wheel"].forEach(ev => window.addEventListener(ev, () => { lastTouch = Date.now(); }, {passive:true, capture:true}));
function busyUser(){
  const a = document.activeElement;
  if (a && (a.tagName === "TEXTAREA" || (a.tagName === "INPUT" && !/^(date|checkbox|radio|button)$/.test(a.type)))) return true;
  if (Date.now() - lastTouch < 4000) return true;
  if (!$("sheet").hidden) return true;
  if (openRem.size || Object.keys(panelOpen || {}).some(k => panelOpen[k])) return true;
  return false;
}
function softRender(){
  // another person's change arrived: redraw, but never under the user's finger or while typing
  if (busyUser()) { if (!renderHeld) { renderHeld = true; setTimeout(function tryAgain(){ if (busyUser()) return setTimeout(tryAgain, 1000); renderHeld = false; render(); }, 1000); } return; }
  render();
}
function applyState(s, reqAt){
  if (!s) return;
  if (s.now) clockOff = s.now - Date.now();
  me = s.me || null; users = s.users || [];
  if (s.caps) caps = s.caps;
  if (!me) { if (token) { setToken(""); try { localStorage.removeItem(CACHE_KEY); } catch(e){} banner("Please log in again.", true); } ready = true; render(); return; }
  if (me && !myCls(cls)) { cls = myClasses()[0] || 1; sec = sections(cls)[0]; }
  let changed = !s.delta;
  if (s.roster) {
    const r = EMPTY_ROSTER(); Object.keys(s.roster).forEach(c => { if (r[c]) r[c] = s.roster[c]; });
    ROSTER = r; rosterVer = s.rosterVer || ""; changed = true;
    if (!myCls(cls)) cls = myClasses()[0] || 1; if (!myCls(pcls)) pcls = myClasses()[0] || 1;
    if (!ROSTER[cls][sec]) sec = sections(cls)[0]; if (!ROSTER[pcls][psec]) psec = sections(pcls)[0];
  }
  Object.keys(s.docs || {}).forEach(id => {
    if (writing[id] || (reqAt && lastWrite[id] > reqAt)) return;        // our own newer save wins over an older server copy
    const v = s.docs[id], m = JSON.parse(JSON.stringify(v.m || {})), loc = docs[id];
    [pend[id], inflight[id]].forEach(P => { if (loc && P) Object.keys(P).forEach(k => { if (loc.m[k]) m[k] = loc.m[k]; else delete m[k]; }); });
    if (!loc || JSON.stringify(loc.m) !== JSON.stringify(m)) changed = true;
    docs[id] = {date:v.date, cls:v.cls, m};
  });
  Object.keys(s.acts || {}).forEach(id => {
    if (aBusy[id]) return;
    const l = s.acts[id].log || [];
    if (!acts[id] || JSON.stringify(acts[id].log) !== JSON.stringify(l)) changed = true;
    acts[id] = {log: l};
  });
  if (s.sms && JSON.stringify(s.sms) !== JSON.stringify(smsRec)) { smsRec = s.sms; changed = true; }
  const first = !ready; ready = true; lastSyncAt = now();
  saveCache(); updateSync();
  if (first || changed) { if (first) render(); else softRender(); }
}
async function refresh(full){
  if (!token || refreshing) return;
  refreshing = true;
  const reqAt = Date.now();
  // after the first full load, ask only for what changed (with a 90 s overlap so nothing slips between two saves)
  const since = !full && syncFor === date && syncSince ? new Date(syncSince - 90000).toISOString() : "";
  try {
    const s = await api("state", [token, date, rosterVer, since]);
    if (s && s.now && s.me) { syncFor = s.delta || !since ? date : syncFor; syncSince = s.now; }
    applyState(s, reqAt);
    if (banner.offline) { banner.offline = false; banner(""); }
  }
  catch(e){
    updateSync();
    const first = !ready; ready = true;
    if (me && !lastSyncAt && !banner.offline) { banner.offline = true; banner("No connection. Showing the copy saved on this phone; your marks will be sent when the connection returns.", true); }
    if (first) render();
  }
  finally { refreshing = false; }
}

/* ---------- marks ---------- */
const MF = ["a","d","e","s","b","v","y","p"];
/* value codes: a 2 present · 1 absent · 3 diary not brought | d 2 OK · 1 not completed | others 1 yes/good · 2 no/bad */
function subKey(s){ return "_" + s; }
function subOf(c, s, dt){ const d = docs[docId(c, dt)]; return (d && d.m[subKey(s)]) || null; }
function hasMarks(c, s, dt){ const d = docs[docId(c, dt)]; return !!d && Object.keys(d.m).some(k => k.indexOf(s + "-") === 0); }
function secDone(c, s, dt){ return !!subOf(c, s, dt) || hasMarks(c, s, dt); }
function submitSec(c, s){ const d = getDoc(c), k = subKey(s); d.m[k] = {k:1, at:now(), u:(me && me.name) || ""}; scheduleSave(c, k, ["_"]); }
function setMark(c, s, i, patch){
  const d = getDoc(c), k = key(s,i), prev = d.m[k] || {};
  const cur = Object.assign({}, prev, patch);
  const tm = Object.assign({}, prev.t || {}), tNow = now();
  MF.forEach(f => { if (f in patch) { if (cur[f]) tm[f] = tNow; else delete tm[f]; } });
  if ("r" in patch) { if (cur.r && cur.r.trim()) { if (!(prev.r && prev.r.trim())) tm.r = tNow; } else delete tm.r; }
  MF.forEach(f => { if (!cur[f]) delete cur[f]; });
  if (!cur.r || !cur.r.trim()) delete cur.r;
  cur.t = tm; if (!Object.keys(tm).length) delete cur.t;
  if (MF.concat(["r"]).some(f => cur[f])) d.m[k] = cur; else delete d.m[k];
  scheduleSave(c, k, Object.keys(patch).filter(f => f === "r" || MF.includes(f)));
}

/* categories used everywhere */
const CATS = [
  {k:"abs",  l:"Absent",              tone:"bad",  test:m => m.a === 1},
  {k:"nb",   l:"Diary not brought",   tone:"warn", test:m => m.a === 3, f:"a"},
  {k:"def",  l:"Diary not completed", tone:"warn", test:m => m.a !== 1 && m.d === 1, f:"d"},
  {k:"sig",  l:"Diary not signed",    tone:"bad",  test:m => m.a !== 1 && m.s === 2, f:"s"},
  {k:"eng",  l:"Spoken English",      tone:"plum", test:m => m.a !== 1 && m.e === 2, f:"e"},
  {k:"beh",  l:"Behaviour",           tone:"bad",  test:m => m.a !== 1 && m.b === 2, f:"b"},
  {k:"tv",   l:"TV hour",             tone:"sky",  test:m => m.a !== 1 && m.v === 2, f:"v"},
  {k:"study",l:"Study hour",          tone:"sky",  test:m => m.a !== 1 && m.y === 2, f:"y"},
  {k:"play", l:"Play hour",           tone:"sky",  test:m => m.a !== 1 && m.p === 2, f:"p"}
];
const DCATS = CATS.filter(x => x.k !== "abs");
const CAT = {}; CATS.forEach(x => CAT[x.k] = x);
const LABEL = {rem:"Parent remark"}; DCATS.forEach(x => LABEL[x.k] = x.l);
function flagged(m, cat){ return !!m && !!CAT[cat] && CAT[cat].test(m); }
function counts(c, s, dt){
  const names = ROSTER[c][s] || [], k = {total:names.length, present:0, absent:0, unmarked:0, def:0, kids:0, rem:0};
  names.forEach((n,i) => {
    const m = mark(c,s,i,dt);
    if (m.r && m.r.trim()) k.rem++;
    if (m.a === 1) { k.absent++; return; }
    if (m.a === 2 || m.a === 3) k.present++; else k.unmarked++;
    if (m.d === 1 || m.a === 3) k.def++;
    if (DCATS.some(x => x.test(m))) k.kids++;
  });
  return k;
}

/* ---------- topics for parent remarks (from the last weeks of real remarks) ---------- */
const TOPICS = [
  {k:"health", l:"Health & medicine", tone:"bad", re:/not well|unwell|fever|sick|injur|pain|hurt|wound|medicine|doctor|stomach|\bfell\b|fall (down|from)|vomit|cough|\bcold\b|allerg|muscle|fracture|headache/i, acts:["Informed","Given","Counselled"]},
  {k:"leave", l:"Leave & absence", tone:"mute", re:/\bleave\b|absent|out of (the )?(town|station)|wedding|marriage|function|could ?n['’]?t (come|attend)|not (be )?able to (come|attend)|late for school|nani|grandparent|election|went to/i, acts:["Informed","Allowed","Excused"]},
  {k:"stay", l:"Stay back & academy", tone:"plum", re:/stay ?back|staying back|stay in school|smart study|after school|evening academy|(not|won['’]?t|n['’]?t) (do )?stay|stay (for|only|till|from)|will stay/i, acts:["Updated","Informed","Allowed"]},
  {k:"pickup", l:"Pick-up & transport", tone:"sky", re:/pick(ed)? ?up|\bpick\b|by walk|\bbus\b|\bvan\b|\bauto\b|transport|conveyance|go with|drop/i, acts:["Informed","Arranged","Updated"]},
  {k:"uniform", l:"Uniform", tone:"navy", re:/uniform|dress|jacket|shoes?\b|\bshirt\b|\bpant|beige|blazer|sweater/i, acts:["Allowed","Excused","Informed"]},
  {k:"books", l:"Books & material", tone:"warn", re:/\bbooks?\b|notebook|\bkit\b|stationery|\bcopy\b|guide book/i, acts:["Given","Sent","Received"]},
  {k:"food", l:"Lunch & water", tone:"ok", re:/lunch|tiffin|\bfood\b|\beat\b|fruit|water bottle|\bmeal/i, acts:["Informed","Counselled","Given"]},
  {k:"work", l:"Homework & tests", tone:"warn", re:/assignment|home ?work|worksheet|\btests?\b|exam|submit|pending work|written work|work done|complete (his|her|the)/i, acts:["Allowed","Received","Informed"]},
  {k:"study", l:"Academic help", tone:"sky", re:/explain|doubt|understood|understand|guide|concept|teach|learn|spelling|practi[cs]e|correct/i, acts:["Guided","Arranged","Informed"]},
  {k:"behav", l:"Behaviour concerns", tone:"bad", re:/behav|misbehav|disciplin|rude|fight/i, acts:["Counselled","Informed","Warned"]},
  {k:"activity", l:"Activity & sports change", tone:"plum", re:/activit|academy|sports?\b|skill course|dance|music|guitar|karate|taekwondo|yoga|skating|tennis|shooting|cricket|tabla|harmonium|pottery|\bart\b|archery|fitness|abacus|keyboard|photography|acting|legacy league|tournament|olympiad|swimming|chess/i, acts:["Changed","Allocated","Informed"]},
  {k:"other", l:"Other", tone:"mute", re:/.^/, acts:["Informed"]}
];
const TOPIC = {}; TOPICS.forEach(t => TOPIC[t.k] = t);
function topicOf(text){ const t = TOPICS.find(x => x.re.test(text || "")); return t ? t.k : "other"; }
const ACTION_WORDS = ["Acknowledged","Given","Received","Allocated","Changed","Informed","Counselled","Allowed","Sent","Excused","Arranged","Guided","Updated","Warned","Called parent"];
const DEF_ACTS = ["Counselled","Called parent","Warned","Informed"];
</script>
