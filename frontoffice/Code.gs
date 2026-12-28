/* ===== FIS Front Office Desk — server (Google Apps Script) =====
   Staff sign in with the SAME name and password as the Diary app (checked against the Diary API; no
   password is stored here). Only people on the user list can open the desk, and each role sees only its
   own modules — the server checks the name and role again on every call.

   Roles
     admin      — Director / Principal / Management: every module, reports, user list
     fo         — Front Office: Admission Enquiries, Careers, Staff + Joined / Left registers, Office Meetings, Desk Information,
                  Celebrations, Students, TC
     counsellor — Admission counsellor: Enquiries
     hr         — HR / Admin manager: Staff, Joining & Exit, Careers

   Data: Google Sheet "FIS Front Office Data" (made by setupFrontOffice) — keep it private.
   One tab per module, one row per record: [id, saved at, saved by, json]. Uploaded documents and
   resumes go to the private Drive folder "FIS Front Office Files".
*/
const DIARY_API = "https://script.google.com/macros/s/AKfycbyvWTDOKOQ8F0vD-oy9vchmq04GdhfZfgtpomgWg73rIa13gmkrFkpZsvQl9ISZKrSFQw/exec";
const OWNERS = ["Rahul Yadav", "Harsh Yadav"];              /* always admin, cannot be removed */
const DEFAULT_USERS = [                                     /* first user list; change it later inside the app (Settings) */
  { n: "Santosh Yadav", r: "admin" }, { n: "Surender Yadav", r: "admin" }, { n: "Sharda Yadav", r: "admin" },
  { n: "Harshvardhan Soni", r: "fo" }, { n: "Vaishali Rathore", r: "fo" },
  { n: "Preeti Jain", r: "fo" }, { n: "Narendra Dara", r: "fo" }, { n: "Sumedha", r: "fo" }
];
const COLS = ["enq", "cand", "meet", "desk", "cel", "stu", "tc", "staff", "onb", "fam", "cfg"];
const ACCESS = {
  admin: COLS,
  fo: ["enq", "cand", "meet", "desk", "cel", "stu", "tc", "staff", "onb", "fam", "cfg"],
  counsellor: ["enq"],
  hr: ["staff", "onb", "cand"]
};
const TAB = { enq: "Admission Enquiries", cand: "Careers", meet: "Office Meetings", desk: "Desk Information", cel: "Celebrations", stu: "Students", tc: "TC Cases", staff: "Staff", onb: "Joining & Exit", fam: "Siblings & Cousins", cfg: "Settings" };
/* staff fields only the Director (admin) and HR may read: bank, ID numbers, religion, category */
const RESTRICTED = ["aadhaar", "pan", "bank", "ifsc", "acno", "bankaddr", "relig", "categ"];
const canSeeRestricted = me => me.role === "admin" || me.role === "hr";
function stripRestricted(r) { const o = Object.assign({}, r); RESTRICTED.forEach(k => { delete o[k]; }); return o; }
const TOKEN_DAYS = 30, MAX_CHARS = 45000, MAX_FILE = 12 * 1024 * 1024;

function setupFrontOffice() {
  const sp = PropertiesService.getScriptProperties();
  if (!sp.getProperty("SECRET")) sp.setProperty("SECRET", Utilities.getUuid() + Utilities.getUuid());
  if (!sp.getProperty("SHEET_ID")) {
    const ss = SpreadsheetApp.create("FIS Front Office Data");
    const first = ss.getSheets()[0];
    first.setName("Users"); first.appendRow(["users json"]);
    first.getRange(2, 1).setValue(JSON.stringify(DEFAULT_USERS));
    COLS.forEach(c => ss.insertSheet(TAB[c]).appendRow(["id", "saved at", "saved by", "json"]));
    sp.setProperty("SHEET_ID", ss.getId());
  }
  if (!sp.getProperty("FOLDER_ID")) sp.setProperty("FOLDER_ID", DriveApp.createFolder("FIS Front Office Files").getId());
  Logger.log("Sheet: https://docs.google.com/spreadsheets/d/" + sp.getProperty("SHEET_ID"));
  Logger.log("Files folder: https://drive.google.com/drive/folders/" + sp.getProperty("FOLDER_ID"));
}

/* ---------- helpers ---------- */
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return ContentService.createTextOutput("FIS Front Office Desk API is running."); }
function fail(m) { throw new Error(m); }
function key(n) { return String(n || "").trim().toLowerCase().replace(/\s+/g, " "); }
function props() { return PropertiesService.getScriptProperties(); }
function book() { return SpreadsheetApp.openById(props().getProperty("SHEET_ID")); }
function lock(fn) { const l = LockService.getScriptLock(); l.waitLock(25000); try { return fn(); } finally { l.releaseLock(); } }
function revNow() { return String(props().getProperty("REV") || "0"); }
function bump() { const r = String(Number(revNow()) + 1); props().setProperty("REV", r); return r; }

