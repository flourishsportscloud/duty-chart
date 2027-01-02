/* ===== FIS Co-Curricular Desk: server (Google Apps Script) =====
   Staff sign in with the SAME name and password as the Diary app. This script asks the Diary API to check them,
   reads their Diary role, then returns its own signed token (valid 120 days). No passwords are stored here.
   The whole app state is one JSON document kept in the "State" tab, split into 40,000-character rows.
   Who may do what (enforced here):
   - the Diary admin (Director) loads the first data and can read and write everything
   - every other staff member reads and writes the shared data BUT private observations are never sent to them
     and cannot be created, changed or deleted by them. Once the Director conveys an observation to a coach it is sent.
   Other permissions inside the app (who can approve, who marks uniform) are enforced in the page only.
   Saving uses a version number: if two people save at the same moment the later one is told to reload.
*/
const DIARY_API="https://script.google.com/macros/s/AKfycbyvWTDOKOQ8F0vD-oy9vchmq04GdhfZfgtpomgWg73rIa13gmkrFkpZsvQl9ISZKrSFQw/exec";
const FULL_NAMES=["harsh","vaishali","nahida","saurabh","jay","anoop","priyanka","chandan","rahul","nishant","sanjana","diksha","divyanshi","karishma","poonam","sharda","asha","sarita","saba","rashmi","neha","santosh","shubhangi","shally"]; /* these people see and do everything, like the Director */
const OBS_NAMES=["manmohan","akash"]; /* sports and fitness heads: they see and write observations like the Director team */
const TOKEN_DAYS=120, CHUNK=40000, MAX_LEN=30000000; /* was 6000000: the data reached 5.4 MB on 2 Jan 2027 and grows about 100 KB per fully marked day; stored zipped now */

function setupCoCurricular(){
  const ss=SpreadsheetApp.getActive();
  if(!ss.getSheetByName("State"))ss.insertSheet("State").appendRow(["row","chunk"]);
  const sp=PropertiesService.getScriptProperties();
  if(!sp.getProperty("SECRET"))sp.setProperty("SECRET",Utilities.getUuid()+Utilities.getUuid());
  if(!sp.getProperty("VER"))sp.setProperty("VER","0");
}
function out(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function doGet(){return ContentService.createTextOutput("Co-Curricular Desk API is running.")}
function fail(m){throw new Error(m)}
function b64(s){return Utilities.base64EncodeWebSafe(s)}
function sign(body){return b64(Utilities.computeHmacSha256Signature(body,PropertiesService.getScriptProperties().getProperty("SECRET")))}
function makeToken(name,role){const body=name+"|"+(Date.now()+TOKEN_DAYS*864e5)+"|"+role;return b64(body)+"."+sign(body)}
function readToken(t){
  const p=String(t||"").split(".");if(p.length!==2)return null;
  let body;try{body=Utilities.newBlob(Utilities.base64DecodeWebSafe(p[0])).getDataAsString()}catch(e){return null}
  if(sign(body)!==p[1])return null;
  const q=body.split("|");if(Number(q[1])<Date.now())return null;
  return {name:q[0],role:q[2]||""};
}
function login(name,pw){
  name=String(name||"").trim().slice(0,60);
  if(!name||!pw)fail("Type your name and password.");
  const r=UrlFetchApp.fetch(DIARY_API,{method:"post",contentType:"text/plain;charset=utf-8",payload:JSON.stringify({fn:"login",args:[name,String(pw)]}),muteHttpExceptions:true,followRedirects:true});
  let j;try{j=JSON.parse(r.getContentText())}catch(e){fail("The Diary login could not be reached. Try again.")}
  if(!j||j.ok===false||j.error||j.err){fail(String((j&&(j.err||j.error))||"Wrong name or password."))}
  const v=j.v||j.data||j.value||{};
  const me=(v.state&&v.state.me)||v.me||{};
  const nm=String(me.name||name).trim().slice(0,60), role=String(me.role||"");
  return {token:makeToken(nm,role),name:nm,role:role};
}
function ver(){return Number(PropertiesService.getScriptProperties().getProperty("VER")||0)}
function readState(){
  const sh=SpreadsheetApp.getActive().getSheetByName("State");
  if(!sh||sh.getLastRow()<2)return null;
  const vals=sh.getRange(2,2,sh.getLastRow()-1,1).getValues().map(r=>String(r[0]));
  /* new format: every row starts with "~" and the rows together are base64 of the gzip of the data; old format: plain JSON rows (still read as before) */
  if(vals.length&&vals[0].charAt(0)==="~")return unpackState_(vals.map(v=>v.slice(1)).join(""));
  return vals.join("");
}
/* ===== compressed storage of the live data (added 2 Jan 2027): the data is about 5.4 MB as text but about 0.7 MB zipped, so each save reads and writes about 7 times fewer cells.
   The text the app sees is exactly the same. If zipping ever fails or does not give back the identical text, the plain format is used instead. ===== */
function packState_(json){
  try{
    const b=Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(json,"text/plain","state.txt")).getBytes());
    if(unpackState_(b)!==json)return null;
    return b;
  }catch(e){return null}
}
function unpackState_(b){
  return Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(b),"application/x-gzip","state.gz")).getDataAsString("UTF-8");
}
function writeStateOld(json){
  const sh=SpreadsheetApp.getActive().getSheetByName("State");
  if(sh.getLastRow()>1)sh.getRange(2,1,sh.getLastRow()-1,2).clearContent();
  const rows=[];for(let i=0,n=0;i<json.length;i+=CHUNK,n++)rows.push([n,json.slice(i,i+CHUNK)]);
  sh.getRange(2,1,rows.length,2).setValues(rows);
}
/* pure helpers: no private observation reaches a non-admin, and a non-admin can never change one */
function scrub(json,name){
  const o=JSON.parse(json);const me=String(name||"").trim().toLowerCase();
  /* a person always gets back the observations they wrote themselves */
  const mine=x=>me&&String(x.by||"").trim().toLowerCase()===me;
  Object.keys(o.sessions||{}).forEach(k=>{const s=o.sessions[k];s.obs=(s.obs||[]).filter(x=>x.conv||mine(x))});
  o.acobs=(o.acobs||[]).filter(mine);
  return JSON.stringify(o);
}
function mergePriv(inJson,storedJson,name){
  const a=JSON.parse(inJson), b=JSON.parse(storedJson);const me=String(name||"").trim().toLowerCase();
  const mine=x=>me&&String(x.by||"").trim().toLowerCase()===me;
  Object.keys(a.sessions||{}).forEach(k=>{
    const s=a.sessions[k], old=(b.sessions&&b.sessions[k])?b.sessions[k].obs||[]:[];
    const oldConv={};old.filter(x=>x.conv).forEach(x=>oldConv[x.id]=1);
    /* keep: conveyed ones that already existed, and the person's own (new or edited). Other people's private ones stay as stored. */
    s.obs=(s.obs||[]).filter(x=>(x.conv&&oldConv[x.id])||(mine(x)&&!(x.conv&&oldConv[x.id]))).concat(old.filter(x=>!x.conv&&!mine(x)));
  });
  { const own=(a.acobs||[]).filter(mine),rest=(b.acobs||[]).filter(x=>!mine(x));a.acobs=rest.concat(own) }
  /* sessions a non-admin removed keep their private observations out of reach but are not lost */
  Object.keys(b.sessions||{}).forEach(k=>{if(!a.sessions[k]&&(b.sessions[k].obs||[]).some(x=>!x.conv)){a.sessions[k]=b.sessions[k]}});
  return JSON.stringify(a);
}
function lock(fn){const l=LockService.getScriptLock();l.waitLock(20000);try{return fn()}finally{l.releaseLock()}}

