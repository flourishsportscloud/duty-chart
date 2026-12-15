/* FIS Transport Complaints & Requests — added as its own file to the "Student Entry Exit API" project,
 * so it uses that project's staff login (STAFF_SUFFIX) and Google permissions. It does not change any
 * Student Entry Exit code: it only adds the requests cr_data and cr_set to that project's API.
 * Reads live from the Daily FO ("Feedback 2026"); keeps follow-up marks and the drivers list in its own
 * sheet "Transport Complaints Data" (id in Script Property CR_SHEET_ID). Nothing is written to the Daily FO.
 * Run crSetup once after adding this file.
 */
var CR_ = (function(){
const TZ = 'Asia/Kolkata';
const FO_ID = '1DAx096q0BtPAEsBI2AAtxYtGyEmHEXqFaLpghy_rhSA';      // Daily FO – "Feedback 2026"
const ROSTER_ID = '1wxkOdzcg3-jRo9y0L6ueaNFQwEonIeyPgfjwzTKtmqM';  // "Student Entry Exit Data" (Roster tab)
const CACHE_SEC = 300;
const PC_ID = '13qnxmZpI9uiK7c2VtAgR2QUIWFWrLKz1xrT9IHf0Ag8';      // "Parent Connect Data" (feedback and requests added in the Parent Connect app) — read only
// transport words in the text: a bus / van / driver complaint logged under another department still reaches the Helpdesk
const TRANS_RE = /\b(bus|buses|van|driver|conductor|transport|pick ?up|drop(ped|ping)?|route|stoppage)\b|बस|वैन|ड्राइवर|कंडक्टर/i;
const SEED_DRIVERS = {"Bus 1":"Samsudin","Bus 2":"Suresh Nayak","Bus 3":"Mahender","Bus 4":"Deepak","Bus 5":"Bharat","Bus 6":"Ajay Gujrati",
  "Bus 7":"Vikash Saraswat","Bus 8":"Aman Siyota","Bus 9":"Kushal Singh","Bus 10":"Ajij","Bus 11":"Manish","Bus 12":"Suresh Gujrati",
  "Bus 13":"Jairaj","Bus 14":"Shivratan","Bus 15":"Dilip Chanwariya","Bus 16":"Hanuman Singh","Bus 34":"Gopal Jawa",
  "Bus A":"Kushal Singh","Bus B":"Mahender","Bus C":"Bharat","Bus D":"Jairaj","Bus E":"Deepak","Bus F":"Suresh Nayak","Bus G":"Nitin Chawariya","Bus H":"Shivratan",
  "Van 17":"Raj Inda","Van 18":"Mumtaj","Van 19":"Yogesh","Van 20":"Jaswant","Van 21":"Surya","Van 22":"Ram Lal","Van 23":"Dulhi Chand","Van 24":"Anwar Khan","Van 25":"Chennaram","Van 26":"Jeet","Van 27":"Mohsin","Van 28":"Mangtu Ram","Van 29":"Prabhu","Van 30":"Jagdish","Van 31":"Ravi","Van 32":"Mussa","Van 33":"Kishan Singh","Van 35":"Yashwardhan","Van 36":"Badal","Van 37":"Sonu","Van 38":"Ajij (Van)"};

function fail(m){ throw new Error(m); }
function props_(){ return PropertiesService.getScriptProperties(); }
/* The Helpdesk data file. Fixed id: on 14 Dec 2026 a failed open made the old code create a new empty file, and every
   acknowledgement, remark and waiting-list entry seemed to vanish. Never create a file again; if the open fails, stop with an error. */
const CR_ID = '1Z7o15ruO-Jfya3trLkRfwxdUpANCyPujvqWyYRpJu_g';
let OWN_ = null;
function own_(){
  if(OWN_) return OWN_;
  let ss = null, err = null;
  for(let i = 0; i < 3 && !ss; i++){ try{ ss = SpreadsheetApp.openById(CR_ID); }catch(e){ err = e; Utilities.sleep(500 * (i + 1)); } }
  if(!ss) fail('The Helpdesk data file could not be opened just now. Try again in a minute. (' + (err && err.message) + ')');
  OWN_ = ss; mergeStray_(ss); return ss;
}
/* one time: copy records saved into the stray file (made on 14 Dec) back into the real file, then forget the stray file */
function mergeStray_(ss){
  const p = props_(), stray = p.getProperty('CR_SHEET_ID');
  if(!stray || stray === CR_ID) return;
  const lock = LockService.getScriptLock(); if(!lock.tryLock(20000)) return;
  try{
    if(p.getProperty('CR_SHEET_ID') !== stray) return;
    let src = null; try{ src = SpreadsheetApp.openById(stray).getSheetByName('Docs'); }catch(e){ return; }
    const dst = ss.getSheetByName('Docs'); if(!dst) return;
    const rows = src && src.getLastRow() > 1 ? src.getRange(2, 1, src.getLastRow() - 1, 4).getValues() : [];
    const last = dst.getLastRow(), keys = last > 1 ? dst.getRange(2, 1, last - 1, 1).getValues().map(r => String(r[0])) : [];
    const deep = (a, b) => { if(!b || typeof b !== 'object' || Array.isArray(b)) return b; a = (a && typeof a === 'object' && !Array.isArray(a)) ? a : {};
      Object.keys(b).forEach(k => a[k] = deep(a[k], b[k])); return a; };
    rows.forEach(r => { const k = String(r[0]); if(!k) return; let nj = null; try{ nj = JSON.parse(r[1]); }catch(e){ return; }
      const i = keys.indexOf(k);
      if(i >= 0){ const cell = dst.getRange(i + 2, 2); let oj = {}; try{ oj = JSON.parse(cell.getValue()) || {}; }catch(e){}
        dst.getRange(i + 2, 2, 1, 3).setValues([[JSON.stringify(deep(oj, nj)), r[2], r[3]]]); }
      else { dst.appendRow([k, JSON.stringify(nj), r[2], r[3]]); keys.push(k); } });
    p.setProperty('CR_SHEET_STRAY_MERGED', stray); p.setProperty('CR_SHEET_ID', CR_ID);
    try{ CacheService.getScriptCache().removeAll(['cr_docs','cr_data','cr_pc']); }catch(e){}
  } finally { lock.releaseLock(); }
}
function tab_(name, head){
  const ss = own_(); let sh = ss.getSheetByName(name);
  if(!sh){ sh = ss.insertSheet(name); sh.getRange(1,1,1,head.length).setValues([head]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
const DOCS = () => tab_('Docs', ['key','json','updated','who']);
const LOG = () => tab_('Log', ['time','who','key','what']);
function log_(who, key, what){ try{ LOG().appendRow([Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'), who, key, what]); }catch(e){} }
/* ---------- reading the Daily FO ---------- */
function day_(v){
  if(v instanceof Date && !isNaN(v)) return Utilities.formatDate(v, TZ, 'yyyy-MM-dd');
  const m = String(v||'').trim().match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/);
  if(!m) return '';
  const y = m[3].length === 2 ? '20' + m[3] : m[3];
  return y + '-' + ('0'+m[2]).slice(-2) + '-' + ('0'+m[1]).slice(-2);
}
const s_ = v => String(v == null ? '' : v).replace(/\s+/g,' ').trim();
const WORD = {first:'1',second:'2',third:'3',fourth:'4',fifth:'5',sixth:'6',seventh:'7',eighth:'8',ninth:'9',tenth:'10',eleventh:'11',twelfth:'12',nursery:'NUR',nur:'NUR',lkg:'LKG',ukg:'UKG',pg:'PG',playgroup:'PG'};
function cls_(v){   // "Ninth - A", "U.KG. - B", "9A", "Nur.A", "UKG A" -> "9A", "UKGB", "NURA"
  let s = String(v||'').toLowerCase().replace(/[.\-]/g,' ').replace(/\bu\s*kg\b/g,'ukg').replace(/\bl\s*kg\b/g,'lkg').replace(/\bp\s*g\b/g,'pg').trim();
  let m = s.match(/^(\d{1,2})\s*([a-z])?$/); if(m) return m[1] + (m[2]||'').toUpperCase();
  m = s.match(/^([a-z]+)\s*([a-z])?$/); if(m && WORD[m[1]]) return WORD[m[1]] + (m[2]||'').toUpperCase();
  m = s.match(/^(nur|lkg|ukg|pg)([a-z])$/); if(m) return WORD[m[1]] + m[2].toUpperCase();
  return s.replace(/\s+/g,'').toUpperCase();
}
const key_ = (n, c) => String(n||'').toLowerCase().replace(/[^a-z ]/g,'').trim().split(/\s+/)[0] + '|' + cls_(c);
function veh_(t){   // "Bus 5", "Bus-11", "van 32", "Bus A", "Auto-4" written in the text
  const m = String(t||'').match(/\b(bus|van|auto)\s*[-:#]?\s*(\d{1,2}|[a-i])\b/i);
  return m ? m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() + ' ' + m[2].toUpperCase() : '';
}
function roster_(){
  const sh = SpreadsheetApp.openById(ROSTER_ID).getSheetByName('Roster');
  const map = {}; if(!sh || sh.getLastRow() < 2) return map;
  sh.getRange(2,1,sh.getLastRow()-1,6).getValues().forEach(r => {
    const v = s_(r[1]); if(!r[4] || !v) return;
    const k = key_(r[4], r[5]); (map[k] = map[k] || []).indexOf(v) < 0 && map[k].push(v);
  });
  return map;
}
/* ---------- Change Tracker from the A&D Roster ----------
   Each time the case list is rebuilt, the Roster tab is compared with the copy kept in tab "RosterSnap" of the Helpdesk
   data file. A vehicle change, a class change, a child added or a child taken off is written once to tab "RosterChanges"
   (date seen, name, class, from, to). Nothing is ever written to the Roster or to the Daily FO. */
const SNAP = () => tab_('RosterSnap', ['key','vehicle','name','class']);
const RCHG = () => tab_('RosterChanges', ['id','date','name','class','change','from','to','seen']);
const RSEED = [];   // changes made before this check started are typed straight into the RosterChanges tab (no student names in this repo)
const RMAX = 150;   // more changes than this at once = the roster was re-imported or half-read: not recorded as changes
function rosterNow_(){
  const sh = SpreadsheetApp.openById(ROSTER_ID).getSheetByName('Roster'), m = {}; if(!sh || sh.getLastRow() < 2) return m;
  sh.getRange(2,1,sh.getLastRow()-1,6).getValues().forEach(r => { const n = s_(r[4]), c = s_(r[5]), v = s_(r[1]); if(!n || !v) return;
    const k = n.toLowerCase().replace(/[^a-z]/g,'') + '|' + cls_(c);
    if(m[k]){ if(m[k].v.split(', ').indexOf(v) < 0) m[k].v += ', ' + v; } else m[k] = {v: v, n: n, c: c}; });
  return m;
}
function rosterSync_(){
  const now = rosterNow_(); if(Object.keys(now).length < 200) return;   // roster not read properly: never treat it as children removed
  const lock = LockService.getScriptLock(); if(!lock.tryLock(15000)) return;
  try{
    const ss = SNAP(), ch = RCHG(), today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'), stamp = new Date().toISOString();
    const id = () => 'rs' + Utilities.getUuid().replace(/-/g,'').slice(0,12);
    const old = {}; if(ss.getLastRow() > 1) ss.getRange(2,1,ss.getLastRow()-1,4).getValues().forEach(r => { if(r[0]) old[r[0]] = {v: s_(r[1]), n: s_(r[2]), c: s_(r[3])}; });
    const add = [];
    if(!Object.keys(old).length){ if(ch.getLastRow() < 2) RSEED.forEach(x => add.push([id(), "'" + x[0]].concat(x.slice(1), [stamp]))); }
    else {
      const gone = Object.keys(old).filter(k => !now[k]), fresh = Object.keys(now).filter(k => !old[k]), nm = k => k.split('|')[0], used = {};
      fresh.forEach(k => { const g = gone.filter(x => !used[x] && nm(x) === nm(k)); if(g.length !== 1) return;
        used[g[0]] = used[k] = 1; const a = old[g[0]], b = now[k], vc = a.v !== b.v;
        add.push([id(), "'" + today, b.n, b.c, vc ? 'Class + vehicle change' : 'Class change', a.c + (vc ? ' · ' + a.v : ''), b.c + (vc ? ' · ' + b.v : ''), stamp]); });
      fresh.forEach(k => { if(!used[k]) add.push([id(), "'" + today, now[k].n, now[k].c, 'Added to transport', '-', now[k].v, stamp]); });
      gone.forEach(k => { if(!used[k]) add.push([id(), "'" + today, old[k].n, old[k].c, 'Removed from transport', old[k].v, '-', stamp]); });
      Object.keys(now).forEach(k => { if(old[k] && old[k].v !== now[k].v) add.push([id(), "'" + today, now[k].n, now[k].c, 'Vehicle change', old[k].v, now[k].v, stamp]); });
      if(add.length > RMAX){ log_('system', 'RosterChanges', 'skipped ' + add.length + ' changes at once (roster re-imported?)'); add.length = 0; }
    }
    if(add.length) ch.getRange(ch.getLastRow()+1, 1, add.length, 8).setValues(add);
    const rows = Object.keys(now).map(k => [k, now[k].v, now[k].n, now[k].c]);
    if(ss.getLastRow() > 1) ss.getRange(2,1,ss.getLastRow()-1,4).clearContent();
    ss.getRange(2,1,rows.length,4).setValues(rows);
  }finally{ lock.releaseLock(); }
}
function rosterChg_(){
  const ch = RCHG(); if(ch.getLastRow() < 2) return [];
  return ch.getRange(2,1,ch.getLastRow()-1,7).getValues().filter(r => r[0]).map(r => {
    const d = r[1] instanceof Date ? Utilities.formatDate(r[1], TZ, 'yyyy-MM-dd') : s_(r[1]).slice(0,10), from = s_(r[5]), to = s_(r[6]);
    const vs = [veh_(from), veh_(to)].filter(Boolean);
    return {id: s_(r[0]), src: 'Roster', via: 'A&D Roster', kind: 'Change', d: d, name: s_(r[2]), cls: cls_(r[3]), cat: s_(r[4]),
      text: (from || '-') + ' → ' + (to || '-'), from: from, to: to, status: 'Updated in app', fee: '—', vehs: vs, vsrc: 'change'}; });
}
function kind_(c){ c = s_(c).toLowerCase();
  if(c.indexOf('complain') === 0 || c === 'concern') return 'Complaint';
  if(c === 'request') return 'Request'; if(c === 'query') return 'Query';
  if(c === '') return 'Not marked'; return ''; }
function pri_(p){ p = s_(p).toLowerCase(); return p ? p[0].toUpperCase() + p.slice(1) : ''; }
/* ---------- source: the Parent Connect app ----------
   The Helpdesk takes its cases the way Parent Connect shows them: Feedback 2026 rows, calls, changes, diary remarks and entries
   added in Parent Connect, with Parent Connect's own "Move to Requests" and remarks applied.
   Case ids stay the same as before (fb / ca / ch / pc), so every status, follow-up and workflow step already saved here is kept.
   If Parent Connect cannot answer, the Helpdesk reads the Daily FO sheet directly as before (readDirect_). */
/* Parent Connect's own view of the data: the same sheet readers and mappers as the Parent Connect app
   (copied unchanged from parentconnect/Code.gs), then Parent Connect's saved work from its "Parent Connect Data" sheet:
   entries added in the app, "Move to Requests" (retag) and remarks. Read only — nothing is written to any of these sheets. */
var PCV_ = (function(){
const FB_ID = FO_ID, DR_ID = '1S7VX3L-TYGNfi5_dd3HyktdH1u7o-9gb_uXTMV8mpwI';
function cellV(v,tz){
  if(v instanceof Date){
    const y=Number(Utilities.formatDate(v,tz,"yyyy"));
    if(y<1950){const p=Utilities.formatDate(v,tz,"HH:mm:ss").split(":");return(Number(p[0])*3600+Number(p[1])*60+Number(p[2]))/86400}
    const q=Utilities.formatDate(v,tz,"yyyy-MM-dd").split("-");
    return Math.round(Date.UTC(Number(q[0]),Number(q[1])-1,Number(q[2]))/864e5)+25569;
  }
  return(v===""||v===undefined)?null:v;
}
function readTabs(id,match){
  const ss=SpreadsheetApp.openById(id),tz=ss.getSpreadsheetTimeZone(),o={};
  ss.getSheets().forEach(sh=>{
    const n=sh.getName();if(!match.some(w=>n.trim().toLowerCase().indexOf(w)===0))return;
    const vals=sh.getDataRange().getValues();
    o[n]=vals.map(r=>{const a=[];for(let i=0;i<r.length;i++)a[i]=cellV(r[i],tz);return a});
  });
  return o;
}
const LV={};
/* ---------- helpers ---------- */
const pad=n=>String(n).padStart(2,'0');
const isoD=v=>{if(v==null||v==='')return'';if(typeof v==='number'){const d=new Date(Math.round((v-25569)*864e5));return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate())}
  const s=String(v).trim(),m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s);if(m)return m[1]+'-'+m[2]+'-'+m[3];const m2=/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/.exec(s);return m2?m2[3]+'-'+pad(m2[2])+'-'+pad(m2[1]):''};
const hm=v=>{if(v==null||v==='')return'';if(typeof v==='number'){const t=Math.round((v%1)*1440);return pad(Math.floor(t/60)%24)+':'+pad(t%60)}return String(v).trim()};
const S=v=>v==null?'':String(v).replace(/\s+/g,' ').trim();
const T=v=>v==null?'':String(v).trim();
const cbase=c=>{const m=(c||'').match(/^(PG|Nur|LKG|UKG|\d+)/);return m?m[1]:'—'};
function grpOf(c){const b=cbase(c);if(['PG','Nur','LKG','UKG'].includes(b))return'Pre-Primary';const n=+b;return!n?'':n<=2?'Class 1-2':n<=5?'Class 3-5':n<=7?'Class 6-7':n<=9?'Class 8-9':n<=11?'Class 10-11':''}
function normClass(v){
  if(v==null||v==='')return'—';if(typeof v==='number')return String(v)+'A';
  let s=String(v).replace(/\./g,'').replace(/\s+/g,'').toUpperCase();if(!s)return'—';
  let m=/^(NUR|PG|LKG|UKG)([A-C]?)$/.exec(s);if(m)return(m[1]==='NUR'?'Nur':m[1])+(m[2]?(m[1]==='PG'?' ':' ')+m[2]:'');
  m=/^(\d{1,2})([A-E]?)$/.exec(s);if(m)return m[1]+m[2];
  return String(v).trim();
}
const canon=(v,list,dflt)=>{const s=S(v).toLowerCase();if(!s)return dflt;for(const k of list)if(k.toLowerCase()===s)return k;return null};
const TYPES=['Informative Update','Request','Concern','Complain','Query','Enquiry','Call Arrange','Unmarked'];
function normType(v){const s=S(v);if(!s)return'Unmarked';const l=s.toLowerCase();const c=canon(s,TYPES);if(c)return c;
  if(/^inf/.test(l))return'Informative Update';if(/^req/.test(l))return'Request';if(/^conc/.test(l))return'Concern';if(/^compl/.test(l))return'Complain';if(/^que/.test(l))return'Query';if(/^enq/.test(l))return'Enquiry';if(/^call/.test(l))return'Call Arrange';return s}
const DEPT={activity:'Co Curricular','co curricular':'Co Curricular','co-curricular':'Co Curricular',behaviour:'Behavioural',behavioural:'Behavioural',exams:'Exam',exam:'Exam'};
function normDept(v){const s=S(v);if(!s)return'Unassigned';const l=s.toLowerCase();return DEPT[l]||s.replace(/\b([a-z])/g,(m,a)=>a.toUpperCase()).replace(/^Lost & found$/i,'Lost & Found')}
function normMode(v){const l=S(v).toLowerCase();if(/^st/.test(l))return'Studybase';if(/^di|^dia/.test(l))return'Diary';if(/^de/.test(l))return'Desk';if(/^ca|^cal/.test(l))return'Call';return S(v)||'Other'}
function normPrio(v){const l=S(v).toLowerCase();if(!l)return'';if(/med/.test(l))return'Medium';if(/hi/.test(l))return'High';if(/lo/.test(l))return'Low';return''}
const SUBJ=[['Maths',/\bmaths?\b|mathematics/i],['Hindi',/\bhindi\b/i],['English',/\benglish\b|\beng\b/i],['SST',/\bsst\b|social science|\bs\.?st\b/i],['Science',/\bscience\b|physics|chemistry|biology/i],['Computer',/\bcomputer\b/i],['Sanskrit',/\bsanskrit\b/i],['French/German',/\bfrench\b|\bgerman\b/i]];
function subs(dept,text){const a=[];for(const[k,re]of SUBJ)if(re.test(text))a.push(k);if(!a.length&&dept==='Academics')a.push('Academics');return a}
/* ---------- mappers ---------- */
LV.mapFeedback=function(rows){
  const out=[];
  for(let i=1;i<rows.length;i++){const r=rows[i]||[];if(![r[1],r[2],r[3],r[4],r[5],r[6],r[7],r[8]].some(x=>x!=null&&x!==''))continue;
    const sn=typeof r[0]==='number'?Math.round(r[0]):null;if(sn==null)continue;
    const c=normClass(r[3]),dp=normDept(r[5]),text=T(r[8]);
    out.push(['F'+sn,isoD(r[1]),S(r[2]),c,grpOf(c),dp,normType(r[6]),normMode(r[7]),text,normPrio(r[9]),0,0,T(r[12]),subs(dp,text),0,0]);
    out[out.length-1][10]=/^yes/i.test(T(r[11]))?1:0;
  }
  return out;
};
LV.mapHR=function(rows){
  const out=[];for(let i=1;i<rows.length;i++){const r=rows[i]||[];if(!r[1]&&!r[4])continue;let dp=normDept(r[2]);if(!/^(Admission|HR)$/i.test(dp))dp='Admission';
    out.push(['A'+(i-1),isoD(r[1]),'Enquiry','—','',dp,'Enquiry',normMode(r[3]),T(r[4]),normPrio(r[5]),0,0,T(r[8]),[],0,0])}
  return out;
};
LV.mapOthers=function(rows){
  const out=[];for(let i=1;i<rows.length;i++){const r=rows[i]||[];if(!r[1]&&!r[8])continue;
    out.push(['O'+(i-1),isoD(r[1]),S(r[2])||'Others','—','',normDept(r[5])==='Unassigned'?'Others':normDept(r[5]),'Unmarked',S(r[7])?normMode(r[7]):'Other',T(r[8]),normPrio(r[9]),0,0,T(r[12]),[],0,0])}
  return out;
};
LV.mapCalls=function(rows){
  const out=[];let ld='';for(let i=1;i<rows.length;i++){const r=rows[i]||[];if(!r[2]&&!r[5])continue;const c=normClass(r[3]);if(r[1])ld=isoD(r[1]);
    out.push(['C'+(i-1),ld,S(r[2]),c,grpOf(c),normDept(r[4]),T(r[5]),hm(r[6]),hm(r[7]),S(r[8]),S(r[9]),T(r[10])])}
  return out;
};
LV.mapChanges=function(rows){
  const out=[];for(let i=2;i<rows.length;i++){const r=rows[i]||[];if(!r[1])continue;const c=normClass(r[2]);
    out.push(['H'+(i-2),isoD(r[0]),S(r[1]),c,grpOf(c),S(r[3]),S(r[4]),S(r[5]),S(r[6]),S(r[7])])}
  return out;
};
/* diary app */
const DHEALTH=/fever|\bill\b|illness|health|medicine|tablet|pain|\bsick|doctor|eye drop|cough|cold|vomit|injur|infection|allerg|rash|stomach|headache|unwell|not well|hospital/i;
const DUNI=/uniform|shoe|\btie\b|belt|sock|id card|i'?d card|sweater|blazer|\bcap\b|jacket|holder|strap|cardigan|\bpt\b|dress/i;
const DSTAY=/stay ?back|staying back|stay back|will not stay|not stay|leave|absent|holiday|will not come|not come|won'?t come/i;
const DTRANS=/\bbus\b|\bvan\b|pick(ing)? ?up|\bdrop|by walk|\bauto\b|vehicle|transport|walk(ing)? home|send (him|her) home/i;
const DACAD=/homework|home work|assignment|book review|syllabus|lesson|maths|hindi|english|science|\bsst\b|\btest\b|exam|register|notebook|copy|submit|study|marks|project|worksheet|chapter|grammar|abacus/i;
const DREQ=/please|plz|kindly|request|permission|allow|can you|could you|want to|wants to|needs? to|\?|arrange|inform|send/i;
function diaryClass(t){const dp=DHEALTH.test(t)?'Health':DUNI.test(t)?'Uniform':DSTAY.test(t)?'Leave':DTRANS.test(t)?'Transport':DACAD.test(t)?'Academics':'General';return[dp,DREQ.test(t)?'Request':'Informative Update']}
LV.mapDiary=function(sheets){
  const ro={};for(const r of (sheets.Roster||[]).slice(1)){if(!r||r[0]==null)continue;try{ro[String(parseInt(r[0]))]=JSON.parse(r[1])}catch(e){}}
  const out=[];
  for(const r of (sheets.Marks||[]).slice(1)){if(!r||!r[1])continue;let j;try{j=JSON.parse(r[3])}catch(e){continue}
    const date=isoD(r[1]),cls=String(parseInt(r[2]));
    for(const k of Object.keys(j)){const m=/^([A-Z])-(\d+)$/.exec(k);if(!m)continue;const v=j[k];if(!v||!v.r||!String(v.r).trim())continue;
      const sec=m[1],roll=+m[2],nm=((ro[cls]||{})[sec]||[])[roll-1]||('Roll '+roll),c=cls+sec,t=String(v.r).trim(),[dp,ty]=diaryClass(t);
      out.push(['DK'+date+'_'+c+'_'+roll,date,nm,c,grpOf(c),dp,ty,'Diary',t,'Low',0,0,'',[],0,0,v.u||'']);}
  }
  out.sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:0);
  return out;
};
/* ---------- compare with snapshot: return only new rows ---------- */
const num=(id)=>+String(id).replace(/\D/g,'');
function maxOf(rows,p){let m=-1;for(const r of rows)if(r[0][0]===p){const n=num(r[0]);if(n>m)m=n}return m}
const nk=t=>String(t||'').toLowerCase().replace(/\s+/g,' ').trim().slice(0,80);
LV.diff=function(feedbackSheets,diarySheets,snap){
  const find=(o,p)=>{const k=Object.keys(o).find(n=>n.trim().toLowerCase().startsWith(p));return k?o[k]:null};
  const out={fb:[],calls:[],changes:[],diary:[]};
  const L=r=>r.slice();
  if(feedbackSheets){
    const fk=new Set(snap.fb.map(r=>r[1]+'|'+nk(r[2])+'|'+nk(r[8])));
    const f=find(feedbackSheets,'feedback updated'),h=find(feedbackSheets,'hradm'),o=find(feedbackSheets,'others'),c=find(feedbackSheets,'in house'),g=find(feedbackSheets,'changes');
    [f&&LV.mapFeedback(f),h&&LV.mapHR(h),o&&LV.mapOthers(o)].forEach(a=>(a||[]).forEach(r=>{const k=r[1]+'|'+nk(r[2])+'|'+nk(r[8]);if(r[1]&&!fk.has(k)){fk.add(k);out.fb.push(L(r))}}));
    const ck=new Set(snap.calls.map(r=>r[1]+'|'+nk(r[2])+'|'+nk(r[6])));
    if(c)LV.mapCalls(c).forEach(r=>{const k=r[1]+'|'+nk(r[2])+'|'+nk(r[6]);if(r[1]&&!ck.has(k)){ck.add(k);out.calls.push(L(r))}});
    const hk=new Set(snap.changes.map(r=>r[1]+'|'+nk(r[2])+'|'+nk(r[7])+'|'+nk(r[8])));
    if(g)LV.mapChanges(g).forEach(r=>{const k=r[1]+'|'+nk(r[2])+'|'+nk(r[7])+'|'+nk(r[8]);if(r[1]&&!hk.has(k)){hk.add(k);out.changes.push(L(r))}});
  }
  if(diarySheets){
    const keys=new Set(snap.diary.map(r=>r[1]+'|'+r[3]+'|'+String(r[2]).toLowerCase()));
    LV.mapDiary(diarySheets).forEach(r=>{if(!keys.has(r[1]+'|'+r[3]+'|'+String(r[2]).toLowerCase()))out.diary.push(r)});
  }
  return out;
};
// diary: the student roster and only the latest ~3 months of marks (the whole year is slow to read)
function readDiary_(){ const ss = SpreadsheetApp.openById(DR_ID), tz = ss.getSpreadsheetTimeZone(), o = {}, cv = r => r.map(v => cellV(v, tz));
  ss.getSheets().forEach(sh => { const n = sh.getName(), l = n.trim().toLowerCase();
    if(l.indexOf('roster') === 0) o[n] = sh.getDataRange().getValues().map(cv);
    else if(l.indexOf('marks') === 0){ const last = sh.getLastRow(), w = sh.getLastColumn(), from = Math.max(2, last - 1500);
      o[n] = sh.getRange(1,1,1,w).getValues().concat(last >= from ? sh.getRange(from,1,last-from+1,w).getValues() : []).map(cv); } });
  return o; }
function docsOf_(cols){
  const sh = SpreadsheetApp.openById(PC_ID).getSheetByName('Docs'), o = {}; cols.forEach(c => o[c] = {}); if(!sh || sh.getLastRow() < 2) return o;
  sh.getRange(2,1,sh.getLastRow()-1,sh.getLastColumn()).getValues().forEach(r => { const k = String(r[0]||''), i = k.indexOf('/'); if(i < 0) return; const c = k.slice(0,i); if(!o[c]) return;
    let j = ''; for(let x = 3; x < r.length; x++){ if(r[x] === '' || r[x] == null) break; j += String(r[x]); } if(!j || j === 'null') return; try{ o[c][k.slice(i+1)] = JSON.parse(j); }catch(e){} });
  return o;
}
function transport(){
  const a = readTabs(FB_ID, ['feedback updated','others','in house','changes']);   // HRADM (admission / HR enquiries) is never transport
  let b = null; try{ b = readDiary_(); }catch(e){ console.warn('Diary Report Data not readable: ' + e.message); }
  const D = LV.diff(a, b, {fb:[],calls:[],changes:[],diary:[]}), X = docsOf_(['added','retag','remarks']), out = [];
  const rem = id => ((X.remarks[id]||{}).items||[]).map(z => ({by: z.by||'', at: z.at||0, t: String(z.text||'').slice(0,300)}));
  const rt = id => { const t = X.retag[id]; return t && t.ct === 'Request' ? t : null; };
  const isT = (dp, text, rc) => dp === 'Transport' || /transport/i.test(rc||'') || TRANS_RE.test(text||'');
  D.fb.forEach(r => { const t = rt(r[0]), ct = t ? 'Request' : r[6], rc = t ? t.rc : ''; if(!isT(r[5], r[8], rc)) return;
    out.push({id: r[0], src: 'Feedback', d: r[1], n: r[2], c: r[3], dp: r[5], ct: ct, rc: rc, m: r[7], t: r[8], p: r[9], need: r[10] ? 'Yes' : '', act: r[12]||'', rem: rem(r[0])}); });
  D.calls.forEach(r => { if(!isT(r[5], r[6], '')) return;
    out.push({id: r[0], src: 'Calls', d: r[1], n: r[2], c: r[3], dp: r[5], ct: 'Call', rc: '', m: 'Call', t: r[6], by: r[9]||'', st: r[10]||'', act: r[11]||'', rem: rem(r[0])}); });
  D.changes.forEach(r => { if(String(r[5]).toLowerCase() !== 'transport') return;
    out.push({id: r[0], src: 'Changes', d: r[1], n: r[2], c: r[3], dp: 'Transport', ct: 'Change', rc: r[6], from: r[7], to: r[8], st: r[9], rem: rem(r[0])}); });
  D.diary.forEach(r => { if(r[5] !== 'Transport') return;
    out.push({id: r[0], src: 'Diary', d: r[1], n: r[2], c: r[3], dp: r[5], ct: r[6], rc: '', m: 'Diary', t: r[8], by: r[16]||'', rem: rem(r[0])}); });
  Object.keys(X.added).forEach(k => { const x = X.added[k]; if(!x) return; const t = rt('X'+k), ct = t ? 'Request' : (x.ct||''), rc = t ? t.rc : (x.rc||''); if(!isT(x.dp, x.t, rc)) return;
    out.push({id: 'X'+k, src: 'Parent Connect', d: x.d, n: x.n, c: x.c, dp: x.dp, ct: ct, rc: rc, m: x.m, t: x.t, p: x.p||'', by: x.by||'', role: x.role||'', at: x.at||0, rem: rem('X'+k)}); });
  return out;
}
return {transport: transport};
})();
function pcFeed_(){ return PCV_.transport(); }
function pcKind_(ct, rc){ ct = s_(ct).toLowerCase();
  if(ct === 'request' || /transport/i.test(rc || '')) return 'Request'; if(/^complain|^concern/.test(ct)) return 'Complaint';
  if(ct === 'query' || ct === 'enquiry') return 'Query'; if(ct === 'call') return 'Call'; if(ct === 'change') return 'Change'; return 'Not marked'; }
function pcId_(id){ const m = String(id).match(/^(DK|[FCHX])(.*)$/); if(!m) return 'px' + String(id).replace(/[^a-z0-9]/gi,'');
  const n = Number(m[2]);
  return m[1] === 'F' ? 'fb' + m[2] : m[1] === 'C' ? 'ca' + (n + 2) : m[1] === 'H' ? 'ch' + (n + 3) : m[1] === 'X' ? 'pc' + m[2].replace(/[^a-z0-9]/gi,'') : 'dk' + m[2].replace(/[^a-z0-9]/gi,''); }
function read_(){
  let L; try{ L = pcFeed_(); }catch(e){ console.warn('Parent Connect feed failed, reading the Daily FO directly: ' + e.message); return readDirect_(); }
  const ros = roster_(), out = [];
  const match = (name, cls, text) => { const t = veh_(text); if(t) return {vehs:[t], vsrc:'text'};
    const r = ros[key_(name, cls)]; return r && r.length ? {vehs: r.slice(), vsrc: r.length > 1 ? 'roster?' : 'roster'} : {vehs: [], vsrc: ''}; };
  let fee = {}; try{ const sh = SpreadsheetApp.openById(FO_ID).getSheetByName('Changes');   // transport fee column is not in Parent Connect
    if(sh && sh.getLastRow() > 2) sh.getRange(3,13,sh.getLastRow()-2,1).getValues().forEach((r, i) => { fee['ch' + (i+3)] = s_(r[0]); }); }catch(e){}
  L.forEach(x => {
    if(x.ct === 'Request' && x.rc && !/transport/i.test(x.rc)) return;   // a books / uniform / leave request is not a transport case
    const id = pcId_(x.id), name = s_(x.n), text = s_(x.t), rem = (x.rem || []).filter(z => z && z.t);
    const base = {id: id, pcid: x.id, src: x.src, via: 'Parent Connect', d: s_(x.d).slice(0,10), name: name, cls: cls_(x.c), pri: pri_(x.p), pcrem: rem};
    if(x.src === 'Changes'){ const from = s_(x.from), to = s_(x.to), vs = [veh_(from), veh_(to)].filter(Boolean);
      out.push(Object.assign(base, {kind: 'Change', cat: s_(x.rc), text: (from || '-') + ' → ' + (to || '-'), from: from, to: to, status: s_(x.st) || 'Not entered', fee: fee[id] || '—'},
        vs.length ? {vehs: vs, vsrc: 'change'} : match(name, x.c, ''))); return; }
    const kind = pcKind_(x.ct, x.rc);
    out.push(Object.assign(base, {kind: kind, cat: x.src === 'Calls' ? 'In-house call' : (s_(x.ct) + (x.rc ? ' · ' + s_(x.rc) : '')), mode: s_(x.m), text: text,
      action: s_(x.act), need: s_(x.need), by: s_(x.by), status: x.src === 'Calls' ? s_(x.st) : undefined}, match(name, x.c, text)));
  });
  return out;
}
function readDirect_(){
  const fo = SpreadsheetApp.openById(FO_ID), ros = roster_(), out = [];
  const match = (name, cls, text) => { const t = veh_(text); if(t) return {vehs:[t], vsrc:'text'};
    const r = ros[key_(name, cls)]; return r && r.length ? {vehs: r.slice(), vsrc: r.length > 1 ? 'roster?' : 'roster'} : {vehs: [], vsrc: ''}; };
  // 1. Feedback Updated Final – Transport complaints, concerns, requests, queries, unmarked
  let sh = fo.getSheetByName('Feedback Updated Final');
  if(sh && sh.getLastRow() > 1) sh.getRange(2,1,sh.getLastRow()-1,13).getValues().forEach((r, i) => {
    const text = s_(r[8]);
    if(s_(r[5]).toLowerCase() !== 'transport' && !TRANS_RE.test(text)) return;
    const k = kind_(r[6]); if(!k) return;
    const name = s_(r[2]), cls = s_(r[3]);
    out.push(Object.assign({id: 'fb' + (s_(r[0]) || ('r' + (i+2))).replace(/\.0$/,''), src: 'Feedback', d: day_(r[1]), name: name, cls: cls_(cls),
      kind: k, cat: s_(r[6]), mode: s_(r[7]), text: text, pri: pri_(r[9]), action: s_(r[12]), need: s_(r[11])}, match(name, cls, text)));
  });
  // 2. Changes – Transport rows (Change Tracker)
  sh = fo.getSheetByName('Changes');
  if(sh && sh.getLastRow() > 2) sh.getRange(3,1,sh.getLastRow()-2,13).getValues().forEach((r, i) => {
    if(s_(r[3]).toLowerCase() !== 'transport') return;
    const name = s_(r[1]), cls = s_(r[2]), from = s_(r[5]), to = s_(r[6]);
    const vs = [veh_(from), veh_(to)].filter(Boolean);
    const m = vs.length ? {vehs: vs, vsrc: 'change'} : match(name, cls, '');
    out.push(Object.assign({id: 'ch' + (i+3), src: 'Changes', d: day_(r[0]), name: name, cls: cls_(cls), kind: 'Change', cat: s_(r[4]),
      text: (from || '-') + ' → ' + (to || '-'), from: from, to: to, status: s_(r[7]) || 'Not entered', fee: s_(r[12]) || '—', pri: ''}, m));
  });
  // 3. In House- Calls – Transport calls
  sh = fo.getSheetByName('In House- Calls ') || fo.getSheetByName('In House- Calls');
  if(sh && sh.getLastRow() > 1){ let last = '';
    sh.getRange(2,1,sh.getLastRow()-1,11).getValues().forEach((r, i) => {
      const d = day_(r[1]); if(d) last = d;
      const text = s_(r[5]);
      if(s_(r[4]).toLowerCase() !== 'transport' && !TRANS_RE.test(text)) return;
      const name = s_(r[2]), cls = s_(r[3]);
      out.push(Object.assign({id: 'ca' + (i+2), src: 'Calls', d: d || last, name: name, cls: cls_(cls), kind: 'Call', cat: 'In-house call',
        text: text, action: s_(r[10]), by: s_(r[8]), status: s_(r[9]), pri: ''}, match(name, cls, text)));
    });
  }
  // 4. Parent Connect – feedback, complaints and requests added in the Parent Connect app (department Transport,
  //    request category "Transport change", or a bus / van / driver complaint in the text)
  try{ const pc = SpreadsheetApp.openById(PC_ID).getSheetByName('Docs');
    if(pc && pc.getLastRow() > 1){ const w = pc.getLastColumn(), rows = pc.getRange(2,1,pc.getLastRow()-1,w).getValues();
      rows.forEach(r => { const key = String(r[0]); if(key.indexOf('added/') !== 0) return; let a = null;
        try{ a = JSON.parse(r.slice(3).join('')); }catch(e){ return; } if(!a || !a.t) return;
        const rc = s_(a.rc), dp = s_(a.dp), text = s_(a.t), ct = s_(a.ct);
        if(dp.toLowerCase() !== 'transport' && !/transport/i.test(rc) && !TRANS_RE.test(text)) return;
        if(ct === 'Request' && rc && !/transport/i.test(rc)) return;   // a books / uniform / leave request is not a transport case
        const kind = ct === 'Request' || /transport/i.test(rc) ? 'Request' : /complain|concern/i.test(ct) ? 'Complaint' : ct === 'Query' ? 'Query' : 'Not marked';
        out.push(Object.assign({id: 'pc' + key.slice(6).replace(/[^a-z0-9]/gi,''), src: 'Parent Connect', d: s_(a.d).slice(0,10), name: s_(a.n), cls: cls_(a.c), kind: kind,
          cat: ct + (rc ? ' · ' + rc : ''), mode: s_(a.m), text: text, pri: pri_(a.p), action: '', by: s_(a.by)}, match(s_(a.n), s_(a.c), text)));
      }); } }catch(e){}
  return out;
}
// cases are kept in the cache for 5 minutes, plus a 6-hour "stale" copy: while one request rebuilds from Parent Connect
// (about 20-30 s), everyone else gets the last copy at once instead of waiting or rebuilding at the same time
function cget_(c, p){ const parts = c.get(p + 'n'); if(!parts) return null; let j = ''; for(let i = 0; i < Number(parts); i++){ const x = c.get(p + 'e' + i); if(x == null) return null; j += x; } return j || null; }
function cput_(c, p, j, sec){ const n = Math.ceil(j.length / 90000), o = {}; o[p + 'n'] = String(n); for(let i = 0; i < n; i++) o[p + 'e' + i] = j.slice(i*90000, (i+1)*90000); try{ c.putAll(o, sec); }catch(x){} }
function entries_(fresh){
  const c = CacheService.getScriptCache();
  if(!fresh){ const j = cget_(c, 'cr_'); if(j) return JSON.parse(j); }
  const lock = LockService.getUserLock();   // not the script lock, so saving a case never waits for a rebuild
  if(!lock.tryLock(fresh ? 25000 : 0)){ const st = cget_(c, 'crs_'); if(st) return JSON.parse(st); lock.waitLock(28000); }
  try{
    if(!fresh){ const j = cget_(c, 'cr_'); if(j) return JSON.parse(j); }   // someone else just rebuilt it
    try{ rosterSync_(); }catch(x){ console.warn('Roster change check failed: ' + x.message); }
    let rc = []; try{ rc = rosterChg_(); }catch(x){}
    const e = read_().concat(rc), j = JSON.stringify(e);
    cput_(c, 'cr_', j, CACHE_SEC); cput_(c, 'crs_', j, 21600);
    return e;
  }finally{ lock.releaseLock(); }
}
function docs_(){
  const sh = DOCS(), o = {}; if(sh.getLastRow() < 2) return o;
  sh.getRange(2,1,sh.getLastRow()-1,4).getValues().forEach(r => { if(r[0]) try{ o[r[0]] = JSON.parse(r[1]); }catch(e){} });
  return o;
}
function set_(key, obj, who){
  key = String(key||''); if(!/^(ov\/[a-z0-9]+|config\/drivers|hire\/[a-z0-9]{4,20})$/i.test(key)) fail('Bad key.');
  const lock = LockService.getScriptLock(); if(!lock.tryLock(20000)) fail('Server busy, try again.');
  try{
    const sh = DOCS(), last = sh.getLastRow(), json = JSON.stringify(Object.assign({}, obj, {by: who, at: new Date().toISOString()}));
    if(json.length > 45000) fail('Too long.');
    let row = 0; if(last > 1){ const k = sh.getRange(2,1,last-1,1).getValues(); for(let i = 0; i < k.length; i++) if(k[i][0] === key){ row = i+2; break; } }
    const v = [key, json, new Date().toISOString(), who];
    if(row) sh.getRange(row,1,1,4).setValues([v]); else sh.appendRow(v);
    log_(who, key, 'saved'); return {ok: 1};
  }finally{ lock.releaseLock(); }
}
// driver hiring: many candidate records in one call (Excel upload from the guard-room register)
function setMany_(list, who){
  if(!Array.isArray(list) || !list.length || list.length > 300) fail('Send 1 to 300 records at a time.');
  const lock = LockService.getScriptLock(); if(!lock.tryLock(20000)) fail('Server busy, try again.');
  try{
    const sh = DOCS(), last = sh.getLastRow(), idx = {}, now = new Date().toISOString(), add = [];
    if(last > 1) sh.getRange(2,1,last-1,1).getValues().forEach((r, i) => { if(r[0]) idx[r[0]] = i + 2; });
    list.forEach(x => { const key = String((x && x.k) || ''); if(!/^hire\/[a-z0-9]{4,20}$/i.test(key)) fail('Bad key.');
      const json = JSON.stringify(Object.assign({}, x.v, {by: who, at: now})); if(json.length > 45000) fail('Too long.');
      const v = [key, json, now, who]; if(idx[key]) sh.getRange(idx[key],1,1,4).setValues([v]); else add.push(v); });
    if(add.length) sh.getRange(sh.getLastRow()+1, 1, add.length, 4).setValues(add);
    log_(who, 'hire/*', 'saved ' + list.length + ' candidates'); return {ok: 1, n: list.length};
  }finally{ lock.releaseLock(); }
}
// Drivers page: only the complaints about one vehicle in the last month (date, text, status) — nothing else from the Helpdesk
function vehComp_(label, days){
  const num = (String(label || '').match(/\d+/) || [''])[0]; if(!num) fail('Bad vehicle.');
  const since = Utilities.formatDate(new Date(Date.now() - (Math.min(Number(days) || 31, 62)) * 864e5), TZ, 'yyyy-MM-dd'), D = docs_(), out = [];
  entries_(false).forEach(e => { const o = D['ov/' + e.id] || {}; if((o.kind || e.kind) !== 'Complaint' || !e.d || e.d < since) return;
    const vs = o.veh ? [o.veh] : (e.vehs || []); if(!vs.some(v => { const m = String(v).match(/^(bus|van)\s*-?\s*(\d+)$/i); return m && Number(m[2]) === Number(num); })) return;
    out.push({d: e.d, t: String(e.text || '').slice(0, 240), st: o.st || (e.action ? 'Action logged' : 'Open'), cat: o.cat || ''}); });
  return out.sort((a, b) => b.d < a.d ? -1 : b.d > a.d ? 1 : 0);
}
return {
  vehComp: vehComp_,
  setMany: setMany_,
  data: fresh => ({entries: entries_(!!fresh), docs: docs_(), at: Utilities.formatDate(new Date(), TZ, 'dd MMM yyyy, HH:mm')}),
  set: set_,
  saveDrivers(){ set_('config/drivers', {map: SEED_DRIVERS}, 'Director'); return Object.keys(SEED_DRIVERS).length; },
  setup(){ DOCS(); LOG(); if(!docs_()['config/drivers']) set_('config/drivers', {map: SEED_DRIVERS}, 'setup');
    const e = entries_(true); return 'Daily FO read OK: ' + e.length + ' transport entries. Data sheet: ' + own_().getUrl(); }
};
})();
// The Student Entry Exit doPost checks the staff login (me_) before calling these.
Object.assign(API, {
  cr_data: function(fresh){ return CR_.data(fresh); },
  cr_set: function(token, key, obj){ return CR_.set(key, obj, me_(token)); },
  cr_setmany: function(token, list){ return CR_.setMany(list, me_(token)); },
  cr_veh: function(token, label, days){ me_(token); return CR_.vehComp(label, days); }
});
function crSetup(){ Logger.log(CR_.setup()); }
/* Run to replace the saved drivers list with SEED_DRIVERS above (overwrites edits made in the app's Drivers list). */
function crSaveDrivers(){ Logger.log('Drivers list saved: ' + CR_.saveDrivers() + ' vehicles'); }
