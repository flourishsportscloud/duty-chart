/* ===== Diary Report — server logic (runs inside Google Apps Script) =====
   Rules are enforced here, on Google's side, not in the browser:
   - passwords are stored only as salted hashes in the Users sheet
   - Class Managers (cm) mark diaries; Class incharges (pl) log actions; Admin does everything and sends SMS
   - the first admin is approved automatically; every other login needs one approval from an admin
   - action and SMS times are stamped by the server, so nobody can back-date them
*/
const ROLES=["cm","cmh","tp","tpp","ts","teacher","coach","manager","coord","pm","pl","admin"];
function roleHasClass_(role,cls){return role==="tpp"?false:(role==="tp"||role==="pm")?cls<=5:role==="ts"?cls>=6:true}
const CATS=["rem","def","nb","eng","sig","beh","tv","study","play"];
const TOKEN_DAYS=120;
const WINDOW_DAYS=35;       // state() sends this many days back from the date being viewed
const BACKDATE_DAYS=30;     // marks can be entered or corrected up to 30 days back
const TZ="Asia/Kolkata";

function fail(m){throw new Error(m)}
function str(v,max){return String(v==null?"":v).trim().slice(0,max)}
function isoDate(v){return /^\d{4}-\d\d-\d\d$/.test(String(v||""))}
function addDays(iso,n){const d=new Date(iso+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}

function hashPw(H,salt,pw){let h=salt+"|"+pw;for(let i=0;i<500;i++)h=H.sha(h+"|"+salt);return h}
function makeToken(H,secret,u,now){const exp=now+TOKEN_DAYS*864e5;const body=u.name+"|"+exp+"|"+u.ver;return H.b64(body)+"."+H.hmac(body,secret)}
function readToken(H,secret,DB,token,now){
  if(!token)return null;
  const [b,sig]=String(token).split(".");if(!b||!sig)return null;
  let body;try{body=H.unb64(b)}catch(e){return null}
  if(H.hmac(body,secret)!==sig)return null;
  const [name,exp,ver]=body.split("|");
  if(Number(exp)<now)return null;
  const u=DB.Users.find(x=>x.name===name);
  if(!u||u.status!=="active"||String(u.ver)!==ver)return null;
  return u;
}
function needUser(ctx,token){const u=readToken(ctx.H,ctx.secret,ctx.DB,token,ctx.now);if(!u)fail("Please log in again.");return u}
function needAdmin(ctx,token){const u=needUser(ctx,token);if(u.role!=="admin")fail("Only the admin can do this.");return u}
function needMarker(ctx,token){return needUser(ctx,token)}   // every role can mark; classes are checked in saveMarks
function needPL(ctx,token){const u=needUser(ctx,token);if(u.role!=="pl"&&u.role!=="pm"&&u.role!=="admin")fail("Only a PL, PM or the admin can log an action.");return u}

function cleanMark(x,me){
  if(!x||typeof x!=="object")return null;
  const o={};
  // a: 2 present / 1 absent · d: 2 OK / 1 defaulter · e,s,b,v,y,p: 1 good / 2 bad
  ["a","d","e","s","b","v","y","p"].forEach(f=>{const v=Number(x[f]);if(v===1||v===2||(f==="a"&&v===3))o[f]=v});   // a: 3 = diary not brought
  if(typeof x.r==="string"&&x.r.trim())o.r=x.r.trim().slice(0,500);
  if(!Object.keys(o).length)return null;
  if(x.t&&typeof x.t==="object"){
    const t={};["a","d","e","s","b","v","y","p","r"].forEach(f=>{const v=Number(x.t[f]);if(v>0&&isFinite(v)&&o[f])t[f]=v});
    if(Object.keys(t).length)o.t=t;
  }
  return o;
}

function publicState(ctx,me,to,have,since){
  const today=ctx.today;
  if(!me)return {today,now:ctx.now,me:null,users:[],docs:{},acts:{},sms:{},roster:null,rosterVer:""};
  since=/^\d{4}-\d\d-\d\dT/.test(String(since||""))?String(since):"";   // ISO time: send only rows changed after it
  to=isoDate(to)&&to<=today?to:today;
  const from=addDays(to,-WINDOW_DAYS),docs={},acts={},sms={};
  readAll_("Marks").forEach(r=>{
    if(r.date<from||r.date>to)return;
    if(since&&r.updated<since)return;
    let m={};try{m=JSON.parse(r.json)}catch(e){}
    docs[r.id]={date:r.date,cls:Number(r.cls),m};
  });
  readAll_("Actions").forEach(r=>{
    if(r.date<from||r.date>to)return;
    if(since&&r.updated<since)return;
    let log=[];try{log=JSON.parse(r.json)}catch(e){}
    acts[r.id]={date:r.date,cls:Number(r.cls),sec:r.sec,name:r.name,log};
  });
  const smsFrom=addDays(to,-90);
  readAll_("Sms").forEach(r=>{
    let v={};try{v=JSON.parse(r.json)}catch(e){}
    if(v.sentOn&&v.sentOn>=smsFrom)sms[r.id]=v;
  });
  // class lists live in the sheet, never in the public page; sent only when they changed
  let rosterVer="",roster={};
  readAll_("Roster").forEach(r=>{
    if(r.updated>rosterVer)rosterVer=r.updated;
    try{roster[r.id]=JSON.parse(r.json)}catch(e){}
  });
  return {
    today,now:ctx.now,caps:{patch:1,delta:1},delta:!!since,me:{name:me.name,role:me.role},rosterVer,roster:have===rosterVer?null:roster,
    users:me.role==="admin"?ctx.DB.Users.map(u=>({name:u.name,role:u.role,status:u.status,requestedAt:u.requestedAt||"",approvedAt:u.approvedAt||""})):[],
    docs,acts,sms
  };
}

/* Announcements app: these Diary logins get its admin without the Duty Chart PIN */
const ANN_ADMINS=["rahul yadav","vaishali","shubhangi"];   // full name, or first name (matches "Vaishali …")
const API={
  annAdmin(ctx,token){
    const me=needUser(ctx,token),n=String(me.name).trim().toLowerCase().replace(/\s+/g," ");
    if(!ANN_ADMINS.some(a=>n===a||(a.indexOf(" ")<0&&n.split(" ")[0]===a)))fail("Announcements admin is not open for "+me.name+".");
    const k=PropertiesService.getScriptProperties().getProperty("ANN_ADMIN_KEY");if(!k)fail("Announcements admin is not set up yet.");
    return {key:k,name:me.name};
  },
  // ---- student records for Teacher Preparation & Checking (certificates, library, awards) ----
  scaps(ctx){return {students:1}},
  sroster(ctx,token){needUser(ctx,token);return sRoster_()},
  spull(ctx,token,since){needUser(ctx,token);since=Number(since)||0;const rev=sRev_();if(since>=rev)return {rev:rev,docs:[]};return {rev:rev,docs:sRead_((p,r)=>r>since)}},
  sop(ctx,token,path,op,payload){
    const me=needUser(ctx,token),who=me.name,now=ctx.now;path=String(path||"");if(!S_PATH.test(path))fail("Bad record.");
    const cur=(sRead_(p=>p===path)[0]||{}).j||{};let items=Array.isArray(cur.items)?cur.items:[];
    if(op==="put"){if(path.indexOf("s/cfg/")!==0||!payload||typeof payload!=="object"||Array.isArray(payload))fail("Bad record.");const o=payload;o.by=who;o.at=now;return {rev:sWrite_(path,o,who),j:o}}
    if(path.indexOf("s/cfg/")===0)fail("Bad record.");
    const stamp=e=>{e=sClean_(e);if(!/^[a-z0-9]{6,16}$/.test(String(e.id||"")))fail("Bad record.");return e};
    if(op==="add"||op==="addm"){(op==="add"?[payload]:(Array.isArray(payload)?payload.slice(0,60):[])).forEach(e=>{e=stamp(e);if(items.some(x=>x.id===e.id))return;e.by=who;e.at=now;items.push(e)})}
    else if(op==="upd"){const e=stamp(payload),x=items.filter(y=>y.id===e.id)[0];if(!x)fail("This entry is no longer there. Refresh and try again.");Object.keys(e).forEach(k=>{if(k!=="id"&&k!=="by"&&k!=="at")x[k]=e[k]});x.uby=who;x.uat=now}
    else if(op==="del"){const id=String((payload||{}).id||"");items=items.filter(x=>x.id!==id)}
    else fail("Bad request.");
    const o={items:items};const rev=sWrite_(path,o,who);ctx.log(who,"student record "+op,path,"");return {rev:rev,j:o};
  },
  state(ctx,token,to,have,since){return publicState(ctx,readToken(ctx.H,ctx.secret,ctx.DB,token,ctx.now),to,have,since)},

  // first-time setup: the person types their name, picks a role and sets their own password
  setup(ctx,name,pw,wantRole){
    const DB=ctx.DB;name=str(name,40);pw=String(pw||"");
    if(!name)fail("Type your name.");
    if(pw.length<6)fail("Password must be at least 6 characters.");
    const role=ROLES.includes(wantRole)?wantRole:"cm";
    const existing=DB.Users.find(x=>x.name.toLowerCase()===name.toLowerCase());
    if(existing&&existing.status==="active")fail(name+" already has a login. Use Log in, or ask the admin to reset the password.");
    if(existing&&existing.status==="left")fail("This login is closed. Please contact the office.");
    const noAdmin=!DB.Users.some(u=>u.role==="admin"&&u.status==="active");
    const wasReset=!!existing&&existing.status==="reset";
    const salt=ctx.H.salt();
    const u=existing||{name,ver:1};
    Object.assign(u,{salt,hash:hashPw(ctx.H,salt,pw),requestedAt:new Date(ctx.now).toISOString()});
    if(wasReset){u.status="active";u.ver=Number(u.ver||1)+1}
    else{
      u.role=role;
      if(role==="admin"&&noAdmin){u.status="active";u.approvedAt=u.requestedAt;u.approvedBy="(first admin)"}
      else u.status="pending";
    }
    if(!existing)DB.Users.push(u);
    ctx.dirty.Users=true;
    if(u.status==="active")return {token:makeToken(ctx.H,ctx.secret,u,ctx.now),state:publicState(ctx,u,ctx.today,"")};
    return {pending:true,state:publicState(ctx,null)};
  },

  login(ctx,name,pw){
    const u=ctx.DB.Users.find(x=>x.name.toLowerCase()===str(name,40).toLowerCase());
    if(u&&u.status==="left")fail("This login is closed. Please contact the office.");
    if(u&&u.status==="reset")fail("Your password was reset. Use “First time? Set password” to choose a new one.");
    if(!u||!u.hash)fail("No login for this name yet. Use “First time? Set password”.");
    if(hashPw(ctx.H,u.salt,String(pw||""))!==u.hash)fail("Wrong password.");
    if(u.status!=="active")fail("Your login is waiting for the admin to approve it.");
    return {token:makeToken(ctx.H,ctx.secret,u,ctx.now),state:publicState(ctx,u,ctx.today,"")};
  },

  // marks: only the children that changed are sent: set = {"A-12": mark}, del = ["A-3"]
  saveMarks(ctx,token,date,cls,set,del){
    const me=needMarker(ctx,token);
    if(!isoDate(date)||date>ctx.today)fail("Pick a valid date, not in the future.");
    if(date<addDays(ctx.today,-BACKDATE_DAYS))fail("Marks can be changed only for the last "+BACKDATE_DAYS+" days.");
    cls=Number(cls);if(!(cls>=1&&cls<=11))fail("Unknown class.");
    if(!roleHasClass_(me.role,cls))fail("Class "+cls+" is not in your classes.");
    const id=date+"_"+cls,row=findRow_("Marks",id);
    let m={};if(row){try{m=JSON.parse(row.json)}catch(e){}}
    const F=["a","d","e","s","b","v","y","p","r"],changes=[];
    const show=o=>o?F.filter(f=>o[f]).map(f=>f+":"+(f==="r"?"remark":o[f])).join(" "):"blank";
    Object.keys(set||{}).forEach(k=>{
      if(/^_[A-Z]$/.test(k)){m[k]={k:1,at:ctx.now,u:me.name};changes.push(k.slice(1)+" submitted");return}   // "section submitted", stamped here
      if(!/^[A-Z]-\d{1,3}$/.test(k))fail("Unknown student.");
      const prev=m[k]||null,x=set[k]||{};
      let src=x;
      if(x.__p){   // patch: only the boxes this person changed; every other box keeps its saved value
        src=Object.assign({},prev||{});src.t=Object.assign({},(prev&&prev.t)||{});
        F.forEach(f=>{if(!(f in x))return;const v=x[f];
          if(!v||(f==="r"&&!String(v).trim())){delete src[f];delete src.t[f]}
          else{src[f]=v;const tv=Number(x.t&&x.t[f]);src.t[f]=tv>0?tv:ctx.now}});
      }
      const c=cleanMark(src);
      if(!c){if(prev)changes.push(k+" "+show(prev)+" → blank");delete m[k];return}
      const pu=prev&&prev.u;
      if(prev){const p2=Object.assign({},prev);delete p2.u;c.u=JSON.stringify(p2)===JSON.stringify(c)?pu:me.name}
      else c.u=me.name;
      if(!c.u)delete c.u;
      if(show(prev)!==show(c)||(prev&&prev.r)!==c.r)changes.push(k+" "+show(prev)+" → "+show(c));
      m[k]=c;
    });
    (Array.isArray(del)?del:[]).forEach(k=>{k=String(k);if(m[k])changes.push(k+" "+show(m[k])+" → blank");delete m[k]});
    const json=JSON.stringify(m);
    if(json.length>45000)fail("Too much text in one class. Shorten some remarks.");
    upsert_("Marks",{id,date,cls,json,updated:new Date(ctx.now).toISOString()});
    if(changes.length)ctx.log(me.name,"marks",id,changes.join("; ").slice(0,1500));   // audit: who, when, old → new
    return {ok:true,now:ctx.now};
  },

  // an action on a child's remark or defaulter flag; the time and the name are stamped here
  addLog(ctx,token,date,cls,sec,roll,name,text,cats,by){
    const me=needPL(ctx,token);
    if(!isoDate(date)||date>ctx.today)fail("Pick a valid date.");
    if(date<addDays(ctx.today,-BACKDATE_DAYS))fail("Actions can be logged only for the last "+BACKDATE_DAYS+" days.");
    cls=Number(cls);if(!(cls>=1&&cls<=11))fail("Unknown class.");
    sec=str(sec,2);if(!/^[A-Z]$/.test(sec))fail("Unknown section.");
    roll=Number(roll);if(!(roll>=1&&roll<=99))fail("Unknown student.");
    text=str(text,300);if(!text)fail("Type the action taken.");
    cats=(Array.isArray(cats)?cats:[]).filter(c=>CATS.includes(c));if(!cats.length)fail("Unknown remark type.");
    by=me.role==="admin"&&by==="admin"?"admin":"pl";
    const id=date+"_"+cls+sec+roll,row=findRow_("Actions",id);
    let log=[];if(row){try{log=JSON.parse(row.json)}catch(e){}}
    log.push({a:text,cats,at:ctx.now,by,who:me.name});
    if(log.length>60)log=log.slice(-60);
    upsert_("Actions",{id,date,cls,sec,name:str(name,60),json:JSON.stringify(log),updated:new Date(ctx.now).toISOString()});
    ctx.log(me.name,"action",id,by+" · "+text.slice(0,60));
    return {log};
  },

  // PL / FO workflow on a remark or defaulter item: noted, one-word action, remarks (edit/delete), follow-ups
  remarkOp(ctx,token,date,cls,sec,roll,name,op){
    const me=needPL(ctx,token);
    if(!isoDate(date)||date>ctx.today)fail("Pick a valid date.");
    if(date<addDays(ctx.today,-BACKDATE_DAYS))fail("Only the last "+BACKDATE_DAYS+" days can be updated.");
    cls=Number(cls);if(!(cls>=1&&cls<=11))fail("Unknown class.");
    sec=str(sec,2);if(!/^[A-Z]$/.test(sec))fail("Unknown section.");
    roll=Number(roll);if(!(roll>=1&&roll<=99))fail("Unknown student.");
    op=op&&typeof op==="object"?op:{};
    const t=str(op.t,8),by=me.role==="admin"?"admin":"pl";
    const id=date+"_"+cls+sec+roll,row=findRow_("Actions",id);
    let log=[];if(row){try{log=JSON.parse(row.json)}catch(e){}}
    const cats=(Array.isArray(op.cats)?op.cats:[]).filter(c=>CATS.includes(c));
    const find=eid=>{const e=log.find(x=>x.id===str(eid,24));if(!e)fail("That entry is no longer there. Refresh and try again.");return e};
    const mayEdit=e=>{if(e.who!==me.name&&me.role!=="admin")fail("Only the person who wrote it (or FO) can change it.")};
    const nid=ctx.now.toString(36)+Math.floor(Math.random()*1296).toString(36);
    const cid=/^[\w-]{6,24}$/.test(String(op.cid||""))?String(op.cid):"";
    if(cid&&log.some(x=>x.cid===cid))return {log,dup:true};   // the same tap arrived twice (retry after a lost reply)
    let msg="";
    if(t==="ack"){log.push({id:nid,t,a:"Noted",cats,at:ctx.now,by,who:me.name,cid:cid||undefined});msg="noted"}
    else if(t==="act"){const w=str(op.a,30);if(!w)fail("Pick an action.");log.push({id:nid,t,a:w,cats,at:ctx.now,by,who:me.name,cid:cid||undefined});msg="action "+w}
    else if(t==="note"){const a=str(op.a,400);if(!a)fail("Type the remark.");log.push({id:nid,t,a,cats,at:ctx.now,by,who:me.name,cid:cid||undefined});msg="remark "+a.slice(0,50)}
    else if(t==="fu"){const due=Number(op.due);if(!(due>ctx.now-36e5&&due<ctx.now+60*864e5))fail("Pick a follow-up time in the next 60 days.");
      log.push({id:nid,t,a:str(op.a,200),due,cats,at:ctx.now,by,who:me.name,cid:cid||undefined});msg="follow-up "+new Date(due).toISOString()}
    else if(t==="edit"){const e=find(op.id);if(e.t!=="note")fail("Only remarks can be edited.");mayEdit(e);const a=str(op.a,400);if(!a)fail("Type the remark.");e.a=a;e.ed=ctx.now;e.edw=me.name;msg="edit remark"}
    else if(t==="del"){const e=find(op.id);mayEdit(e);e.x=ctx.now;e.xw=me.name;msg="delete "+(e.t||"entry")}
    else if(t==="done"){const e=find(op.id);if(e.t!=="fu")fail("Not a follow-up.");e.done=ctx.now;e.dw=me.name;if(op.a)e.dn=str(op.a,200);msg="follow-up done"}
    else if(t==="undo"){const e=find(op.id);if(e.t!=="fu")fail("Not a follow-up.");delete e.done;delete e.dw;delete e.dn;msg="follow-up reopened"}
    else fail("Unknown action.");
    if(log.length>150)log=log.slice(-150);
    upsert_("Actions",{id,date,cls,sec,name:str(name,60)||(row&&row.name)||"",json:JSON.stringify(log),updated:new Date(ctx.now).toISOString()});
    ctx.log(me.name,"remark "+t,id,msg);
    return {log};
  },

  // admin: SMS sent / undone for a child and category
  markSms(ctx,token,id,sent,info){
    const me=needAdmin(ctx,token);
    id=str(id,20);if(!/^\d{1,2}[A-Z]\d{1,3}_(def|nb|eng|sig|beh|tv|study|play)$/.test(id))fail("Unknown SMS item.");
    if(!sent){deleteRow_("Sms",id);ctx.log(me.name,"sms undone",id,"");return {}}
    info=info||{};
    const sentOn=isoDate(info.sentOn)&&info.sentOn<=ctx.today?info.sentOn:ctx.today;
    const rec={cls:Number(info.cls)||0,sec:str(info.sec,2),name:str(info.name,60),cat:str(info.cat,8),sentOn,sentAt:ctx.now,remark:str(info.remark,200),by:me.name};
    upsert_("Sms",{id,json:JSON.stringify(rec),updated:new Date(ctx.now).toISOString()});
    ctx.log(me.name,"sms sent",id,rec.remark);
    return rec;
  },

  // admin: replace the class lists. roster = {"1":{"A":["Name",...],"B":[...]}, ...}; only the classes sent are replaced
  saveRoster(ctx,token,roster){
    const me=needAdmin(ctx,token);
    if(!roster||typeof roster!=="object")fail("No class lists received.");
    let n=0;
    Object.keys(roster).forEach(c=>{
      const cls=Number(c);if(!(cls>=1&&cls<=11))fail("Unknown class: "+c);
      const secs={};
      Object.keys(roster[c]||{}).sort().forEach(sec=>{
        if(!/^[A-Z]$/.test(sec))fail("Class "+c+": section must be a single letter.");
        const list=(Array.isArray(roster[c][sec])?roster[c][sec]:[]).map(x=>str(x,60)).filter(Boolean);
        if(list.length>90)fail("Class "+c+sec+" has more than 90 students.");
        if(list.length){secs[sec]=list;n+=list.length}
      });
      if(!Object.keys(secs).length)fail("Class "+c+" has no students.");
      const json=JSON.stringify(secs);if(json.length>45000)fail("Class "+c+" list is too long.");
      upsert_("Roster",{id:String(cls),json,updated:new Date(ctx.now).toISOString()});
    });
    ctx.log(me.name,"class lists",Object.keys(roster).join(","),n+" students");
    return publicState(ctx,me,ctx.today,"");
  },

  // admin: move a child to another section (keeps all their marks and actions)
  moveStudent(ctx,token,cls,fromSec,name,toSec){
    const me=needAdmin(ctx,token);
    const msg=moveStudentCore_(cls,fromSec,name,toSec,me.name);
    const st=publicState(ctx,me,ctx.today,"");st.msg=msg;return st;
  },

  approve(ctx,token,name,role){
    const me=needAdmin(ctx,token);const u=ctx.DB.Users.find(x=>x.name===name);if(!u)fail("Request not found.");
    if(u.name===me.name&&role!=="admin")fail("You can't change your own role.");
    u.role=ROLES.includes(role)?role:u.role;
    if(u.status==="pending"){u.status="active";u.approvedAt=new Date(ctx.now).toISOString();u.approvedBy=me.name}
    else u.ver=Number(u.ver||1)+1;   // role change: the person logs in again
    ctx.dirty.Users=true;ctx.log(me.name,"approve login",name,u.role);
    return publicState(ctx,me,ctx.today,"");
  },
  resetUser(ctx,token,name){
    const me=needAdmin(ctx,token);const u=ctx.DB.Users.find(x=>x.name===name);if(!u)fail("Login not found.");
    if(u.name===me.name)fail("You can't reset your own login.");
    u.status="reset";u.hash="";u.salt="";u.ver=Number(u.ver||1)+1;ctx.dirty.Users=true;ctx.log(me.name,"reset login",name,"");
    return publicState(ctx,me,ctx.today,"");
  },
  removeUser(ctx,token,name){
    const me=needAdmin(ctx,token);if(name===me.name)fail("You can't remove your own login.");
    ctx.DB.Users=ctx.DB.Users.filter(x=>x.name!==name);ctx.dirty.Users=true;ctx.log(me.name,"remove login",name,"");
    return publicState(ctx,me,ctx.today,"");
  },
};
function runApi(ctx,fn,args){
  if(!Object.prototype.hasOwnProperty.call(API,fn))fail("Unknown action.");
  return API[fn].apply(null,[ctx].concat(args||[]));
}


/* ===== Google Sheet storage + web app entry point ===== */
// Move one child to another section of the same class. Class lists are kept in name order, so the roll
// numbers in both sections change; every saved mark, action and SMS record of that class is renumbered to match.
function moveStudentCore_(cls,fromSec,name,toSec,who){
  cls=Number(cls);fromSec=String(fromSec||"").toUpperCase();toSec=String(toSec||"").toUpperCase();name=String(name||"").trim();
  if(!(cls>=1&&cls<=11))fail("Unknown class.");
  if(!/^[A-Z]$/.test(fromSec)||!/^[A-Z]$/.test(toSec)||fromSec===toSec)fail("Pick two different sections.");
  const row=findRow_("Roster",String(cls));if(!row)fail("Class "+cls+" list is not loaded.");
  const R=JSON.parse(row.json);const from=R[fromSec]||[],to=R[toSec];
  if(!to)fail("Class "+cls+toSec+" does not exist.");
  const oi=from.findIndex(n=>n.trim().toLowerCase()===name.toLowerCase());if(oi<0)fail(name+" is not in Class "+cls+fromSec+".");
  const nm=from[oi],nf=from.slice(0,oi).concat(from.slice(oi+1));
  const nt=to.concat([nm]).sort((a,b)=>a.localeCompare(b,"en",{sensitivity:"base"}));
  const ni=nt.indexOf(nm);
  // old roll (1-based) -> new {sec,roll}
  const map=(sec,r)=>{
    if(sec===fromSec){if(r===oi+1)return {sec:toSec,roll:ni+1};return {sec,roll:r>oi+1?r-1:r}}
    if(sec===toSec)return {sec,roll:r>ni?r+1:r};
    return {sec,roll:r};
  };
  let marks=0,acts=0,sms=0;
  readAll_("Marks").forEach(r=>{
    if(Number(r.cls)!==cls)return;
    let m={};try{m=JSON.parse(r.json)}catch(e){return}
    const out={};let ch=false;
    Object.keys(m).forEach(k=>{const x=/^([A-Z])-(\d+)$/.exec(k);if(!x){out[k]=m[k];return}
      const t=map(x[1],Number(x[2])),nk=t.sec+"-"+t.roll;if(nk!==k)ch=true;out[nk]=m[k]});
    if(ch){upsert_("Marks",Object.assign({},r,{json:JSON.stringify(out),updated:new Date().toISOString()}));marks++}
  });
  const ar=readAll_("Actions").filter(r=>Number(r.cls)===cls);
  const moves=[];
  ar.forEach(r=>{const x=new RegExp("^(\\d{4}-\\d\\d-\\d\\d)_"+cls+"([A-Z])(\\d+)$").exec(r.id);if(!x)return;
    const t=map(x[2],Number(x[3])),nid=x[1]+"_"+cls+t.sec+t.roll;if(nid!==r.id)moves.push([r.id,Object.assign({},r,{id:nid,sec:t.sec})])});
  moves.forEach(mv=>deleteRow_("Actions",mv[0]));moves.forEach(mv=>{upsert_("Actions",mv[1]);acts++});
  const sm=[];
  readAll_("Sms").forEach(r=>{const x=new RegExp("^"+cls+"([A-Z])(\\d+)_(\\w+)$").exec(r.id);if(!x)return;
    const t=map(x[1],Number(x[2])),nid=cls+t.sec+t.roll+"_"+x[3];if(nid===r.id)return;
    let v={};try{v=JSON.parse(r.json)}catch(e){};v.sec=t.sec;sm.push([r.id,{id:nid,json:JSON.stringify(v),updated:r.updated}])});
  sm.forEach(mv=>deleteRow_("Sms",mv[0]));sm.forEach(mv=>{upsert_("Sms",mv[1]);sms++});
  R[fromSec]=nf;R[toSec]=nt;if(!nf.length)delete R[fromSec];
  upsert_("Roster",{id:String(cls),json:JSON.stringify(R),updated:new Date().toISOString()});
  const msg=nm+": Class "+cls+fromSec+" → "+cls+toSec+" (roll "+(ni+1)+") · renumbered "+marks+" mark days, "+acts+" actions, "+sms+" SMS";
  const sh=sheet_("Log");sh.getRange(sh.getLastRow()+1,1,1,5).setValues([[Utilities.formatDate(new Date(),TZ,"yyyy-MM-dd HH:mm"),who||"editor","move student",cls+fromSec+"→"+cls+toSec,msg]]);
  return msg;
}
const COLS={
  Users:["name","role","status","salt","hash","ver","requestedAt","approvedAt","approvedBy"],
  Marks:["id","date","cls","json","updated"],
  Actions:["id","date","cls","sec","name","json","updated"],
  Sms:["id","json","updated"],
  Roster:["id","json","updated"],
  Log:["time","who","action","item","detail"],
};
function sheet_(name){
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  let sh=ss.getSheetByName(name);
  if(!sh){sh=ss.insertSheet(name);sh.getRange(1,1,1,COLS[name].length).setValues([COLS[name]]).setFontWeight("bold");sh.setFrozenRows(1)}
  return sh;
}
function readAll_(name){
  const sh=sheet_(name),n=sh.getLastRow()-1;if(n<1)return [];
  const cols=COLS[name];
  return sh.getRange(2,1,n,cols.length).getDisplayValues().filter(r=>r[0]!=="").map(r=>Object.fromEntries(cols.map((c,i)=>[c,r[i]])));
}
function rowIndex_(sh,id){
  const n=sh.getLastRow()-1;if(n<1)return 0;
  const ids=sh.getRange(2,1,n,1).getDisplayValues();
  for(let i=0;i<n;i++)if(ids[i][0]===id)return i+2;
  return 0;
}
function findRow_(name,id){
  const sh=sheet_(name),r=rowIndex_(sh,id);if(!r)return null;
  const cols=COLS[name],v=sh.getRange(r,1,1,cols.length).getDisplayValues()[0];
  return Object.fromEntries(cols.map((c,i)=>[c,v[i]]));
}
function upsert_(name,obj){
  const sh=sheet_(name),cols=COLS[name];
  const row=rowIndex_(sh,String(obj.id))||Math.max(sh.getLastRow(),1)+1;
  sh.getRange(row,1,1,cols.length).setNumberFormat("@").setValues([cols.map(c=>obj[c]==null?"":obj[c])]);
}
function deleteRow_(name,id){const sh=sheet_(name),r=rowIndex_(sh,id);if(r)sh.deleteRow(r)}
function write_(name,objs){
  const sh=sheet_(name),cols=COLS[name],old=sh.getLastRow()-1;
  if(old>0)sh.getRange(2,1,old,cols.length).clearContent();
  if(objs.length){
    const data=objs.map(o=>cols.map(c=>o[c]==null?"":o[c]));
    sh.getRange(2,1,data.length,cols.length).setNumberFormat("@").setValues(data);
  }
}
function loadDB_(){return {Users:readAll_("Users").map(u=>Object.assign({},u,{ver:Number(u.ver||1)}))}}
function saveDB_(DB,dirty){if(dirty.Users)write_("Users",DB.Users)}
function secret_(){
  const p=PropertiesService.getScriptProperties();let s=p.getProperty("TOKEN_SECRET");
  if(!s){s=Utilities.getUuid()+Utilities.getUuid();p.setProperty("TOKEN_SECRET",s)}
  return s;
}
const H_={
  sha:s=>Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,s,Utilities.Charset.UTF_8)),
  hmac:(s,k)=>Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s,k,Utilities.Charset.UTF_8)).replace(/=+$/,""),
  b64:s=>Utilities.base64EncodeWebSafe(s,Utilities.Charset.UTF_8).replace(/=+$/,""),
  unb64:s=>Utilities.newBlob(Utilities.base64DecodeWebSafe(s+"===".slice((s.length+3)%4))).getDataAsString("UTF-8"),
  salt:()=>Utilities.getUuid().replace(/-/g,""),
};
/* ===== Student records for Teacher Preparation & Checking: kept in the SDocs tab of the "Academic Preparation Data" sheet ===== */
const S_BOOK="1UIOtQ9kxKb8Dj7jZ7ROIdhGw20Vh1Tc5BvSQcw1wkKE";      // Academic Preparation Data
const S_ROSTER="1YJFmyT1jLnEl6o3UyddLs_C3kPoDw2U0ihqZouW9k4M";    // Mentor Student Record Data - Roster tab (Class | Section | Name)
const S_PATH=/^s\/(?:(?:cert|award)\/(?:[1-9]|1[01])[ABC]|lib\/(?:[1-9]|1[01])[ABC]\/\d{4}-\d\d|cfg\/[a-z0-9-]{2,20})$/;
const S_HEAD=["key","rev","updated","by","json1","json2"],S_CHUNK=45000;
function sSheet_(){const ss=SpreadsheetApp.openById(S_BOOK);let sh=ss.getSheetByName("SDocs");if(!sh){sh=ss.insertSheet("SDocs");sh.getRange(1,1,1,S_HEAD.length).setValues([S_HEAD]).setFontWeight("bold");sh.setFrozenRows(1)}return sh}
function sRev_(next){const p=PropertiesService.getScriptProperties();let r=Number(p.getProperty("srev")||0);if(next){r++;p.setProperty("srev",String(r))}return r}
function sRead_(test){const sh=sSheet_(),n=sh.getLastRow()-1;if(n<1)return [];
  return sh.getRange(2,1,n,S_HEAD.length).getValues().filter(v=>test(String(v[0]),Number(v[1]))).map(v=>{let j=null;try{j=JSON.parse(String(v[4])+String(v[5]))}catch(e){}return j?{p:String(v[0]),j:j}:null}).filter(Boolean)}
