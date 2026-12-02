/* ===== FIS Activity Planner — server (Google Apps Script) =====
   Staff log in with the SAME name and password as the Diary app (checked against the Diary API, nothing stored here).
   Everyone logged in can VIEW the plan. Only the Diary admin (Director) and names listed in EDITORS can change it.
   The whole plan is one record (rev, ts, events JSON, categories JSON) in the sheet tab "State", split over several cells
   because one cell holds at most 50,000 characters. Saves are compare-and-swap: if someone saved in between,
   the page gets a "conflict" and merges before saving again, so nobody's change is silently overwritten.
*/
const DIARY_API="https://script.google.com/macros/s/AKfycbyvWTDOKOQ8F0vD-oy9vchmq04GdhfZfgtpomgWg73rIa13gmkrFkpZsvQl9ISZKrSFQw/exec";
const TOKEN_DAYS=120, CHUNK=40000, MAX_CHARS=240000;
const EDITORS=[];   /* extra people who may edit, e.g. ["Megha Shekhawat"] — the Diary admin can always edit */

function setupPlanner(){
  const ss=SpreadsheetApp.getActive();
  if(!ss.getSheetByName("State"))ss.insertSheet("State").appendRow(["rev","ts","chunks..."]);
  const sp=PropertiesService.getScriptProperties();
  if(!sp.getProperty("SECRET"))sp.setProperty("SECRET",Utilities.getUuid()+Utilities.getUuid());
}
function out(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function doGet(){return ContentService.createTextOutput("Activity Planner API is running.")}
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
function key(n){return String(n||"").trim().toLowerCase()}
function canEdit(me){return me.role==="admin"||EDITORS.some(n=>key(n)===key(me.name))}
function lock(fn){const l=LockService.getScriptLock();l.waitLock(20000);try{return fn()}finally{l.releaseLock()}}
function sh(){return SpreadsheetApp.getActive().getSheetByName("State")}

function readState(){
  const s=sh();if(s.getLastRow()<2)return null;
  const row=s.getRange(2,1,1,s.getLastColumn()).getValues()[0];
  const rev=String(row[0]||"");if(!rev)return null;
  const body=row.slice(2).join("");
  let o;try{o=JSON.parse(body)}catch(e){return null}
  return {rev:rev,ts:Number(row[1])||0,events:o.e,cats:o.c};
}
function writeState(rev,ts,events,cats){
  const body=JSON.stringify({e:events,c:cats});
  if(body.length>MAX_CHARS)fail("The plan is too large to save.");
  const parts=[];for(let i=0;i<body.length;i+=CHUNK)parts.push(body.slice(i,i+CHUNK));
  const s=sh(), row=[rev,ts].concat(parts);
  if(s.getMaxColumns()<row.length)s.insertColumnsAfter(s.getMaxColumns(),row.length-s.getMaxColumns());
  const w=Math.max(row.length,s.getLastColumn());while(row.length<w)row.push("");
  s.getRange(2,1,1,w).setValues([row]);
}

function doPost(e){
  try{
    const req=JSON.parse(e.postData.contents), a=req.args||[];
    if(req.fn==="login")return out({ok:true,data:login(a[0],a[1])});
    const me=readToken(req.code);
    if(!me)return out({ok:false,auth:true,error:"Please log in again."});
    let data=null;
    switch(req.fn){
      case "get":data=get(me,a[0]);break;
      case "save":data=save(me,a[0],a[1]);break;
      default:fail("unknown call");
    }
    return out({ok:true,data:data});
  }catch(err){
    const m=String(err.message||err);
    return out({ok:false,error:m,auth:/log in again/i.test(m)});
  }
}
/* haveRev: the page's current rev — if unchanged, answer {same:true} without sending the whole plan again */
function get(me,haveRev){
  const st=readState(), info={name:me.name,edit:canEdit(me)};
  if(!st)return {me:info,doc:null};
  if(haveRev&&haveRev===st.rev)return {me:info,same:true,rev:st.rev};
  return {me:info,rev:st.rev,doc:{rev:st.rev,ts:st.ts,events:st.events,cats:st.cats}};
}
/* doc: {rev (new), events (JSON string), cats (JSON string), ts}; baseRev: the rev the page last saw */
function save(me,doc,baseRev){
  if(!canEdit(me))fail("Only the Director or an editor can change the plan.");
  doc=doc||{};
  if(typeof doc.events!=="string"||typeof doc.cats!=="string"||!doc.rev)fail("bad data");
  try{if(!Array.isArray(JSON.parse(doc.events)))fail("bad data");JSON.parse(doc.cats)}catch(e){fail("bad data")}
  return lock(()=>{
    const cur=readState();
    if(cur&&String(baseRev||"")!==cur.rev)return {conflict:true,rev:cur.rev};
    writeState(String(doc.rev).slice(0,40),Number(doc.ts)||Date.now(),doc.events,doc.cats);
    return {conflict:false,rev:String(doc.rev).slice(0,40)};
  });
}
