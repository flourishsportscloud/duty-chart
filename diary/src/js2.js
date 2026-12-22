<script>
/* ================= CM · marking ================= */
function classChips(cur, onPick, dotFn){
  const box = el("div","chips"); box.setAttribute("role","group"); box.setAttribute("aria-label","Class");
  myClasses().forEach(c => {
    const b = btn("chip" + (c === cur ? " on" : ""), CS(c), () => onPick(c), CN(c));
    b.setAttribute("aria-pressed", String(c === cur));
    if (dotFn && dotFn(c)) b.appendChild(el("i"));
    box.appendChild(b);
  });
  return box;
}
function secSeg(c, cur, onPick, labelFn){
  const seg = el("div","seg"); seg.setAttribute("role","tablist");
  sections(c).forEach(s => {
    const b = btn(s === cur ? "on" : "", CS(c) + " " + s, () => onPick(s)); b.setAttribute("role","tab"); b.setAttribute("aria-selected", String(s === cur));
    const extra = labelFn && labelFn(s); if (extra) b.appendChild(el("em", null, extra));
    seg.appendChild(b);
  });
  return seg;
}
function summaryGroups(c, s){
  const names = ROSTER[c][s] || [], out = [];
  CATS.forEach(cat => {
    const l = []; names.forEach((n,i) => { if (cat.test(mark(c,s,i))) l.push({i, n}); });
    if (l.length) out.push({k:cat.k, l:cat.l, tone:cat.tone, list:l});
  });
  const rem = []; names.forEach((n,i) => { const m = mark(c,s,i); if (m.r && m.r.trim()) rem.push({i, n}); });
  if (rem.length) out.push({k:"rem", l:"Parent remarks", tone:"gold", list:rem});
  const un = []; names.forEach((n,i) => { const m = mark(c,s,i); if (!m.a) un.push({i, n}); });
  if (un.length && un.length < names.length) out.push({k:"un", l:"Attendance not marked", tone:"mute", list:un});
  return out;
}
function jumpTo(i){ const r = $("kid-" + i); if (!r) return; r.scrollIntoView({behavior:"smooth", block:"center"}); r.classList.remove("flash"); void r.offsetWidth; r.classList.add("flash"); }

