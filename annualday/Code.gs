/* ===== FIS Annual Day 2027: server (Google Apps Script) =====
   Staff log in with the SAME name and password as the Diary app (checked against the Diary API, nothing stored here).
   Who can enter: the Diary admin (Director), the people named in EXTRA, and everyone the Staff Hub shows the
   "Management" group to (posts in LEAD, read from the Leaves & Duty Cover staff list). They can view and change the plan.
   Children's names live only in the Google Sheet this script makes. They are never in the public GitHub repo.
   Sheet "Docs": key | rev | json, one row per record. An empty json means deleted. Sheet "Log": who changed what.
*/
const DIARY_API = 'https://script.google.com/macros/s/AKfycbyvWTDOKOQ8F0vD-oy9vchmq04GdhfZfgtpomgWg73rIa13gmkrFkpZsvQl9ISZKrSFQw/exec';
const STAFF_PAGE = 'https://flourishsportscloud.github.io/duty-chart/index.html';
const LEAD = ['Admin', 'Operations', 'PL', 'Primary Manager', 'Floor Manager'];   // same list as GROUP_FOR.mgmt in fis/index.html
const EXTRA = [];                                                                // more people, e.g. ['Sakil Gouri']
const BLOCKED = ['shaan', 'shaan siddiqui', 'renu', 'renu harsh'];
const COLS = ['sections', 'items', 'people', 'slots', 'songs', 'families', 'meta'];
const IMPORT_FILE = 'annual-day-2027-import.txt';
const TOKEN_DAYS = 120, MAX_CELL = 49000;

function fail(m) { throw new Error(m); }
function props_() { return PropertiesService.getScriptProperties(); }
function key_(n) { return String(n || '').trim().toLowerCase().replace(/\s+/g, ' '); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return ContentService.createTextOutput('FIS Annual Day API is running.'); }

/* run once from the editor */
function setup() {
  const p = props_();
  if (!p.getProperty('SECRET')) p.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  let ss; const id = p.getProperty('SHEET_ID');
  if (id) ss = SpreadsheetApp.openById(id);
  else { ss = SpreadsheetApp.create('Annual Day 2027 Data'); p.setProperty('SHEET_ID', ss.getId()); }
  if (!ss.getSheetByName('Docs')) { const s = ss.insertSheet('Docs'); s.getRange('A:C').setNumberFormat('@'); s.appendRow(['key', 'rev', 'json']); }
  if (!ss.getSheetByName('Log')) ss.insertSheet('Log').appendRow(['time', 'who', 'record', 'change']);
  const sh = ss.getSheetByName('Docs');
  if (sh.getLastRow() < 2) {
    const f = DriveApp.getFilesByName(IMPORT_FILE); if (!f.hasNext()) fail('Import file not found in Drive: ' + IMPORT_FILE);
    const z = Utilities.newBlob(Utilities.base64Decode(f.next().getBlob().getDataAsString().trim()), 'application/x-gzip', 'a.gz');
    const docs = JSON.parse(Utilities.ungzip(z).getDataAsString('UTF-8'));
    const rows = Object.keys(docs).map(k => [k, '1', JSON.stringify(docs[k])]);
    sh.getRange(2, 1, rows.length, 3).setNumberFormat('@').setValues(rows);
    p.setProperty('REV', '1');
  }
  staff_(true);
  Logger.log('Ready. Records: ' + (sh.getLastRow() - 1) + '. Sheet: ' + ss.getUrl());
}

