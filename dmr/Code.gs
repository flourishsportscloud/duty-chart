/* ===== Daily Maintenance Record — server logic (runs inside Google Apps Script) =====
   No passwords: a person picks or types their name. The Config lists decide the role:
   - team (default Anoop, Rahul, Jay, Saurabh, Vaishali, Harshvardhan): can change status, remark, repair time, vendor, completion photo
   - directors (default Harsh Yadav): see everything and the performance score
   - everyone else: can log requests with photo and location, add remarks, send reminders
   Every write is recorded in the Log sheet with the name used. This is trust-based: it suits an internal school link.
   Photos are kept in a private Drive folder and are sent only through this script.
*/
const FLOORS=["LGF","GF","1F","2F","3F","STORE","OUTDOOR","CAMPUS"];
// departments = the kind of work / trade (not vendors). Old names are mapped so old records still load and save.
const CATS=["Electrical","Electronics","AC","CCTV & Camera","Digital Board","Computer Lab","Wi-Fi & Network","Machinery",
  "Plumbing","Carpentry & Wood","Furniture","Masonry & Civil","Tiles & Flooring","Walls & Plaster","Painting","Iron & Welding",
  "Music items","Sports items","Lab equipment","Office machines","Kitchen & canteen","Classroom items","Others"];
const OLD_CATS={"CCTV":"CCTV & Camera","Computer lab":"Computer Lab","Digital board":"Digital Board","Electric":"Electrical","Wifi":"Wi-Fi & Network","Vendors":"Others"};
function catOf(v){v=String(v==null?"":v);return OLD_CATS[v]||v}
const KINDS=["complaint","purchase","damage","task","vendor"]; // complaint = Repair
const PRIOS=["urgent","normal","low"];
const STATUSES=["open","working","done","void"]; // void = null and void: closed without repair, with a reason
const ROLES=["staff","manager","director"];
const DEFAULT_VENDORS=["Raju ji · Carpentry & Wood","Rahul ji · AC"];
const DEFAULT_TEAM=["Anoop","Rahul","Jay","Saurabh","Vaishali","Harshvardhan"];
const DEFAULT_DIRECTORS=["Harsh Yadav"];
const MAX_THREAD=60;
const WINDOW_DAYS=45;        // state() sends open items plus everything from the last 45 days
const BACKDATE_DAYS=60;      // a complaint can be dated at most 60 days back
const MAX_PHOTO=900000;      // characters of base64 JPEG
const ETA_DAYS={"1 hour":0,"half day":0,"1 day":1,"2–3 days":3,"1 week":7};