function sWrite_(path,obj,who){const json=JSON.stringify(obj);if(json.length>S_CHUNK*2)fail("This list is too large to save.");
  const sh=sSheet_(),n=sh.getLastRow()-1,rev=sRev_(true),row=[path,rev,new Date().toISOString(),who,json.slice(0,S_CHUNK),json.slice(S_CHUNK)];
  let r=0;if(n>0){const keys=sh.getRange(2,1,n,1).getValues();for(let i=0;i<keys.length;i++)if(String(keys[i][0])===path){r=i+2;break}}
  sh.getRange(r||n+2,1,1,row.length).setNumberFormat("@").setValues([row]);return rev}
function sClean_(e){const o={};Object.keys(e||{}).slice(0,14).forEach(k=>{if(!/^[a-z]{1,4}$/.test(k))return;const v=e[k];if(typeof v==="number"&&isFinite(v))o[k]=v;else if(typeof v==="string")o[k]=v.slice(0,200)});return o}
function sRoster_(){const cache=CacheService.getScriptCache(),hit=cache.get("sroster");if(hit){try{return JSON.parse(hit)}catch(e){}}
  const sh=SpreadsheetApp.openById(S_ROSTER).getSheetByName("Roster");if(!sh||sh.getLastRow()<2)fail("The student list is not available yet. Ask the Director.");
  const out={};sh.getRange(2,1,sh.getLastRow()-1,3).getValues().forEach(r=>{const c=String(r[0]).trim(),x=String(r[1]).trim().toUpperCase(),n=String(r[2]).trim();if(c&&x&&n)(out[c+x]=out[c+x]||[]).push(n)});
  try{cache.put("sroster",JSON.stringify(out),600)}catch(e){}return out}
