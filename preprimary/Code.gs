/* FIS Pre-Primary Desk · Google Apps Script backend
 * Kept in the "FIS Pre-Primary Data" Google Sheet: Docs = one row per record, Log = who saved what and when.
 * Student names live only in that sheet, never in GitHub. Every request needs the staff (Diary) login.
 */
const TZ = 'Asia/Kolkata', CHUNK = 45000, CHUNKS = 6, NAME = 'FIS Pre-Primary Data';
const HEAD = ['key', 'rev', 'deleted', 'updated', 'by'];
const DIARY_API = 'https://script.google.com/macros/s/AKfycbyvWTDOKOQ8F0vD-oy9vchmq04GdhfZfgtpomgWg73rIa13gmkrFkpZsvQl9ISZKrSFQw/exec';
const PATH_RE = /^(?:t_)?(?:kids|topics|nur|diary|prep|day|wb|cm|cal)\/[A-Za-z0-9_.\-]{1,80}$/;
function fail(m){ throw new Error(m); }
function props_(){ return PropertiesService.getScriptProperties(); }
function ss_(){ const p = props_(), id = p.getProperty('SHEET_ID'); if(id) return SpreadsheetApp.openById(id); fail('The data sheet is not set up yet.'); }
function sheet_(n){ return ss_().getSheetByName(n); }
function folder_(){ const p = props_(), id = p.getProperty('PHOTO_FOLDER'); if(id){ try{ return DriveApp.getFolderById(id); }catch(e){} }
  const f = DriveApp.createFolder('FIS Pre-Primary Desk - Photos'); p.setProperty('PHOTO_FOLDER', f.getId()); return f; }
/* the Diary login decides who you are; the answer is remembered for 20 minutes */
function me_(token){ token = String(token || ''); if(token.length < 8) fail('LOGIN');
  const c = CacheService.getScriptCache(), key = 'tk' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token)).slice(0, 40), hit = c.get(key);
  if(hit) return JSON.parse(hit);
  let j = null; try{ j = JSON.parse(UrlFetchApp.fetch(DIARY_API, {method: 'post', contentType: 'text/plain', payload: JSON.stringify({fn: 'whoami', args: [token]}), muteHttpExceptions: true}).getContentText()); }catch(e){ fail('The staff login could not be checked. Trying again.'); }
  if(!j) fail('The staff login could not be checked. Trying again.');
  if(!j.ok || !j.v || !j.v.name) fail('LOGIN');
  const me = {name: String(j.v.name), role: String(j.v.role || '')}; c.put(key, JSON.stringify(me), 1200); return me; }
function isObj_(v){ return !!v && typeof v === 'object' && !Array.isArray(v); }
function mix_(a, b){ const o = Object.assign({}, a); Object.keys(b).forEach(k => { if(k === '__proto__') return; o[k] = isObj_(b[k]) ? mix_(isObj_(o[k]) ? o[k] : {}, b[k]) : b[k]; }); return o; }
function rev_(){ return Number(props_().getProperty('rev') || 0); }
function parse_(cells){ try{ return JSON.parse(cells.map(x => String(x).slice(1)).join('')); }catch(e){ return null; } }
function save_(sh, row, path, rev, del, by, obj){ const s = del ? '' : JSON.stringify(obj); if(s.length > CHUNK * CHUNKS) fail('This record is too large to save.');
  const line = [path, rev, del ? 1 : 0, new Date().toISOString(), by]; for(let i = 0; i < CHUNKS; i++) { const c = s.slice(i * CHUNK, (i + 1) * CHUNK); line.push(c ? '~' + c : ''); }   // the mark keeps Sheets from reading a piece as a number or formula
  if(row) sh.getRange(row, 1, 1, line.length).setValues([line]); else sh.appendRow(line); }
