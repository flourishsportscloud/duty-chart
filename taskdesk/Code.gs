/* ===== FIS Director's Task Desk — server (Google Apps Script) =====
   ADMINS ONLY. Staff sign in with the SAME name and password as the Diary app (checked against the Diary API,
   nothing stored here). The Diary login must return a name that is on the ADMINS list, otherwise sign-in is refused,
   and every later call checks the name again — so nobody else can read or change a single task.
   Data: Google Sheet "FIS Task Desk Data" (created by setupTaskDesk). Tab "Tasks": one row per task
   [id, ts, json chunks…] (a cell holds at most 50,000 characters, so long tasks are split). Tab "Meta": one row
   [ts, json chunks…] with categories, people and projects. Writes are per task (last save wins) and are applied
   under a lock; "rev" counts changes so pages can ask "anything new?" cheaply.
*/
const DIARY_API="https://script.google.com/macros/s/AKfycbyvWTDOKOQ8F0vD-oy9vchmq04GdhfZfgtpomgWg73rIa13gmkrFkpZsvQl9ISZKrSFQw/exec";
const ADMINS=["Harsh Yadav","Rahul Yadav"];   /* the only people who may open the Task Desk */
const TOKEN_DAYS=60, CHUNK=40000, MAX_CHARS=240000;

function setupTaskDesk(){
  const sp=PropertiesService.getScriptProperties();
  if(!sp.getProperty("SECRET"))sp.setProperty("SECRET",Utilities.getUuid()+Utilities.getUuid());
  if(!sp.getProperty("SHEET_ID")){
    const ss=SpreadsheetApp.create("FIS Task Desk Data");
    const t=ss.getSheets()[0];t.setName("Tasks");t.appendRow(["id","ts","json chunks…"]);
    ss.insertSheet("Meta").appendRow(["ts","json chunks…"]);
    sp.setProperty("SHEET_ID",ss.getId());
  }
  Logger.log("Sheet: https://docs.google.com/spreadsheets/d/"+sp.getProperty("SHEET_ID"));
}
function out(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function doGet(){return ContentService.createTextOutput("FIS Task Desk API is running.")}
function fail(m){throw new Error(m)}
function key(n){return String(n||"").trim().toLowerCase().replace(/\s+/g," ")}
function isAdmin(name){return ADMINS.some(a=>key(a)===key(name))}
function b64(s){return Utilities.base64EncodeWebSafe(s)}
function sign(body){return b64(Utilities.computeHmacSha256Signature(body,PropertiesService.getScriptProperties().getProperty("SECRET")))}
function makeToken(name){const body=name+"|"+(Date.now()+TOKEN_DAYS*864e5);return b64(body)+"."+sign(body)}
function readToken(t){
  const p=String(t||"").split(".");if(p.length!==2)return null;
  let body;try{body=Utilities.newBlob(Utilities.base64DecodeWebSafe(p[0])).getDataAsString()}catch(e){return null}
  if(sign(body)!==p[1])return null;
  const q=body.split("|");if(Number(q[1])<Date.now())return null;
  return isAdmin(q[0])?{name:q[0]}:null;
}
function login(name,pw){
  name=String(name||"").trim().slice(0,60);
  if(!name||!pw)fail("Type your name and password.");
  const r=UrlFetchApp.fetch(DIARY_API,{method:"post",contentType:"text/plain;charset=utf-8",payload:JSON.stringify({fn:"login",args:[name,String(pw)]}),muteHttpExceptions:true,followRedirects:true});
  let j;try{j=JSON.parse(r.getContentText())}catch(e){fail("The Diary login could not be reached. Try again.")}
  if(!j||j.ok===false||j.error||j.err){fail(String((j&&(j.err||j.error))||"Wrong name or password."))}
  const v=j.v||j.data||j.value||{};
  const me=(v.state&&v.state.me)||v.me||{};
  const nm=String(me.name||name).trim().slice(0,60);
  if(!isAdmin(nm))fail("This desk is only for the Director and Rahul Yadav.");
  return {token:makeToken(nm),name:nm};
}
function lock(fn){const l=LockService.getScriptLock();l.waitLock(20000);try{return fn()}finally{l.releaseLock()}}
function sheet(n){return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty("SHEET_ID")).getSheetByName(n)}
function chunks(body){const a=[];for(let i=0;i<body.length;i+=CHUNK)a.push(body.slice(i,i+CHUNK));return a}
function revNow(){return String(PropertiesService.getScriptProperties().getProperty("REV")||"0")}