function doPost(e){
  try{
    const req=JSON.parse(e.postData.contents), a=req.args||[];
    if(req.fn==="login")return out({ok:true,data:login(a[0],a[1])});
    const me=readToken(req.code);
    if(!me)return out({ok:false,auth:true,error:"Please log in again."});
    const admin=me.role==="admin"||FULL_NAMES.indexOf(String(me.name||"").trim().toLowerCase().split(/\s+/)[0])>=0;
    const first=String(me.name||"").trim().toLowerCase().split(/\s+/)[0];const seeObs=admin||OBS_NAMES.indexOf(first)>=0;
    let data=null;
    if(req.fn==="getState"){
      const cur=ver();
      if(cur>0&&Number(a[0])===cur)data={same:true,ver:cur,role:me.role,name:me.name};
      else{const j=readState();data={ver:cur,json:j?(seeObs?j:scrub(j,me.name)):null,role:me.role,name:me.name}}
    }else if(req.fn==="putState"){
      const incoming=String(a[1]||"");
      if(incoming.length<2||incoming.length>MAX_LEN)fail("That is too large to save.");
      data=lock(()=>{
        const cur=ver();
        if(cur>0&&Number(a[0])!==cur)return {conflict:true,ver:cur};
        if(cur===0&&!admin)fail("Only the Director can load the first data.");
        let json=incoming;
        if(!seeObs&&cur>0){const st=readState();if(st)json=mergePriv(incoming,st,me.name)}
        JSON.parse(json);
        writeState(json);
        const nv=cur+1;PropertiesService.getScriptProperties().setProperty("VER",String(nv));
        return {ver:nv};
      });
    }else if(req.fn==="putPatch"){
      data=putPatch(a[0],admin);
    }else if(req.fn==="fbPull"){
      data=fbPull();
    }else if(req.fn==="logError"){
      /* friendly error log from the app: one line per error in the "Errors" sheet (no student data) */
      const sh=SpreadsheetApp.getActive().getSheetByName("Errors")||SpreadsheetApp.getActive().insertSheet("Errors");
      sh.appendRow([new Date(),me.name,String(a[0]||"").slice(0,300),String(a[1]||"").slice(0,80),String(a[2]||"").slice(0,200)]);
      if(sh.getLastRow()>2000)sh.deleteRows(2,500);
      data=1;
    }else fail("unknown call");
    return out({ok:true,data:data});
  }catch(err){
    const m=String(err.message||err);
    return out({ok:false,error:m,auth:/log in again/i.test(m)});
  }
}


/* ===== Attendance safety (added 3 Dec 2026) =====
   Every save: (1) marks already on the server are never dropped by an older or damaged copy, (2) each new mark is written once to the AttendanceLog sheet and is never deleted,
   (3) a full copy of the data is kept in the Backup sheet every 15 minutes (last 40 copies) and one copy a day after 4 pm in the Daily sheet (kept for ever). */