function users() {
  let list = [];
  try { list = JSON.parse(book().getSheetByName("Users").getRange(2, 1).getValue() || "[]"); } catch (e) { list = []; }
  OWNERS.forEach(o => { if (!list.some(u => key(u.n) === key(o))) list.unshift({ n: o, r: "admin" }); });
  return list.map(u => ({ n: String(u.n || "").trim(), r: ACCESS[u.r] ? u.r : "fo" })).filter(u => u.n);
}
function roleOf(name) {
  if (OWNERS.some(o => key(o) === key(name))) return "admin";
  const u = users().find(x => key(x.n) === key(name));
  return u ? u.r : "";
}

/* ---------- sign-in token ---------- */
function b64(s) { return Utilities.base64EncodeWebSafe(s); }
function sign(body) { return b64(Utilities.computeHmacSha256Signature(body, props().getProperty("SECRET"))); }
function makeToken(name) { const body = name + "|" + (Date.now() + TOKEN_DAYS * 864e5); return b64(body) + "." + sign(body); }
function readToken(t) {
  const p = String(t || "").split("."); if (p.length !== 2) return null;
  let body; try { body = Utilities.newBlob(Utilities.base64DecodeWebSafe(p[0])).getDataAsString(); } catch (e) { return null; }
  if (sign(body) !== p[1]) return null;
  const q = body.split("|"); if (Number(q[1]) < Date.now()) return null;
  const r = roleOf(q[0]); return r ? { name: q[0], role: r } : null;
}
function login(name, pw) {
  name = String(name || "").trim().slice(0, 60);
  if (!name || !pw) fail("Type your name and password.");
  const res = UrlFetchApp.fetch(DIARY_API, { method: "post", contentType: "text/plain;charset=utf-8",
    payload: JSON.stringify({ fn: "login", args: [name, String(pw)] }), muteHttpExceptions: true, followRedirects: true });
  let j; try { j = JSON.parse(res.getContentText()); } catch (e) { fail("The Diary login could not be reached. Try again."); }
  if (!j || j.ok === false || j.error || j.err) fail(String((j && (j.err || j.error)) || "Wrong name or password."));
  const v = j.v || j.data || j.value || {};
  const me = (v.state && v.state.me) || v.me || {};
  const nm = String(me.name || name).trim().slice(0, 60);
  const r = roleOf(nm);
  if (!r) fail("You are not on the Front Office Desk user list. Ask the Director to add you.");
  return { token: makeToken(nm), name: nm, role: r };
}

/* ---------- API ---------- */
function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents), a = req.args || [];
    if (req.fn === "login") return out({ ok: true, data: login(a[0], a[1]) });
    const me = readToken(req.code);
    if (!me) return out({ ok: false, auth: true, error: "Please log in again." });
    let data = null;
    switch (req.fn) {
      case "get": data = get(me, a[0]); break;
      case "put": data = put(me, a[0]); break;
      case "setUsers": data = setUsers(me, a[0]); break;
      case "fileUp": data = fileUp(me, a[0], a[1], a[2]); break;
      case "fileGet": data = fileGet(me, a[0]); break;
      case "scan": data = scan(me, a[0], a[1]); break;
      default: fail("unknown call");
    }
    return out({ ok: true, data: data });
  } catch (err) {
    const m = String(err.message || err);
    return out({ ok: false, error: m, auth: /log in again/i.test(m) });
  }
}

