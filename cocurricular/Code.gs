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
const FULL_NAMES=["harsh","vaishali","nahida","saurabh","jay","anoop","priyanka","chandan","rahul","nishant","sanjana","diksha","divyanshi","karishma","poonam","sharda","asha","sarita","saba"]; /* these people see and do everything, like the Director */
const TOKEN_DAYS=120, CHUNK=40000, MAX_LEN=6000000;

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
  return sh.getRange(2,2,sh.getLastRow()-1,1).getValues().map(r=>r[0]).join("");
}
function writeStateOld(json){
  const sh=SpreadsheetApp.getActive().getSheetByName("State");
  if(sh.getLastRow()>1)sh.getRange(2,1,sh.getLastRow()-1,2).clearContent();
  const rows=[];for(let i=0,n=0;i<json.length;i+=CHUNK,n++)rows.push([n,json.slice(i,i+CHUNK)]);
  sh.getRange(2,1,rows.length,2).setValues(rows);
}
/* pure helpers: no private observation reaches a non-admin, and a non-admin can never change one */
function scrub(json){
  const o=JSON.parse(json);
  Object.keys(o.sessions||{}).forEach(k=>{const s=o.sessions[k];s.obs=(s.obs||[]).filter(x=>x.conv)});
  return JSON.stringify(o);
}
function mergePriv(inJson,storedJson){
  const a=JSON.parse(inJson), b=JSON.parse(storedJson);
  Object.keys(a.sessions||{}).forEach(k=>{
    const s=a.sessions[k], old=(b.sessions&&b.sessions[k])?b.sessions[k].obs||[]:[];
    const oldConv={};old.filter(x=>x.conv).forEach(x=>oldConv[x.id]=1);
    s.obs=(s.obs||[]).filter(x=>x.conv&&oldConv[x.id]).concat(old.filter(x=>!x.conv));
  });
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
    let data=null;
    if(req.fn==="getState"){
      const cur=ver();
      if(cur>0&&Number(a[0])===cur)data={same:true,ver:cur,role:me.role,name:me.name};
      else{const j=readState();data={ver:cur,json:j?(admin?j:scrub(j)):null,role:me.role,name:me.name}}
    }else if(req.fn==="putState"){
      const incoming=String(a[1]||"");
      if(incoming.length<2||incoming.length>MAX_LEN)fail("That is too large to save.");
      data=lock(()=>{
        const cur=ver();
        if(cur>0&&Number(a[0])!==cur)return {conflict:true,ver:cur};
        if(cur===0&&!admin)fail("Only the Director can load the first data.");
        let json=incoming;
        if(!admin&&cur>0){const st=readState();if(st)json=mergePriv(incoming,st)}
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
  if(sh.getLastRow()>1)sh.getRange(2,1,sh.getLastRow()-1,2).clearContent();
  const rows=[];for(let i=0,n=0;i<json.length;i+=CHUNK,n++)rows.push([n,json.slice(i,i+CHUNK)]);
  sh.getRange(2,1,rows.length,2).setValues(rows);
}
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
      Object.keys(a.marks).forEach(function(k){if(!(k in b.marks)&&stu[k]){b.marks[k]=a.marks[k];fixed++}});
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


/* ===== Complaints from the Feedback sheet (added 8 Dec 2026) =====
   READ ONLY: opens the "Feedback 2026" sheet and returns complaints and concerns about Academy, Sports, Co-curricular, Skill courses and Foreign language
   from the last 120 days. Nothing is ever written to that sheet. The app places each one under the activity and coach it is about. */
const FB_SHEET_ID="1DAx096q0BtPAEsBI2AAtxYtGyEmHEXqFaLpghy_rhSA";
const PC_ID="13qnxmZpI9uiK7c2VtAgR2QUIWFWrLKz1xrT9IHf0Ag8";   // "Parent Connect Data" (entries added in the Parent Connect app)
var PCV_ = (function(){
const FB_ID = FB_SHEET_ID, DR_ID = '1S7VX3L-TYGNfi5_dd3HyktdH1u7o-9gb_uXTMV8mpwI';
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
/* Everything Parent Connect holds (Feedback 2026 rows, calls, changes, diary remarks, entries added in the app), filtered by keep(dept, text, request type) */
function feed(keep){
  const a = readTabs(FB_ID, ['feedback updated','others','in house','changes']);
  let b = null; try{ b = readDiary_(); }catch(e){ console.warn('Diary Report Data not readable: ' + e.message); }
  const D = LV.diff(a, b, {fb:[],calls:[],changes:[],diary:[]}), X = docsOf_(['added','retag']), out = [];
  const rt = id => { const t = X.retag[id]; return t && t.ct === 'Request' ? t : null; };
  D.fb.forEach(r => { const t = rt(r[0]), ct = t ? 'Request' : r[6], rc = t ? t.rc : ''; if(keep(r[5], r[8], rc)) out.push([r[0], r[1], r[2], r[3], r[5], ct, r[8], r[12]||'', r[7]||'Feedback']); });
  D.calls.forEach(r => { if(keep(r[5], r[6], '')) out.push([r[0], r[1], r[2], r[3], r[5], 'Call', r[6], r[10]||'', 'Call']); });
  D.changes.forEach(r => { if(/academy|activity|co.?curricular/i.test(String(r[5]))) out.push([r[0], r[1], r[2], r[3], r[5], 'Request', 'Change request: ' + [r[6], r[7], r[8]].filter(x => x && x !== '-').join(' · '), r[9]||'', 'Changes']); });
  D.diary.forEach(r => { if(keep(r[5], r[8], '')) out.push([r[0], r[1], r[2], r[3], r[5], r[6], r[8], '', 'Diary']); });
  Object.keys(X.added).forEach(k => { const x = X.added[k]; if(!x) return; const t = rt('X'+k), ct = t ? 'Request' : (x.ct||''), rc = t ? t.rc : (x.rc||''); if(keep(x.dp, x.t, rc)) out.push(['X'+k, x.d, x.n, x.c, x.dp, ct, x.t, '', x.m||'Parent Connect']); });
  return out;
}
return {feed: feed};
})();
/* ===== Feedback from Parent Connect (updated 9 Dec 2026) =====
   Every source Parent Connect holds (Studybase / desk / FO rows, calls, change requests, diary remarks, entries added in the app), every kind
   (concern, request, query, information, appreciation), kept when it is about music, dance, art, sports, fitness, skill courses, academy,
   foreign language or a co-curricular change. Row: [id, date, child, class, department, kind, text, status, source]. Read only. */
const COC_RE=/\b(music|song|sing(ing|er)?|guitar|keyboard|piano|harmonium|tabla|ukulele|drums?|band|orchestra|dance|dancing|kathak|bharatnatyam|art|drawing|painting|sketch(ing)?|craft|sports?|games? period|cricket|football|basketball|volleyball|archery|shooting|skating|skates?|lawn tennis|table tennis|tennis|badminton|chess|athletics?|kabaddi|kho.?kho|fitness|yoga|karate|taekwondo|wushu|zumba|aerobics|gymnastics?|swimming|skill courses?|cooking|culinary|textile|robotics|abacus|vedic maths?|pottery|photography|acting|academy|co.?curricular|extra.?curricular|activity (change|period|class)|change (of|in|the) activit(y|ies)|french|german|foreign language)\b|संगीत|नृत्य|डांस|खेल|योग|ड्राइंग|चित्रकला/i;
const COC_NOT=/\bsports? (uniform|dress|jacket|shoes?|t.?shirt|track ?suit)\b/ig;
function cocKeep_(dp,text,rc){
  if(/co.?curricular|activity/i.test(String(dp||''))||/co.?curricular|activity|academy/i.test(String(rc||'')))return true;
  return COC_RE.test(String(text||'').replace(COC_NOT,' '));
}
function fbPull(){
  /* reading every source takes several seconds, so one shared copy is kept for 5 minutes (split into 90 KB parts, the cache's limit is 100 KB) */
  const cache=CacheService.getScriptCache(),n=Number(cache.get("fbpull3n")||0);
  if(n){const parts=cache.getAll(Array.from({length:n},(_,i)=>"fbpull3_"+i));let js="";for(let i=0;i<n;i++){const x=parts["fbpull3_"+i];if(x==null){js=null;break}js+=x}
    if(js){try{return JSON.parse(js)}catch(e){}}}
  const cut=Utilities.formatDate(new Date(Date.now()-120*864e5),"Asia/Kolkata","yyyy-MM-dd");
  const rows=PCV_.feed(cocKeep_).filter(r=>r[1]&&String(r[1])>=cut).map(r=>[String(r[0]),String(r[1]),String(r[2]||"").trim(),String(r[3]||"").trim(),String(r[4]||""),String(r[5]||""),String(r[6]||"").replace(/\s+/g," ").trim().slice(0,300),(String(r[7]||"").trim()||(/inform|update|apprec/i.test(String(r[5]||""))?"Done (information only)":"")).slice(0,40),String(r[8]||"")]);   /* plain information is shown but not counted as a case to follow up */
  rows.sort((a,b)=>a[1]<b[1]?1:a[1]>b[1]?-1:0);
  const out=rows.slice(0,3000);
  try{const js=JSON.stringify(out),o={};let k=0;for(let i=0;i<js.length;i+=90000)o["fbpull3_"+(k++)]=js.slice(i,i+90000);cache.putAll(o,300);cache.put("fbpull3n",String(k),300)}catch(e){}
  return out;
}

/* ===== Patch saves (added 8 Dec 2026) =====
   A phone sends only what it changed (sessions, days, log entries ...). The server merges each change into the latest stored data, one after another under the lock,
   so people marking the same class at the same time never overwrite each other and nobody has to download and re-send the whole data. */
function m3(b,l,s){
 const J=JSON.stringify,isO=x=>x&&typeof x==='object'&&!Array.isArray(x);
 if(J(l)===J(b))return s;
 if(J(s)===J(b))return l;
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