function writeState(json){
  try{ const st=readState(); const g=guardState(st,json); json=g.json; recordBackup(json,g.rows); }catch(e){ try{ logBackupError(e) }catch(x){} }
  writeStateRaw(json);
}
function writeStateRaw(json){
  const sh=SpreadsheetApp.getActive().getSheetByName("State");
  const z=packState_(json);
  /* rows are built first, the old rows are cleared only after that */
  const rows=[];
  if(z){for(let i=0,n=0;i<z.length;i+=CHUNK,n++)rows.push([n,"~"+z.slice(i,i+CHUNK)])} /* "~" keeps the sheet from turning a chunk into a number or formula */
  else{for(let i=0,n=0;i<json.length;i+=CHUNK,n++)rows.push([n,json.slice(i,i+CHUNK)])}
  if(sh.getLastRow()>1)sh.getRange(2,1,sh.getLastRow()-1,2).clearContent();
  sh.getRange(2,1,rows.length,2).setValues(rows);
}
/* emergency way back to the old plain format (run once in the editor if this version is ever replaced by an older Code.gs) */
function decompressStateGo(){const j=readState();if(!j)return"nothing stored";JSON.parse(j);const sh=SpreadsheetApp.getActive().getSheetByName("State");if(sh.getLastRow()>1)sh.getRange(2,1,sh.getLastRow()-1,2).clearContent();const rows=[];for(let i=0,n=0;i<j.length;i+=CHUNK,n++)rows.push([n,j.slice(i,i+CHUNK)]);sh.getRange(2,1,rows.length,2).setValues(rows);return"plain format restored: "+j.length+" characters"}
function logBackupError(e){
  const ss=SpreadsheetApp.getActive();const sh=ss.getSheetByName("Errors")||ss.insertSheet("Errors");
  sh.appendRow([new Date(),"server","backup: "+String(e).slice(0,200),"",""]);
}
function guardState(stored,incoming){
  const inc=JSON.parse(incoming);let old=null;try{old=stored?JSON.parse(stored):null}catch(e){}
  let fixed=0;const rows=[];
  if(old&&old.sessions&&inc.sessions){
    const stu={};(inc.students||[]).forEach(function(x){stu[x.id]=1});
    Object.keys(old.sessions).forEach(function(id){
      const a=old.sessions[id];if(!a||!a.marks)return;let b=inc.sessions[id];
      if(!b){
        if(Object.keys(a.marks).length){
          inc.sessions[id]=a;inc.days=inc.days||{};
          const d=inc.days[a.date]||(inc.days[a.date]={absent:{},note:"",holiday:"",image:null,ids:[],init:false});
          d.ids=d.ids||[];if(d.ids.indexOf(id)<0)d.ids.push(id);fixed++;
        }
        return;
      }
      b.marks=b.marks||{};
      let lostN=0,lostNoStu=0;
      Object.keys(a.marks).forEach(function(k){if(!(k in b.marks)){if(stu[k]){b.marks[k]=a.marks[k];fixed++;lostN++}else lostNoStu++}});
      if(lostN||lostNoStu){try{const ss0=SpreadsheetApp.getActive();const eh=ss0.getSheetByName("Errors")||ss0.insertSheet("Errors");eh.appendRow([new Date(),"guard","marks dropped by a save: "+id+" restored="+lostN+" notRestored(student gone)="+lostNoStu,"",""])}catch(e){}}
      if(a.sub&&!b.sub){b.sub=a.sub;fixed++}
      if(a.subx){b.subx=b.subx||{};Object.keys(a.subx).forEach(function(k){if(!b.subx[k]){b.subx[k]=a.subx[k];fixed++}})}
      if(b.status==="planned"&&a.status&&a.status!=="planned"){b.status=a.status;fixed++}
    });
  }
  Object.keys(inc.sessions||{}).forEach(function(id){
    const b=inc.sessions[id];if(b&&b.status==="planned"&&((b.marks&&Object.keys(b.marks).length)||b.sub)){b.status="held";fixed++}
  });
  const names={};(inc.students||[]).forEach(function(x){names[x.id]=x.n+" ("+x.sec+")"});
  const ts=Utilities.formatDate(new Date(),Session.getScriptTimeZone(),"yyyy-MM-dd HH:mm:ss");
  Object.keys(inc.sessions||{}).forEach(function(id){
    const b=inc.sessions[id];if(!b||!b.marks)return;const a=old&&old.sessions&&old.sessions[id];
    Object.keys(b.marks).forEach(function(k){
      if(a&&a.marks&&(k in a.marks))return;
      const m=b.marks[k];rows.push([ts,b.date,b.lane,(b.targets||[]).join("+"),b.start,b.coach||"",k,names[k]||"",Array.isArray(m)?m[0]:m,Array.isArray(m)?(m[2]||""):""]);
    });
  });
  return {json:fixed?JSON.stringify(inc):incoming,rows:rows,fixed:fixed};
}
function recordBackup(json,rows){
  const ss=SpreadsheetApp.getActive();const P=PropertiesService.getScriptProperties();
  if(rows.length){
    const lg=ss.getSheetByName("AttendanceLog")||ss.insertSheet("AttendanceLog");
    if(lg.getLastRow()===0)lg.appendRow(["Saved at","Date","Activity","Class","Start","Coach","Child id","Child","Mark","Marked by"]);
    lg.getRange(lg.getLastRow()+1,1,rows.length,10).setValues(rows);
  }
  const now=Date.now();
  if(now-Number(P.getProperty("LASTSNAP")||0)>15*60000){
    const sh=ss.getSheetByName("Backup")||ss.insertSheet("Backup");
    const tag=Utilities.formatDate(new Date(),Session.getScriptTimeZone(),"yyyy-MM-dd HH:mm");
    const out=[];for(let i=0,n=0;i<json.length;i+=CHUNK,n++)out.push([tag,n,json.slice(i,i+CHUNK)]);
    sh.getRange(sh.getLastRow()+1,1,out.length,3).setValues(out);
    const arr=JSON.parse(P.getProperty("SNAPS")||"[]");arr.push(out.length);
    while(arr.length>40){const c=arr.shift();sh.deleteRows(1,c)}
    P.setProperty("SNAPS",JSON.stringify(arr));P.setProperty("LASTSNAP",String(now));
  }
  const day=Utilities.formatDate(new Date(),Session.getScriptTimeZone(),"yyyy-MM-dd");
  const hr=Number(Utilities.formatDate(new Date(),Session.getScriptTimeZone(),"H"));
  if(hr>=16&&P.getProperty("LASTDAILY")!==day){
    const dd=ss.getSheetByName("Daily")||ss.insertSheet("Daily");
    const out2=[];for(let i=0,n=0;i<json.length;i+=CHUNK,n++)out2.push([day,n,json.slice(i,i+CHUNK)]);
    dd.getRange(dd.getLastRow()+1,1,out2.length,3).setValues(out2);
    P.setProperty("LASTDAILY",day);
  }
}