let showUn = false;
function renderCM(){
  const box = $("vCM");
  const ae = document.activeElement;
  if (ae && ae.tagName === "TEXTAREA" && box.contains(ae)) { renderDock(); return; }
  box.textContent = "";
  if (!(ROSTER[cls] && ROSTER[cls][sec])) sec = sections(cls)[0];

  // selector
  const sel = el("div","card"); const sp = el("div","selector");
  sp.appendChild(classChips(cls, c => { cls = c; if (!ROSTER[c][sec]) sec = sections(c)[0]; render(); }, c => { const d = docs[docId(c)]; return d && Object.keys(d.m).length; }));
  sp.appendChild(secSeg(cls, sec, s => { sec = s; render(); }));
  sel.appendChild(sp); box.appendChild(sel);

  // summary
  const k = counts(cls, sec), sb = subOf(cls, sec);
  const sum = el("div","card");
  const h = el("div","cardh"); const h2 = el("h2", null, CN(cls) + " " + sec);
  h2.appendChild(el("small", null, nice(date) + " · " + (sb ? "Submitted " + hm(sb.at) + (sb.u ? " by " + sb.u : "") : "Not submitted yet")));
  h.appendChild(h2); h.appendChild(el("span","pill " + (sb ? "t-ok" : "t-warn"), sb ? "Submitted" : "Open"));
  sum.appendChild(h);
  const st = el("div","stats");
  [[k.present + "/" + k.total, "Present", ""],[k.absent, "Absent", k.absent ? "bad" : ""],[k.kids, "Defaulters", k.kids ? "warn" : ""],[k.rem, "Remarks", k.rem ? "plum" : ""]].forEach(([v,l,t]) => {
    const d = el("div","stat " + t); d.appendChild(el("b", null, String(v))); d.appendChild(el("span", null, l)); st.appendChild(d);
  });
  sum.appendChild(st);
  const gs = summaryGroups(cls, sec);
  const gw = el("div","groups");
  if (!gs.length) gw.appendChild(el("div","empty", k.present ? "Everyone marked so far is fine." : "Nothing marked yet for this section."));
  gs.forEach(g => {
    const d = el("div","grp"); const gh = el("div","grp-h");
    gh.appendChild(el("span","dot d-" + g.tone)); gh.appendChild(el("span", null, g.l)); gh.appendChild(el("span","n", String(g.list.length)));
    d.appendChild(gh);
    const ns = el("div","names");
    const many = g.k === "un" && g.list.length > 8 && !showUn;
    (many ? g.list.slice(0, 8) : g.list).forEach(x => { const b = btn("nm t-" + (g.tone === "gold" ? "warn" : g.tone), "", () => jumpTo(x.i)); b.appendChild(el("small", null, String(x.i + 1))); b.appendChild(document.createTextNode(x.n)); ns.appendChild(b); });
    if (g.k === "un" && g.list.length > 8) ns.appendChild(btn("lnk", showUn ? "Show fewer" : "+ " + (g.list.length - 8) + " more", () => { showUn = !showUn; render(); }));
    d.appendChild(ns); gw.appendChild(d);
  });
  sum.appendChild(gw);
  if (sections(cls).length > 1) {
    const ss = el("div","secs");
    sections(cls).forEach(s2 => { const kk = counts(cls, s2), done = !!subOf(cls, s2);
      const b = btn("secpill" + (s2 === sec ? " on" : "") + (done ? " done" : ""), (PRE_NAME[cls] ? PRE_NAME[cls] + " " : cls) + s2, () => { sec = s2; render(); });
      b.appendChild(el("span", null, done ? "✓ " + kk.present + "/" + kk.total : kk.present + "/" + kk.total)); ss.appendChild(b); });
    sum.appendChild(ss);
  }
  box.appendChild(sum);

  box.appendChild(el("div","status", "")).id = "cmStatus"; $("cmStatus").textContent = statusText;

  // list
  const names = ROSTER[cls][sec] || [];
  const list = el("div","card");
  if (!names.length) list.appendChild(el("div","empty", rosterReady() ? "No students in this section." : "Class lists are not loaded yet."));
  names.forEach((n, i) => list.appendChild(kidRow(n, i)));
  box.appendChild(list);
  renderDock();
}
function mbtn(label, val, tone, fn, dis, extra){
  const b = btn("mb" + (tone ? " " + tone : "") + (extra ? " " + extra : ""), "", fn, label + ": " + val);
  b.appendChild(el("small", null, label)); b.appendChild(el("span", null, val)); b.disabled = !!dis; return b;
}
function kidRow(n, i){
  const m = mark(cls, sec, i), abs = m.a === 1;
  const row = el("div","kid" + (abs ? " abs" : "")); row.id = "kid-" + i;
  const h = el("div","kid-h");
  h.appendChild(el("span","roll", String(i + 1)));
  const nm = el("div","kid-n", n);
  if (m.t) { const lt = Math.max.apply(null, Object.values(m.t)); nm.appendChild(el("small", null, "Marked " + hm(lt))); }
  h.appendChild(nm);
  const ALLOK = {a:2, d:2, e:1, s:1, b:1, v:1, y:1, p:1};
  const isAll = Object.keys(ALLOK).every(f => m[f] === ALLOK[f]);
  h.appendChild(btn("mini" + (isAll ? " on" : ""), isAll ? "All OK ✓" : "All OK", () => { const p = {}; Object.keys(ALLOK).forEach(f => { p[f] = isAll ? 0 : ALLOK[f]; }); setMark(cls,sec,i,p); render(); }, (isAll ? "Clear all marks for " : "Mark everything OK for ") + n));
  const hasR = !!(m.r && m.r.trim());
  h.appendChild(btn("mini" + (hasR ? " on" : ""), hasR ? "Remark" : "+ Remark", () => { const k = cls + sec + i; if (openRem.has(k)) openRem.delete(k); else openRem.add(k); render(); setTimeout(() => { const t = $("rem-" + k); if (t) t.focus(); }, 30); }, "Parent remark for " + n));
  row.appendChild(h);
  const mk = el("div","mk");
  const av = m.a, nx = {0:2, 2:1, 1:3, 3:0}[av || 0];
  mk.appendChild(mbtn("Attend", av === 2 ? "P" : av === 1 ? "A" : av === 3 ? "NB" : "–", av === 2 ? "ok" : av === 1 ? "bad" : av === 3 ? "warn" : "", () => { setMark(cls,sec,i,{a: nx}); render(); }, false, "att"));
  const tri = (label, f, yes, no, noTone) => {
    const good = f === "d" ? 2 : 1, bad = 3 - good, v = m[f];
    return mbtn(label, v === good ? yes : v === bad ? no : "–", v === good ? "ok" : v === bad ? noTone : "", () => { setMark(cls,sec,i,{[f]: v === good ? bad : v === bad ? 0 : good}); render(); }, abs);
  };
  mk.appendChild(tri("Feedback","d","Shared","Not shared","warn"));
  mk.appendChild(tri("Parent sign","s","Done","Due","bad"));
  mk.appendChild(tri("English","e","Yes","No","bad"));
  mk.appendChild(tri("Behav","b","Good","Bad","bad"));
  mk.appendChild(tri("TV","v","≤ 1 hr","> 1 hr","bad"));
  mk.appendChild(tri("Study","y","2 hr +","< 2 hr","bad"));
  { /* play: OK 1–2 hr · less than 1 hr · more than 2 hr */
    const v = m.p, nx = {0:1, 1:2, 2:3, 3:0}[v || 0];
    mk.appendChild(mbtn("Play", v === 1 ? "1–2 hr" : v === 2 ? "< 1 hr" : v === 3 ? "> 2 hr" : "–", v === 1 ? "ok" : v ? "bad" : "", () => { setMark(cls,sec,i,{p: nx}); render(); }, abs)); }
  row.appendChild(mk);
  const k = cls + sec + i;
  if (hasR || openRem.has(k)) {
    const nt = el("div","note"); const ta = el("textarea"); ta.id = "rem-" + k;
    ta.placeholder = "Parent's remark from the diary"; ta.value = m.r || ""; ta.setAttribute("aria-label","Parent remark for " + n);
    let t; ta.oninput = () => { clearTimeout(t); t = setTimeout(() => setMark(cls,sec,i,{r: ta.value}), 450); };
    ta.onblur = () => { clearTimeout(t); setMark(cls,sec,i,{r: ta.value}); if (!ta.value.trim()) openRem.delete(k); setTimeout(render, 50); };
    nt.appendChild(ta); row.appendChild(nt);
  }
  return row;
}
function renderDock(){
  const show = view === "cm" && !!me && canMark();
  $("dock").hidden = !show; document.body.classList.toggle("dock-on", show); if (!show) return;
  const sb = subOf(cls, sec);
  $("bSubmit").textContent = sb ? "Submitted ✓" : "Submit " + CS(cls) + " " + sec;
}
$("bAll").onclick = () => { (ROSTER[cls][sec] || []).forEach((n,i) => { if (!mark(cls,sec,i).a) setMark(cls,sec,i,{a:2}); }); render(); toast("Unmarked children set to present"); };
$("bSubmit").onclick = () => { const was = !!subOf(cls, sec); submitSec(cls, sec); render(); toast(was ? "Submitted again" : CN(cls) + " " + sec + " submitted"); };