const API = {
  pull(since, token){ const me = me_(token); since = Number(since) || 0; const rev = rev_(); if(since >= rev) return {rev: rev, docs: [], me: me};
    const sh = sheet_('Docs'), n = sh.getLastRow() - 1; if(n < 1) return {rev: rev, docs: [], me: me};
    const H = sh.getRange(2, 1, n, 3).getValues(), hit = []; H.forEach((v, i) => { if(Number(v[1]) > since) hit.push(i); });
    if(!hit.length) return {rev: rev, docs: [], me: me};
    const lo = hit[0], hi = hit[hit.length - 1], J = sh.getRange(2 + lo, HEAD.length + 1, hi - lo + 1, CHUNKS).getValues();
    return {rev: rev, me: me, docs: hit.map(i => { if(Number(H[i][2])) return {p: String(H[i][0]), del: 1}; const j = parse_(J[i - lo]); return j ? {p: String(H[i][0]), j: j} : null; }).filter(Boolean)}; },
  /* only changed fields are sent and merged into the saved copy, so two people on one record keep both changes */
  put(ops, token){ const me = me_(token); if(!Array.isArray(ops) || !ops.length || ops.length > 60) fail('Bad record.');
    ops.forEach(o => { const cfg = o.p === 'config/mode'; if(!cfg && !PATH_RE.test(String(o.p || ''))) fail('Bad record.');
      if(cfg && me.role !== 'admin') fail('Only the Director can do this.'); if(!o.del && !isObj_(o.j)) fail('Bad record.'); });
    const lock = LockService.getScriptLock(); if(!lock.tryLock(25000)) fail('Server busy, trying again.');
    try{ const sh = sheet_('Docs'), n = sh.getLastRow() - 1, at = {}; if(n > 0) sh.getRange(2, 1, n, 1).getValues().forEach((v, i) => { at[String(v[0])] = i + 2; });
      let rev = rev_(), end = n + 1; const first = rev, docs = {};
      ops.forEach(o => { let row = at[o.p] || 0, cur = null; if(row && !o.del){ const v = sh.getRange(row, 1, 1, HEAD.length + CHUNKS).getValues()[0]; if(!Number(v[2])){ cur = parse_(v.slice(HEAD.length)); if(!cur) fail('Server busy, trying again.'); } }
        if(o.del && !row) return; const doc = o.del ? null : cur && isObj_(o.q) ? mix_(cur, o.q) : mix_(cur || {}, o.j); rev++; save_(sh, row, o.p, rev, !!o.del, me.name, doc); if(!row) at[o.p] = ++end; docs[o.p] = doc; });
      SpreadsheetApp.flush(); props_().setProperty('rev', String(rev));
      const t = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'), lg = sheet_('Log'), rows = ops.map(o => [t, me.name, o.p, o.del ? 'removed' : JSON.stringify(o.q || o.j).slice(0, 1500)]);
      try{ lg.getRange(lg.getLastRow() + 1, 1, rows.length, 4).setValues(rows); }catch(e){}
      return {rev: rev, first: first, docs: Object.keys(docs).map(p => docs[p] ? {p: p, j: docs[p]} : {p: p, del: 1})};
    }finally{ lock.releaseLock(); } },
  photoPut(b64, token){ const me = me_(token); if(String(b64 || '').length > 3e6) fail('This photo is too large.');
    const f = folder_().createFile(Utilities.newBlob(Utilities.base64Decode(b64), 'image/jpeg', Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH.mm.ss') + ' ' + me.name + '.jpg')); return {id: f.getId()}; },
  photoGet(id, token){ me_(token); if(!/^[\w-]{15,80}$/.test(String(id || ''))) fail('Bad record.'); const f = DriveApp.getFileById(id), ps = f.getParents();
    if(!ps.hasNext() || ps.next().getId() !== folder_().getId()) fail('Bad record.'); return {b: Utilities.base64Encode(f.getBlob().getBytes())}; }
};
function doPost(e){ let r = {}; try{ r = JSON.parse(e.postData.contents); }catch(x){}
  let o; try{ if(!Object.prototype.hasOwnProperty.call(API, r.fn)) fail('Unknown request.'); o = {ok: true, v: API[r.fn].apply(null, r.args || [])}; }
  catch(x){ const m = String(x && x.message || x); o = {ok: false, err: m === 'LOGIN' ? 'Please log in again.' : m, login: m === 'LOGIN' ? 1 : 0}; }
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet(){ return ContentService.createTextOutput('FIS Pre-Primary Desk API is running.'); }
/* Run once: makes the sheet and loads the starting record from the private Drive file "FIS Pre-Primary seed.txt". Never overwrites a saved record. */
function setup(){ const p = props_(); let ss; const id = p.getProperty('SHEET_ID');
  if(id) ss = SpreadsheetApp.openById(id); else { ss = SpreadsheetApp.create(NAME); p.setProperty('SHEET_ID', ss.getId()); }
  const mk = (n, h) => { let s = ss.getSheetByName(n); if(!s){ s = ss.insertSheet(n); s.getRange(1, 1, s.getMaxRows(), s.getMaxColumns()).setNumberFormat('@'); s.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold'); s.setFrozenRows(1); } return s; };
  const d = mk('Docs', HEAD.concat(Array.from({length: CHUNKS}, (_, i) => 'json' + (i + 1)))); mk('Log', ['time', 'who', 'record', 'change']); const s1 = ss.getSheetByName('Sheet1'); if(s1) ss.deleteSheet(s1);
  folder_(); UrlFetchApp.fetch(DIARY_API, {muteHttpExceptions: true});
  const it = DriveApp.getFilesByName('FIS Pre-Primary seed.txt'); if(!it.hasNext()) return Logger.log('Seed file not found.');
  const seed = JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(it.next().getBlob().getDataAsString().trim()), 'application/x-gzip', 's.gz')).getDataAsString('UTF-8'));
  const n = d.getLastRow() - 1, have = {}; if(n > 0) d.getRange(2, 1, n, 1).getValues().forEach(v => have[v[0]] = 1); let rev = rev_(), k = 0;
  Object.keys(seed).forEach(x => { if(!have['seed/' + x]){ save_(d, 0, 'seed/' + x, ++rev, false, 'setup', seed[x]); k++; } });
  SpreadsheetApp.flush(); p.setProperty('rev', String(rev)); Logger.log('Ready. Records loaded: ' + k + ', children: ' + Object.keys(seed.kids).length + ', sheet: ' + ss.getUrl()); }