/* ===== Parent Connect feedback and change requests for the co-curricular segments (rewritten 9 Dec 2026) =====
   READ ONLY: opens the "Feedback 2026" sheet and returns, from 1 April up to today, every entry of the tab "Feedback Updated Final" (all kinds: complaint, concern, query, request,
   informative update, meeting) that is about Sports, Fitness, Skill courses, Dance, Music, Foreign languages, Clubs or the evening Academy, plus every co-curricular change request
   from the tab "Changes". Duplicates are removed here. Nothing is ever written to that sheet. The app places each entry under its segment, activity and coach. */
const FB_SHEET_ID="1DAx096q0BtPAEsBI2AAtxYtGyEmHEXqFaLpghy_rhSA";
const FB_FROM="2026-04-01";
const FB_DEPT=/co.?cur|activit|^\s*sports?\b|fitness|skill|club|music|dance|language|foreign|yoga/i;
const FB_ACAD=/^a[acdeihmy]{3,8}y$/;
const FB_SKIP=/^(transport|fee|fees|meal|books?|uniform|leave|documents?|exams?|examination|lost|lostfound|belong|belongings|water|washroom|meeting|hr|admission|admissions)/;
const FB_KEY=/cricket|basketball|archery|karate|taekwondo|wushu|skating|lawn\s*tennis|table\s*tennis|shooting|\byoga\b|fitness|guitar|harmonium|keyboard|tabla|ukulele|xylophone|rhythm|dance|kathak|singing|\bband\b|orchestra|\bfrench\b|\bgerman\b|foreign\s*language|\babacus\b|\bacting\b|\bagricultur|\bculinary|\bphotography|\bpottery|\btextile|\bvedic|\bliterary|\bfarming|\bdramatic|environment\s*club|skill\s*course|co.?curricular|\bart\b|\bdrawing\b|\bpainting\b|\bsketch|\bacademy\b|\bclub\b/i;
function fbNrm_(x){return String(x||"").toLowerCase().replace(/[^a-z0-9]/g,"")}
function fbRelevant_(dept,text){
  const norm=String(dept||"").toLowerCase().replace(/[^a-z]/g,"");
  if(FB_DEPT.test(dept)||(FB_ACAD.test(norm)&&!/^academics?$/.test(norm)))return true;
  if(!FB_KEY.test(text))return false;
  if(/^acad[a-z]*ics?$|^acdemics?$|^academics?$/.test(norm)||/^a[a-z]{3,8}ics$/.test(norm))return /\bfrench\b|\bgerman\b|foreign\s*language/i.test(text);
  return !FB_SKIP.test(norm);
}
/* 16 Dec 2026: the Desk reads Parent Connect's view of the data, the way the Transport Helpdesk does.
   Rows of the Feedback 2026 sheet PLUS entries added in the Parent Connect app, with Parent Connect's "Move to Requests"
   (request category) and remarks applied, from the "Parent Connect Data" sheet. Read only — nothing is written to either sheet.
   Request rule (same as Parent Connect, agreed with the Director 16 Dec 2026):
   - kind "Change request" only for a co-curricular change: request category marked "Co-curricular change", or
     Type Request + Department Co curricular / Academy + the text asks to move from one option to another;
   - any other co-curricular Request is day-to-day help and comes as kind "Assistance Required";
   - Competition and Event are never a change request. */