function tab(c) {
  const b = book(); let s = b.getSheetByName(TAB[c]);
  if (!s) { s = b.insertSheet(TAB[c]); s.appendRow(["id", "saved at", "saved by", "json"]); }
  return s;
}
function readCol(c) {
  const s = tab(c), n = s.getLastRow(), list = [];
  if (n >= 2) s.getRange(2, 1, n - 1, 4).getValues().forEach(r => {
    if (!r[0]) return; try { list.push(JSON.parse(r[3])); } catch (e) {}
  });
  return list;
}
function get(me, haveRev) {
  const rev = revNow();
  const base = { name: me.name, role: me.role, rev: rev, cols: ACCESS[me.role] };
  if (me.role === "admin") base.users = users();
  if (haveRev && String(haveRev) === rev) { base.same = true; return base; }
  base.data = {};
  ACCESS[me.role].forEach(c => { base.data[c] = readCol(c); if (c === "staff" && !canSeeRestricted(me)) base.data[c] = base.data[c].map(stripRestricted); });
  return base;
}
/* ops: [{c:<module>, k:"s", id, d:<record>} | {c, k:"d", id}] — one module may hold many ops; applied together */
function put(me, ops) {
  if (!Array.isArray(ops) || !ops.length || ops.length > 600) fail("bad data");
  const allowed = ACCESS[me.role];
  return lock(() => {
    const by = {};
    ops.forEach(op => {
      if (!op || allowed.indexOf(op.c) < 0) fail("You cannot change this module.");
      (by[op.c] = by[op.c] || []).push(op);
    });
    const now = new Date();
    Object.keys(by).forEach(c => {
      const s = tab(c), n = s.getLastRow();
      let rows = n >= 2 ? s.getRange(2, 1, n - 1, 4).getValues() : [];
      const pos = {}; rows.forEach((r, i) => { pos[String(r[0])] = i; });
      const gone = {};
      by[c].forEach(op => {
        const id = String(op.id || ""); if (!id) fail("bad data");
        if (op.k === "s") {
          if (!op.d || typeof op.d !== "object" || String(op.d.id) !== id) fail("bad data");
          if (c === "staff" && !canSeeRestricted(me) && pos[id] != null) {
            /* someone who cannot see the private fields saves the record: keep what is stored, take only new values */
            let old = {}; try { old = JSON.parse(rows[pos[id]][3]); } catch (e) {}
            RESTRICTED.forEach(k => { if ((op.d[k] == null || op.d[k] === "") && old[k] != null) op.d[k] = old[k]; });
          }
          const body = JSON.stringify(op.d); if (body.length > MAX_CHARS) fail("A record is too large to save.");
          const row = [id, now, me.name, body];
          if (pos[id] != null) rows[pos[id]] = row; else { pos[id] = rows.length; rows.push(row); }
          delete gone[id];
        } else if (op.k === "d") {
          if (me.role !== "admin" && c !== "enq" && c !== "cand" && c !== "fam" && c !== "onb" && !(c === "staff" && me.role === "fo")) fail("Only the Director can delete here.");
          gone[id] = 1;
        } else fail("bad data");
      });
      rows = rows.filter(r => !gone[String(r[0])]);
      if (n >= 2) s.getRange(2, 1, n - 1, 4).clearContent();
      if (rows.length) {
        if (s.getMaxRows() < rows.length + 1) s.insertRowsAfter(s.getMaxRows(), rows.length + 1 - s.getMaxRows());
        s.getRange(2, 1, rows.length, 4).setValues(rows);
      }
    });
    return { rev: bump() };
  });
}
function setUsers(me, list) {
  if (me.role !== "admin") fail("Only the Director can change the user list.");
  if (!Array.isArray(list) || list.length > 300) fail("bad data");
  const clean = list.map(u => ({ n: String(u.n || "").trim().slice(0, 60), r: ACCESS[u.r] ? u.r : "fo" })).filter(u => u.n);
  lock(() => { book().getSheetByName("Users").getRange(2, 1).setValue(JSON.stringify(clean)); bump(); });
  return { users: users() };
}

/* ---------- files (documents, resumes, form photos) ---------- */
function fileUp(me, name, mime, data) {
  if (["admin", "fo", "hr", "counsellor"].indexOf(me.role) < 0) fail("not allowed");
  const bytes = Utilities.base64Decode(String(data || ""));
  if (!bytes.length || bytes.length > MAX_FILE) fail("File is empty or larger than 12 MB.");
  const f = DriveApp.getFolderById(props().getProperty("FOLDER_ID"))
    .createFile(Utilities.newBlob(bytes, String(mime || "application/octet-stream"), String(name || "file").slice(0, 120)));
  return { id: f.getId(), name: f.getName(), size: bytes.length };
}
function fileGet(me, id) {
  const f = DriveApp.getFileById(String(id));
  const p = f.getParents(); const folder = props().getProperty("FOLDER_ID");
  let ok = false; while (p.hasNext()) if (p.next().getId() === folder) ok = true;
  if (!ok) fail("not allowed");
  const b = f.getBlob();
  return { name: f.getName(), mime: b.getContentType(), data: Utilities.base64Encode(b.getBytes()) };
}

/* ---------- scan: read text from a form photo or resume (Google OCR) ----------
   Needs the Drive advanced service: Services (+) → Drive API → Add. */
function scan(me, mime, data) {
  const bytes = Utilities.base64Decode(String(data || ""));
  if (!bytes.length || bytes.length > MAX_FILE) fail("File is empty or larger than 12 MB.");
  const type = String(mime || "image/jpeg");
  const ocr = function (lang) {
    const blob = Utilities.newBlob(bytes, type, "scan");
    let docId = null;
    try {
      docId = Drive.Files.create({ name: "FO scan " + Date.now(), mimeType: "application/vnd.google-apps.document" }, blob, { ocrLanguage: lang }).id;
    } catch (e) {
      try { docId = Drive.Files.insert({ title: "FO scan " + Date.now(), mimeType: "application/vnd.google-apps.document" }, blob, { ocr: true, ocrLanguage: lang }).id; }
      catch (e2) { return null; }
    }
    let t = "";
    try { t = DocumentApp.openById(docId).getBody().getText(); }
    finally { try { DriveApp.getFileById(docId).setTrashed(true); } catch (e) {} }
    return t;
  };
  const text = ocr("en");
  if (text === null) fail("Scan is not switched on yet (add the Drive service — see SETUP.md).");
  let textHi = "";
  if (/^image\//.test(type) || type === "application/pdf") { try { textHi = ocr("hi") || ""; } catch (e) {} }
  return { text: text, textHi: textHi };
}