function fail(m){throw new Error(m)}
function str(v,max){return String(v==null?"":v).trim().slice(0,max)}
function isoDate(v){return /^\d{4}-\d\d-\d\d$/.test(String(v||""))}
function addDays(iso,n){const d=new Date(iso+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function pick(v,list,label){v=String(v==null?"":v);if(!list.includes(v))fail("Choose "+label+".");return v}

// "2 days", "1 week", "2-3 days" -> number of days; "Needs parts" or blank -> null (no due date)
function etaDaysOf(t){
  t=String(t||"").trim().toLowerCase().replace(/\s+/g," ");
  if(!t)return null;
  if(Object.prototype.hasOwnProperty.call(ETA_DAYS,t))return ETA_DAYS[t];
  let m=/^(\d+)\s*(hour|hr|day|week)s?$/.exec(t);
  if(m){const n=+m[1];return m[2]==="week"?n*7:(m[2]==="day"?n:0)}
  m=/^(\d+)\s*[-–]\s*(\d+)\s*days?$/.exec(t);
  if(m)return +m[2];
  return null;
}

function listOf(DB,key,def){const l=DB.Config[key];return Array.isArray(l)&&l.length?l:def}
function roleOf(DB,name){
  const n=name.toLowerCase();
  if(listOf(DB,"team",DEFAULT_TEAM).some(x=>x.toLowerCase()===n))return "manager";
  if(listOf(DB,"directors",DEFAULT_DIRECTORS).some(x=>x.toLowerCase()===n))return "director";
  return "staff";
}
// the "token" is simply the person's name: there are no passwords
function readToken(H,secret,DB,token,now){
  const name=str(token,40);if(!name)return null;
  const known=listOf(DB,"team",DEFAULT_TEAM).concat(listOf(DB,"directors",DEFAULT_DIRECTORS)).find(x=>x.toLowerCase()===name.toLowerCase());
  const nm=known||name;
  return {name:nm,role:roleOf(DB,nm)};
}
function needUser(ctx,token){const u=readToken(ctx.H,ctx.secret,ctx.DB,token,ctx.now);if(!u)fail("Tell us your name first.");return u}
function needManager(ctx,token){const u=needUser(ctx,token);if(u.role!=="manager")fail("Only the maintenance team can do this.");return u}
function needWriter(ctx,token){return needUser(ctx,token)}

function vendorsOf(DB){
  const set=new Set(Array.isArray(DB.Config.vendors)?DB.Config.vendors:DEFAULT_VENDORS);
  Object.values(DB.Complaints).forEach(c=>{if(c.vendor)set.add(c.vendor)});
  return Array.from(set).sort((a,b)=>a.localeCompare(b));
}
function threadOf(c){try{const t=JSON.parse(c.thread||"[]");return Array.isArray(t)?t:[]}catch(e){return []}}
function pubComplaint(c){
  return {id:c.id,floor:c.floor,area:c.area,text:c.text,category:catOf(c.category),kind:c.kind,priority:c.priority,vendor:c.vendor,date:c.date,
    hasPhoto:!!c.photo,hasDonePhoto:!!c.donePhoto,thread:threadOf(c),by:c.by,at:c.at,status:c.status,remark:c.remark,eta:c.eta,etaDays:c.etaDays,etaSet:c.etaSet,doneDate:c.doneDate,doneAt:c.doneAt};
}
// a cheap fingerprint of everything a phone can see: if it has not changed, the phone does not need the data again
function sigOf(ctx){
  let n=0,mx="";
  Object.values(ctx.DB.Complaints).forEach(c=>{n++;const t=c.touched||c.updatedAt||c.at||"";if(t>mx)mx=t});
  const cfg=JSON.stringify([ctx.DB.Config.team||0,ctx.DB.Config.directors||0,ctx.DB.Config.vendors||0]);
  return n+"|"+mx+"|"+ctx.today+"|"+cfg.length+cfg.slice(0,200);
}
function publicState(ctx,me){
  const DB=ctx.DB,cutoff=addDays(ctx.today,-WINDOW_DAYS),complaints={};
  if(me)Object.values(DB.Complaints).forEach(c=>{
    if(c.deleted)return;
    if((c.status!=="done"&&c.status!=="void")||c.date>=cutoff||(c.doneDate&&c.doneDate>=cutoff))complaints[c.id]=pubComplaint(c);
  });
  return {
    sig:sigOf(ctx),
    today:ctx.today,cutoff,
    me:me?{name:me.name,role:me.role}:null,
    team:listOf(DB,"team",DEFAULT_TEAM),directors:listOf(DB,"directors",DEFAULT_DIRECTORS),
    vendors:me?vendorsOf(DB):[],
    complaints
  };
}

// fields anyone who logs a complaint may set
function applyLogged(rec,P){
  if("floor" in P)rec.floor=pick(P.floor,FLOORS,"the location");
  if("area" in P)rec.area=str(P.area,80);
  if("text" in P){const t=str(P.text,400);if(!t)fail("Describe what needs fixing.");rec.text=t}
  if("category" in P)rec.category=pick(catOf(P.category),CATS,"a department");
  if("kind" in P)rec.kind=pick(P.kind,KINDS,"the type");
  if("priority" in P)rec.priority=pick(P.priority,PRIOS,"the priority");
}
// fields only the maintenance manager may set
function applyManager(ctx,rec,P){
  if("vendor" in P)rec.vendor=str(P.vendor,60);
  if("remark" in P)rec.remark=str(P.remark,300);
  if("date" in P){if(!isoDate(P.date)||P.date>ctx.today)fail("Pick a valid date, not in the future.");rec.date=P.date}
  if("eta" in P){
    const e=str(P.eta,40);
    if(e!==rec.eta){rec.eta=e;const d=etaDaysOf(e);rec.etaDays=d;rec.etaSet=d==null?"":ctx.today}
  }
  if("status" in P){
    const s=pick(P.status,STATUSES,"a status");
    if(s!==rec.status){const cl=s==="done"||s==="void";rec.status=s;rec.doneDate=cl?ctx.today:"";rec.doneAt=cl?new Date(ctx.now).toISOString():""}
  }
}
const LOGGED_KEYS=["floor","area","text","category","kind","priority"];
const MANAGER_KEYS=["vendor","remark","date","eta","status"];

const API={
  state(ctx,token,sig){
    const me=readToken(ctx.H,ctx.secret,ctx.DB,token,ctx.now);
    if(me&&sig&&sig===sigOf(ctx))return {same:true,sig:sig,today:ctx.today,me:{name:me.name,role:me.role}};
    return publicState(ctx,me);
  },
  // the phone reports an error it could not show; written to the Log tab
  logError(ctx,token,msg){
    ctx.log(str(token,40)||"?","error","",str(msg,300));
    return {ok:true};
  },

  addComplaint(ctx,token,c){
    const me=needWriter(ctx,token);c=c||{};
    const cid=/^[A-Za-z0-9]{8,40}$/.test(String(c.id||""))?String(c.id):"";
    if(cid&&ctx.DB.Complaints[cid])return publicState(ctx,me); // the same request was already received (double tap or retry)
    const rec={id:cid||ctx.H.uid(),thread:"",deleted:"",touched:"",floor:"",area:"",text:"",category:"Others",kind:"complaint",priority:"normal",vendor:"",date:ctx.today,photo:"",
      by:me.name,at:new Date(ctx.now).toISOString(),status:"open",remark:"",eta:"",etaDays:null,etaSet:"",doneDate:"",updatedBy:"",updatedAt:""};
    LOGGED_KEYS.forEach(k=>{if(c[k]!=null&&c[k]!=="")rec[k]=c[k]});
    // reuse the validation by passing only the keys that were sent
    const P={};LOGGED_KEYS.forEach(k=>{P[k]=rec[k]});
    if(!rec.floor)fail("Choose the location: a floor, Outdoor or Campus-wide.");
    applyLogged(rec,P);
    if(me.role==="manager"&&c.vendor)rec.vendor=str(c.vendor,60);
    if(c.date){
      if(!isoDate(c.date)||c.date>ctx.today)fail("The date cannot be in the future.");
      if(c.date<addDays(ctx.today,-BACKDATE_DAYS))fail("Pick a date within the last "+BACKDATE_DAYS+" days.");
      rec.date=c.date;
    }
    if(c.photo){
      const p=String(c.photo);
      if(p.length>MAX_PHOTO||!/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(p))fail("The photo could not be saved. Try a smaller photo.");
      rec.photo=ctx.photos.save(p);
    }
    ctx.DB.Complaints[rec.id]=rec;ctx.touch(rec.id);
    ctx.log(me.name,"add",rec.id,rec.floor+" · "+rec.text.slice(0,60));
    return publicState(ctx,me);
  },

  // staff: only their own complaint, only on the day they entered it; manager: any field of any complaint
  // base (optional) holds the values the phone saw when it made the edit; if someone else has changed one of the same fields since, the edit is refused with CONFLICT
  editComplaint(ctx,token,id,patch,base){
    const me=needWriter(ctx,token),mgr=me.role==="manager";
    const rec=ctx.DB.Complaints[str(id,40)];if(!rec||rec.deleted)fail("This complaint no longer exists.");
    const P=patch||{},keys=Object.keys(P);
    if(!keys.length)return publicState(ctx,me);
    if(!mgr){
      if(rec.by!==me.name)fail("This was logged by "+rec.by+". Only "+rec.by+" or the maintenance manager can change it.");
      if(ctx.dateOf(rec.at)!==ctx.today)fail("Locked: you can change a complaint only on the day you logged it. Ask the maintenance manager.");
    }
    keys.forEach(k=>{
      if(MANAGER_KEYS.includes(k)){if(!mgr)fail("Only the maintenance team can change "+k+".")}
      else if(!LOGGED_KEYS.includes(k))fail("Unknown field.");
    });
    if(base&&typeof base==="object")keys.forEach(k=>{
      if(!(k in base))return;
      const cur=String(rec[k]==null?"":rec[k]);
      if(cur!==String(base[k]==null?"":base[k])&&cur!==String(P[k]==null?"":P[k]))
        fail("CONFLICT|"+JSON.stringify({id:rec.id,field:k,by:rec.updatedBy||rec.by,value:cur}));
    });
    const was={};keys.forEach(k=>{was[k]=rec[k]});
    const before=JSON.stringify(rec);
    applyLogged(rec,P);
    if(mgr)applyManager(ctx,rec,P);
    if(JSON.stringify(rec)!==before){
      rec.updatedBy=me.name;rec.updatedAt=new Date(ctx.now).toISOString();
      ctx.touch(rec.id);
      ctx.log(me.name,"edit",rec.id,keys.map(k=>k+": "+String(was[k]==null?"":was[k]).slice(0,30)+" → "+String(P[k]).slice(0,30)).join("; "));
    }
    return publicState(ctx,me);
  },

  deleteComplaint(ctx,token,id){
    const me=needWriter(ctx,token),mgr=me.role==="manager";
    id=str(id,40);const rec=ctx.DB.Complaints[id];if(!rec||rec.deleted)return publicState(ctx,me);
    if(!mgr){
      if(rec.by!==me.name)fail("Only "+rec.by+" or the maintenance manager can delete this.");
      if(ctx.dateOf(rec.at)!==ctx.today)fail("Locked: ask the maintenance manager to delete it.");
    }
    // soft delete: the row and its photos stay in the sheet/Drive, hidden from the app, so nothing is ever lost for good
    rec.deleted=new Date(ctx.now).toISOString();rec.updatedBy=me.name;rec.updatedAt=rec.deleted;ctx.touch(rec.id);
    ctx.log(me.name,"delete",id,rec.floor+" · "+rec.area+" · "+rec.text.slice(0,80)+" · status "+rec.status);
    return publicState(ctx,me);
  },

  // the photo is looked up through a complaint the user can already see, never by a raw Drive id
  // kind "done" returns the completion photo, anything else the photo logged with the complaint
  photo(ctx,token,id,kind){
    needUser(ctx,token);
    const rec=ctx.DB.Complaints[str(id,40)],f=kind==="done"?"donePhoto":"photo";
    if(!rec||rec.deleted||!rec[f])fail("There is no photo for this complaint.");
    return {data:ctx.photos.get(rec[f])};
  },

  // maintenance manager only: the photo of the finished work, allowed once the complaint is Done; "" removes it
  setDonePhoto(ctx,token,id,photo){
    const me=needUser(ctx,token);if(me.role!=="manager")fail("Only the maintenance team can add the completion photo.");
    const rec=ctx.DB.Complaints[str(id,40)];if(!rec)fail("This complaint no longer exists.");
    if(photo===""||photo==null){
      if(rec.donePhoto){ctx.photos.trash(rec.donePhoto);rec.donePhoto="";ctx.touch(rec.id);ctx.log(me.name,"done-photo-removed",rec.id,"")}
      return publicState(ctx,me);
    }
    if(rec.status!=="done")fail("Mark the complaint Done first, then add the completion photo.");
    const p=String(photo);
    if(p.length>MAX_PHOTO||!/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(p))fail("The photo could not be saved. Try a smaller photo.");
    const old=rec.donePhoto;
    rec.donePhoto=ctx.photos.save(p);
    if(old)ctx.photos.trash(old);
    rec.updatedBy=me.name;rec.updatedAt=new Date(ctx.now).toISOString();
    ctx.touch(rec.id);ctx.log(me.name,"done-photo",rec.id,rec.floor+" · "+rec.text.slice(0,60));
    return publicState(ctx,me);
  },

  // complaints of one day older than the window sent by state()
  day(ctx,token,date){
    const me=needUser(ctx,token);
    if(!isoDate(date))fail("Pick a valid date.");
    const out={};
    Object.values(ctx.DB.Complaints).forEach(c=>{if(c.date===date&&!c.deleted)out[c.id]=pubComplaint(c)});
    return {date,complaints:out};
  },

  saveVendors(ctx,token,list){
    const me=needManager(ctx,token);
    const seen=new Set(),out=[];
    (Array.isArray(list)?list:[]).forEach(v=>{v=str(v,60);if(v&&!seen.has(v.toLowerCase())){seen.add(v.toLowerCase());out.push(v)}});
    ctx.DB.Config.vendors=out.slice(0,60);ctx.dirty.Config=true;ctx.log(me.name,"vendors","",out.length+" names");
    return publicState(ctx,me);
  },

  saveTeam(ctx,token,team,directors){
    const me=needManager(ctx,token);
    const clean=l=>{const seen=new Set(),out=[];(Array.isArray(l)?l:[]).forEach(v=>{v=str(v,40);if(v&&!seen.has(v.toLowerCase())){seen.add(v.toLowerCase());out.push(v)}});return out.slice(0,40)};
    const t=clean(team),d=clean(directors);
    if(!t.length)fail("Keep at least one person in the maintenance team.");
    if(!t.some(x=>x.toLowerCase()===me.name.toLowerCase()))fail("You cannot remove yourself from the team.");
    ctx.DB.Config.team=t;ctx.DB.Config.directors=d;ctx.dirty.Config=true;
    ctx.log(me.name,"team","",t.length+" team, "+d.length+" directors");
    return publicState(ctx,me);
  },

  // anyone: a follow-up remark (second, third...) or a reminder on a pending item
  addRemark(ctx,token,id,text,type,opId){
    const me=needUser(ctx,token);
    const rec=ctx.DB.Complaints[str(id,40)];if(!rec||rec.deleted)fail("This complaint no longer exists.");
    const isRem=type==="reminder";
    opId=str(opId,40);
    text=str(text,300);
    if(!isRem&&!text)fail("Type the remark.");
    if(isRem&&rec.status==="done")fail("This is already done.");
    if(isRem&&rec.status==="void")fail("This case is null and void.");
    const t=threadOf(rec);
    if(opId&&t.some(e=>e.op===opId))return publicState(ctx,me); // already received
    t.push({by:me.name,at:new Date(ctx.now).toISOString(),type:isRem?"reminder":"remark",text:text,op:opId});
    rec.thread=JSON.stringify(t.slice(-MAX_THREAD));
    ctx.touch(rec.id);ctx.log(me.name,isRem?"reminder":"remark",rec.id,text.slice(0,60));
    return publicState(ctx,me);
  },
};
function runApi(ctx,fn,args){
  if(!Object.prototype.hasOwnProperty.call(API,fn))fail("Unknown action.");
  return API[fn].apply(null,[ctx].concat(args||[]));
}


/* ===== Google Sheet storage + web app entry point ===== */
const TZ="Asia/Kolkata";
const COLS={
  Users:["name","role","status","salt","hash","ver","requestedAt","approvedAt","approvedBy"],
  Complaints:["id","date","floor","area","text","category","kind","priority","status","vendor","remark","eta","by","at","photo","doneDate","etaDays","etaSet","updatedBy","updatedAt","donePhoto","doneAt","thread","deleted","touched"],
  Config:["name","json"],
  Log:["time","who","action","item","detail"],
};
function sheet_(name){
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  let sh=ss.getSheetByName(name);
  if(!sh){sh=ss.insertSheet(name);sh.getRange(1,1,1,COLS[name].length).setValues([COLS[name]]).setFontWeight("bold");sh.setFrozenRows(1)}
  else{const n=COLS[name].length;if(sh.getRange(1,n,1,1).getDisplayValues()[0][0]!==COLS[name][n-1])sh.getRange(1,1,1,n).setValues([COLS[name]]).setFontWeight("bold")} // adds new columns to a sheet made by an older version
  return sh;
}
function rows_(name){
  const sh=sheet_(name),n=sh.getLastRow()-1;if(n<1)return [];
  const cols=COLS[name];
  return sh.getRange(2,1,n,cols.length).getDisplayValues().filter(r=>r[0]!=="").map(r=>Object.fromEntries(cols.map((c,i)=>[c,r[i]])));
}
function write_(name,objs){
  const sh=sheet_(name),cols=COLS[name],old=sh.getLastRow()-1;
  if(old>0)sh.getRange(2,1,old,cols.length).clearContent();
  if(objs.length){
    const data=objs.map(o=>cols.map(c=>o[c]==null?"":o[c]));
    sh.getRange(2,1,data.length,cols.length).setNumberFormat("@").setValues(data);
  }
}
function loadDB_(){
  const DB={Users:rows_("Users").map(u=>({...u,ver:Number(u.ver||1)})),Complaints:{},Config:{}};
  rows_("Config").forEach(r=>{try{DB.Config[r.name]=JSON.parse(r.json)}catch(e){}});
  rows_("Complaints").forEach(r=>{
    r.etaDays=r.etaDays===""?null:Number(r.etaDays);
    DB.Complaints[r.id]=r;
  });
  return DB;
}
// writes only the rows that changed (one setValues per changed row, one append for all new rows)
function upsertComplaints_(DB,ids){
  const sh=sheet_("Complaints"),cols=COLS.Complaints,n=sh.getLastRow()-1;
  const index={};
  if(n>0)sh.getRange(2,1,n,1).getDisplayValues().forEach((r,i)=>{index[r[0]]=i+2});
  const fresh=[];
  ids.forEach(id=>{
    const o=DB.Complaints[id];if(!o)return;
    const row=cols.map(c=>o[c]==null?"":o[c]);
    if(index[id])sh.getRange(index[id],1,1,cols.length).setNumberFormat("@").setValues([row]);
    else fresh.push(row);
  });
  if(fresh.length)sh.getRange(Math.max(2,sh.getLastRow()+1),1,fresh.length,cols.length).setNumberFormat("@").setValues(fresh);
}
function saveDB_(DB,dirty,touched){
  if(dirty.Users)write_("Users",DB.Users);
  if(dirty.Complaints){
    if(touched&&touched.size)upsertComplaints_(DB,Array.from(touched));
    else write_("Complaints",Object.values(DB.Complaints).sort((a,b)=>(a.date+a.at)<(b.date+b.at)?-1:1));
  }
  if(dirty.Config)write_("Config",Object.entries(DB.Config).map(([name,v])=>({name,json:JSON.stringify(v)})));
}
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
  uid:()=>Utilities.getUuid().replace(/-/g,"").slice(0,12),
};
// Photos live in a private Drive folder owned by whoever deployed the script. Nothing is shared by link.
function photoFolder_(){
  const p=PropertiesService.getScriptProperties(),id=p.getProperty("PHOTO_FOLDER");
  if(id){try{return DriveApp.getFolderById(id)}catch(e){}}
  const f=DriveApp.createFolder("DMR Photos (private)");p.setProperty("PHOTO_FOLDER",f.getId());return f;
}
const PHOTOS_={
  save:dataUrl=>{
    const b64=dataUrl.slice(dataUrl.indexOf(",")+1);
    const blob=Utilities.newBlob(Utilities.base64Decode(b64),"image/jpeg","dmr-"+Date.now()+".jpg");
    return photoFolder_().createFile(blob).getId();
  },
  get:id=>"data:image/jpeg;base64,"+Utilities.base64Encode(DriveApp.getFileById(id).getBlob().getBytes()),
  trash:id=>{try{DriveApp.getFileById(id).setTrashed(true)}catch(e){}},
};
function doPost(e){
  let out;
  const lock=LockService.getScriptLock();
  try{
    const req=JSON.parse(e.postData.contents||"{}");
    const readOnly=req.fn==="state"||req.fn==="photo"||req.fn==="day";
    if(!readOnly)lock.waitLock(20000);
    const DB=loadDB_(),dirty={},logs=[],touched=new Set();
    const now=Date.now();
    const ctx={DB,dirty,touched,touch:id=>{dirty.Complaints=true;touched.add(id);const r=DB.Complaints[id];if(r)r.touched=new Date(now).toISOString()},H:H_,photos:PHOTOS_,secret:secret_(),now,today:Utilities.formatDate(new Date(now),TZ,"yyyy-MM-dd"),
      dateOf:iso=>iso?Utilities.formatDate(new Date(iso),TZ,"yyyy-MM-dd"):"",
      log:(who,action,item,detail)=>logs.push([Utilities.formatDate(new Date(now),TZ,"yyyy-MM-dd HH:mm"),who,action,item,detail])};
    const v=runApi(ctx,req.fn,req.args);
    saveDB_(DB,dirty,touched);
    if(logs.length){const sh=sheet_("Log");sh.getRange(sh.getLastRow()+1,1,logs.length,5).setValues(logs)}
    out={ok:true,v};
  }catch(err){out={ok:false,err:String(err&&err.message||err)}}
  finally{try{lock.releaseLock()}catch(x){}}
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function doGet(){return ContentService.createTextOutput("Daily Maintenance Record API is running.")}
// Run once from the editor (▶ setupSheets) to create the tabs, the private photo folder and authorise the script.
function setupSheets(){Object.keys(COLS).forEach(sheet_);secret_();photoFolder_()}