const PC_DATA_ID="13qnxmZpI9uiK7c2VtAgR2QUIWFWrLKz1xrT9IHf0Ag8";
const RQ_SHIFT=/\b(chang\w*|shift\w*|switch\w*|swap\w*|replac\w*|instead of|in place of|rather than|transfer\w*|convert\w*)\b|\bfrom\s+[a-z][a-z .&-]{1,30}?\s+to\s+[a-z]|\bnot\s+(go|join|take|continue|attend)\w*\b[^.]{0,40}\bbut\b|\b(go|move|shift)\w*\s+(in\s+|to\s+)?[a-z][a-z ]{2,25}\s+to\s+[a-z]|\bkeep\s+(it|him|her)\s+(to|in)\s+[a-z]/i;
const fbCocDept_=d=>{const n=String(d||"").toLowerCase().replace(/[^a-z]/g,"");return n==="cocurricular"||n==="activity"||n==="academy"};
function fbKind_(ct,rc,dept,text){
  ct=String(ct||"").trim();rc=String(rc||"").trim();
  if(/co.?curricular change/i.test(rc))return"Change request";
  if(rc)return"Assistance Required";                                   /* another request category (books, permission ...) */
  if(/^req/i.test(ct))return fbCocDept_(dept)&&RQ_SHIFT.test(text)?"Change request":"Assistance Required";
  return ct;
}
function pcDocs_(cols){
  const o={};cols.forEach(c=>o[c]={});
  let sh=null;try{sh=SpreadsheetApp.openById(PC_DATA_ID).getSheetByName("Docs")}catch(e){console.warn("Parent Connect Data not readable: "+e.message);return o}
  if(!sh||sh.getLastRow()<2)return o;
  sh.getRange(2,1,sh.getLastRow()-1,sh.getLastColumn()).getValues().forEach(r=>{const k=String(r[0]||""),i=k.indexOf("/");if(i<0)return;const c=k.slice(0,i);if(!o[c])return;
    let j="";for(let x=3;x<r.length;x++){if(r[x]===""||r[x]==null)break;j+=String(r[x])}if(!j||j==="null")return;try{o[c][k.slice(i+1)]=JSON.parse(j)}catch(e){}});
  return o;
}
function fbBuild_(fb,chg,today,iso,X){
  X=X||{added:{},retag:{},remarks:{}};
  const out=[],seen={},ids={};
  const rem=id=>((X.remarks[id]||{}).items||[]).map(z=>({by:String(z.by||""),at:z.at||0,t:String(z.text||"").slice(0,300)}));
  const rt=id=>{const t=X.retag[id];return t&&t.ct?t:null};             /* "Move to Requests" done in Parent Connect */
  for(let i=fb.length-1;i>=1;i--){
    const r=fb[i];if(!(parseFloat(r[0])>0))continue;
    const d=iso(r[1]);if(!d||d<FB_FROM||d>today)continue;
    const dept=String(r[5]||"").trim(),text=String(r[8]||"").replace(/\s+/g," ").trim();
    const pid="F"+Math.round(parseFloat(r[0])),t=rt(pid),rc=t&&t.ct==="Request"?String(t.rc||""):"";
    if(!text||!(fbRelevant_(dept,text)||/co.?curricular change/i.test(rc)))continue;
    const key=d+"|"+fbNrm_(r[2])+"|"+fbNrm_(r[3])+"|"+fbNrm_(text).slice(0,160);
    if(seen[key]){const o=out[seen[key]-1];if(!o[7]&&r[12])o[7]=String(r[12]).trim().slice(0,40);continue}
    let id=pid;if(ids[id])id+="_"+i;ids[id]=1;
    const ct=t?(t.ct==="Request"?"Request":String(r[6]||"")):String(r[6]||"");
    out.push([id,d,String(r[2]||"").trim(),String(r[3]||"").trim(),dept,fbKind_(ct,rc,dept,text),text.slice(0,400),String(r[12]||"").trim().slice(0,40),rem(pid)]);
    seen[key]=out.length;
  }
  /* entries typed straight into the Parent Connect app (they are never in the sheet) */
  Object.keys(X.added).forEach(k=>{const a=X.added[k];if(!a||a.k==="hr"||a.k==="adm")return;
    const d=String(a.d||"").slice(0,10);if(!d||d<FB_FROM||d>today)return;
    const pid="X"+k,t=rt(pid),ct=t?(t.ct==="Request"?"Request":String(a.ct||"")):String(a.ct||""),rc=t?(t.ct==="Request"?String(t.rc||""):""):String(a.rc||"");
    const dept=String(a.dp||"").trim(),text=String(a.t||"").replace(/\s+/g," ").trim();
    if(!text||!(fbRelevant_(dept,text)||/co.?curricular/i.test(String(a.sub||""))||/co.?curricular change/i.test(rc)))return;
    const key=d+"|"+fbNrm_(a.n)+"|"+fbNrm_(a.c)+"|"+fbNrm_(text).slice(0,160);if(seen[key])return;
    const rm=rem(pid),last=rm.length?rm[rm.length-1].t:"";
    out.push([pid,d,String(a.n||"").trim(),String(a.c||"").trim(),dept,fbKind_(ct,rc,dept,text),text.slice(0,400),last.slice(0,40),rm]);
    seen[key]=out.length;
  });
  for(let i=1;i<chg.length;i++){
    const r=chg[i],d=iso(r[0]);if(!d||d<FB_FROM||d>today)continue;
    const dept=String(r[3]||"").trim();if(!/^(academy|activity)$/i.test(dept))continue;
    const typ=String(r[4]||"").trim(),from=String(r[5]||"").trim(),to=String(r[6]||"").trim();
    if(!String(r[1]||"").trim())continue;
    const text=(typ||"Change")+": "+(from&&from!=="-"?from:"")+(to&&to!=="-"?(from&&from!=="-"?" to ":"")+to:"");
    const key="C|"+d+"|"+fbNrm_(r[1])+"|"+fbNrm_(text);
    if(seen[key])continue;
    out.push(["C"+(i+1),d,String(r[1]).trim(),String(r[2]||"").trim(),dept,"Change request",text.slice(0,200),String(r[7]||"Pending").trim().slice(0,40),rem("H"+(i-2))]);
    seen[key]=out.length;
  }
  return out;
}
function fbPull(){
  const cache=CacheService.getScriptCache(),n=Number(cache.get("fbp3n")||0);
  if(n>0){let s="";for(let k=0;k<n;k++){const c=cache.get("fbp3_"+k);if(c==null){s="";break}s+=c}if(s){try{return JSON.parse(s)}catch(e){}}}
  const ss=SpreadsheetApp.openById(FB_SHEET_ID),tz=ss.getSpreadsheetTimeZone();
  const sheets=ss.getSheets();
  const sh=sheets.filter(x=>x.getName().trim().toLowerCase().indexOf("feedback updated")===0)[0];
  if(!sh)throw new Error("The Feedback tab was not found.");
  const cs=sheets.filter(x=>x.getName().trim().toLowerCase()==="changes")[0];
  const iso=v=>{if(v instanceof Date)return Utilities.formatDate(v,tz,"yyyy-MM-dd");const s=String(v||"").trim(),m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s);if(m)return m[0];if(/[A-Za-z]{3}/.test(s)){const t=new Date(s);if(!isNaN(t))return Utilities.formatDate(t,tz,"yyyy-MM-dd")}const m2=/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/.exec(s);return m2?m2[3]+"-"+("0"+m2[2]).slice(-2)+"-"+("0"+m2[1]).slice(-2):""};
  const today=Utilities.formatDate(new Date(),tz,"yyyy-MM-dd");
  const out=fbBuild_(sh.getDataRange().getValues(),cs?cs.getDataRange().getValues():[],today,iso,pcDocs_(["added","retag","remarks"]));
  try{const js=JSON.stringify(out),CH=90000,m=Math.ceil(js.length/CH);if(m<=60){for(let k=0;k<m;k++)cache.put("fbp3_"+k,js.slice(k*CH,(k+1)*CH),90);cache.put("fbp3n",String(m),90)}}catch(e){}
  return out;
}