/* ---------- login ---------- */
function b64_(s) { return Utilities.base64EncodeWebSafe(s); }
function sign_(b) { return b64_(Utilities.computeHmacSha256Signature(b, props_().getProperty('SECRET'), Utilities.Charset.UTF_8)); }
function token_(name, role) { const b = JSON.stringify([name, role, Date.now() + TOKEN_DAYS * 864e5]); return b64_(b, Utilities.Charset.UTF_8) + '.' + sign_(b); }
function me_(t) {
  const p = String(t || '').split('.'); if (p.length !== 2) fail('LOGIN');
  let b; try { b = Utilities.newBlob(Utilities.base64DecodeWebSafe(p[0])).getDataAsString('UTF-8'); } catch (e) { fail('LOGIN'); }
  if (sign_(b) !== p[1]) fail('LOGIN');
  const q = JSON.parse(b); if (q[2] < Date.now()) fail('LOGIN');
  if (!allowed_(q[0], q[1])) fail('LOGIN');
  return { name: q[0], role: q[1] };
}
function login_(name, pw) {
  name = String(name || '').trim().slice(0, 60); if (!name || !pw) fail('Type your name and password.');
  const r = UrlFetchApp.fetch(DIARY_API, { method: 'post', contentType: 'text/plain;charset=utf-8', payload: JSON.stringify({ fn: 'login', args: [name, String(pw)] }), muteHttpExceptions: true, followRedirects: true });
  let j; try { j = JSON.parse(r.getContentText()); } catch (e) { fail('The login could not be reached. Try again.'); }
  if (!j || j.ok === false || j.error || j.err) fail(String((j && (j.err || j.error)) || 'Wrong name or password.'));
  const v = j.v || j.data || j.value || {}, m = (v.state && v.state.me) || v.me || {};
  const nm = String(m.name || name).trim().slice(0, 60), role = String(m.role || '');
  if (!allowed_(nm, role)) fail('This app is for Management. Ask the Director if you need it.');
  return { token: token_(nm, role), name: nm };
}
function staff_(fresh) {            // names in Management, from the staff list; the last good copy is kept
  const c = CacheService.getScriptCache(), hit = !fresh && c.get('LEADS'); if (hit) return JSON.parse(hit);
  let list = null;
  try {
    const h = UrlFetchApp.fetch(STAFF_PAGE, { muteHttpExceptions: true }).getContentText();
    const all = JSON.parse(h.match(/const STAFF_LIST = (\[[\s\S]*?\]\]);/)[1]);
    const g = h.match(/const GONE = (\[[^\]]*\])/), gone = g ? JSON.parse(g[1].replace(/'/g, '"')) : [];
    let fix = {}; try { fix = JSON.parse(h.match(/const TEAM_FIX = (\{[\s\S]*?\});/)[1].replace(/'/g, '"')); } catch (e) {}
    list = all.filter(r => gone.indexOf(r[0].toLowerCase()) < 0 && fix[r[0]] !== '_left' && LEAD.indexOf(fix[r[0]] || r[2]) >= 0).map(r => key_(r[0]));
  } catch (e) { console.warn('Staff list not read: ' + e.message); }
  if (list && list.length) props_().setProperty('LEADS', JSON.stringify(list)); else list = JSON.parse(props_().getProperty('LEADS') || '[]');
  c.put('LEADS', JSON.stringify(list), 900); return list;
}
function allowed_(name, role) {
  const n = key_(name); if (BLOCKED.indexOf(n) >= 0) return false;
  return role === 'admin' || EXTRA.some(x => key_(x) === n) || staff_().indexOf(n) >= 0;
}

/* ---------- records ---------- */
function docs_() { return SpreadsheetApp.openById(props_().getProperty('SHEET_ID')).getSheetByName('Docs'); }
function rev_() { return Number(props_().getProperty('REV') || 0); }
function isObj_(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
function mix_(a, b) { const o = Object.assign({}, a); Object.keys(b).forEach(k => { if (k === '__proto__') return; o[k] = isObj_(b[k]) ? mix_(isObj_(o[k]) ? o[k] : {}, b[k]) : b[k]; }); return o; }
function read_(sh) { const n = sh.getLastRow(); return n < 2 ? [] : sh.getRange(2, 1, n - 1, 3).getValues(); }
function since_(rows, have) {       // {key: record} changed after "have"; null = deleted
  const o = {}; rows.forEach(r => { if (Number(r[1]) > have && (r[2] || have)) o[r[0]] = r[2] ? JSON.parse(r[2]) : null; }); return o;
}
function get_(have) { have = Number(have) || 0; const v = rev_(); return v === have ? { rev: v } : { rev: v, docs: since_(read_(docs_()), have) }; }
function put_(me, ops, have) {
  if (!Array.isArray(ops) || !ops.length || ops.length > 300) fail('Nothing to save.');
  ops.forEach(o => { const p = String(o && o.p || '').split('/'); if (p.length !== 2 || COLS.indexOf(p[0]) < 0 || !/^[\w-]{1,80}$/.test(p[1]) || ['set', 'update', 'delete'].indexOf(o.m) < 0 || (o.m !== 'delete' && !isObj_(o.d))) fail('This change could not be read.'); });
  const l = LockService.getScriptLock(); l.waitLock(25000);
  try {
    const ss = SpreadsheetApp.openById(props_().getProperty('SHEET_ID')), sh = ss.getSheetByName('Docs'), rows = read_(sh), at = {}, rev = rev_() + 1, dirty = {}, log = [];
    rows.forEach((r, i) => { at[r[0]] = i; });
    const now = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss');
    ops.forEach(o => {
      let i = at[o.p]; const old = i !== undefined && rows[i][2] ? JSON.parse(rows[i][2]) : null;
      if (o.m === 'update' && !old) return;                      // the record was deleted meanwhile
      const txt = o.m === 'delete' ? '' : JSON.stringify(o.m === 'set' ? o.d : mix_(old, o.d));
      if (txt.length > MAX_CELL) fail('This record is too large to save.');
      if (i === undefined) { i = rows.length; rows.push([o.p, '', '']); at[o.p] = i; }
      rows[i] = [o.p, String(rev), txt]; dirty[i] = 1;
      log.push([now, me.name, o.p, (o.m + ' ' + JSON.stringify(o.d || '')).slice(0, 900)]);
    });
    if (log.length) {
      Object.keys(dirty).forEach(i => sh.getRange(Number(i) + 2, 1, 1, 3).setNumberFormat('@').setValues([rows[i]]));
      SpreadsheetApp.flush(); props_().setProperty('REV', String(rev));
      const g = ss.getSheetByName('Log'); g.getRange(g.getLastRow() + 1, 1, log.length, 4).setValues(log);
    }
    return { rev: rev_(), docs: since_(rows, Number(have) || 0) };
  } finally { l.releaseLock(); }
}
function doPost(e) {
  try {
    const q = JSON.parse(e.postData.contents), a = q.args || [];
    if (q.fn === 'login') return out_({ ok: true, v: login_(a[0], a[1]) });
    const me = me_(q.token);
    if (q.fn === 'get') return out_({ ok: true, v: get_(a[0]) });
    if (q.fn === 'put') return out_({ ok: true, v: put_(me, a[0], a[1]) });
    fail('Unknown request.');
  } catch (err) { const m = String(err.message || err); return out_({ ok: false, err: m === 'LOGIN' ? 'Please sign in again.' : m, auth: m === 'LOGIN' }); }
}