/* ---------- WhatsApp report ---------- */
function reportFor(c, withNames){
  const lines = [];
  sections(c).forEach(s => {
    const k = counts(c, s), label = (PRE_NAME[c] ? PRE_NAME[c] : "Class " + ORD[c]) + " " + s;
    lines.push("*" + label + " - Present - " + k.present + "/" + k.total + "*" + (secDone(c, s) ? "" : " _(not submitted yet)_"));
    const rem = [];
    (ROSTER[c][s] || []).forEach((n,i) => { const m = mark(c,s,i); if (m.r && m.r.trim()) rem.push(firstName(n, c) + " - " + m.r.trim().replace(/\s+/g," ")); });
    if (rem.length) rem.forEach((t,i) => lines.push((i+1) + ". " + t)); else lines.push("NA");
    const extra = [];
    DCATS.filter(x => !["def","nb"].includes(x.k)).forEach(x => { const n = (ROSTER[c][s] || []).filter((nm,i) => x.test(mark(c,s,i))).length; if (n) extra.push(x.l + ": " + n); });
    if (extra.length) lines.push("_" + extra.join(" | ") + "_");
    lines.push("");
  });
  lines.push("*Diary defaulters -*");
  sections(c).forEach(s => {
    const k = counts(c, s);
    let t = "*" + (PRE_NAME[c] || (c + ORD[c].replace(/^\d+/, ""))) + " " + s + " -* " + k.def;
    if (withNames && k.def){ const nm = []; (ROSTER[c][s] || []).forEach((n,i) => { const m = mark(c,s,i); if (m.a !== 1 && (m.a === 3 || m.s === 2 || m.d === 1)) nm.push(n); }); t += " (" + nm.join(", ") + ")"; }
    lines.push(t);
  });
  return lines.join("\n");
}
let scope = "class";
function buildReport(){
  const wn = $("sNames").checked, head = "*Diary Remarks*- " + dmy(date) + "\n\n";
  let body; if (scope === "class") body = reportFor(cls, wn); else { const p = []; myClasses().forEach(c => p.push(reportFor(c, wn))); body = p.join("\n\n"); }
  $("sText").value = head + body;
}