/* ===== Patch saves (added 8 Dec 2026) =====
   A phone sends only what it changed (sessions, days, log entries ...). The server merges each change into the latest stored data, one after another under the lock,
   so people marking the same class at the same time never overwrite each other and nobody has to download and re-send the whole data. */
function m3(b,l,s){
 const J=JSON.stringify,isO=x=>x&&typeof x==='object'&&!Array.isArray(x);
 if(J(l)===J(b))return s;
 if(J(s)===J(b))return l;
 if(Array.isArray(l)&&Array.isArray(s)&&l.concat(s).every(x=>x===null||typeof x!=='object'))return l;
 if(Array.isArray(l)&&Array.isArray(s)){
  const bb=Array.isArray(b)?b:[];
  const key=x=>x&&typeof x==='object'?(x.id!=null?'i'+x.id:(x.ts!=null&&x.m!=null?'t'+x.ts+'|'+x.m:'j'+J(x))):'p'+J(x);
  const mk=a=>{const o={};a.forEach(x=>{o[key(x)]=x});return o};
  const B=mk(bb),L=mk(l),Sv=mk(s);const out=[],adds=[];
  s.forEach(x=>{const k=key(x);
   if(k in L){out.push(m3(B[k],L[k],x))}
   else if(k in B){if(J(x)!==J(B[k]))out.push(x)}   /* deleted here; keep only if the other user changed it */
   else out.push(x)});
  l.forEach(x=>{const k=key(x);if(!(k in Sv)){if(!(k in B)||J(x)!==J(B[k]))adds.push(x)}});
  return adds.concat(out);
 }
 if(isO(l)&&isO(s)){
  const bb=isO(b)?b:{};const out={};const ks={};Object.keys(l).concat(Object.keys(s)).forEach(k=>{ks[k]=1});
  Object.keys(ks).forEach(k=>{
   const iL=k in l,iS=k in s,iB=k in bb;
   if(iL&&iS)out[k]=m3(bb[k],l[k],s[k]);
   else if(iL){if(!iB||J(l[k])!==J(bb[k]))out[k]=l[k]}
   else if(iS){if(!iB||J(s[k])!==J(bb[k]))out[k]=s[k]}
  });
  return out;
 }
 return l;   /* both changed the same value: this user's latest edit wins, the other copy is in the log */
}

