/* ===== DCR Desk (Distribution & Collection Register) — server (Google Apps Script) =====
   Staff log in with the SAME name and password as the Diary app; this script asks the Diary API to check them,
   then hands back its own signed token (valid 120 days). No passwords are stored here.
   Sheet tabs: Docs (key | date | rowver | json chunks...), Roster (section | roll | name),
   Staff (name | role | dept), ClassTeachers (section | type ct/as | name).
   The student and staff lists live ONLY in the Sheet — never in the public page.
*/
const DIARY_API="https://script.google.com/macros/s/AKfycbyvWTDOKOQ8F0vD-oy9vchmq04GdhfZfgtpomgWg73rIa13gmkrFkpZsvQl9ISZKrSFQw/exec";
const TOKEN_DAYS=120, CHUNK=40000, COLS={dcr_rounds:1,dcr_ledger:1,dcr_config:1}, ID_RE=/^[A-Za-z0-9_\-]{1,80}$/;

function SS(){
  const sp=PropertiesService.getScriptProperties();let id=sp.getProperty("SSID");
  if(id)return SpreadsheetApp.openById(id);
  const ss=SpreadsheetApp.create("DCR Desk Data");sp.setProperty("SSID",ss.getId());return ss;
}
function setupDcr(){
  const ss=SS();
  const mk=(n,h)=>{if(!ss.getSheetByName(n))ss.insertSheet(n).appendRow(h)};
  mk("Docs",["key","date","rowver","json"]);mk("Roster",["section","roll","name"]);mk("Staff",["name","role","dept"]);mk("ClassTeachers",["section","type","name"]);
  const sp=PropertiesService.getScriptProperties();
  if(!sp.getProperty("SECRET"))sp.setProperty("SECRET",Utilities.getUuid()+Utilities.getUuid());
  if(!sp.getProperty("VER"))sp.setProperty("VER","1");
}
function out(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function doGet(){return ContentService.createTextOutput("DCR Desk API is running.")}
function b64(s){return Utilities.base64EncodeWebSafe(s)}
function sign(body){return b64(Utilities.computeHmacSha256Signature(body,PropertiesService.getScriptProperties().getProperty("SECRET")))}
function makeToken(name){const body=name+"|"+(Date.now()+TOKEN_DAYS*864e5);return b64(body)+"."+sign(body)}
function readToken(t){
  const p=String(t||"").split(".");if(p.length!==2)return null;
  let body;try{body=Utilities.newBlob(Utilities.base64DecodeWebSafe(p[0])).getDataAsString()}catch(e){return null}
  if(sign(body)!==p[1])return null;
  const q=body.split("|");if(Number(q[1])<Date.now())return null;
  return q[0];
}
function login(name,pw){
  name=String(name||"").trim().slice(0,60);
  if(!name||!pw)throw new Error("Type your name and password.");
  const r=UrlFetchApp.fetch(DIARY_API,{method:"post",contentType:"text/plain;charset=utf-8",payload:JSON.stringify({fn:"login",args:[name,String(pw)]}),muteHttpExceptions:true,followRedirects:true});
  let j;try{j=JSON.parse(r.getContentText())}catch(e){throw new Error("The Diary login could not be reached. Try again.")}
  if(!j||j.ok===false||j.error){const m=String((j&&j.error)||"");throw new Error(m||"Wrong name or password.")}
  return{token:makeToken(name),name:name};
}
function sheet(n){return SS().getSheetByName(n)}
function findRow(sh,key){
  if(sh.getLastRow()<2)return 0;
  const f=sh.getRange(2,1,sh.getLastRow()-1,1).createTextFinder(key).matchEntireCell(true).findNext();
  return f?f.getRow():0;
}
function bump(){const sp=PropertiesService.getScriptProperties();const v=Number(sp.getProperty("VER")||1)+1;sp.setProperty("VER",String(v));return v}
function okKey(col,id){return COLS[col]&&ID_RE.test(String(id))}

function doPost(e){
  try{
    const req=JSON.parse(e.postData.contents), a=req.args||[];
    if(req.fn==="login")return out({ok:true,data:login(a[0],a[1])});
    const who=readToken(req.code);
    if(!who)return out({ok:false,auth:true,error:"Please log in again."});
    let data=null;
    switch(req.fn){
      case "ping":data=true;break;
      case "directory":data=directory(who);break;
      case "sync":data=sync(a[0],a[1]);break;
      case "get":data=getDoc(a[0],a[1]);break;
      case "getv":data=getDocV(a[0],a[1]);break;
      case "setv":data=setDoc(a[0],a[1],a[2],who,a[3]);break;
      case "log":data=logErr(who,a);break;
      case "nightly":{const st=rows("Staff",3).find(r=>String(r[0]).toLowerCase()===String(who).toLowerCase());if(!st||!/Director|Chairperson|Dean|Operational Manager/i.test(String(st[1])))throw new Error("Only the Director or management can run this.");data=nightly();break;}
      case "set":data=setDoc(a[0],a[1],a[2],who);break;
      case "del":data=delDoc(a[0],a[1],who);break;
      default:throw new Error("unknown call");
    }
    return out({ok:true,data:data});
  }catch(err){
    const m=String(err.message||err);
    return out({ok:false,error:m,auth:/password|name|login|approv/i.test(m)});
  }
}
function rows(n,cols){const sh=sheet(n);const k=sh.getLastRow()-1;return k<1?[]:sh.getRange(2,1,k,cols).getValues()}
function directory(who){
  const stu={};rows("Roster",3).forEach(r=>{const k=String(r[0]).trim();if(!k||!r[2])return;(stu[k]=stu[k]||[]).push([Number(r[1]),String(r[2])])});
  Object.keys(stu).forEach(k=>stu[k].sort((x,y)=>x[0]-y[0]));
  const staff=rows("Staff",3).filter(r=>r[0]).map(r=>[String(r[0]),String(r[1]||""),String(r[2]||"")]);
  const ct={};rows("ClassTeachers",3).forEach(r=>{const k=String(r[0]).trim();if(!k||!r[2])return;const o=ct[k]=ct[k]||{ct:[],as:[]};(String(r[1])==="as"?o.as:o.ct).push(String(r[2]))});
  const low=who.toLowerCase();const me=staff.find(s=>s[0].toLowerCase()===low)||staff.find(s=>s[0].toLowerCase().indexOf(low)===0);
  return{stu:stu,staff:staff,ct:ct,me:{name:me?me[0]:who,role:me?me[1]:""}};
}
function readDoc(sh,r){
  const w=sh.getLastColumn();if(w<4)return null;
  const parts=sh.getRange(r,4,1,w-3).getValues()[0].join("");
  try{return JSON.parse(parts)}catch(e){return null}
}
/* rows changed since version ver; rounds older than cutoff are skipped on a first load. Deleted docs come back as null. */
function sync(ver,cutoff){
  ver=Number(ver)||0;const cur=Number(PropertiesService.getScriptProperties().getProperty("VER")||1);
  if(ver===cur)return{same:true};
  const sh=sheet("Docs"), n=sh.getLastRow()-1, res={ver:cur,rows:{}};
  if(n<1)return res;
  res.now=Date.now();
  const w=sh.getLastColumn(), all=sh.getRange(2,1,n,Math.max(4,w)).getValues();   // one read for the whole sheet (was one read per row)
  all.forEach(h=>{
    const key=String(h[0]);if(!key||Number(h[2])<=ver)return;
    if(ver===0&&key.indexOf("dcr_rounds/")===0&&cutoff&&String(h[1])&&String(h[1])<String(cutoff))return;
    try{res.rows[key]=JSON.parse(h.slice(3).join(""))}catch(e){res.rows[key]=null}
  });
  return res;
}
function getDoc(col,id){
  if(!okKey(col,id))throw new Error("bad key");
  const sh=sheet("Docs"), r=findRow(sh,col+"/"+id);return r?readDoc(sh,r):null;
}
function getDocV(col,id){
  if(!okKey(col,id))throw new Error("bad key");
  const sh=sheet("Docs"), r=findRow(sh,col+"/"+id);if(!r)return{doc:null,v:0};
  return{doc:readDoc(sh,r),v:Number(sh.getRange(r,3).getValue())||0};
}
function logErr(who,a){
  const ss=SS();let sh=ss.getSheetByName("ErrorLog");if(!sh){sh=ss.insertSheet("ErrorLog");sh.appendRow(["time","user","message","screen","device"])}
  if(sh.getLastRow()>5000)sh.deleteRows(2,1000);
  sh.appendRow([new Date(),who,String(a[0]||"").slice(0,300),String(a[1]||"").slice(0,100),String(a[2]||"").slice(0,150)]);return true;
}
function setDoc(col,id,obj,who,expect){
  if(!okKey(col,id))throw new Error("bad key");
  if(obj===null||typeof obj!=="object"||Array.isArray(obj))throw new Error("bad data");
  const j=JSON.stringify(obj);if(j.length>CHUNK*20)throw new Error("too large");
  const chunks=[];for(let i=0;i<j.length;i+=CHUNK)chunks.push(j.slice(i,i+CHUNK));
  const lock=LockService.getScriptLock();lock.waitLock(25000);
  try{
    const sh=sheet("Docs"), key=col+"/"+id;let r=findRow(sh,key);
    if(expect!==undefined&&expect!==null){const cur=r?Number(sh.getRange(r,3).getValue())||0:0;if(cur!==Number(expect))throw new Error("conflict: changed by someone else");}
    const v=bump();
    const need=3+chunks.length;if(sh.getMaxColumns()<need)sh.insertColumnsAfter(sh.getMaxColumns(),need-sh.getMaxColumns());
    if(!r){r=sh.getLastRow()+1}else sh.getRange(r,4,1,Math.max(1,sh.getMaxColumns()-3)).clearContent();
    sh.getRange(r,1,1,3).setValues([[key,String(obj.date||""),v]]);
    sh.getRange(r,4,1,chunks.length).setValues([chunks]);
  }finally{lock.releaseLock()}
  return true;
}
function delDoc(col,id,who){
  if(!okKey(col,id))throw new Error("bad key");
  const lock=LockService.getScriptLock();lock.waitLock(25000);
  try{
    const sh=sheet("Docs"), r=findRow(sh,col+"/"+id);if(!r)return true;
    sh.getRange(r,4,1,Math.max(1,sh.getMaxColumns()-3)).clearContent();
    sh.getRange(r,2,1,2).setValues([["",bump()]]);sh.getRange(r,4).setValue("null");
  }finally{lock.releaseLock()}
  return true;
}

/* ===== Nightly backup + master inventory (run installNightly() once from the editor) ===== */
const INV_ID="1IIDHwkShDdkqcW4kX_QFELBN__UcERtdUw-wyZG1jTM";   // "FIS DCR Inventory" sheet; share it with this script's Google account as Editor
const KEEP_BACKUPS=45;
const ADD_STU={"C1-A":["Prayag Sonawat"],"C7-A":["Dhairya Singh Rathore"],"PG-B":["Agastya Bhura","Arshi Modi","Ira Talania","Jaishvi Modi","Khushaal Lohiya","Mayur Purohit","Medhavi Chauhan","Samaay Chandak"]};
const LEFT_STU=[["C4-A","Arush Mishra"],["C6-A","Medhansh Dev"],["C6-B","Dewanshu"],["C7-C","Jayni Gurjar"],["C9-B","Kunal"],["C1-B","Prayag Sonawat"]];
function installNightly(){
  ScriptApp.getProjectTriggers().forEach(t=>{if(t.getHandlerFunction()==="nightly")ScriptApp.deleteTrigger(t)});
  ScriptApp.newTrigger("nightly").timeBased().everyDays(1).atHour(1).inTimezone("Asia/Kolkata").create();
  nightly();
}
function nightly(){const a=backupNow();const b=updateInventory();return{backup:a,inventory:b}}
function bkFolder(){const it=DriveApp.getFoldersByName("DCR Nightly Backups");return it.hasNext()?it.next():DriveApp.createFolder("DCR Nightly Backups")}
function backupNow(){
  const f=bkFolder(),name="DCR backup "+Utilities.formatDate(new Date(),"Asia/Kolkata","yyyy-MM-dd HH-mm");
  DriveApp.getFileById(SS().getId()).makeCopy(name,f);
  const L=[];const it=f.getFiles();while(it.hasNext()){const x=it.next();if(/^DCR backup /.test(x.getName()))L.push(x)}
  L.sort((a,b)=>b.getDateCreated()-a.getDateCreated()).slice(KEEP_BACKUPS).forEach(x=>x.setTrashed(true));
  return name;
}
function nk_(s){return String(s||"").toLowerCase().replace(/[^a-z0-9]/g,"")}
function ik_(t,n){let k=nk_(n);const M={sst:"socialscience",gk:"gk",fl:"foreignlanguage",forgeinlanguage:"foreignlanguage",englishgrammar:"english2",hindigrammar:"hindi2",testi:"test1",testii:"test2",informaticspractices:"ip"};k=M[k]||k;return t+"|"+k}
function invLoad_(){
  const sh=sheet("Docs"),n=sh.getLastRow()-1,R={},Lg={},C={};if(n<1)return{R,Lg,C};
  sh.getRange(2,1,n,Math.max(4,sh.getLastColumn())).getValues().forEach(h=>{const k=String(h[0]);let v=null;try{v=JSON.parse(h.slice(3).join(""))}catch(e){}if(!v)return;
    if(k.indexOf("dcr_rounds/")===0)R[k.slice(11)]=v;else if(k.indexOf("dcr_ledger/")===0)Lg[k.slice(11)]=v;else if(k.indexOf("dcr_config/")===0)C[k.slice(11)]=v});
  return{R,Lg,C};
}
function updateInventory(){
  let inv;try{inv=SpreadsheetApp.openById(INV_ID)}catch(e){const it=DriveApp.getFilesByName("FIS DCR Inventory (live)");inv=it.hasNext()?SpreadsheetApp.open(it.next()):SpreadsheetApp.create("FIS DCR Inventory (live)")}
  const D=invLoad_(),stu={};
  rows("Roster",3).forEach(r=>{const k=String(r[0]).trim();if(k&&r[2])(stu[k]=stu[k]||[]).push([Number(r[1]),String(r[2])])});
  Object.keys(ADD_STU).forEach(k=>{const L=stu[k]=stu[k]||[];ADD_STU[k].forEach(n=>{if(!L.some(x=>nk_(x[1])===nk_(n)))L.push([L.reduce((m,x)=>Math.max(m,x[0]),0)+1,n])})});
  const left={};LEFT_STU.forEach(([k,n])=>left[k+"|"+nk_(n)]=1);
  const held={};
  const add=(sid,t,n)=>{if(!sid||!/^[BNA]$/.test(t))return;(held[sid]=held[sid]||{})[ik_(t,n)]=t+" · "+n};
  Object.keys(D.Lg).forEach(lk=>{const E=(D.Lg[lk]||{}).entries||{};Object.keys(E).forEach(ek=>{const e=E[ek];if(e.st==="open"&&["RETURN","IC","LEAVE","RETAIN"].indexOf(e.k)>-1)add(e.s,e.t,e.in)})});
  const xi=((D.C.main||{}).xi)||{};Object.keys(xi).forEach(k=>{const x=xi[k];if(x.st==="open")add(x.sid,x.t,x.in)});
  const out=[],sum=[["Class","Item","Students","At school (S)","With child (H)","Not applicable (NA)"]];
  for(let c=1;c<=11;c++){
    const ck="C"+c,name="Class "+c;let sh=inv.getSheetByName(name);if(!sh)sh=inv.insertSheet(name);
    const old=sh.getLastRow()>0?sh.getDataRange().getValues():[["Section","Roll","Student","With child"]];
    let head=old[0].map(String);if(head.length<4)head=["Section","Roll","Student","With child"];
    const na={};old.slice(1).forEach(r=>{for(let j=4;j<head.length;j++)if(String(r[j])==="NA")na[r[0]+"|"+r[1]+"|"+head[j]]=1});
    const colKey=head.map((h,j)=>j<4?"":ik_(h.split(" · ")[0],h.split(" · ").slice(1).join(" · ")));
    const secs=Object.keys(stu).filter(k=>k.indexOf(ck+"-")===0).sort();
    secs.forEach(k=>stu[k].forEach(([roll])=>{const H=held[k+"-"+roll]||{};Object.keys(H).forEach(ik=>{if(colKey.indexOf(ik)<0){head.push(H[ik]);colKey.push(ik)}})}));
    const grid=[head];
    secs.forEach(k=>stu[k].slice().sort((a,b)=>a[0]-b[0]).forEach(([roll,nm])=>{if(left[k+"|"+nk_(nm)])return;const sec=k.split("-")[1],H=held[k+"-"+roll]||{},row=[sec,roll,nm,0];let n=0;
      for(let j=4;j<head.length;j++){const mathsB=colKey[j]==="B|maths"&&c>=3;const v=(H[colKey[j]]||mathsB)?"H":na[sec+"|"+roll+"|"+head[j]]?"NA":(head[j].indexOf("A · ")===0?"":"S");if(v==="H")n++;row.push(v)}row[3]=n;grid.push(row)}));
    sh.clearContents();sh.getRange(1,1,grid.length,head.length).setValues(grid);sh.setFrozenRows(1);
    for(let j=4;j<head.length;j++){let s=0,h=0,a=0;grid.slice(1).forEach(r=>{r[j]==="S"?s++:r[j]==="H"?h++:r[j]==="NA"&&a++});sum.push([name,head[j],grid.length-1,s,h,a])}
    out.push(name+": "+(grid.length-1));
  }
  let sm=inv.getSheetByName("Summary");if(!sm)sm=inv.insertSheet("Summary",0);sm.clearContents();sm.getRange(1,1,sum.length,6).setValues(sum);sm.setFrozenRows(1);
  const rm=inv.getSheetByName("Read me");if(rm)rm.getRange("A20:B20").setValues([["Last updated",Utilities.formatDate(new Date(),"Asia/Kolkata","d MMM yyyy, h:mm a")+" (automatic, every night)"]]);
  return out.join(" · ");
}