// Run once from the editor to check that this project can reach the two sheets.
function checkStudentRecords(){sSheet_();return "Sections in the student list: "+Object.keys(sRoster_()).length}
function doPost(e){
  let out;
  const lock=LockService.getScriptLock();
  try{
    const req=JSON.parse(e.postData.contents||"{}");
    const readOnly=req.fn==="state"||req.fn==="scaps"||req.fn==="sroster"||req.fn==="spull";
    if(!readOnly)lock.waitLock(20000);
    const DB=loadDB_(),dirty={},logs=[];
    const now=Date.now();
    const ctx={DB,dirty,H:H_,secret:secret_(),now,today:Utilities.formatDate(new Date(now),TZ,"yyyy-MM-dd"),
      log:(who,action,item,detail)=>logs.push([Utilities.formatDate(new Date(now),TZ,"yyyy-MM-dd HH:mm"),who,action,item,detail])};
    const v=runApi(ctx,req.fn,req.args);
    saveDB_(DB,dirty);
    if(logs.length){const sh=sheet_("Log");sh.getRange(sh.getLastRow()+1,1,logs.length,5).setValues(logs)}
    out={ok:true,v};
  }catch(err){out={ok:false,err:String(err&&err.message||err)}}
  finally{try{lock.releaseLock()}catch(x){}}
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function doGet(){return ContentService.createTextOutput("Diary Report API is running.")}
// Run once from the editor (▶ setupSheets) to create the tabs and authorise the script.
function setupSheets(){Object.keys(COLS).forEach(sheet_);secret_()}