function pAkey(x){return x&&typeof x==="object"?(x.id!=null?"i"+x.id:(x.ts!=null&&x.m!=null?"t"+x.ts+"|"+x.m:"j"+JSON.stringify(x))):"p"+JSON.stringify(x)}
function applyOps(o,ops){
  const J=JSON.stringify;
  ops.forEach(function(op){
    const p=op.p,k=p[0];
    if(op.t==="v"){o[k]=op.l;return}
    if(op.t==="a"){
      const cur=Array.isArray(o[k])?o[k]:[];const rem={};(op.rem||[]).forEach(function(x){rem[x]=1});
      const mod={};(op.mod||[]).forEach(function(x){mod[pAkey(x)]=x});
      let out=cur.filter(function(x){return !rem[pAkey(x)]}).map(function(x){return mod[pAkey(x)]||x});
      const have={};out.forEach(function(x){have[pAkey(x)]=1});
      const adds=(op.add||[]).concat((op.mod||[]).filter(function(x){return !have[pAkey(x)]})).filter(function(x){if(have[pAkey(x)])return false;have[pAkey(x)]=1;return true});
      out=adds.concat(out);if(k==="log"&&out.length>3000)out.length=3000;
      o[k]=out;return;
    }
    if(p.length===1){return}
    const parent=(o[k]&&typeof o[k]==="object"&&!Array.isArray(o[k]))?o[k]:(o[k]={});const c=p[1];
    if(op.t==="d"){if(c in parent&&J(parent[c])===J(op.b))delete parent[c];return}
    parent[c]=(c in parent)?m3(op.b,op.l,parent[c]):op.l;
  });
}
function putPatch(ops,admin){
  if(!Array.isArray(ops)||ops.length>20000)fail("That is too large to save.");
  return lock(function(){
    const cur=ver(),stored=readState();
    if(!stored||cur<1)fail("NOPATCH");
    const o=JSON.parse(stored);
    applyOps(o,ops);
    const json=JSON.stringify(o);
    if(json.length>MAX_LEN)fail("That is too large to save.");
    writeState(json);
    const nv=cur+1;PropertiesService.getScriptProperties().setProperty("VER",String(nv));
    return {ver:nv,prev:cur};
  });
}


/* ===== One-time recovery of attendance data lost between 3 and 9 Dec 2026 (9 Dec) =====
   Fills ONLY what is missing today (never overwrites anything that exists) from the copies in the Backup and Daily sheets, newest copy first.
   Covers class marks, lesson/week plans, submissions, observations, academy attendance and staff check-ins. Roster, enrolments and the log are left as they are.
   Run restoreLostDry() first (reports counts, writes nothing), then restoreLostGo(). */
