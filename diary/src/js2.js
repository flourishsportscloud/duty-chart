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
    (ROSTER[c][s] || []).forEach((n,i) => { const m = mark(c,s,i); if (m.r && m.r.trim()) rem.push(firstName(n) + " - " + m.r.trim().replace(/\s+/g," ")); });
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
const RP_TAG = {abs:["Absent","#B42318","#FDE7E7"], nb:["#9A6400","#FFF1D6"], def:["#9A6400","#FFF1D6"], sig:["#B42318","#FDE7E7"], eng:["#6B3FA0","#F1E9FB"], beh:["#B42318","#FDE7E7"], tv:["#175CD3","#E6F1FB"], study:["#175CD3","#E6F1FB"], play:["#175CD3","#E6F1FB"], playm:["#175CD3","#E6F1FB"]};
let rpLogo = null;
function rpLogoImg(){ if (rpLogo) return rpLogo; rpLogo = new Image(); rpLogo.onload = () => { if (view === "rep") renderRep(); }; rpLogo.src = "../fis/fis-logo-512.png"; return rpLogo; }
const RP_SHORT = {sig:"Parent signature due", def:"Feedback not shared", nb:"Diary not brought", eng:"Not speaking English", beh:"Behaviour not good", tv:"Watched TV over 1 hr", study:"Studied under 2 hrs", play:"Played under 1 hr", playm:"Played over 2 hrs"};
function rpData(c, only){
  const pick = only && only.length ? only : null;
  return sections(c).filter(s => (ROSTER[c][s] || []).length && (!pick || pick.includes(s))).map(s => {
    const names = ROSTER[c][s], k = counts(c, s), studs = [], abs = [], rems = [];
    names.forEach((n, i) => { const m = mark(c, s, i), fn = n.trim().split(/\s+/)[0], iss = [];
      DCATS.forEach(x => { if (x.test(m)) { const d = Math.max(1, streak(c, s, i, x.k).n); iss.push({k:x.k, l:RP_SHORT[x.k] || x.l, d, sms: d >= smsAfter(x.k)}); } });
      if (iss.length) studs.push({n:fn, iss, sms: iss.some(q => q.sms)});
      if (m.a === 1) abs.push(fn);
      if (m.r && m.r.trim()) { const a = pcAck[pcId(c, s, i)] || {}, it = (a.acks && a.acks.items) || [], rm = (a.remarks && a.remarks.items) || [];
        rems.push({n:fn, t:m.r.trim().replace(/\s+/g, " "), ak: PC_ROLES.map(([r, l]) => { const z = it.filter(q => q.role === r).pop(); return [l, z ? String(z.by).split(" ")[0] : ""]; }), act: (rm.filter(q => q.act).pop() || {}).st || ""}); } });
    studs.sort((a, b) => (b.sms - a.sms) || a.n.localeCompare(b.n));
    return {s, k, sub: !!subOf(c, s), studs, abs, rems, sms: studs.reduce((t, z) => t + z.iss.filter(q => q.sms).length, 0)};
  });
}
/* compact premium layout: slim header, one stats strip, each section as a tight card – fits three sections in one phone picture */
function rpCanvas(c, only){
  const W = 1080, P = 28, F = '"Noto Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif', SER = 'Georgia,"Times New Roman",serif';
  const NAVY = "#14234B", GOLD = "#C9A227", INK = "#1B2433", MUTE = "#5B6472";
  const secs = rpData(c, only), cv = document.createElement("canvas"), x = cv.getContext("2d");
  const f = (w, z, fam) => w + " " + z + "px " + (fam || F);
  const tw = (t, ft) => { x.font = ft; return x.measureText(t).width; };
  const wrap = (t, w, ft, first) => { x.font = ft; const out = []; let line = "", lim = first || w; String(t).split(" ").forEach(wd => { const tt = line ? line + " " + wd : wd; if (x.measureText(tt).width > lim && line) { out.push(line); line = wd; lim = w; } else line = tt; }); if (line) out.push(line); return out; };
  const rr = (X, Y, w, h, r, fill, stroke) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = 1.5; x.stroke(); } };
  const dateTxt = new Date(date + "T00:00:00").toLocaleDateString("en-GB", {weekday:"long", day:"numeric", month:"long", year:"numeric"});
  const allS = sections(c).filter(s => (ROSTER[c][s] || []).length), shown = secs.map(d => d.s);
  const draw = paint => {
    const T = (t, X, Y, ft, col, al, sp) => { if (!paint) return; x.font = ft; x.fillStyle = col; x.textAlign = al || "left"; if (sp && "letterSpacing" in x) x.letterSpacing = sp + "px"; x.fillText(t, X, Y); if (sp && "letterSpacing" in x) x.letterSpacing = "0px"; x.textAlign = "left"; };
    const R = (...a) => { if (paint) rr(...a); };
    /* header – 150 px */
    const HH = 150;
    if (paint) { const g = x.createLinearGradient(0, 0, W, HH); g.addColorStop(0, "#0E1838"); g.addColorStop(1, "#22346B"); x.fillStyle = g; x.fillRect(0, 0, W, HH);
      x.strokeStyle = "rgba(201,162,39,.13)"; x.lineWidth = 40; x.beginPath(); x.arc(W - 120, -20, 150, 0, 7); x.stroke();
      const gl = x.createLinearGradient(0, 0, W, 0); gl.addColorStop(0, "#A8841C"); gl.addColorStop(.5, "#EBD58A"); gl.addColorStop(1, "#A8841C"); x.fillStyle = gl; x.fillRect(0, HH - 5, W, 5);
      rr(P, 22, 102, 102, 20, "#fff"); const lg = rpLogoImg(); try { if (lg.complete && lg.naturalWidth) x.drawImage(lg, P + 6, 28, 90, 90); } catch(e){}
      x.fillStyle = "rgba(235,213,138,.55)"; x.fillRect(P + 124, 34, 2, 80); }
    T("FLOURISH INTERNATIONAL SCHOOL", P + 146, 52, f("700", 17), "#EBD58A", "left", 3);
    T("Diary Report", P + 144, 100, f("700", 44, SER), "#fff");
    T(dateTxt, P + 146, 128, f("500", 19), "#C3CBE0");
    const cl = CN(c).replace(/^Class\s*/, "");
    T("CLASS", W - P, 52, f("700", 16), "#EBD58A", "right", 3);
    T(cl, W - P, 104, f("700", 52, SER), "#fff", "right");
    T(shown.length === allS.length ? (shown.length > 1 ? "All sections" : "Section " + shown[0]) : "Section" + (shown.length > 1 ? "s " : " ") + shown.join(" + "), W - P, 130, f("600", 19), "#C3CBE0", "right");
    let y = HH + 16;
    /* stats strip – 78 px */
    const tot = secs.reduce((a, d) => { a.p += d.k.present; a.t += d.k.total; a.ab += d.k.absent; a.df += d.studs.length; a.sm += d.sms; a.rm += d.rems.length; return a; }, {p:0, t:0, ab:0, df:0, sm:0, rm:0});
    const tl = [[tot.p + "/" + tot.t, "PRESENT", "#0F7A43"], [String(tot.ab), "ABSENT", "#B42318"], [String(tot.df), "DEFAULTERS", "#9A6400"], [String(tot.sm), "SMS TO SEND", "#C2410C"], [String(tot.rm), "REMARKS", "#3B2F8F"]];
    R(P, y, W - 2 * P, 78, 16, "#fff", "#E4DCC8");
    const cw = (W - 2 * P) / 5;
    tl.forEach((q, i) => { const X = P + i * cw; if (i && paint) { x.fillStyle = "#EDE6D6"; x.fillRect(X, y + 14, 1.5, 50); }
      T(q[0], X + cw / 2, y + 40, f("800", 30), q[2], "center"); T(q[1], X + cw / 2, y + 64, f("700", 15), MUTE, "center", 1.5); });
    y += 78 + 16;
    /* sections */
    const L = P + 20, IN = W - 2 * P - 40;
    secs.forEach(d => {
      const top = y, marked = d.k.present + d.k.absent;
      const st = !marked ? (d.sub ? ["Attendance not marked", "#B42318", "#FDE7E7"] : ["Not marked yet", "#B42318", "#FDE7E7"]) : d.k.unmarked ? ["Marked " + marked + "/" + d.k.total, "#9A6400", "#FFF1D6"] : d.sub ? ["Submitted ✓", "#0F7A43", "#E3F4EA"] : ["Not submitted", "#9A6400", "#FFF1D6"];
      const body = () => {
        let yy = top;
        /* section head inside the white card: navy section pill, grey count chips, status chip on the right (earlier report style) */
        const chip = (t, X, Y, ft, col, bg, h) => { const w = tw(t, ft) + 26; R(X, Y, w, h, h / 2, bg); T(t, X + 13, Y + h * .69, ft, col); return w; };
        yy += 14;
        const badge = cl + " " + d.s, bw = tw(badge, f("800", 27)) + 32; R(L, yy, bw, 46, 12, NAVY); T(badge, L + 16, yy + 33, f("800", 27), "#fff");
        let mx = L + bw + 12;
        const meta = marked ? [["Present " + d.k.present + "/" + d.k.total, "#374151", "#F1EEE6"], ["Absent " + d.k.absent, "#374151", "#F1EEE6"], ["Defaulters " + d.studs.length, "#374151", "#F1EEE6"]].concat(d.sms ? [["📩 SMS " + d.sms, "#C2410C", "#FFEDD5"]] : []) : [[d.k.total + " students", "#374151", "#F1EEE6"]];
        meta.forEach(q => { mx += chip(q[0], mx, yy + 5, f("600", 20), q[1], q[2], 36) + 8; });
        const sw = tw(st[0], f("700", 20)) + 26; chip(st[0], L + IN - sw, yy + 5, f("700", 20), st[1], st[2], 36);
        yy += 46 - 56;
        yy += 56 + 14;
        if (!marked) { T("Attendance and diary not marked yet.", L, yy + 24, f("italic 400", 22), MUTE); yy += 38; }
        else {
          /* defaulters grouped by issue: one line per issue, names flow after it – (n) = days in a row, ✉ = SMS due */
          if (d.studs.length) {
            T("DEFAULTERS", L, yy + 18, f("800", 17), NAVY, "left", 3); T("(n) = days in a row   📩 = SMS to send", L + IN, yy + 18, f("500", 17), MUTE, "right"); if (paint) { x.fillStyle = "#EFE6C8"; x.fillRect(L, yy + 27, IN, 3); } yy += 38;
            const LW = 286, NX = L + LW, NWID = IN - LW - 6;
            DCATS.forEach(cat => {
              const who = []; d.studs.forEach(z => z.iss.forEach(q => { if (q.k === cat.k) who.push({n:z.n, d:q.d, sms:q.sms}); }));
              if (!who.length) return;
              who.sort((p, q) => (q.sms - p.sms) || p.n.localeCompare(q.n));
              /* lay out names as tokens, wrapping inside the names column */
              const toks = who.map(w => [w.n + " (" + w.d + ")" + (w.sms ? " 📩" : ""), w.sms]);
              const rows = []; let row = [], rw = 0;
              toks.forEach(t => { const w = tw(t[0], f("700", 23)) + 26; if (rw + w > NWID && row.length) { rows.push(row); row = []; rw = 0; } row.push(t); rw += w; });
              if (row.length) rows.push(row);
              const h = 10 + rows.length * 31, col = (RP_TAG[cat.k] || ["#475569", "#E2E8F0"]);
              if (paint && yy > 0) { x.fillStyle = "#EFEAE0"; for (let q = L; q < L + IN; q += 12) x.fillRect(q, yy - 3, 6, 2); }
              const lb = RP_SHORT[cat.k] || cat.l; chip(lb, L, yy + 4, f("700", 19), col[0], col[1], 32);
              rows.forEach((r, ri) => { let lx = NX; r.forEach(([t, sm], ti) => {
                if (sm) { const w = tw(t, f("800", 23)) + 16; R(lx - 8, yy + 5 + ri * 31, w, 32, 16, "#FFE8D2"); }
                T(t, lx, yy + 29 + ri * 31, f("700", 23), sm ? "#C2410C" : INK);
                lx += tw(t, f("700", 23)) + 26; }); });
              yy += h + 6;
            });
          } else { T("No diary defaulters – all diaries in order.", L, yy + 22, f("italic 400", 21), MUTE); yy += 34; }
          if (d.abs.length) { const lab = "Absent (" + d.abs.length + "):  ", lw = tw(lab, f("700", 21));
            const ls = wrap(d.abs.join(", "), IN, f("500", 21), IN - lw); T(lab, L, yy + 24, f("700", 21), "#B42318");
            ls.forEach((t, i) => { T(t, i ? L : L + lw, yy + 24 + i * 29, f("500", 21), INK); }); yy += 12 + ls.length * 29; }
        }
        /* parent remarks */
        yy += 8;
        if (paint) { x.fillStyle = "#EFE6CC"; x.fillRect(L, yy, IN, 2); }
        yy += 12;
        if (!d.rems.length) { T("PARENT REMARKS", L, yy + 18, f("800", 17), NAVY, "left", 3); T("None today", L + 230, yy + 19, f("italic 400", 20), MUTE); yy += 32; }
        else {
          T("PARENT REMARKS (" + d.rems.length + ")", L, yy + 18, f("800", 17), NAVY, "left", 3); if (paint) { x.fillStyle = "#EFE6C8"; x.fillRect(L, yy + 27, IN, 3); } yy += 40;
          d.rems.forEach((r, i) => {
            const nm = r.n + " – ", nw2 = tw(nm, f("700", 22));
            const ls = wrap("“" + r.t + "”", IN, f("italic 400", 22), IN - nw2);
            T(nm, L, yy + 24, f("700", 22), INK);
            ls.forEach((t, j) => T(t, j ? L : L + nw2, yy + 24 + j * 30, f("italic 400", 22), "#374151"));
            /* status: ✓ done by whom · ○ still waiting – on the same line when there is room */
            const sts = pcOk === false ? [["Parent Connect not reached", "#475569", "#E2E8F0"]] : r.ak.map(([l, by]) => by ? [l + " ✓ " + by, "#0F7A43", "#E3F4EA"] : [l + " · waiting", "#9A6400", "#FFF1D6"]).concat(r.act ? [r.act === "done" ? ["Action done ✓", "#0F7A43", "#E3F4EA"] : ["Action in progress", "#175CD3", "#E6F1FB"]] : []);
            const SF = f("700", 18), sw = sts.reduce((t, q) => t + tw(q[0], SF) + 24 + 8, 0) - 8;
            const lastW = tw(ls[ls.length - 1], f("italic 400", 22)) + (ls.length === 1 ? nw2 : 0);
            let ax, ay;
            if (lastW + 24 + sw <= IN) { ax = L + IN - sw; ay = yy + (ls.length - 1) * 30; yy += ls.length * 30 - 30; }
            else { ax = L; ay = yy + ls.length * 30 + 2; yy += ls.length * 30 + 4; }
            sts.forEach(([t, c2, bg]) => { const w = tw(t, SF) + 24; R(ax, ay + 2, w, 30, 15, bg); T(t, ax + 12, ay + 23, SF, c2); ax += w + 8; });
            yy += 40;
          });
        }
        return yy + 12;
      };
      const hEnd = (() => { const p0 = paint; paint = false; const e = body(); paint = p0; return e; })(), h = hEnd - top;
      R(P, top, W - 2 * P, h, 16, "#fff", "#E4DCC8");
      if (paint) { x.save(); x.beginPath(); x.moveTo(P + 16, top); x.arcTo(P, top, P, top + 16, 16); x.lineTo(P, top + h - 16); x.arcTo(P, top + h, P + 16, top + h, 16); x.lineTo(P + 8, top + h); x.lineTo(P + 8, top); x.closePath(); x.fillStyle = NAVY; x.fill(); x.restore(); body(); }
      y = top + h + 14;
    });
    /* footer – one slim block */
    y += 4;
    if (paint) { const g = x.createLinearGradient(W * .2, 0, W * .8, 0); g.addColorStop(0, "rgba(201,162,39,0)"); g.addColorStop(.5, GOLD); g.addColorStop(1, "rgba(201,162,39,0)"); x.fillStyle = g; x.fillRect(W * .2, y, W * .6, 2); }
    T("Issued by the Dean of Academics", W / 2, y + 34, f("700", 23, SER), NAVY, "center");
    T("Flourish International School, Bikaner", W / 2, y + 60, f("500", 17), MUTE, "center", 1);
    return y + 80;
  };
  const H0 = draw(false); cv.width = W; cv.height = H0; x.fillStyle = "#F5F2EA"; x.fillRect(0, 0, W, H0); draw(true);
  return cv;
}
function rpBlob(cv){ return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error("no image")), "image/png")); }
async function rpCopy(cv, name){
  const bp = rpBlob(cv);
  try { if (!(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write)) throw 0; await navigator.clipboard.write([new ClipboardItem({"image/png": bp})]); toast("Picture copied – paste it in WhatsApp"); return; } catch(e){}
  try { const b = await bp, fl = new File([b], name + ".png", {type:"image/png"});
    if (navigator.canShare && navigator.canShare({files:[fl]})) { await navigator.share({files:[fl]}); return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name + ".png"; document.body.appendChild(a); a.click(); a.remove(); toast("Picture saved – send it in WhatsApp");
  } catch(e){ if (!e || e.name !== "AbortError") toast("Could not copy the picture."); }
}
let rpCls = 0, rpSel = [];   /* rpSel [] = all sections, else the chosen ones e.g. ["A","C"] */
function renderRep(){
  const box = $("vRep"); box.textContent = "";
  const cl = myClasses().filter(c => sections(c).some(s => (ROSTER[c][s] || []).length));
  if (!cl.length) { box.appendChild(el("div", "empty", "No classes to report.")); return; }
  if (!cl.includes(rpCls)) rpCls = cl.includes(cls) ? cls : cl[0];
  box.appendChild(el("h2", "rp-h", "Diary Report – " + new Date(date + "T00:00:00").toLocaleDateString("en-GB", {weekday:"short", day:"numeric", month:"short", year:"numeric"})));
  const chips = el("div", "rp-cls"); cl.forEach(c => { const b = btn("chip" + (c === rpCls ? " on" : ""), CN(c), () => { rpCls = c; renderRep(); }); chips.appendChild(b); }); box.appendChild(chips);
  const sl = sections(rpCls).filter(s => (ROSTER[rpCls][s] || []).length); rpSel = rpSel.filter(s => sl.includes(s)); if (rpSel.length === sl.length) rpSel = [];
  if (sl.length > 1) { const sc = el("div", "rp-cls rp-sec"); sc.appendChild(btn("chip" + (rpSel.length ? "" : " on"), "All sections", () => { rpSel = []; renderRep(); }));
    /* tap sections to join any of them in one picture: A + B, A + C, B + C … */
    sl.forEach(s => sc.appendChild(btn("chip" + (rpSel.includes(s) ? " on" : ""), (rpSel.includes(s) ? "✓ " : "") + "Section " + s, () => { rpSel = rpSel.includes(s) ? rpSel.filter(q => q !== s) : sl.filter(q => q === s || rpSel.includes(q)); renderRep(); })));
    box.appendChild(sc); box.appendChild(el("div", "small rp-tip", "Tap sections to put them together in one picture.")); }
  const key = date + "|" + rpCls;
  if (pcFor !== key) { box.appendChild(el("div", "small", "Getting remark status from Parent Connect…")); pcFor = key; pcOk = null; pcLoad([rpCls]).then(() => { if (view === "rep" && rpCls + "" === key.split("|")[1] && date === key.split("|")[0]) renderRep(); }); return; }
  rpLogoImg();
  const cv = rpCanvas(rpCls, rpSel), name = "FIS-Diary-Report-" + CS(rpCls) + rpSel.join("") + "-" + date;
  const bar = el("div", "row rp-bar"); bar.appendChild(btn("btn", "Copy picture for WhatsApp", () => rpCopy(cv, name))); bar.appendChild(btn("btn ghost", "Refresh", () => { pcFor = ""; renderRep(); })); box.appendChild(bar);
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