/* ---------- Report segment: class Diary Report picture for WhatsApp (FIS design, issued by the Dean of Academics) ---------- */
/* remark status comes from Parent Connect (its acknowledgements by teacher, PL and administration), not from this app */
const PC_API = new URLSearchParams(location.search).get("pcApi") || "https://script.google.com/macros/s/AKfycbz7s2dv7a3mtqyvLodOfr-X6aiALC3QsdEqhkDxqgl826kFHKjsKYGvCxFGjlNhqqcMfw/exec";
const PC_ROLES = [["teacher","Teacher"],["pl","PL"],["admin","Admin"]];
let pcAck = {}, pcOk = null, pcFor = "";  /* id -> {acks, remarks}; pcOk: true / false (not reached) / null (not asked yet) */
const pcId = (c, s, i) => "DK" + date + "_" + c + s + "_" + (i + 1);
async function pcCall(fn, args, tok){
  const r = await fetch(PC_API, {method:"POST", headers:{"Content-Type":"text/plain;charset=utf-8"}, body: JSON.stringify({fn, args: args || [], code: tok || ""})});
  const j = await r.json(); if (!j.ok) { const e = new Error(j.error || "Parent Connect error"); e.auth = !!j.auth; throw e; } return j.data;
}
async function pcToken(fresh){
  let t = ""; try { t = JSON.parse(localStorage.getItem("pc_tok") || '""') || ""; } catch(e){}
  if (t && !fresh) return t;
  const r = await pcCall("dlogin", [token]);   /* Parent Connect accepts this Diary login, so nobody types a password again */
  try { localStorage.setItem("pc_tok", JSON.stringify(r.token)); if (!localStorage.getItem("pc_who")) localStorage.setItem("pc_who", JSON.stringify({name:r.name, role:r.role})); } catch(e){}
  return r.token;
}
async function pcLoad(cl){
  const ids = []; cl.forEach(c => sections(c).forEach(s => (ROSTER[c][s] || []).forEach((n, i) => { const m = mark(c, s, i); if (m.r && m.r.trim()) ids.push(pcId(c, s, i)); })));
  if (!ids.length) { pcOk = true; return; }
  try {
    let t = await pcToken(false), got;
    try { got = await pcCall("acksFor", [ids], t); } catch(e){ if (!e.auth) throw e; t = await pcToken(true); got = await pcCall("acksFor", [ids], t); }
    pcAck = got || {}; pcOk = true;
  } catch(e){ pcOk = false; }
}
/* plain-English issue names for the picture */
const RP_LABEL = {sig:"Sign due", def:"No feedback", nb:"No diary", eng:"No English", beh:"Behaviour", tv:"TV over 1 hr", study:"Study under 2 hrs", play:"Play under 1 hr", playm:"Play over 2 hrs"};
const RP_TAG = {abs:["Absent","#B42318","#FDE7E7"], nb:["#9A6400","#FFF1D6"], def:["#9A6400","#FFF1D6"], sig:["#B42318","#FDE7E7"], eng:["#6B3FA0","#F1E9FB"], beh:["#B42318","#FDE7E7"], tv:["#175CD3","#E6F1FB"], study:["#175CD3","#E6F1FB"], play:["#175CD3","#E6F1FB"], playm:["#175CD3","#E6F1FB"]};
let rpLogo = null;
function rpLogoImg(){ if (rpLogo) return rpLogo; rpLogo = new Image(); rpLogo.onload = () => { if (view === "rep") renderRep(); }; rpLogo.src = "../fis/fis-logo-512.png"; return rpLogo; }
function rpData(c, only){
  return sections(c).filter(s => (ROSTER[c][s] || []).length && (!only || s === only)).map(s => {
    const names = ROSTER[c][s], k = counts(c, s), items = [], rems = [], abs = [];
    const dup = sameFirst(c);
    names.forEach((n, i) => { const m = mark(c, s, i), fn = shortName(n, c, dup); if (m.a === 1) abs.push(fn);
      DCATS.forEach(x => { if (x.test(m)) { const d = Math.max(1, streak(c, s, i, x.k).n); items.push({i, n:fn, k:x.k, l:RP_LABEL[x.k] || x.l, d, sms: d >= smsAfter(x.k)}); } });
      if (m.r && m.r.trim()) { const a = pcAck[pcId(c, s, i)] || {}, it = (a.acks && a.acks.items) || [], rm = (a.remarks && a.remarks.items) || [];
        rems.push({n:fn, t:m.r.trim().replace(/\s+/g, " "), ak: PC_ROLES.map(([r, l]) => { const z = it.filter(q => q.role === r).pop(); return [l, z ? String(z.by).split(" ")[0] : ""]; }), act: (rm.filter(q => q.act).pop() || {}).st || ""}); } });
    items.sort((a, b) => (b.sms - a.sms) || ((a.k === "abs") - (b.k === "abs")) || a.n.localeCompare(b.n));
    return {s, k, sub: !!subOf(c, s), items, rems, abs};
  });
}
function rpCanvas(c, only){
  const W = 1080, P = 24, F = '"Noto Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif', SER = 'Georgia,"Times New Roman",serif';
  const secs = rpData(c, only), cv = document.createElement("canvas"), x = cv.getContext("2d");
  const f = (w, z, fam) => w + " " + z + "px " + (fam || F);
  const wrap = (t, w, ft) => { x.font = ft; const out = []; let line = ""; String(t).split(" ").forEach(wd => { const tt = line ? line + " " + wd : wd; if (x.measureText(tt).width > w && line) { out.push(line); line = wd; } else line = tt; }); if (line) out.push(line); return out; };
  const rr = (X, Y, w, h, r, fill, stroke) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = 2; x.stroke(); } };
  const tw = (t, ft) => { x.font = ft; return x.measureText(t).width; };
  const dateTxt = new Date(date + "T00:00:00").toLocaleDateString("en-GB", {weekday:"long", day:"numeric", month:"long", year:"numeric"});
  const draw = paint => {
    const T = (t, X, Y, ft, col, al) => { if (!paint) return; x.font = ft; x.fillStyle = col; x.textAlign = al || "left"; x.fillText(t, X, Y); x.textAlign = "left"; };
    const R = (...a) => { if (paint) rr(...a); };
    const chip = (t, X, Y, ft, col, bg, h) => { const w = tw(t, ft) + 28; R(X, Y, w, h || 40, (h || 40) / 2, bg); T(t, X + 14, Y + (h || 40) * .68, ft, col); return w; };
    /* header */
    if (paint) { const g = x.createLinearGradient(0, 0, W, 156); g.addColorStop(0, "#0F1B3D"); g.addColorStop(.65, "#1C2F63"); g.addColorStop(1, "#24306E"); x.fillStyle = g; x.fillRect(0, 0, W, 156);
      x.strokeStyle = "rgba(201,162,39,.16)"; x.lineWidth = 40; x.beginPath(); x.arc(W - 40, 20, 120, 0, 7); x.stroke();
      rr(32, 20, 110, 110, 22, "#fff"); const lg = rpLogoImg(); try { if (lg.complete && lg.naturalWidth) x.drawImage(lg, 38, 26, 98, 98); } catch(e){}
      const gl = x.createLinearGradient(0, 0, W, 0); gl.addColorStop(0, "#C9A227"); gl.addColorStop(.5, "#E8D48B"); gl.addColorStop(1, "#C9A227"); x.fillStyle = gl; x.fillRect(0, 150, W, 6); }
    T("FLOURISH INTERNATIONAL SCHOOL", 166, 44, f("700", 19), "#E8D48B");
    T("Diary Report", 164, 98, f("700", 56, SER), "#fff");
    const clT = "Class " + CN(c).replace(/^Class\s*/, "") + (only || "");
    T(clT, 166, 132, f("700", 26), "#fff");
    const cw2 = tw(clT, f("700", 26)); T("·", 166 + cw2 + 12, 132, f("700", 26), "#C9A227"); T(dateTxt, 166 + cw2 + 32, 132, f("500", 24), "#D7DCEA");
    let y = 172;
    /* totals */
    const tot = secs.reduce((a, d) => { a.p += d.k.present; a.t += d.k.total; a.ab += d.k.absent; a.df += new Set(d.items.map(z => z.n)).size; a.sm += d.items.filter(z => z.sms).length; a.rm += d.rems.length; return a; }, {p:0, t:0, ab:0, df:0, sm:0, rm:0});
    const tl = [[tot.p + "/" + tot.t, "PRESENT", "#0F7A43"], [String(tot.ab), "ABSENT", "#B42318"], [String(tot.df), "DEFAULTERS", "#9A6400"], [String(tot.sm), "SMS TO SEND", "#C2410C"], [String(tot.rm), "REMARKS", "#3B2F8F"]];
    const tW = (W - 2 * P - 4 * 12) / 5;
    tl.forEach((q, i) => { const X = P + i * (tW + 12); R(X, y, tW, 100, 22, "#fff", "#E7E1D3"); T(q[0], X + tW / 2, y + 50, f("800", q[0].length > 6 ? 32 : 38), q[2], "center"); T(q[1], X + tW / 2, y + 84, f("700", 19), "#6B7280", "center"); });
    y += 100 + 16;
    /* sections */
    secs.forEach(d => {
      const L = P + 36, inner = W - 2 * P - 64, top = y; let yy = top + 24;
      const marked = d.k.present + d.k.absent;
      const st = !marked ? (d.sub ? ["Submitted · attendance not marked", "#B42318", "#FDE7E7"] : ["Not marked yet", "#B42318", "#FDE7E7"]) : d.k.unmarked ? ["Marked " + marked + "/" + d.k.total, "#9A6400", "#FFF1D6"] : d.sub ? ["Submitted ✓", "#0F7A43", "#E3F4EA"] : ["Marked · not submitted", "#9A6400", "#FFF1D6"];
      /* measure-and-draw body; card drawn behind on paint pass using the height from pass 1 */
      const body = () => {
        let yy2 = top + 18;
        const pill = CS(c) + " " + d.s, pw = tw(pill, f("800", 30)) + 40; R(L, yy2, pw, 52, 14, "#1C2F63"); T(pill, L + 20, yy2 + 37, f("800", 30), "#fff");
        const sw = tw(st[0], f("700", 23)) + 32; R(L + inner - sw, yy2 + 5, sw, 42, 21, st[2]); T(st[0], L + inner - sw + 16, yy2 + 34, f("700", 23), st[1]);
        if (marked) {
          /* count chips sit on the same row as the section pill when they fit, else on the next row */
          const dd = new Set(d.items.map(z => z.n)).size, sm = d.items.filter(z => z.sms).length;
          const cs2 = [["Present " + d.k.present + "/" + d.k.total, "#4B5563", "#F4F2EE"], ["Absent " + d.k.absent, "#4B5563", "#F4F2EE"], ["Defaulters " + dd, "#4B5563", "#F4F2EE"], ["📩 SMS " + sm, "#C2410C", "#FFEDD5"]];
          const need = cs2.reduce((t, q) => t + tw(q[0], f("600", 24)) + 28 + 10, 0);
          let mx = L + pw + 12, cy = yy2 + 6;
          if (mx + need > L + inner - sw - 8) { mx = L; cy = yy2 + 62; yy2 += 56; }
          cs2.forEach(q => { mx += chip(q[0], mx, cy, f("600", 24), q[1], q[2]) + 10; });
        }
        yy2 += 66;
        const head = t => { T(t, L, yy2 + 24, f("800", 22), "#1C2F63"); if (paint) { x.fillStyle = "#EFE6C8"; x.fillRect(L, yy2 + 34, inner, 4); } yy2 += 44; };
        if (marked) {
          head("D E F A U L T E R S");
                    /* one row per child: all the child's issues as short chips in that row; days = longest run, SMS if any issue needs one */
          const studs = []; d.items.forEach(z => { let st = studs.find(q => q.i === z.i); if (!st) studs.push(st = {i:z.i, n:z.n, iss:[], sms:false, d:0}); st.iss.push(z); st.sms = st.sms || z.sms; st.d = Math.max(st.d, z.d); });
          studs.sort((a, b) => (b.sms - a.sms) || a.n.localeCompare(b.n));
          const CF = f("700", 23), CX = L + Math.max(240, 70 + studs.reduce((w, q) => Math.max(w, tw(q.n, f("700", 28))), 0));
          studs.forEach((z, i) => {
            const right = (z.sms ? "📩 SMS · " : "") + "(" + z.d + (z.d > 1 ? " days)" : " day)"), rw = tw(right, f(z.sms ? "800" : "600", 24)) + 16;
            const lim = L + inner - rw, rows = [[]]; let cx = CX;
            z.iss.forEach(q => { const t = q.l + (q.d !== z.d ? " (" + q.d + ")" : ""), w = tw(t, CF) + 28; if (cx + w > lim && rows[rows.length - 1].length) { rows.push([]); cx = CX; } rows[rows.length - 1].push([t, q, cx]); cx += w + 8; });
            const h = 50 + (rows.length - 1) * 46;
            if (z.sms) R(L - 12, yy2, inner + 24, h, 20, "#FFF4E6"); else if (i && paint) { x.fillStyle = "#ECE6D8"; for (let q = L; q < L + inner; q += 12) x.fillRect(q, yy2, 6, 2); }
            T((i + 1) + ".", L, yy2 + 35, f("700", 27), "#9AA0AC");
            T(z.n, L + 50, yy2 + 35, f("700", 28), z.sms ? "#C2410C" : "#1B2433");
            rows.forEach((r, ri) => r.forEach(([t, q, X]) => { const tg = RP_TAG[q.k] || ["#475569", "#E2E8F0"]; chip(t, X, yy2 + 5 + ri * 46, CF, tg[0], tg[1]); }));
            T(right, L + inner, yy2 + 35, f(z.sms ? "800" : "600", 24), z.sms ? "#C2410C" : "#6B7280", "right");
            yy2 += h + 2;
          });
          if (!d.items.length) { T("No diary defaulters – all diaries in order.", L, yy2 + 28, f("italic 400", 25), "#6B7280"); yy2 += 44; }
          /* absent children: one compact line (wraps if many) */
          if (d.abs.length) { const lf = f("700", 26), nf = f("600", 26), lab = "Absent (" + d.abs.length + "):  ", lw = tw(lab, lf);
            const ls = wrap(d.abs.join(", "), inner - lw, nf); if (paint) R(L - 12, yy2 + 4, inner + 24, 14 + ls.length * 36, 18, "#FDF1F1");
            T(lab, L, yy2 + 36, lf, "#B42318"); ls.forEach((t, k2) => T(t, L + lw, yy2 + 36 + k2 * 36, nf, "#1B2433")); yy2 += 24 + ls.length * 36; }
        } else { T(d.k.total + " students · attendance and diary not marked yet.", L, yy2 + 30, f("italic 400", 25), "#6B7280"); yy2 += 52; }
        head("P A R E N T   R E M A R K S");
        if (!d.rems.length) { T("No parent remarks today.", L, yy2 + 28, f("italic 400", 25), "#6B7280"); yy2 += 40; }
        d.rems.forEach((r, i) => {
          T((i + 1) + ".", L, yy2 + 32, f("700", 27), "#9AA0AC"); const nm = r.n + "  ", nw = tw(nm, f("700", 28)); T(nm, L + 50, yy2 + 32, f("700", 28), "#1B2433");
          /* first line of the remark continues after the name; later lines start under the name */
          const qf = f("italic 400", 26), words = ("“" + r.t + "”").split(" "); let line = "", lim = inner - 50 - nw, lx = L + 50 + nw; const lines = [];
          words.forEach(wd => { const tt = line ? line + " " + wd : wd; x.font = qf; if (x.measureText(tt).width > lim && line) { lines.push([line, lx]); line = wd; lim = inner - 50; lx = L + 50; } else line = tt; }); if (line) lines.push([line, lx]);
          lines.forEach(([ln, X]) => { T(ln, X, yy2 + 32, qf, "#374151"); yy2 += 36; });
          yy2 += 6; let ax = L + 50;
          if (pcOk === false) chip("Status: Parent Connect not reached", ax, yy2, f("700", 22), "#475569", "#E2E8F0");
          else { r.ak.forEach(([l, by]) => { ax += chip(l + (by ? " ✓ " + by : " · waiting"), ax, yy2, f("700", 22), by ? "#0F7A43" : "#9A6400", by ? "#E3F4EA" : "#FFF1D6") + 10; });
            if (r.act) chip(r.act === "done" ? "Action done ✓" : "Action in progress", ax, yy2, f("700", 22), r.act === "done" ? "#0F7A43" : "#175CD3", r.act === "done" ? "#E3F4EA" : "#E6F1FB"); }
          yy2 += 52;
        });
        return yy2 + 6;
      };
      const was = paint; const hEnd = (() => { const p0 = paint; paint = false; const e = body(); paint = p0; return e; })();
      const h = hEnd - top;
      R(P, top, W - 2 * P, h, 28, "#fff", "#E7E1D3");
      if (was) { x.save(); x.beginPath(); x.moveTo(P + 28, top); x.arcTo(P, top, P, top + 28, 28); x.lineTo(P, top + h - 28); x.arcTo(P, top + h, P + 28, top + h, 28); x.lineTo(P + 10, top + h); x.lineTo(P + 10, top); x.closePath(); x.fillStyle = "#1C2F63"; x.fill(); x.restore(); body(); }
      y = top + h + 14;
    });
    /* no footer – the header already names the school */
    return y + 6;
  };
  const H0 = draw(false); cv.width = W; cv.height = H0; x.fillStyle = "#F4F2EE"; x.fillRect(0, 0, W, H0); draw(true);
  return cv;
}
function rpBlob(cv){ return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error("no image")), "image/png")); }
/* whole picture as a one-page PDF (no library): a long page keeps the text sharp when all sections are together */
async function rpPdf(cv, name){
  try {
    const jb = await new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error("no image")), "image/jpeg", 0.92));
    const jpg = new Uint8Array(await jb.arrayBuffer()), W = cv.width, H = cv.height, pw = +(W * 0.5).toFixed(2), ph = +(H * 0.5).toFixed(2);
    const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
    const add = d => { const u = typeof d === "string" ? enc.encode(d) : d; parts.push(u); len += u.length; };
    const obj = (n, body) => { offs[n] = len; add(n + " 0 obj\n"); body(); add("\nendobj\n"); };
    const cs = "q " + pw + " 0 0 " + ph + " 0 0 cm /Im0 Do Q";
    add("%PDF-1.4\n");
    obj(1, () => add("<< /Type /Catalog /Pages 2 0 R >>"));
    obj(2, () => add("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"));
    obj(3, () => add("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pw + " " + ph + "] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>"));
    obj(4, () => { add("<< /Type /XObject /Subtype /Image /Width " + W + " /Height " + H + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpg.length + " >>\nstream\n"); add(jpg); add("\nendstream"); });
    obj(5, () => add("<< /Length " + cs.length + " >>\nstream\n" + cs + "\nendstream"));
    const xr = len; let t = "xref\n0 6\n0000000000 65535 f \n"; for (let n = 1; n <= 5; n++) t += String(offs[n]).padStart(10, "0") + " 00000 n \n";
    add(t + "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + xr + "\n%%EOF");
    const b = new Blob(parts, {type:"application/pdf"}), fl = new File([b], name + ".pdf", {type:"application/pdf"});
    if (navigator.canShare && navigator.canShare({files:[fl]})) { try { await navigator.share({files:[fl], title: name}); return; } catch(e){ if (e && e.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name + ".pdf"; document.body.appendChild(a); a.click(); a.remove(); toast("PDF saved – send it in WhatsApp");
  } catch(e){ toast("Could not make the PDF."); }
}
async function rpCopy(cv, name){
  const bp = rpBlob(cv);
  try { if (!(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write)) throw 0; await navigator.clipboard.write([new ClipboardItem({"image/png": bp})]); toast("Picture copied – paste it in WhatsApp"); return; } catch(e){}
  try { const b = await bp, fl = new File([b], name + ".png", {type:"image/png"});
    if (navigator.canShare && navigator.canShare({files:[fl]})) { await navigator.share({files:[fl]}); return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name + ".png"; document.body.appendChild(a); a.click(); a.remove(); toast("Picture saved – send it in WhatsApp");
  } catch(e){ if (!e || e.name !== "AbortError") toast("Could not copy the picture."); }
}
let rpCls = 0, rpSec = "";   /* rpSec "" = all sections */
function renderRep(){
  const box = $("vRep"); box.textContent = "";
  const cl = myClasses().filter(c => sections(c).some(s => (ROSTER[c][s] || []).length));
  if (!cl.length) { box.appendChild(el("div", "empty", "No classes to report.")); return; }
  if (!cl.includes(rpCls)) rpCls = cl.includes(cls) ? cls : cl[0];
  box.appendChild(el("h2", "rp-h", "Diary Report – " + new Date(date + "T00:00:00").toLocaleDateString("en-GB", {weekday:"short", day:"numeric", month:"short", year:"numeric"})));
  const chips = el("div", "rp-cls"); cl.forEach(c => { const b = btn("chip" + (c === rpCls ? " on" : ""), CN(c), () => { rpCls = c; renderRep(); }); chips.appendChild(b); }); box.appendChild(chips);
  const sl = sections(rpCls).filter(s => (ROSTER[rpCls][s] || []).length); if (!sl.includes(rpSec)) rpSec = "";
  if (sl.length > 1) { const sc = el("div", "rp-cls rp-sec"); sc.appendChild(btn("chip" + (rpSec ? "" : " on"), "All sections", () => { rpSec = ""; renderRep(); })); sl.forEach(s => sc.appendChild(btn("chip" + (s === rpSec ? " on" : ""), "Section " + s, () => { rpSec = s; renderRep(); }))); box.appendChild(sc); }
  const key = date + "|" + rpCls;
  if (pcFor !== key) { box.appendChild(el("div", "small", "Getting remark status from Parent Connect…")); pcFor = key; pcOk = null; pcLoad([rpCls]).then(() => { if (view === "rep" && rpCls + "" === key.split("|")[1] && date === key.split("|")[0]) renderRep(); }); return; }
  rpLogoImg();
  const cv = rpCanvas(rpCls, rpSec), name = "FIS-Diary-Report-" + CS(rpCls) + rpSec + "-" + date;
  const bar = el("div", "row rp-bar"); bar.appendChild(btn("btn", "Copy picture for WhatsApp", () => rpCopy(cv, name))); if (!rpSec && sl.length > 1) bar.appendChild(btn("btn ghost", "Share as PDF", () => rpPdf(cv, name))); bar.appendChild(btn("btn ghost", "Refresh", () => { pcFor = ""; renderRep(); })); box.appendChild(bar);
  const w = el("div", "rp-pic"); w.appendChild(cv); box.appendChild(w);
}
$("bReport").onclick = () => { buildReport(); $("sheet").hidden = false; };
$("sClose").onclick = () => { $("sheet").hidden = true; };
$("sheet").onclick = e => { if (e.target === $("sheet")) $("sheet").hidden = true; };
$("sNames").onchange = buildReport;
$("sScope").querySelectorAll("button").forEach(b => { b.onclick = () => { scope = b.dataset.s; $("sScope").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); buildReport(); }; });
$("sCopy").onclick = () => copyText($("sText").value, "Report copied");
document.addEventListener("keydown", e => { if (e.key === "Escape") $("sheet").hidden = true; });
</script>