const RESTORE_SRC=[["Backup","2026-12-09 07:52"],["Backup","2026-12-08 17:58"],["Backup","2026-12-08 15:19"],["Daily","2026-12-08"],["Daily","2026-12-07"],["Daily","2026-12-04"],["Daily","2026-12-03"]];
function fillMissing_(d,s,rep,key){
  if(!s||typeof s!=="object"||!d||typeof d!=="object")return;
  Object.keys(s).forEach(function(k){
    const v=s[k];
    if(d[k]===undefined){d[k]=v;rep[key]=(rep[key]||0)+1}
    else if(v&&typeof v==="object"&&!Array.isArray(v)&&d[k]&&typeof d[k]==="object"&&!Array.isArray(d[k]))fillMissing_(d[k],v,rep,key);
    else if(Array.isArray(v)&&Array.isArray(d[k])&&v.length&&v[0]&&typeof v[0]==="object"&&v[0].id!=null){
      const have={};d[k].forEach(function(x){if(x&&x.id!=null)have[x.id]=1});
      v.forEach(function(x){if(x&&x.id!=null&&!have[x.id]){d[k].push(x);rep[key]=(rep[key]||0)+1}});
    }
  });
}
function readSnap_(tab,tag){
  const sh=SpreadsheetApp.getActive().getSheetByName(tab);if(!sh)return null;
  const last=sh.getLastRow();if(last<1)return null;
  const tz=Session.getScriptTimeZone(),fmt=tab==="Daily"?"yyyy-MM-dd":"yyyy-MM-dd HH:mm";
  const a=sh.getRange(1,1,last,1).getValues().map(function(r){const x=r[0];return x instanceof Date?Utilities.formatDate(x,tz,fmt):String(x)});
  const first=a.indexOf(tag);if(first<0)return null;let end=first;while(end+1<last&&a[end+1]===tag)end++;
  const rows=sh.getRange(first+1,2,end-first+1,2).getValues().sort(function(x,y){return Number(x[0])-Number(y[0])});
  return JSON.parse(rows.map(function(r){return r[1]}).join(""));
}
function snapTags_(tab,fmt){
  const sh=SpreadsheetApp.getActive().getSheetByName(tab);if(!sh||sh.getLastRow()<1)return[];
  const tz=Session.getScriptTimeZone(),seen={},out=[];
  sh.getRange(1,1,sh.getLastRow(),1).getValues().forEach(function(r){const x=r[0];const t=x instanceof Date?Utilities.formatDate(x,tz,fmt):String(x);if(!seen[t]){seen[t]=1;out.push(t)}});
  return out.reverse();
}
function restoreLost_(dry){
  return lock(function(){
    const stored=readState();const cur=JSON.parse(stored);
    const stu={};(cur.students||[]).forEach(function(x){stu[x.id]=1});
    cur.sessions=cur.sessions||{};cur.days=cur.days||{};cur.ac=cur.ac||{};cur.ac.att=cur.ac.att||{};cur.staff=cur.staff||{};
    const rep={};const used=[];
    const srcs=snapTags_("Backup","yyyy-MM-dd HH:mm").slice(0,12).map(function(t){return["Backup",t]}).concat(snapTags_("Daily","yyyy-MM-dd").slice(0,3).map(function(t){return["Daily",t]}));
    srcs.forEach(function(src){
      let s=null;try{s=readSnap_(src[0],src[1])}catch(e){rep["error "+src[1]]=String(e).slice(0,80)}
      if(!s){used.push(src[1]+": not found");return}
      used.length<40&&used.push(src[1]+": ok");
      Object.keys(s.sessions||{}).forEach(function(id){
        const a=s.sessions[id];if(!a)return;const b=cur.sessions[id];
        if(!b){
          if(Object.keys(a.marks||{}).length||a.lp||a.sub){
            const dup=Object.keys(cur.sessions).some(function(x){const c=cur.sessions[x];return c&&c.date===a.date&&c.lane===a.lane&&c.start===a.start&&String(c.targets)===String(a.targets)});
            if(dup){rep.skippedDuplicate=(rep.skippedDuplicate||0)+1;return}
            cur.sessions[id]=a;rep.sessionsBack=(rep.sessionsBack||0)+1;rep.sample=(rep.sample||[]).concat([id+":"+Object.keys(a.marks||{}).length]).slice(0,12);
            const d=cur.days[a.date]||(cur.days[a.date]={absent:{},note:"",holiday:"",image:null,ids:[],init:false});
            d.ids=d.ids||[];if(d.ids.indexOf(id)<0)d.ids.push(id);
          }
          return;
        }
        Object.keys(a).forEach(function(f){
          if(f==="marks"){
            b.marks=b.marks||{};
            Object.keys(a.marks||{}).forEach(function(k){if(!(k in b.marks)&&stu[k]){b.marks[k]=a.marks[k];rep.marks=(rep.marks||0)+1}});
          }else if(b[f]===undefined){b[f]=a[f];rep["sess."+f]=(rep["sess."+f]||0)+1}
          else if(a[f]&&typeof a[f]==="object")fillMissing_(b[f],a[f],rep,"sess."+f);
        });
        if(b.status==="planned"&&((b.marks&&Object.keys(b.marks).length)||b.sub))b.status="held";
      });
      fillMissing_(cur.ac.att,(s.ac&&s.ac.att)||{},rep,"academyAtt");
      fillMissing_(cur.staff,s.staff||{},rep,"staffCheckin");
      ["stock","inv","ann","lt","tg","requests","wk"].forEach(function(k){
        if(s[k]===undefined||s[k]===null)return;
        if(cur[k]===undefined||cur[k]===null){cur[k]=s[k];rep["top."+k]=(rep["top."+k]||0)+1}
        else if(typeof s[k]==="object")fillMissing_(cur[k],s[k],rep,"top."+k);
      });
    });
    const json=JSON.stringify(cur);
    const res={sources:used,restored:rep,size:json.length,before:stored.length,limit:MAX_LEN};
    if(dry)return res;
    if(json.length>MAX_LEN)fail("Result too large: "+json.length);
    const P=PropertiesService.getScriptProperties();
    P.setProperty("LASTSNAP","0");recordBackup(stored,[]);P.setProperty("LASTSNAP","0");
    writeStateRaw(json);recordBackup(json,[]);
    const nv=ver()+1;P.setProperty("VER",String(nv));res.ver=nv;
    return res;
  });
}
function restoreLostDry(){const r=restoreLost_(true);Logger.log(JSON.stringify(r));return r}
function restoreLostGo(){const r=restoreLost_(false);Logger.log(JSON.stringify(r));return r}


/* ===== Remove the empty sessions the 9 Dec recovery put back (9 Dec) =====
   The recovery re-added 50 sessions that were later moved to a new start time. They hold nothing (no marks, no submission, no observation), so they only show as duplicate empty classes.
   Removes a session ONLY if it is not in the copy of 14:43 on 9 Dec (before the recovery), is still "planned", and holds nothing. Run cleanupRestoredDry() first. */
function cleanupRestored_(dry){
  return lock(function(){
    const pre=readSnap_("Backup","2026-12-09 14:43");if(!pre)fail("copy of 14:43 not found");
    const stored=readState();const cur=JSON.parse(stored);const rep={removed:0,kept:0,ids:[]};
    Object.keys(cur.sessions||{}).forEach(function(id){
      if(pre.sessions&&pre.sessions[id])return;
      const x=cur.sessions[id];if(!x)return;
      const empty=x.status==="planned"&&!Object.keys(x.marks||{}).length&&!x.sub&&!x.subx&&!(x.obs&&x.obs.length);
      if(!empty||x.date>"2026-12-09"){rep.kept++;return}
      rep.removed++;if(rep.ids.length<6)rep.ids.push(id);
      delete cur.sessions[id];
      const d=cur.days&&cur.days[x.date];if(d&&d.ids){const i=d.ids.indexOf(id);if(i>=0)d.ids.splice(i,1)}
    });
    if(dry)return rep;
    const json=JSON.stringify(cur);const P=PropertiesService.getScriptProperties();
    P.setProperty("LASTSNAP","0");recordBackup(stored,[]);
    writeStateRaw(json);const nv=ver()+1;P.setProperty("VER",String(nv));rep.ver=nv;
    return rep;
  });
}
function cleanupRestoredDry(){const r=cleanupRestored_(true);Logger.log(JSON.stringify(r));return r}
function cleanupRestoredGo(){const r=cleanupRestored_(false);Logger.log(JSON.stringify(r));return r}
