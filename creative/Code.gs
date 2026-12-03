/* ===== FIS Creative Desk — server (Google Apps Script) =====
   Staff sign in with the SAME name and password as the Diary app (checked against the Diary API, nothing stored here).
   Everyone who signs in can VIEW. Only the Diary admin (Director) and the names in EDITORS can change anything.
   All data lives in one sheet tab "Docs": one row per record (path like "events/pl01", its JSON, a change stamp, a deleted flag).
   The page asks for "everything changed since stamp N" every few seconds, so all phones stay in step.
*/
const DIARY_API="https://script.google.com/macros/s/AKfycbyvWTDOKOQ8F0vD-oy9vchmq04GdhfZfgtpomgWg73rIa13gmkrFkpZsvQl9ISZKrSFQw/exec";
const TOKEN_DAYS=120, MAX_JSON=45000, MAX_OPS=60;
/* people who may edit besides the Director — type each name exactly as it appears in the Diary, e.g. ["Rahul Yadav","Name 2"] */
const EDITORS=["Prashant","Mukul Parihar","Vishali","Rahul Yadav","Neha Setia","Nahida","Harsh Yadav"];

function setupCreative(){
  const ss=SpreadsheetApp.getActive();
  if(!ss.getSheetByName("Docs"))ss.insertSheet("Docs").appendRow(["path","json","ts","del"]);
  const sp=PropertiesService.getScriptProperties();
  if(!sp.getProperty("SECRET"))sp.setProperty("SECRET",Utilities.getUuid()+Utilities.getUuid());
}
function out(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function doGet(){return ContentService.createTextOutput("Creative Desk API is running.")}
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
function canEdit(me){const k=key(me.name),f=k.split(/\s+/)[0];return me.role==="admin"||EDITORS.some(n=>{const e=key(n);return e===k||(e.indexOf(" ")<0&&e===f)})}
function lock(fn){const l=LockService.getScriptLock();l.waitLock(25000);try{return fn()}finally{l.releaseLock()}}
function sh(){return SpreadsheetApp.getActive().getSheetByName("Docs")}
function rows(){const s=sh(),n=s.getLastRow();return n<2?[]:s.getRange(2,1,n-1,4).getValues()}

function doPost(e){
  try{
    const req=JSON.parse(e.postData.contents), a=req.args||[];
    if(req.fn==="login")return out({ok:true,data:login(a[0],a[1])});
    const me=readToken(req.code);
    if(!me)return out({ok:false,auth:true,error:"Please log in again."});
    let data=null;
    switch(req.fn){
      case "pull":data=pull(me,a[0]);break;
      case "write":data=write(me,a[0]);break;
      default:fail("unknown call");
    }
    return out({ok:true,data:data});
  }catch(err){
    const m=String(err.message||err);
    return out({ok:false,error:m,auth:/log in again/i.test(m)});
  }
}
/* everything changed after stamp `since` (0 = everything). `empty` is true only on a brand-new sheet, so the page can load the starting data. */
function pull(me,since){
  since=Number(since)||0;
  const rs=rows(), docs=[];
  rs.forEach(r=>{
    const ts=Number(r[2])||0;if(ts<=since)return;
    const del=String(r[3])==="1";let data=null;
    if(!del){try{data=JSON.parse(r[1])}catch(e){return}}
    docs.push({path:String(r[0]),data:data,del:del,ts:ts});
  });
  return {me:{name:me.name,edit:canEdit(me)},docs:docs,empty:rs.length===0};
}
/* ops: [{op:"set"|"update"|"delete", path:"collection/id", data:{...}}] — all or nothing */
function write(me,ops){
  if(!canEdit(me))fail("Only the Director or an editor can change this.");
  if(!Array.isArray(ops)||!ops.length)fail("bad data");
  if(ops.length>MAX_OPS)fail("too many changes at once");
  return lock(()=>{
    const s=sh(), rs=rows(), idx={};
    rs.forEach((r,i)=>idx[String(r[0])]=i);
    const sp=PropertiesService.getScriptProperties();
    const ts=Math.max(Date.now(),(Number(sp.getProperty("LASTTS"))||0)+1);
    const touched={}, fresh=[];
    ops.forEach(o=>{
      const p=String(o.path||"");
      if(!/^[A-Za-z0-9_]+\/[^\/]{1,120}$/.test(p))fail("bad path");
      let i=idx[p];
      if(o.op==="delete"){
        if(i!==undefined){rs[i]=[p,"",ts,"1"];touched[i]=1}
        return;
      }
      if(o.op!=="set"&&o.op!=="update")fail("bad op");
      let data=o.data;if(!data||typeof data!=="object"||Array.isArray(data))fail("bad data");
      if(o.op==="update"&&i!==undefined&&String(rs[i][3])!=="1"){
        let cur={};try{cur=JSON.parse(rs[i][1])}catch(e){}
        data=Object.assign(cur,data);
      }
      const js=JSON.stringify(data);
      if(js.length>MAX_JSON)fail("a record is too large to save");
      if(i!==undefined){rs[i]=[p,js,ts,""];touched[i]=1}
      else{idx[p]=rs.length;rs.push([p,js,ts,""]);fresh.push(rs.length-1)}
    });
    Object.keys(touched).forEach(i=>s.getRange(Number(i)+2,1,1,4).setValues([rs[i]]));
    if(fresh.length){const first=fresh[0]+2;s.getRange(first,1,fresh.length,4).setValues(fresh.map(i=>rs[i]))}
    sp.setProperty("LASTTS",String(ts));
    return {ts:ts};
  });
}