function readAll(){
  const s=sheet("Tasks"),n=s.getLastRow(),tasks=[];
  if(n>=2){const vals=s.getRange(2,1,n-1,s.getLastColumn()).getValues();
    vals.forEach(r=>{if(!r[0])return;try{tasks.push(JSON.parse(r.slice(2).join("")))}catch(e){}})}
  let meta=null;const m=sheet("Meta");
  if(m.getLastRow()>=2){try{meta=JSON.parse(m.getRange(2,1,1,m.getLastColumn()).getValues()[0].slice(1).join(""))}catch(e){}}
  return {tasks:tasks,meta:meta};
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
      case "put":data=put(me,a[0]);break;
      default:fail("unknown call");
    }
    return out({ok:true,data:data});
  }catch(err){
    const m=String(err.message||err);
    return out({ok:false,error:m,auth:/log in again/i.test(m)});
  }
}
/* haveRev: the page's current rev — if nothing changed, answer {same:true} without sending every task again */
function get(me,haveRev){
  const rev=revNow();
  if(haveRev&&String(haveRev)===rev)return {name:me.name,same:true,rev:rev};
  const d=readAll();
  return {name:me.name,rev:rev,tasks:d.tasks,meta:d.meta,empty:!d.tasks.length&&!d.meta};
}
/* ops: [{k:"t",id,d:<task>} | {k:"d",id} | {k:"m",d:<meta>}] — applied together, in order */
function put(me,ops){
  if(!Array.isArray(ops)||!ops.length||ops.length>400)fail("bad data");
  return lock(()=>{
    const sp=PropertiesService.getScriptProperties(),prev=revNow();
    const s=sheet("Tasks"),n=s.getLastRow(),pos={};
    if(n>=2)s.getRange(2,1,n-1,1).getValues().forEach((r,i)=>{pos[String(r[0])]=i+2});
    const dels=[],now=Date.now();let last=n<1?1:n;
    ops.forEach(op=>{
      if(!op||typeof op!=="object")fail("bad data");
      if(op.k==="t"){
        const id=String(op.id||"");if(!id||!op.d||typeof op.d!=="object"||String(op.d.id)!==id)fail("bad data");
        const body=JSON.stringify(op.d);if(body.length>MAX_CHARS)fail("A task is too large to save (try a smaller photo).");
        const row=[id,now].concat(chunks(body));
        let r=pos[id];if(!r){r=++last;pos[id]=r}
        if(s.getMaxColumns()<row.length)s.insertColumnsAfter(s.getMaxColumns(),row.length-s.getMaxColumns());
        const w=Math.max(row.length,s.getLastColumn());while(row.length<w)row.push("");
        if(s.getMaxRows()<r)s.insertRowsAfter(s.getMaxRows(),r-s.getMaxRows());
        s.getRange(r,1,1,w).setValues([row]);
      }else if(op.k==="d"){
        const id=String(op.id||"");if(pos[id]){dels.push(pos[id]);delete pos[id]}
      }else if(op.k==="m"){
        if(!op.d||!Array.isArray(op.d.cats))fail("bad data");
        const body=JSON.stringify(op.d);if(body.length>MAX_CHARS)fail("bad data");
        const m=sheet("Meta"),row=[now].concat(chunks(body));
        if(m.getMaxColumns()<row.length)m.insertColumnsAfter(m.getMaxColumns(),row.length-m.getMaxColumns());
        const w=Math.max(row.length,m.getLastColumn());while(row.length<w)row.push("");
        m.getRange(2,1,1,w).setValues([row]);
      }else fail("bad data");
    });
    dels.sort((a,b)=>b-a).forEach(r=>s.deleteRow(r));
    const rev=String(Number(prev)+1);sp.setProperty("REV",rev);
    return {rev:rev,prev:prev};
  });
}
