try{const _q=new URLSearchParams(location.search+'&'+location.hash.replace(/^#\/?/,''));if(_q.get('box')==='1')location.hash='view=dlv'}catch(e){}
const DL=(()=>{const q=new URLSearchParams(location.search),h=new URLSearchParams(location.hash.replace(/^#\/?/,''));const g=k=>h.get(k)||q.get(k);return {v:g('view'),emb:g('embed')==='1',cl:String(g('class')||'').trim()}})();   // deep link from Class Desk, read before the app rewrites the address
/* ---------- safety net: friendly message + server log for any unexpected error ---------- */
function clog(m){try{if(window.FIS_CALL)window.FIS_CALL('clientlog',[String(m).slice(0,500),'info',''],{}).catch(()=>{})}catch(e){}}
let ERRN=0;function onAppError(m){if(ERRN++>20)return;try{console.error(m)}catch(e){}
  try{if(ERRN<4&&!window.FIS&&typeof toast==='function')toast('Something went wrong on this screen. Your entries are safe – try again.')}catch(e){}
  try{if(window.FIS_CALL)window.FIS_CALL('clientlog',[String(m).slice(0,500),(typeof S!=='undefined'&&S.view)||'',String(navigator.userAgent).slice(0,120)]).catch(()=>{})}catch(e){}}
addEventListener('error',e=>onAppError((e.message||'error')+' @'+String(e.filename||'').split('/').pop()+':'+e.lineno));
addEventListener('unhandledrejection',e=>onAppError('promise: '+(e.reason&&e.reason.message||e.reason)));

const VEH = window.FIS_R.veh;
const WALK = window.FIS_R.walk;
const STAFF = ["Juhi Ahuja","Priyanka Sand","Mansi Soni","Komal Suthar","Priya Bagri","Ram Singh Rathore","Chandan Soni","Rashmi Singh","Renuka Tak","Vijay Raj Soni","Yashika Gupta","Sourabh Tripathi","Naziya","Suhel","Harsh Yadav"];  /* 30 Dec 2026: full login names, so one person = one name */
const RANGES=[[1,3,0],[4,6,1],[7,9,2],[10,12,3],[13,15,4],[16,18,5],[19,22,6],[23,26,7],[27,30,8],[31,34,9],[35,38,10]];
function defaultStaff(v){
  if(v.t==='Auto') return "Sourabh Tripathi";
  if(v.t==='Pre-Primary') return "Harsh Yadav";
  const n=+v.k.replace(/\D/g,''); const r=RANGES.find(r=>n>=r[0]&&n<=r[1]); return r?STAFF[r[2]]:"Harsh Yadav";
}
/* Old short names (before 30 Dec 2026) -> the person's full name, so old and new records show as one person */
const NAME_FIX={"juhi ma'am":"Juhi Ahuja","priyanka s ma'am":"Priyanka Sand","mansi ma'am":"Mansi Soni","komal ma'am":"Komal Suthar","sonika ma'am":"Sonika Lalwani","ram sir":"Ram Singh Rathore","chandan sir":"Chandan Soni","chandan":"Chandan Soni","rashmi ma'am":"Rashmi Singh","renuka ma'am":"Renuka Tak","vijay sir":"Vijay Raj Soni","yashika ma'am":"Yashika Gupta","harsh yadav sir":"Harsh Yadav","harsh yadav":"Harsh Yadav","chandan soni sir":"Chandan Soni","chandan soni":"Chandan Soni","narendra dara sir":"Narendra Dara","narendra dara":"Narendra Dara","mahendra dara sir":"Narendra Dara","mahendra dara":"Narendra Dara"};
/* one name per person: drop Sir/Ma'am and role tags like (Staff), (Gate), (All Vehicles) */
function canonName(x){const s=String(x||'').trim();if(!s)return s;const b=s.replace(/\s*\((Staff|Gate|All Vehicles|Manager|Front Office)\)\s*$/i,'').trim();const k=b.toLowerCase().replace(/\s+/g,' ');
  if(NAME_FIX[k])return NAME_FIX[k];if(NAME_FIX[k.replace(/\s+(sir|ma'am|maam|mam)$/,'')])return NAME_FIX[k.replace(/\s+(sir|ma'am|maam|mam)$/,'')];return s}
const ALLOC_FIX={"Saurabh & Anoop":"Sourabh Tripathi"};
// Students who have left (TC): hidden everywhere. Default list used until the Settings list is first saved.
const LEFT_DEFAULT={'B9-21':{name:'Medhansh Singh Dev',cls:'Sixth - A',v:'B9',note:'TC'}};
const ALLKIDS={};VEH.concat(WALK).forEach(v=>v.kids.forEach(k=>ALLKIDS[v.k+'-'+k[0]]={k:v.k,kid:k,l:v.l}));
function applyLeft(left){let ch=false;VEH.concat(WALK).forEach(v=>{const keep=v.kids.filter(k=>!left[v.k+'-'+k[0]]);if(keep.length!==v.kids.length){v.kids=keep;ch=true}});
  Object.keys(left).forEach(id=>{if(KID[id]){delete KID[id];ch=true}});return ch}
const VBY={}; VEH.concat(WALK).forEach(v=>VBY[v.k]=v);
const KID={}; // id -> {id,n,name,cls,v}
/* Section moves not yet in the Roster sheet (28 Dec 2026, Master Feeder list): matched by a hash of first name + old class, so no student name sits in this public file. Ids stay the same, so all records follow the child. */
const CLS_MOVES={'1p82d91':'Sixth - A','qqztiw':'Sixth - B'};
const fnvH=s=>{let h=0x811c9dc5;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,0x01000193)>>>0}return h.toString(36)};
VEH.concat(WALK).forEach(v=>v.kids.forEach(k=>{const t=CLS_MOVES[fnvH(String(k[1]).trim().split(/\s+/)[0].toLowerCase()+'|'+String(k[2]).trim())];if(t)k[2]=t}));
VEH.forEach(v=>v.kids.forEach(k=>{const id=v.k+'-'+k[0];KID[id]={id,n:k[0],name:k[1],cls:k[2],v:v.k}}));
WALK.forEach(v=>v.kids.forEach(k=>{const id=v.k+'-'+k[0];KID[id]={id,n:k[0],name:k[1],cls:k[2],v:v.k,walk:true}}));
let LEFT=Object.assign({},LEFT_DEFAULT);applyLeft(LEFT);
const CLS_ORDER=['P.G.','Nursery','L.KG.','U.KG.','First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth','Eleventh','Twelfth'];
function clsKey(c){const [g,s]=c.split(' - ');return [CLS_ORDER.indexOf(g),s||'']}
const CLASSES=[...new Set(Object.values(KID).map(k=>k.cls))].sort((a,b)=>{const x=clsKey(a),y=clsKey(b);return x[0]-y[0]||x[1].localeCompare(y[1])});
const seg=s=>s.replace(/[^A-Za-z0-9]/g,'_');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('on'),1800)}
const NOW=()=>new Date(Date.now()+(window.SRV_OFS||0));
const nowHM=()=>{const d=NOW();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const hm12=hm=>{if(!hm)return '';const [h,m]=hm.split(':').map(Number);return ((h%12)||12)+':'+String(m).padStart(2,'0')+(h<12?' am':' pm')};
const to24=s=>{if(!s)return '';const m=String(s).match(/(\d+):(\d+)\s*(am|pm)?/i);if(!m)return '';let h=+m[1];if(m[3]){const pm=m[3].toLowerCase()==='pm';if(pm&&h<12)h+=12;if(!pm&&h===12)h=0}return String(h).padStart(2,'0')+':'+m[2]};
const nowT=()=>NOW().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'});
function todayStr(){const d=NOW();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const LS={get(k,d){try{const v=localStorage.getItem('fisTA:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('fisTA:'+k,JSON.stringify(v));return true}catch(e){return false}}};
function showWarn(t){try{let w=$('warnBar');if(!w){w=document.createElement('div');w.id='warnBar';w.className='banner';w.style.cssText='background:#FDECEC;color:#8A1C1C;border:1px solid #F5C2C2';const m=document.querySelector('main');m.insertBefore(w,m.firstChild)}w.textContent=t}catch(e){}}
function storageWarn(){showWarn('Phone storage is full. Keep the app open until the top says Live ✓ so your entries reach the server, and free some space on the phone.')}

/* ---------- store: shared db, or device-only fallback ---------- */
let DB=null, LOCAL=false;
const local={data:LS.get('local',{}),subs:[]};
function localSave(){LS.set('local',local.data)}
function localNotify(){local.subs.forEach(s=>s.fire())}
const store={
  subCol(path,cb){
    if(DB){   // the Sheet store keeps the status chip itself (Saving / Offline / pending): do not overwrite it here
      return DB.collection(path).onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data());cb(o)},e=>{});}
    const sub={fire(){const o={};const pre=path+'/';Object.keys(local.data).forEach(p=>{if(p.startsWith(pre)&&!p.slice(pre.length).includes('/'))o[p.slice(pre.length)]=local.data[p]});cb(o)}};
    local.subs.push(sub);sub.fire();return()=>{local.subs=local.subs.filter(x=>x!==sub)};
  },
  async getCol(path){
    if(DB){try{const s=await DB.collection(path).get();const o={};s.docs.forEach(d=>o[d.id]=d.data());return o}catch(e){return {}}}
    const o={};const pre=path+'/';Object.keys(local.data).forEach(p=>{if(p.startsWith(pre)&&!p.slice(pre.length).includes('/'))o[p.slice(pre.length)]=local.data[p]});return o;
  },
  subDoc(path,cb){
    if(DB){return DB.doc(path).onSnapshot(s=>cb(s.exists?s.data():null),()=>{});}
    const sub={fire(){cb(local.data[path]||null)}};local.subs.push(sub);sub.fire();return()=>{local.subs=local.subs.filter(x=>x!==sub)};
  },
  // per-doc write queue: one write at a time per doc
  q:{},
  async set(path,data){
    if(!DB){local.data[path]=JSON.parse(JSON.stringify(data));localSave();localNotify();return}
    const prev=this.q[path]||Promise.resolve();
    const p=prev.catch(()=>{}).then(()=>DB.doc(path).set(data)).catch(e=>{
      if(e&&e.code==='invalid_argument'){toast('You do not have permission to save. Ask the Director for Contributor access.')}
      else if(e&&e.code==='unavailable'){return new Promise(r=>setTimeout(r,800+Math.random()*800)).then(()=>DB.doc(path).set(data))}
      else toast('Save failed – try again');
    });
    this.q[path]=p;return p;
  },
  prefetch(dates){return DB&&DB.prefetch?DB.prefetch(dates):Promise.resolve()},
  async del(path){if(!DB){delete local.data[path];localSave();localNotify();return}return DB.doc(path).delete().catch(()=>toast('Delete failed'))}
};
function setSync(t){ $('sync').textContent=t }

/* ---------- Google Sheet store (FIS hub): same interface as the shared db ----------
   Reliability rules (Nov 2026 audit):
   - every edit goes into a per-record queue (outbox) that is saved on the phone at once and survives reload;
   - an edit is never dropped: server errors are retried with backoff, only "bad record" is given up (and shown);
   - a newer edit of the same record never removes the one being sent;
   - only the changed fields are sent (patch); the server merges them into its current copy, so two people
     editing the same class / vehicle do not overwrite each other;
   - data from other people never replaces a record that still has unsent changes here;
   - screens are redrawn only when something really changed, and not while the person is typing or touching. */
const GAS=(()=>{
  const call=window.FIS_CALL;
  const dayOf=p=>p.startsWith('config/')?'config':p.split('/')[1];
  const keep=()=>new Set(['config',S.date,todayStr()]);
  const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  let cache=LS.get('gcache',{}),rev=LS.get('grev',0),outbox=LS.get('goutbox',[]);
  if(LS.get('gver',0)!==2){cache={};rev=0;LS.set('gver',2)}
  if(LS.get('gcrev',null)!==rev||!cache||typeof cache!=='object'||!Object.keys(cache).length){cache={};rev=0}   // saved copy and its revision do not match (storage was full): load everything fresh   // v2: reload everything once after the date-matching fix
  // old queue entries ({op,p,v}) keep working: they get an id and are sent whole
  outbox=(Array.isArray(outbox)?outbox:[]).filter(o=>o&&o.p).map(o=>Object.assign({id:uid(),t:Date.now()},o));
  outbox.forEach(o=>{if(o.op==='set')cache[o.p]=clone(o.v);else delete cache[o.p]});
  const srv={};Object.keys(cache).forEach(p=>{if(!outbox.some(o=>o.p===p))srv[p]=clone(cache[p])});   // last copy the server confirmed
  const loaded=new Set(rev?Object.keys(cache).map(dayOf).concat(['config']):[]);
  const subs=new Set(),dayP={};
  let busy=false,state='',inflight=null,failN=0,offline=false,noPatch=false,retryT=0,savedAt=0,heldFire=false;
  let ofs=LS.get('gofs',0);window.SRV_OFS=ofs;
  // unsent changes: kept in localStorage AND in IndexedDB (a second copy that survives a full or cleared localStorage)
  const IDB=(()=>{let dbp=null;const open=()=>dbp||(dbp=new Promise((ok,no)=>{try{const r=indexedDB.open('fisTA',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}}));
    return {put(k,v){if(!window.indexedDB)return;open().then(db=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k)}).catch(()=>{})},
      get(k){if(!window.indexedDB)return Promise.resolve(null);return open().then(db=>new Promise(ok=>{const r=db.transaction('kv').objectStore('kv').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)})).catch(()=>null)}}})();
  let boxT=LS.get('gboxT',0);
  function saveBox(){boxT=Date.now();const ok=LS.set('goutbox',outbox)&&LS.set('gboxT',boxT);if(!ok)storageWarn();IDB.put('goutbox',{t:boxT,box:outbox.map(o=>Object.assign({},o))})}
  IDB.get('goutbox').then(b=>{if(!b||!Array.isArray(b.box)||!(b.t>boxT))return;   // the IndexedDB copy is newer: localStorage lost or could not keep the latest changes
    const have=new Set(outbox.map(o=>o.id));let n=0;b.box.forEach(o=>{if(o&&o.p&&!have.has(o.id)){outbox.push(o);if(o.op==='set')cache[o.p]=clone(o.v);else delete cache[o.p];n++}});
    if(n){saveBox();fireNow();status();pull()}});
  let pT=0;
  function saveCache(){clearTimeout(pT);pT=0;const k=keep(),c={};Object.keys(cache).forEach(p=>{if(k.has(dayOf(p)))c[p]=cache[p]});
    if(LS.set('gcache',c)){LS.set('grev',rev);LS.set('gcrev',rev)}else{try{localStorage.removeItem('fisTA:gcache')}catch(e){}LS.set('grev',0);LS.set('gcrev',-1);storageWarn()}}
  function persistLater(){if(!pT)pT=setTimeout(saveCache,800)}
  addEventListener('pagehide',()=>{saveCache();saveBox()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){saveCache();saveBox()}});
  function status(){
    const n=outbox.length;let s;try{if(window.FIS&&FIS.setPending)FIS.setPending(n)}catch(e){}
    if(offline)s=n?'Offline – '+n+' change'+(n>1?'s':'')+' pending':'Offline – saved on this phone';
    else if(failN)s='Save failed – retrying'+(n?' ('+n+')':'');
    else if(n)s='Saving…'+(n>1?' ('+n+')':'');
    else s=Date.now()-savedAt<4000?'Saved ✓':'Live ✓';
    if(s!==state){state=s;setSync(s);const b=$('localBanner');if(b)b.classList.toggle('hide',!offline)}
    if(s==='Saved ✓')setTimeout(status,4200);
  }
  function pending(p){return outbox.some(o=>o.p===p)}
  function clock(r){if(r&&r.now){const o=r.now-Date.now();if(Math.abs(o-ofs)>30000||!LS.get('gofs',null)){ofs=Math.abs(o)<120000?0:o;window.SRV_OFS=ofs;LS.set('gofs',ofs)}}}
  // apply data from the server; returns true when something visible changed
  function apply(docs){let ch=false;(docs||[]).forEach(d=>{
      if(d.del){delete srv[d.p];if(pending(d.p))return;if(d.p in cache){delete cache[d.p];ch=true}return}
      srv[d.p]=d.j;if(pending(d.p))return;
      if(!same(cache[d.p],d.j)){cache[d.p]=d.j;ch=true}});
    return ch}
  // redraw: batch all subscriptions into one render, and hold remote updates while the person is busy
  function fireNow(){heldFire=false;RB++;try{subs.forEach(s=>s.fire())}finally{RB--}if(RP){RP=false;render()}}
  function fireRemote(){if(uiBusy()){if(!heldFire){heldFire=true;waitIdle()}return}fireNow()}
  function waitIdle(){setTimeout(()=>{if(!heldFire)return;if(uiBusy())waitIdle();else fireNow()},900)}
  function colSnap(path){const pre=path+'/',docs=[];Object.keys(cache).forEach(p=>{if(p.startsWith(pre)&&!p.slice(pre.length).includes('/')){const v=cache[p];docs.push({id:p.slice(pre.length),data:()=>clone(v)})}});
    return {metadata:{fromCache:!loaded.has(dayOf(pre))},docs}}
  function ensure(days){const need=[...new Set(days)].filter(d=>d!=='config'&&!loaded.has(d)&&!dayP[d]);
    if(need.length||(!loaded.has('config')&&!dayP.config)){
      const p=call('days',[need]).then(r=>{clock(r);rev=rev?Math.min(rev,r.rev):r.rev;const ch=apply(r.docs);loaded.add('config');need.forEach(d=>loaded.add(d));offline=false;persistLater();fireRemote();status()})
        .catch(e=>{if(e.net)offline=true;status();throw e}).finally(()=>{need.forEach(d=>delete dayP[d]);if(!need.length)delete dayP.config});
      need.forEach(d=>dayP[d]=p);if(!need.length)dayP.config=p;}
    return Promise.all([...new Set(days)].map(d=>dayP[d]||dayP.config).filter(Boolean)).catch(()=>{});}
  // field-level difference (two levels deep) between what the server had and what we have now
  const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  function diff(a,b,dep){a=a||{};const P={};let any=false;
    Object.keys(b).forEach(k=>{if(!(k in a)){if((dep||0)<2&&isObj(b[k])&&Object.keys(b[k]).length){const sp=diff({},b[k],(dep||0)+1);(P.o=P.o||{})[k]=sp;any=true}else{(P.s=P.s||{})[k]=b[k];any=true}}else if(!same(a[k],b[k])){
      if((dep||0)<2&&isObj(a[k])&&isObj(b[k])){const sp=diff(a[k],b[k],(dep||0)+1);if(sp){(P.o=P.o||{})[k]=sp;any=true}}else{(P.s=P.s||{})[k]=b[k];any=true}}});
    Object.keys(a).forEach(k=>{if(!(k in b)){(P.d=P.d||[]).push(k);any=true}});
    return any?P:null}
  function patchInto(doc,P){doc=isObj(doc)?doc:{};if(P.s)Object.keys(P.s).forEach(k=>doc[k]=clone(P.s[k]));if(P.d)P.d.forEach(k=>delete doc[k]);if(P.o)Object.keys(P.o).forEach(k=>doc[k]=patchInto(doc[k],P.o[k]));return doc}
  function drop(o){const i=outbox.indexOf(o);if(i>=0)outbox.splice(i,1);saveBox()}
  function retryLater(){clearTimeout(retryT);retryT=setTimeout(pull,Math.min(30000,1000*Math.pow(2,Math.max(0,Math.min(failN,6)-1)))*(0.8+Math.random()*0.4))}
  async function flush(){
    while(outbox.length){const o=outbox[0];inflight=o;status();
      let op=o.op,args;
      if(op==='set'&&'base' in o&&!noPatch){const d=diff(o.base||{},o.v);if(!d){drop(o);inflight=null;continue}
        /* 29 Dec: a regular list (stay back / walk) is changed one child at a time. A write that would remove many children at once comes from a phone whose copy was out of date – keep the children, apply only the additions. */
        if(/^config\/(sbRegular|walkRegular)$/.test(o.p)&&d.o&&d.o.kids&&d.o.kids.d&&d.o.kids.d.length>3){try{clog('Blocked mass removal from '+o.p+': '+d.o.kids.d.length+' children')}catch(e){}delete d.o.kids.d;if(!d.o.kids.s&&!d.o.kids.o)delete d.o.kids;if(!Object.keys(d.o).length)delete d.o}
        op='patch';args=[o.p,d,o.id]}
      else args=op==='set'?[o.p,o.v,o.id]:[o.p];
      try{const r=await call(op,args);offline=false;failN=0;clock(r);savedAt=Date.now();
        const newer=outbox.some(x=>x!==o&&x.p===o.p);
        if(op==='del'){delete srv[o.p]}
        else{const merged=r&&r.j?r.j:(op==='patch'?patchInto(clone(o.base),args[1]):o.v);srv[o.p]=clone(merged);
          if(!newer&&!same(cache[o.p],merged)){cache[o.p]=clone(merged);persistLater();drop(o);inflight=null;fireRemote();continue}}
        drop(o);inflight=null;savedAt=Date.now();
      }catch(e){inflight=null;
        if(e.net){offline=true;failN++;status();if(navigator.onLine!==false)retryLater();return false}
        if(op==='patch'&&/Unknown request/i.test(e.message)){noPatch=true;continue}   // server not updated yet: send whole records this session
        if(e.login){status();return false}
        if(/Bad record|too large/i.test(e.message)){const f=LS.get('gfailed',[]);f.push(Object.assign({err:e.message},o));LS.set('gfailed',f.slice(-50));drop(o);
          showWarn('Could not save one entry ('+e.message+'). It is kept on this phone – tell the Director.');continue}
        failN++;status();retryLater();return false}}
    inflight=null;status();return true;}
  async function pull(){if(busy)return;busy=true;
    try{if(!(await flush()))return;
      const days=[...loaded].filter(d=>d!=='config').sort().slice(-40);
      const r=await call('sync',[rev,days]);offline=false;clock(r);
      if(r.rev<rev){Object.keys(cache).forEach(p=>{if(!pending(p))delete cache[p]});loaded.clear();rev=0;saveCache();busy=false;await ensure([...keep()]);return}
      rev=r.rev;const ch=apply(r.docs);persistLater();status();if(ch)fireRemote();
    }catch(e){if(e.net)offline=true;status()}finally{busy=false}}
  // poll every 20–30 s while the screen is visible; pull at once when the phone comes back online or to the app
  (function tick(){setTimeout(()=>{if(!document.hidden)pull();tick()},20000+Math.random()*10000)})();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull()});addEventListener('online',()=>{offline=false;pull()});
  addEventListener('fis-relogin',()=>{failN=0;pull()});
  setTimeout(pull,1500);
  function write(op,p,v){
    const before=pending(p)?undefined:clone(srv[p]);
    if(op==='set')cache[p]=clone(v);else delete cache[p];
    const last=outbox.length?outbox.filter(o=>o.p===p).pop():null;
    if(last&&last!==inflight&&last.op===op&&op==='set'){last.v=clone(v);last.t=Date.now()}   // same record, not yet sent: the newer value includes both edits
    else{const base=last?(last.op==='set'?clone(last.v):null):before;outbox.push({id:uid(),t:Date.now(),op,p,v:op==='set'?clone(v):undefined,base:base==null?null:base})}
    saveBox();persistLater();fireNow();status();pull();return Promise.resolve()}
  return {
    pendingCount:()=>outbox.length,
    configRead:()=>loaded.has('config'),
    configLoaded:()=>loaded.has('config')&&!outbox.some(o=>o.p.startsWith('config/')),
    collection(path){return {
      onSnapshot(cb){const sub={fire(){cb(colSnap(path))}};subs.add(sub);sub.fire();ensure([dayOf(path+'/')]);return()=>subs.delete(sub)},
      async get(){await ensure([dayOf(path+'/')]);return colSnap(path)}}},
    doc(path){return {
      onSnapshot(cb){const sub={fire(){const v=cache[path];cb({exists:v!=null,data:()=>clone(v)})}};subs.add(sub);sub.fire();ensure(['config']);return()=>subs.delete(sub)},
      set(v){return write('set',path,v)},delete(){return write('del',path)}}},
    prefetch(dates){const need=dates.filter(d=>!loaded.has(d));const parts=[];for(let i=0;i<need.length;i+=31)parts.push(ensure(need.slice(i,i+31)));return Promise.all(parts)}
  };
})();

/* ---------- state ---------- */
const S={date:todayStr(),view:(v=>['home','duty','late','unif','early','lunch','rem','sb','day','dep','dash','school','alloc','smt','rp','ha'].includes(v)?v:'school')(LS.get('view','duty')),veh:{},gate:{},sb:{},alloc:{},sbReg:{},walkReg:{},out:{},derr:{},sbSeg:LS.get('sbSeg','sb'),ss:{},ssList:{},managers:[],privVan:{},lateAfter:'07:45',openVeh:null,depVeh:null};
let unsubs=[];
function subscribeDate(){
  unsubs.forEach(u=>u&&u());unsubs=[];
  const d=S.date;
  unsubs.push(store.subCol('att/'+d+'/veh',o=>{S.veh=o;render()}));
  unsubs.push(store.subCol('att/'+d+'/gate',o=>{S.gate=o;render()}));
  unsubs.push(store.subCol('att/'+d+'/sb',o=>{S.sb=o;render()}));
  unsubs.push(store.subCol('att/'+d+'/out',o=>{S.out=o;render()}));
  unsubs.push(store.subCol('att/'+d+'/derr',o=>{S.derr=o;render()}));
  unsubs.push(store.subCol('att/'+d+'/ss',o=>{S.ss=o;render()}));
}
function subscribeConfig(){
  store.subDoc('config/alloc',o=>{S.alloc=(o&&o.map)||{};render()});
  store.subDoc('config/sbRegular',o=>{S.sbReg=(o&&o.kids)||{};render();sbRegRestore(o)});
  store.subDoc('config/walkRegular',o=>{S.walkReg=(o&&o.kids)||{};render()});
  store.subDoc('config/settings',o=>{S.settings=o||{};if(o)S.settingsLoaded=true;S.lateAfter=(o&&o.lateAfter)||'08:00';S.lateAfterPP=(o&&o.lateAfterPP)||'09:00';
    const nl=(o&&o.left)?o.left:LEFT_DEFAULT;const back=Object.keys(LEFT).some(id=>!nl[id]);LEFT=Object.assign({},nl);applyLeft(LEFT);
    if(back)toast('A student was restored – close and reopen the app to see them');render()});
  store.subCol('config',o=>{const m={};Object.keys(o).forEach(k=>{if(k.startsWith('ss-'))m[k.slice(3)]=o[k]});S.ssList=m;S.ssListLoaded=true;render();if(SSR.st==='ok')ssAutoSync()});
  store.subDoc('config/privateVan',o=>{S.privVan=(o&&o.kids)||{};render()});
  store.subDoc('config/managers',o=>{S.managers=(o&&o.names)||[];fillStaffSelects();fillSbBy();render()});
}
const staffOf=k=>{const a=S.alloc[k];return a?(ALLOC_FIX[a]||canonName(a)):defaultStaff(VBY[k])};
const ALL_V='All Vehicles';
const isMgr=w=>w===ALL_V||S.managers.includes(w);
// who is recorded as marker: the selected staff, or for 'All Vehicles' the vehicle's in-charge (or logged-in user)
const markBy=(sel,vk)=>{const w=$(sel).value;return w===ALL_V?((window.FIS_ME||'')+(window.FIS_ME?' (All Vehicles)':'')||staffOf(vk)):w};
const vehOf=w=>isMgr(w)?VEH:VEH.filter(v=>staffOf(v.k)===w);
const LATE_NAMES=["Chandan Soni (Gate)","Narendra Dara (Gate)"];
const FO_NAMES=["Harshvardhan Soni Sir (Front Office)","Vaishali Ma'am (Front Office)","Preeti Jain Ma'am (Front Office)"];
function modeOf(k){if(k.walk)return S.privVan[k.id]?'Private Van':'By Walk';const t=VBY[k.v].t;return t==='Auto'?'Auto':t==='Bus'?'Bus':t==='Van'?'School Van':(k.v==='VI'?'School Van':'Bus')}
function modeLabel(k){return k.walk?modeOf(k):VBY[k.v].l}
const PL_NAMES=["Sarita Ma'am (PL)","Santosh Sir (PL)","Shubhangi Ma'am (PL)"];  /* 28 Dec: Poonam, Garima, Renu Harsh have left */
const LEFT_BY=/^(poonam|garima|renu harsh|neetu|tanushree|megha|pooja ma'am|pooja chauhan|khushi|shaan|bhagyashree|shivika)\b/i;  /* staff who left: never offered or kept as "Earlier choice" */
const PM_NAMES=["Sanjana Ma'am (PM)","Karishma Ma'am (PM)","Divyanshi Ma'am (PM)","Diksha Ma'am (PM)"];
const CM_NAMES=["Mansi Ma'am (CM)","Rashami Ma'am (CM)","Upendra Sir (CM)","Saba Ma'am (CM)"];
function meTeacher(){const n=(window.FIS_ME||'').trim();return n?n+' (Staff)':''}
function fillSbBy(){$('sbBy').innerHTML=byOpts(LS.get('sbBy','__ME'),[['PL – Classes 6 to 11',PL_NAMES],['PM – Classes 1 to 5',PM_NAMES],['Front Office',FO_NAMES],['Managers',mgrNames()]])}
function fillStaffSelects(){
  const opts=(cur)=>'<option'+(cur===ALL_V?' selected':'')+'>'+ALL_V+'</option><optgroup label="Vehicle duty staff">'+STAFF.map(s=>'<option'+(s===cur?' selected':'')+'>'+esc(s)+'</option>').join('')+'</optgroup>'+
    (S.managers.length?'<optgroup label="Managers – all vehicles">'+S.managers.map(s=>'<option'+(s===cur?' selected':'')+'>'+esc(s)+'</option>').join('')+'</optgroup>':'');
  const lsN=k=>{const v=LS.get(k,'');const c=v?(ALLOC_FIX[v]||canonName(v)):'';return c&&(c===ALL_V||STAFF.includes(c)||S.managers.includes(c))?c:''};
  $('dutyStaff').innerHTML=opts(lsN('staff')||STAFF[0]);
  $('depStaff').innerHTML=opts(lsN('depStaff')||lsN('staff')||STAFF[0]);
  $('gateBy').innerHTML=byOpts(LS.get('gateBy','__ME'),[['Front Office',FO_NAMES],['Managers',mgrNames()]]);
}

/* ===== shared: class names, marked-by, class picker, class strips ===== */
const GNAME={'P.G.':'P.G.','Nursery':'Nursery','L.KG.':'L.KG.','U.KG.':'U.KG.'};
function gradeName(g){return GNAME[g]||('Class '+(ORD[g]||g))}
function clsName(c){const [g,s]=String(c||'').split(' - ');return gradeName(g)+(s?' – '+s:'')}
function secLbl(c){const [g,s]=String(c||'').split(' - ');return (ORD[g]||g)+(s?'-'+s:'')}
function fmtDL(d){return new Date(d+'T00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}
const byName=(a,b)=>a.name.localeCompare(b.name);
const ALLBY='__ALL';
function mgrNames(){return S.managers.map(m=>m+' (Manager)')}
function byOpts(cur,groups){const me=(window.FIS_ME||'').trim();const base=x=>canonName(String(x).split(' (')[0].trim()).toLowerCase();
  const all=groups.flatMap(g=>g[1]);let mine=me?all.find(x=>base(x)===canonName(me).toLowerCase()):null;
  if(me&&!mine){mine=me+' (Staff)';groups=[['You – signed in',[mine]]].concat(groups)}
  if(cur&&cur!=='__ME'&&LEFT_BY.test(String(cur)))cur='__ME';
  if(cur==='__ME')cur=mine||ALLBY;
  if(cur&&cur!==ALLBY&&!groups.some(g=>g[1].includes(cur)))groups=groups.concat([['Earlier choice',[cur]]]);
  return '<option value="'+ALLBY+'"'+(cur===ALLBY?' selected':'')+'>All (view only)</option>'+groups.map(g=>g[1].length?'<optgroup label="'+g[0]+'">'+g[1].map(s=>'<option'+(s===cur?' selected':'')+'>'+esc(s)+'</option>').join('')+'</optgroup>':'').join('')}
function needBy(id){if($(id).value!==ALLBY)return false;toast('Choose your name in "Marked by" to mark');return true}
function byShort(b){return canonName(String(b||'').replace(/ \((Front Office|Gate|PL|PM|Manager)\)/,''))}
function cpGet(key){S.cp=S.cp||{};if(!S.cp[key])S.cp[key]=(LS.get('cp_'+key,[])||[]).filter(c=>CLASSES.includes(c));return S.cp[key]}
function cpSet(key,arr){S.cp=S.cp||{};S.cp[key]=CLASSES.filter(c=>arr.includes(c));LS.set('cp_'+key,S.cp[key]);render()}
function cpHas(key,cls){const a=cpGet(key);return !a.length||a.includes(cls)}
function cpList(key){const a=cpGet(key);return a.length?a:CLASSES}
const cpNorm=x=>String(x).toLowerCase().replace(/[\s.\-–]/g,'');
function cpSecs(key){const a=new Set(cpGet(key));const q=cpNorm((S.cpQ||{})[key]||'');
  const list=(key==='ss'?SS_CLS():key==='smt'?SMT_CLS():CLASSES).filter(c=>!q||cpNorm(secLbl(c)).includes(q)||cpNorm(clsName(c)).includes(q));
  return list.length?list.map(c=>'<button class="cpc sm'+(a.has(c)?' on':'')+'" data-cps="'+key+'|'+esc(c)+'">'+esc(secLbl(c))+'</button>').join(''):'<span class="muted">No class found.</span>'}
function cpHtml(key,gl){const a=new Set(cpGet(key));const open=(S.cpOpen||{})[key];
  return '<div class="cpk"><label class="f">Classes'+(a.size?' · '+a.size+' selected':' · all')+'</label><div class="cprow"><button class="cpc'+(a.size?'':' on')+'" data-cpall="'+key+'">All classes</button>'+
    (gl||GRADES).map(g=>{const secs=CLASSES.filter(c=>c.split(' - ')[0]===g);const n=secs.filter(c=>a.has(c)).length;return '<button class="cpc'+(n===secs.length?' on':n?' half':'')+'" data-cpg="'+key+'|'+esc(g)+'">'+esc(ORD[g]||g)+'</button>'}).join('')+'</div>'+
    '<details class="cpsec"'+(open?' open':'')+' data-cpd="'+key+'"><summary>Search / choose sections</summary><input type="search" class="cpq" data-cpq="'+key+'" placeholder="Search class – e.g. 4, LKG, 7B" value="'+esc((S.cpQ||{})[key]||'')+'" autocomplete="off"><div class="cprow" data-cpbox="'+key+'">'+cpSecs(key)+'</div></details></div>'}
function cpRender(elId,key){const el=$(elId);const ae=document.activeElement;if(ae&&el.contains(ae)&&ae.classList.contains('cpq'))return;el.innerHTML=cpHtml(key)}
function catHead(title,n,c){return '<div class="cathead c-'+(c||'')+'"><span>'+esc(title)+'</span><b>'+n+'</b></div>'}
function nrow(name,det,right){return '<div class="nb"><div class="nn">'+name+'</div>'+(det?'<div class="nd">'+det+'</div>':'')+'</div>'+(right?'<div class="nr">'+right+'</div>':'')}
function strips(rows,rowFn,opt){opt=opt||{};const by={};rows.forEach(r=>(by[r.k.cls]=by[r.k.cls]||[]).push(r));const cl=CLASSES.filter(c=>by[c]);
  if(!cl.length)return '<p class="muted empty">'+(opt.empty||'None.')+'</p>';
  return cl.map(c=>'<div class="cstrip"><span>'+esc(clsName(c))+'</span><small>'+by[c].length+'</small></div>'+by[c].sort(opt.sort||((a,b)=>a.k.name.localeCompare(b.k.name))).map((r,i)=>{const at=opt.attr?opt.attr(r):'';return '<div '+(/class="/.test(at)?'':'class="nrow"')+at+'><span class="no">'+(i+1)+'</span>'+rowFn(r)+'</div>'}).join('')).join('')}
const dots=a=>a.filter(Boolean).join(' · ');
/* ---------- per-kid computation ---------- */
function sbOf(id){const fo=((S.gate[id]||{}).out||{}).type;if(fo==='SB')return true;if(fo==='VEH'||fo==='EARLY'||fo==='GOWALK'||fo==='HOME')return false;const c=KID[id].cls;if((((S.ss||{})[seg(c)]||{}).kids||{})[id]==='P')return true;const day=S.sb[seg(c)];const ov=day&&day.kids?day.kids[id]:undefined;return ov===undefined?!!S.sbReg[id]:(ov===true||ov==='D')}
// Doubt case: kept back from the vehicle until Front Office confirms with the parent
function sbDoubt(id){if(((S.gate[id]||{}).out||{}).type)return false;const day=S.sb[seg(KID[id].cls)];return !!(day&&day.kids&&day.kids[id]==='D')}
function sbState(id){return sbDoubt(id)?'D':sbOf(id)}
function kidStatus(id){
  const k=KID[id];const g=S.gate[id]||{};const it=g.in&&g.in.type;const ot=g.out&&g.out.type;
  if(k.walk){
    const IN=it==='ABS'?'A':it?it:'W';const present=IN!=='A';
    const OUT=!present?'':ot==='EARLY'?'EARLY':ot==='HOME'?'HOME':sbOf(id)?'SB':'HOME';
    return {IN,OUT,present,m:null,g,fo:!!(it||ot)};
  }
  const vd=S.veh[k.v]||{};const m=(vd.marks||{})[k.n];
  let IN, present=false;
  if(it==='ABS'){IN='A'}
  else if(it){IN=it;present=true}
  else if(m==='P'){IN='P';present=true}
  else if(m==='PD'){IN='PD';present=true}
  else if(m==='A'){IN='A'}
  else IN='U';
  let OUT='';
  if(present){
    if(ot==='EARLY')OUT='EARLY';
    else if(ot==='GOWALK')OUT='GOWALK';
    else if(ot==='VEH')OUT='VEH';
    else if(ot==='SB')OUT='SB';
    else if(m==='PD'&&(vd.depBy||{})[k.n]==='PARENT')OUT='GOWALK';
    else if(S.walkReg[id])OUT='GOWALK';
    else if(sbOf(id))OUT='SB';
    else OUT='VEH';
  }
  return {IN,OUT,present,m,g,fo:!!(it||ot)};
}
const LBL={PD:'Dropped by Parent',PRES:'Present (on time)',W:'By walk',HOME:'Home – By Walk',ABS:'Absent (FO)',P:'Present',A:'Absent',U:'Pending',LATE:'Late Arrival',WALKIN:'Came by walk',EARLY:'Leaving Early',GOWALK:'Bus Child (Parent Pick Up)',SB:'Stayback',VEH:'Boarding Vehicle'};
function vehStats(v){
  const s={roll:v.kids.length,bus:0,abs:0,un:0,late:0,walkin:0,early:0,gowalk:0,sb:0,dep:0,present:0};
  v.kids.forEach(k=>{const st=kidStatus(v.k+'-'+k[0]);
    if(st.IN==='P'||st.IN==='PRES')s.bus++;else if(st.IN==='A')s.abs++;else if(st.IN==='U')s.un++;else if(st.IN==='LATE')s.late++;else if(st.IN==='WALKIN'||st.IN==='PD')s.walkin++;
    if(st.present)s.present++;
    if(st.OUT==='EARLY')s.early++;else if(st.OUT==='GOWALK')s.gowalk++;else if(st.OUT==='SB')s.sb++;else if(st.OUT==='VEH')s.dep++;});
  const vd=S.veh[v.k];s.submitted=!!(vd&&vd.submitted);s.time=vd&&vd.time||'';s.by=vd&&vd.by||'';
  return s;
}

/* ---------- views ---------- */
function setView(v){if(!NAV.nav&&S.view&&S.view!==v&&NAV.ready){NAV.stack.push(S.view);if(NAV.stack.length>20)NAV.stack.shift()}S.view=v;LS.set('view',v);const TV=['duty','dep','dash'];document.querySelectorAll('nav button,.gear').forEach(b=>b.classList.toggle('on',b.dataset.v===v||(b.dataset.v==='duty'&&TV.includes(v))));
  const sec=v==='home'?'dash':v;['ha','rp','smt','ss','duty','late','unif','early','lunch','dlv','rem','sb','day','dep','dash','school','alloc'].forEach(x=>$('v-'+x).classList.toggle('hide',x!==sec));
  tsegRender();if(v==='home'){if(!['smart','rec'].includes($('dashV').value))$('dashV').value='smart'}else if(v==='dash'){if(!REPV.some(x=>x[0]===$('dashV').value))$('dashV').value=LS.get('repV','today')}
render()}

/* 28 Dec: tab 2 "Transport" = Arrival · Departure · Reports (old tabs 1, 9 and 12). Dashboard (home) = the overview + all records. */
const REPV=[['today','📋 Today – vehicle-wise'],['vehw','🚌 Departure audit'],['week','📅 Date-wise audit'],['arr','📈 Trends']];
function tsegRender(){const v=S.view;document.querySelectorAll('.tseg').forEach(el=>{el.classList.toggle('home',v==='home');el.innerHTML=[['duty','🌅 Arrival','Morning boarding'],['dep','🌇 Departure','Evening boarding'],['dash','📊 Reports','Today · audit · trends']].map(x=>'<button class="'+(v===x[0]?'on':'')+'" data-v="'+x[0]+'">'+x[1]+'<span class="tsn">'+x[2]+'</span></button>').join('')})}
function repChips(){const el=$('repChips');if(!el)return;const dv=$('dashV').value;let h='';
  const main=S.view==='home'?[['smart','⭐ Overview'],['rec','🗂 All records']]:REPV;
  h+='<div class="rcrow main">'+main.map(x=>'<button class="'+(dv===x[0]?'on':'')+'" data-repv="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>';
  const fr=(id,lbl,key)=>{const sel=$(id);if(!sel||sel.classList.contains('hide'))return '';return '<div class="rcrow"><span class="rcl">'+lbl+'</span>'+[...sel.options].map(o=>'<button class="'+(o.value===sel.value?'on':'')+'" data-'+key+'="'+esc(o.value)+'">'+esc(o.textContent)+'</button>').join('')+'</div>'};
  h+=fr('dashF','Vehicles','repf')+fr('dashS','Duty staff','reps');el.innerHTML=h;
  const hero=$('dHero');if(hero){hero.classList.toggle('hide',S.view!=='home'||dv!=='smart');if(S.view==='home'&&dv==='smart')hero.innerHTML=heroHtml()}}
function heroHtml(){let T={roll:0,present:0,abs:0,un:0,late:0,walkin:0,early:0,gowalk:0,sb:0,dep:0};let am=0,pm=0,err=0;const L=VEH.filter(v=>!PP_VEH.test(v.k));
  VEH.forEach(v=>{const x=vehStats(v);Object.keys(T).forEach(k=>T[k]+=x[k]);if(x.submitted)am++;if((S.out[v.k]||{}).submitted)pm++;err+=((S.derr[v.k]||{}).items||[]).length});
  const pc=T.roll?Math.round(T.present*100/T.roll):0;const d=new Date(S.date+'T00:00');
  const box=(l,v,c,e,bar)=>'<div><span>'+l+'</span><b class="'+(c||'')+'">'+v+'</b>'+(e?'<em>'+e+'</em>':'')+(bar!==undefined?'<div class="dhbar"><i style="width:'+bar+'%"></i></div>':'')+'</div>';
  return '<h2>Good '+(new Date().getHours()<12?'morning':new Date().getHours()<17?'afternoon':'evening')+' · '+esc(d.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'}))+'</h2><div class="sub">Student Entry Exit · today at a glance (transport children)</div><div class="dhg">'+
    box('Present in school',T.present,'g',pc+'% of '+T.roll,pc)+box('Absent',T.abs,T.abs?'r':'ok',T.un?T.un+' not marked yet':'all marked')+
    box('Arrival sheets',am+'/'+VEH.length,am===VEH.length?'ok':'g',VEH.length-am?(VEH.length-am)+' vehicles pending':'all submitted',VEH.length?Math.round(am*100/VEH.length):0)+
    box('Departure sheets',pm+'/'+VEH.length,pm===VEH.length?'ok':'g',err?err+' departure errors':'no errors',VEH.length?Math.round(pm*100/VEH.length):0)+
    box('Late / walk-in',T.late+T.walkin,'')+box('Early + pick-up',T.early+T.gowalk,'')+box('Stay back',T.sb,'')+box('Going by vehicle',T.dep,'')+'</div>'}
function renderToday(list){
  const T={roll:0,bus:0,abs:0,un:0,late:0,walkin:0,early:0,gowalk:0,sb:0,dep:0,present:0,sub:0,b:0,pm:0,err:0};
  const u=x=>x==='OK'?'<span class="tag t-P">✓</span>':x==='NOT'?'<span class="tag t-A">✗</span>':'<span class="muted">–</span>';
  const rows=list.map(v=>{const s=vehStats(v);const od=S.out[v.k]||{};const de=S.derr[v.k]||{};const ch=de.checks||{};const b=Object.keys(od.marks||{}).length;const ne=(de.items||[]).length;
    ['roll','bus','abs','un','late','walkin','early','gowalk','sb','dep','present'].forEach(k=>T[k]+=s[k]);if(s.submitted)T.sub++;T.b+=b;if(od.submitted)T.pm++;T.err+=ne;
    const am=s.submitted?'<span class="pill done">'+esc(s.time||'Done')+'</span>':s.un<s.roll?'<span class="pill part">Partial</span>':'<span class="pill pend">Pending</span>';
    const pmS=od.submitted?'<span class="pill done">'+esc(od.time||'Done')+'</span>':b?'<span class="pill part">Partial</span>':'<span class="pill pend">Pending</span>';
    return '<tr class="click" data-veh="'+v.k+'"><td><b>'+esc(v.l)+'</b></td><td class="l">'+esc(staffOf(v.k))+'</td><td>'+s.roll+'</td><td>'+s.bus+'</td><td style="color:var(--a)">'+(s.abs||'')+'</td><td>'+(s.un||'')+'</td><td>'+(s.late+s.walkin||'')+'</td><td>'+am+'</td><td><b>'+s.dep+'</b></td><td>'+b+'</td><td>'+(s.early||'')+'</td><td>'+(s.gowalk||'')+'</td><td>'+(s.sb||'')+'</td><td>'+u(ch.driver)+' '+u(ch.conductor)+'</td><td style="color:var(--a)">'+(ne?'<b>'+ne+'</b>':'')+'</td><td>'+pmS+'</td></tr>'}).join('');
  $('dashT').classList.add('tdt');
  $('dashT').innerHTML='<thead><tr><th rowspan="2">Vehicle</th><th rowspan="2">Duty</th><th rowspan="2">Total</th><th colspan="5" class="am">🌅 Morning arrival</th><th colspan="8" class="pm">🌇 Evening departure</th></tr><tr><th class="am">IN</th><th class="am">Absent</th><th class="am">Not marked</th><th class="am">Late / walk-in</th><th class="am">Sheet</th><th class="pm">Going</th><th class="pm">Boarded</th><th class="pm">Early</th><th class="pm">By walk</th><th class="pm">SB</th><th class="pm">Uniform D · C</th><th class="pm">Errors</th><th class="pm">Sheet</th></tr></thead><tbody>'+rows+
    '<tr class="tot"><td>Total</td><td class="l">'+T.sub+'/'+list.length+' · '+T.pm+'/'+list.length+'</td><td>'+T.roll+'</td><td>'+T.bus+'</td><td>'+T.abs+'</td><td>'+T.un+'</td><td>'+(T.late+T.walkin)+'</td><td>'+T.sub+'/'+list.length+'</td><td>'+T.dep+'</td><td>'+T.b+'</td><td>'+T.early+'</td><td>'+T.gowalk+'</td><td>'+T.sb+'</td><td></td><td>'+T.err+'</td><td>'+T.pm+'/'+list.length+'</td></tr></tbody>';
  $('kpis').innerHTML=[['Transport students',T.roll],['Present in school',T.present,'var(--p)'],['Absent',T.abs,'var(--a)'],['Not marked',T.un,'var(--un)'],['Arrival sheets',T.sub+'/'+list.length],['Late / walk-in',T.late+T.walkin,'var(--late)'],['Early + pick-up',T.early+T.gowalk,'var(--early)'],['Stay back',T.sb,'var(--sb)'],['Going by vehicle',T.dep,'var(--brand)'],['Departure sheets',T.pm+'/'+list.length],['Departure errors',T.err,'var(--a)']].map(k=>'<div class="kpi"><span>'+k[0]+'</span><b style="color:'+(k[2]||'var(--ink)')+'">'+k[1]+'</b></div>').join('');
  S.lastReport={list,T};
  const errs=[];list.forEach(v=>((S.derr[v.k]||{}).items||[]).forEach(it=>errs.push([v,it])));
  $('dashNote').textContent='Tap a vehicle for the child-wise IN / OUT sheet. Going = Present in school − Leaving early − Going by walk − Stay back.';
  $('dashExtra').classList.remove('hide');
  $('dashExtra').innerHTML=(errs.length?'<div class="row"><h2 style="margin:0">⚠ Departure errors</h2><button class="btn ghost sm" id="berrDayCp">Copy day-wise message</button><button class="btn sm" id="berrDayWa">Send to WhatsApp</button></div><div class="tw" style="max-height:none"><table><tr><th>Vehicle</th><th>Error</th><th>Child</th><th>Remark</th><th>By / time</th></tr>'+errs.map(([v,it])=>'<tr><td><b>'+esc(v.l)+'</b></td><td><span class="tag t-A">'+esc(it.type)+'</span></td><td class="l">'+(it.kid&&KID[it.kid]?esc(KID[it.kid].name)+' <span class="muted">'+esc(KID[it.kid].cls)+'</span>':'')+'</td><td class="l">'+esc(it.rem||'')+'</td><td>'+esc(it.by||'')+' '+esc(it.time||'')+'</td></tr>').join('')+'</table></div>':'')+morningNames(list)}

/* 29 Dec 2026, 12:54 pm: one save removed 197 children from the regular stay back list (a phone with an out-of-date copy).
   Put them back once, after this phone has read the latest list from the server. Children added since stay; ids only, no names. */
const SBREG_LOST=["A1-2","A1-4","A1-5","A1-7","A13-1","A13-2","A13-3","A13-4","A14-4","A16-12","A16-3","A16-4","A2-1","A2-10","A2-11","A2-2","A2-3","A2-4","A2-5","A2-6","A2-7","A2-8","A2-9","A3-1","A4-1","A4-3","A5-5","A5-7","A6-1","A6-2","A6-3","A6-4","A6-5","A7-1","A7-2","A8-11","A8-4","A8-6","A8-8","A8-9","B1-11","B1-12","B1-17","B1-20","B1-5","B1-7","B10-1","B10-13","B10-17","B10-23","B10-26","B10-27","B11-2","B11-7","B12-3","B12-9","B14-11","B14-6","B14-9","B2-14","B2-15","B2-8","B2-9","B3-19","B3-24","B3-7","B34-15","B4-11","B4-14","B4-2","B4-25","B4-6","B5-16","B5-25","B5-5","B5-6","B8-1","B8-14","B8-16","B8-19","B8-4","B8-6","B8-9","V17-12","V17-6","V18-1","V18-3","V19-1","V19-7","V19-8","V19-9","V20-12","V20-6","V24-2","V28-4","V31-5","V33-5","V33-6","V33-7","V35-10","V35-8","V36-12","W-10","W-101","W-103","W-106","W-109","W-111","W-114","W-121","W-124","W-126","W-140","W-144","W-153","W-156","W-16","W-163","W-166","W-168","W-17","W-173","W-180","W-20","W-212","W-215","W-219","W-222","W-223","W-224","W-226","W-227","W-23","W-232","W-233","W-242","W-243","W-244","W-40","W-44","W-49","W-52","W-56","W-62","W-64","W-67","W-68","W-8","W-82","W-83","W-84","W-86","W-87","W-92","W-99","V18-6","V18-7","V18-8","B2-4","A1-6","W-209","W-13","W-185","W-184","W-162","B34-3","V25-10","B14-16","B4-21","V33-4","B5-3","A1-14","V38-4","B1-2","W-50","B12-11","V37-5","B5-21","W-136","B5-8","B6-13","B13-2","W-248","B5-20","B3-6","V38-12","B34-11","W-43","A8-5","B14-5","B8-15","B14-15","W-143","B3-26","V33-3","W-115","B16-12"];
let sbRestoreT=null;
function sbRegRestore(o){if(!o||o.fix1229||sbRestoreT||!DB||!DB.configLoaded)return;sbRestoreT=setTimeout(()=>{sbRestoreT=null;
  if(!DB.configLoaded()||!navigator.onLine){return}const cur=(S._sbRegDoc=o);const kids=Object.assign({},cur.kids||{});const miss=SBREG_LOST.filter(id=>!kids[id]&&KID[id]);
  if(cur.fix1229)return;miss.forEach(id=>kids[id]=true);store.set('config/sbRegular',Object.assign({},cur,{kids,fix1229:miss.length||1,ts:Date.now()}));if(miss.length)clog('Restored '+miss.length+' children to the regular stay back list')},8000)}

let RB=0,RP=false,lastTouch=0;
function uiBusy(){const m=$('modalRoot');const a=document.activeElement;const typing=!!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='button'&&a.type!=='checkbox'&&a.type!=='radio');
  return !!(m&&m.firstElementChild)||typing||Date.now()-lastTouch<4000}
function render(){
  if(RB){RP=true;return}
  if(S.view==='duty')renderDuty();
  if(S.view==='sb')renderSB();
  if(S.view==='ss')renderSS();
  if(S.view==='smt')renderSmt();
  if(S.view==='rp')renderRoute();
  if(S.view==='ha')renderHA();
  if(S.view==='late')renderLate();
  if(S.view==='early')renderEarly();
  if(S.view==='lunch')renderWell();
  if(S.view==='dlv')renderDlv();
  if(S.view==='rem')renderRem();
  if(S.view==='day')renderDay();
  if(S.view==='unif')renderUnif();
  if(S.view==='dash'||S.view==='home')renderDash();
  if(S.view==='school')renderSchool();
  if(S.view==='dep')renderDep();
  if(S.view==='alloc')renderAlloc();
  if(modalVeh)renderModal();
  if(gatePick)renderFO();
  if(fuPick)renderFuPop();
  if(vfuPick)renderVfuPop();
}

/* DUTY */
const DRV_U=/^(B([1-9]|1[0-6]|34)|B[A-H])$/,CON_U=/^(B(1|2|3|4|5|8|9|10|14|15)|B[A-H])$/;
function hasDrvU(vk){return DRV_U.test(vk)}function hasConU(vk){return CON_U.test(vk)}
function vcardInfo(v){const s=vehStats(v);const vd=S.veh[v.k]||{},od=S.out[v.k]||{};const ch=((S.derr[v.k]||{}).checks)||{};
  const tk=x=>x==='OK'?'<b class="ok">✓</b>':x==='NOT'?'<b class="no">✗</b>':'<b>–</b>';
  const fo=foCountVeh(v);
  let h='<div class="vtime"><div><span>In</span><strong>'+(vd.arr?esc(hm12(vd.arr)):'–')+'</strong></div><div><span>Out</span><strong>'+(od.submitted&&od.time?esc(String(od.time).replace(/^0/,'')):'–')+'</strong></div></div>'+
    '<div class="vstats"><div><span>T</span><strong>'+s.roll+'</strong></div><div class="p"><span>P</span><strong>'+s.bus+'</strong></div><div class="a"><span>A</span><strong>'+s.abs+'</strong></div><div class="s"><span>S</span><strong>'+s.sb+'</strong></div></div>';
  if(fo)h+='<div class="vfo">Front Office updates: '+fo+(s.early||s.late?'<small>'+[s.early?'Early leaver '+s.early:'',s.late?'Late comer '+s.late:''].filter(Boolean).join(' · ')+'</small>':'')+'</div>';
  const u=[];if(hasDrvU(v.k))u.push('<div><em>Driver</em><i>'+'M '+tk(vd.driverU)+' D '+tk(ch.driver)+'</i></div>');if(hasConU(v.k))u.push('<div><em>Conductor</em><i>M '+tk(vd.condU)+' D '+tk(ch.conductor)+'</i></div>');
  if(u.length)h+='<div class="vuni">'+u.join('')+'</div>';
  return h}
function renderDuty(){
  const who=$('dutyStaff').value;
  const mine=vehOf(who);
  $('dutyHint').textContent=isMgr(who)?(who===ALL_V?'All ':'Manager – all ')+mine.length+' vehicles':mine.length?mine.map(v=>v.l).join(', '):'No vehicles allocated';
  if(S.openVeh&&!isMgr(who)&&staffOf(S.openVeh)!==who)S.openVeh=null;
  if(S.openVeh){$('dutyList').classList.add('hide');$('dutyVeh').classList.remove('hide');renderDutyVeh();return}
  $('dutyList').classList.remove('hide');$('dutyVeh').classList.add('hide');
  $('dutyList').innerHTML='<div class="secthead"><i></i><span>'+(isMgr(who)?'All Vehicles':'Assigned Vehicles')+'</span><small>Tap a vehicle to mark attendance</small></div><div class="grid">'+mine.map(v=>{const s=vehStats(v);const marked=s.roll-s.un;
    const pill=s.submitted?'<span class="pill done">Submitted '+esc(s.time)+'</span>':marked?'<span class="pill part">'+marked+'/'+s.roll+' marked</span>':'<span class="pill pend">Pending</span>';
    return '<button class="vcard" data-open="'+v.k+'"><b>'+esc(v.l)+'</b>'+(isPPveh(v.k)?'<div class="st" style="color:var(--late);font-weight:700">Pre-Primary · 9:00 AM – 2:00 PM</div>':'')+(isMgr(who)?'<div class="st">'+esc(staffOf(v.k))+'</div>':'')+vcardInfo(v)+'<div style="margin-top:6px">'+pill+'</div></button>'}).join('')+'</div>';
}
let draft=null; // local edits before save for the open vehicle
function renderDutyVeh(){
  const v=VBY[S.openVeh];const vd=S.veh[v.k]||{};
  if(!draft)draft=Object.assign({},vd.marks||{});
  if(!mDraft)mDraft={driverU:vd.driverU||null,condU:vd.condU||null,depBy:Object.assign({},vd.depBy||{}),extra:JSON.parse(JSON.stringify(vd.extra||{}))};
  const isAuto=v.t==='Auto';const ex=mDraft.extra||{};
  const c={P:0,A:0,U:0,PD:0};v.kids.forEach(k=>c[draft[k[0]]||'U']++);Object.keys(ex).forEach(x=>c[draft[x]||'U']++);
  const dirty=JSON.stringify(sortObj(draft))!==JSON.stringify(sortObj(vd.marks||{}))||(mDraft&&((mDraft.driverU||null)!==(vd.driverU||null)||(mDraft.condU||null)!==(vd.condU||null)||JSON.stringify(sortObj(mDraft.depBy||{}))!==JSON.stringify(sortObj(vd.depBy||{}))||JSON.stringify(mDraft.extra||{})!==JSON.stringify(vd.extra||{})));
  const tgL=st=>st==='P'?'Present':st==='A'?'Absent':st==='PD'?'By Parent':'—';
  const pdLine=n=>draft[n]==='PD'?'<div class="row" style="gap:6px;margin-top:4px"><span class="muted" style="font-size:12px">Going home:</span><button class="tg XS '+((mDraft.depBy||{})[n]==='PARENT'?'PD':'U')+'" data-depby="'+n+':PARENT">By Parent</button><button class="tg XS '+((mDraft.depBy||{})[n]!=='PARENT'?'P':'U')+'" data-depby="'+n+':AUTO">Auto will come</button></div>':'';
  $('dutyVeh').innerHTML='<div class="row" style="justify-content:space-between"><button class="btn ghost sm" id="backV">← Back</button><b style="font-size:17px">'+esc(v.l)+'</b><span class="muted">'+esc(staffOf(v.k))+'</span></div>'+(isPPveh(v.k)?'<p class="muted" style="margin:4px 0 0;color:var(--late)"><b>Pre-Primary · School 9:00 AM – 2:00 PM</b> · late after '+hm12(ppCut())+'</p>':'')+
   '<div class="counts"><div><b>'+v.kids.length+'</b>Total</div><div><b style="color:var(--p)">'+c.P+'</b>Present</div><div><b style="color:var(--a)">'+c.A+'</b>Absent</div><div><b style="color:var(--un)">'+c.U+'</b>Pending</div>'+(vd.submitted?'<div><b style="font-size:14px">'+esc(vd.time)+'</b>Submitted by '+esc(byShort(vd.by))+'</div>':'')+'</div>'+
   (foCountVeh(v)?'<div class="banner" style="background:var(--brand2);color:var(--brand)"><b>Front Office updates ('+foCountVeh(v)+')</b> – late arrivals / early pickups for this vehicle are shown under each child. Front Office marks override this list.</div>':'')+
   mchkHtml(v.k)+
   '<div class="row" style="margin-bottom:6px"><button class="btn green sm" id="allP">Mark All Present</button><button class="btn ghost sm" id="clrV">Clear</button><span class="muted">Tap the status to switch Present / Absent'+(isAuto?' / By Parent (auto did not come, parent dropped)':'')+'</span></div>'+
   v.kids.map(k=>{const st=draft[k[0]]||'U';const id=v.k+'-'+k[0];const g=S.gate[id];
     return '<div class="kid"><div class="n">'+k[0]+'</div><div class="nm"><div>'+esc(k[1])+'</div><span>'+esc(k[2])+(sbOf(id)?' · <span class="tag t-SB">Stayback</span>':'')+(S.walkReg[id]?' · <span class="tag t-GOWALK">Goes by walk</span>':'')+(exAway(id)?' · <span class="tag t-LATE">Today in '+esc(exAway(id))+'</span>':'')+'</span>'+foLine(id)+pdLine(k[0])+'</div><button class="tg '+st+'" data-tg="'+k[0]+'">'+tgL(st)+'</button></div>'}).join('')+
   extraHtml(v,ex)+
   '<div class="stick"><label class="f" style="margin:0">Arrival time</label><input type="time" id="arrT" value="'+esc(vd.arr||'')+'"><button class="btn" id="saveV" '+(c.U&&!dirty?'':'')+'>'+(vd.submitted?(dirty?'Update Attendance':'Saved ✓'):'Submit Attendance')+'</button><span class="muted">'+(dirty?'Changes not yet submitted':'')+'</span></div>';
}
/* 18 Dec: a child added to ANOTHER vehicle's "Today only" list is shown on his own vehicle too ("Today in Auto 8") */
/* 23 Dec: a child typed by name (not picked from the list) into another vehicle's "Today only" list is matched by name (+ class) */
const exNorm=s=>String(s||'').toLowerCase().replace(/[^a-z]/g,'');
function exKidId(e){if(!e)return null;if(e.id&&KID[e.id])return e.id;const n=exNorm(e.name);if(!n)return null;let L=Object.values(KID).filter(k=>exNorm(k.name)===n);if(L.length>1&&e.cls)L=L.filter(k=>k.cls===e.cls);return L.length===1?L[0].id:null}
function exAway(id){const k=KID[id];if(!k)return null;for(const v of VEH){if(v.k===k.v)continue;const vd=S.veh[v.k]||{};for(const x in (vd.extra||{})){const e=vd.extra[x];if(e&&exKidId(e)===id&&(vd.marks||{})[x]!=='A')return v.l}}return null}
function extraHtml(v,ex){const keys=Object.keys(ex);
  return '<h3 style="margin-top:14px">Today only'+(keys.length?' ('+keys.length+')':'')+'</h3>'+keys.map(x=>{const e=ex[x];const st=draft[x]||'U';
      return '<div class="kid" style="background:#f6f8ff"><div class="n">+</div><div class="nm"><div>'+esc(e.name)+' <span class="tag t-LATE">Today only</span></div><span>'+esc(e.cls||'')+(e.from?' · usually '+esc(e.from):(exKidId(e)&&KID[exKidId(e)].v!==v.k?' · usually '+esc(VBY[KID[exKidId(e)].v].l):''))+'</span></div><div style="display:flex;gap:6px;align-items:center"><button class="tg '+st+'" data-tg="'+x+'">'+(st==='P'?'Present':st==='A'?'Absent':'—')+'</button><button class="btn ghost sm" data-exdel="'+x+'">×</button></div></div>'}).join('')+
    '<div class="row" style="margin-top:6px"><select id="exPick" style="flex:1"><option value="">Add a student travelling today only…</option>'+Object.values(KID).filter(k=>k.v!==v.k).sort((a,b)=>a.name.localeCompare(b.name)).map(k=>'<option value="'+k.id+'">'+esc(k.name)+' – '+esc(k.cls)+' ('+esc(VBY[k.v].l)+')</option>').join('')+'</select></div>'+
    '<div class="row" style="margin-top:6px"><input type="text" id="exName" placeholder="Or new student name" style="flex:2;min-width:140px"><select id="exCls" style="flex:1"><option value="">Class</option>'+CLASSES.map(c=>'<option>'+esc(c)+'</option>').join('')+'</select><button class="btn sm" id="exAdd">Add</button></div>';}
function sortObj(o){const r={};Object.keys(o).sort().forEach(k=>r[k]=o[k]);return r}

/* GATE */
let gatePick=null;
function renderFO(){const _lh=gatePick?lateHist(gatePick):[];window._lateRec=_lh.length?'<p style="margin:8px 0 0;color:var(--late);font-size:13px"><b>'+_lh.length+'× late this month:</b> '+_lh.map(x=>esc(fmtD(x.d))+(x.t?' '+esc(x.t):'')).join(', ')+'</p>':'';
  if(!gatePick){return}
  const k=KID[gatePick];const st=kidStatus(k.id);const g=S.gate[k.id]||{};
  $('modalRoot').innerHTML='<div class="modal" id="fobg"><div class="card"><button class="x" id="gx">×</button><h2>'+esc(k.name)+'</h2><div class="muted">'+esc(k.cls)+' · '+esc(modeLabel(k))+'</div>'+
    '<div class="muted" style="margin-top:6px">Now: <span class="tag t-'+st.IN+'">IN: '+esc(LBL[st.IN]||st.IN)+'</span> <span class="tag t-'+(st.OUT||'U')+'">OUT: '+esc(st.OUT?LBL[st.OUT]:'—')+'</span>'+(k.walk?'':' · Vehicle duty: '+esc(LBL[st.m||'U']))+(S.sbReg[k.id]?' · Regular SB':'')+'</div>'+
    '<h3>IN – Arrival</h3><div class="row" style="margin-bottom:8px"><label class="f" style="margin:0">IN time</label><input type="time" id="gInT" value="'+esc(fv('inT',to24(g.in&&g.in.time)||nowHM()))+'"><span class="muted">Late after '+hm12(kidCut(k.id))+'</span></div><div class="opts">'+
      opt('in','PRES','Present – on time','Arrived before '+hm12(kidCut(k.id)),g)+opt('in','LATE','Late Arrival','Arrived after '+hm12(kidCut(k.id)),g)+opt('in','ABS','Absent','Not in school today',g)+'</div>'+
    '<h3>OUT – Departure</h3><div class="row" style="margin-bottom:8px"><label class="f" style="margin:0">OUT time</label><input type="time" id="gOutT" value="'+esc(fv('outT',to24(g.out&&g.out.time)||nowHM()))+'"><span class="muted">used for Leaving Early</span></div><div class="opts">'+
      opt('out','EARLY','Leaving Early','Leaves before dispersal (time above)',g)+
      (k.walk?opt('out','HOME',modeOf(k),'Regular mode of going home',g):opt('out','VEH','By '+(VBY[k.v].t==='Auto'?'':VBY[k.v].t==='Van'||k.v==='VI'?'School ':'School ')+VBY[k.v].l,'Regular mode of transport',g)+opt('out','GOWALK','Bus Child (Parent Pick Up)','Parent collects the student today',g))+
      opt('out','SB','Stayback','Staying after school today',g)+'</div>'+
    (k.walk?'<div class="row" style="margin-top:10px"><span class="muted">Entry-Exit Mode: <b>'+modeOf(k)+'</b></span><button class="btn ghost sm" data-pvan="'+k.id+'">'+(S.privVan[k.id]?'Change to By Walk':'Change to Private Van')+'</button></div>':'')+
    (k.walk?'':'<div class="row" style="margin-top:10px"><span class="muted">'+(S.walkReg[k.id]?'Special list – arrives by vehicle, parent pick-up daily':'Not on the special list')+'</span><button class="btn ghost sm" data-wreg="'+k.id+'">'+(S.walkReg[k.id]?'Remove from Special List':'Add to Special List')+'</button></div>')+
    '<div class="row" style="margin-top:10px"><input type="text" id="gRem" placeholder="Remark (optional)" value="'+esc(gDraft&&gDraft.rem!==undefined?gDraft.rem:(g.rem||''))+'" style="flex:1"><button class="btn" id="gSave">Save</button></div>'+
    '<h3>Report an Error</h3>'+((g.errs||[]).length?(g.errs||[]).map((e,i)=>'<div class="nrow"><span class="no">'+(i+1)+'</span>'+nrow(esc(e.type),dots([esc(e.ph),esc(e.time),e.rem?'<b>'+esc(e.rem)+'</b>':'','by '+esc(byShort(e.by))]),'<button class="btn ghost sm" data-gerrdel="'+i+'">×</button>')+'</div>').join(''):'')+
    '<div class="row"><select id="gErrPh"><option>Arrival</option><option'+(new Date().getHours()>=12?' selected':'')+'>Departure</option></select><select id="gErrT" style="flex:1;min-width:180px">'+FO_ERR.map(t=>'<option>'+esc(t)+'</option>').join('')+'</select></div>'+
    '<div class="row" style="margin-top:8px"><input type="text" id="gErrRem" placeholder="What was the case? (remark)" style="flex:1"><button class="btn ghost" id="gErrAdd">Add Error</button></div>'+
    (window._lateRec||'')+['LATE','EARLY'].map(sg=>lastFuHtml(k.id,sg)).filter(Boolean).map(x=>'<p style="margin:6px 0 0;font-size:13px">'+x+'</p>').join('')+'<p class="muted" style="margin:8px 0 0">Saving as: <b>'+esc(foBy||$('gateBy').value)+'</b>'+(g.by?' · last marked by '+esc(byShort(g.by)):'')+'</p></div></div>';
}
let gDraft=null;let foBy=null;
const FO_ERR=['Wrong marking in vehicle','Marked present – child absent','Marked absent – child present','Came with parent – not marked','Left with parent – not informed','Sent in wrong vehicle','Stay back marked wrongly','Late entry not marked','Other'];
const fv=(k,d)=>gDraft&&gDraft[k]!==undefined?gDraft[k]:d;
function opt(side,type,t,sub,g){const cur=(gDraft?gDraft[side]:(g[side]&&g[side].type))===type;return '<button class="opt t-'+type+(cur?' sel':'')+'" data-gopt="'+side+':'+type+'">'+t+'<small>'+sub+'</small></button>'}

/* FRONT OFFICE INFO (shared to bus lists & PL) */
function outPlan(k,g){const o=g.out&&g.out.type;
  if(o==='EARLY')return {t:'Leaving Early '+(g.out.time||''),c:'EARLY'};
  if(o==='GOWALK')return {t:'Bus Child (Parent Pick Up)',c:'GOWALK'};
  if(o==='SB')return {t:'Stayback',c:'SB'};
  if(o==='VEH')return {t:'Going by '+VBY[k.v].l+' (regular)',c:'VEH'};
  if(o==='HOME')return {t:'Going home – '+modeOf(k),c:'HOME'};
  if(sbDoubt(k.id))return {t:'Stayback doubt – Front Office to confirm',c:'LATE'};
  return {t:k.walk?'Going home – '+modeOf(k):'Going by '+VBY[k.v].l+' (regular)',c:k.walk?'HOME':'VEH'};}
function foLine(id){const k=KID[id];const g=S.gate[id];if(!g||!(g.in||g.out))return '';
  const p=[];if(g.in)p.push('<span class="tag t-'+g.in.type+'">'+esc(LBL[g.in.type]||g.in.type)+(g.in.type!=='ABS'&&g.in.time?' '+esc(g.in.time):'')+'</span>');
  if(g.in&&g.in.type==='ABS'){}else{const op=outPlan(k,g);p.push('<span class="tag t-'+op.c+'">'+esc(op.t)+'</span>')}
  return '<div style="margin-top:4px;font-size:12px"><b style="color:var(--brand)">Front Office:</b> '+p.join(' ')+(g.rem?' · '+esc(g.rem):'')+(g.by?' <span class="muted">('+esc(g.by.replace(' (Front Office)',''))+')</span>':'')+'</div>';}
function foCountVeh(v){return v.kids.filter(k=>{const g=S.gate[v.k+'-'+k[0]];return g&&(g.in||g.out)}).length}

/* STUDENT INFORMATION (PL) – Early leavers & Late comers */
function infoRows(type){const c=$('sbClass').value;
  return Object.values(KID).filter(k=>(!c||k.cls===c)).map(k=>({k,g:S.gate[k.id]||{}})).filter(r=>type==='EARLY'?(r.g.out&&r.g.out.type==='EARLY'):(r.g.in&&r.g.in.type==='LATE'))
    .sort((a,b)=>CLASSES.indexOf(a.k.cls)-CLASSES.indexOf(b.k.cls)||a.k.name.localeCompare(b.k.name))}
function renderInfoList(type){
  const rows=infoRows(type);const c=$('sbClass').value;
  $('sbHint').textContent=type==='EARLY'?'Students leaving early today, as updated by Front Office – with time, how they go and remark.':'Students who came late today and entered through Front Office – with IN time and how they will go home.';
  const title=(type==='EARLY'?'Early Leavers':'Late Comers')+' – '+(c||'All classes')+' ('+rows.length+')';
  $('sbList').innerHTML='<h2>'+esc(title)+'</h2>'+(rows.length?rows.map((r,i)=>{const k=r.k,g=r.g;const op=outPlan(k,g);
    return '<div class="kid"><div class="n">'+(i+1)+'</div><div class="nm"><div>'+esc(k.name)+'</div><span>'+esc(k.cls)+' · '+esc(modeLabel(k))+(g.rem?' · '+esc(g.rem):'')+(g.by?' ('+esc(g.by.replace(' (Front Office)',''))+')':'')+'</span></div>'+
      '<div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end">'+(type==='EARLY'?'<span class="tag t-EARLY">Leaving '+esc(g.out.time||'')+'</span>'+(g.in?'<span class="tag t-'+g.in.type+'">IN: '+esc(LBL[g.in.type])+' '+esc(g.in.time||'')+'</span>':''):'<span class="tag t-LATE">IN '+esc(g.in.time||'')+'</span><span class="tag t-'+op.c+'">'+esc(op.t)+'</span>')+'</div></div>'}).join(''):'<p class="muted">None today.</p>');
  // summary class-wise
  const all=Object.values(KID).map(k=>({k,g:S.gate[k.id]||{}}));
  const sum=CLASSES.map(cl=>{const e=all.filter(r=>r.k.cls===cl&&r.g.out&&r.g.out.type==='EARLY').length,l=all.filter(r=>r.k.cls===cl&&r.g.in&&r.g.in.type==='LATE').length;return e||l?'<tr><td class="l">'+esc(cl)+'</td><td>'+(l||'')+'</td><td>'+(e||'')+'</td></tr>':''}).join('');
  $('sbSum').innerHTML=sum?'<div class="tw" style="max-height:none"><table><tr><th>Class</th><th>Late Comers</th><th>Early Leavers</th></tr>'+sum+'</table></div>':'<span class="muted">No late comers or early leavers today.</span>';
}
function segCounts(){const all=Object.values(S.gate);return {e:Object.entries(S.gate).filter(([id,g])=>KID[id]&&g.out&&g.out.type==='EARLY').length,l:Object.entries(S.gate).filter(([id,g])=>KID[id]&&g.in&&g.in.type==='LATE').length}}

/* STAYBACK */
function sbTag(k){return k.walk?'<span class="tag t-WALKIN">'+modeOf(k)+'</span>':'<span class="tag t-VEH">'+esc(VBY[k.v].l)+'</span>'}
/* STUDENT INFORMATION (PL) – multi-class, all three parts on one screen */
function selClasses(){return cpGet('sb')}
function setClasses(arr){cpSet('sb',arr)}
function setGrade(g){}
function sbDraftOf(id){const d=(S.sbDraft||{})[seg(KID[id].cls)]||{};return id in d?d[id]:undefined}
function sbDay(id){return ((S.sb[seg(KID[id].cls)]||{}).kids||{})[id]}
function sbVal(id){const dv=sbDraftOf(id);return dv!==undefined?dv:sbDay(id)}
function sbCands(c){return Object.values(KID).filter(k=>k.cls===c&&(S.sbReg[k.id]||sbDay(k.id)!==undefined||sbDraftOf(k.id)!==undefined||((S.gate[k.id]||{}).out||{}).type==='SB')).sort(byName)}
function sbHow(k){const st=kidStatus(k.id);const g=st.g||{};const o=g.out&&g.out.type;
  if(sbDay(k.id)==='D')return '<span class="tag t-LATE">Doubt – kept back, Front Office to confirm</span>';
  if(st.IN==='A')return '<span class="tag t-A">Absent today</span>';
  if(o==='EARLY')return '<span class="tag t-EARLY">Left early '+esc(g.out.time||'')+'</span>';
  if(o==='GOWALK')return '<span class="tag t-GOWALK">Bus Child (Parent Pick Up)</span>';
  if(o==='VEH')return '<span class="tag t-VEH">Went by '+esc(VBY[k.v].l)+'</span>';
  if(o==='HOME')return '<span class="tag t-U">Went home – '+esc(modeOf(k))+'</span>';
  if(o==='SB')return '<span class="tag t-SB">Stay back – Front Office</span>';
  return ''}
const SBV={true:['Staying','SB'],false:['Not staying','U'],A:['Absent','A'],D:['Doubt','LATE']};
function sbRem(id){return (((S.sb[seg(KID[id].cls)]||{}).rems)||{})[id]}
function sbRemHtml(k){const r=sbRem(k.id);return '<div class="sbrem">'+(r?'<span>💬 <b>'+esc(r.t)+'</b> <i>– '+esc(byShort(r.by||''))+' '+esc(r.time||'')+'</i></span>':'')+'<button class="sbo sm" data-sbrem="'+k.id+'">'+(r?'Edit remark':'+ Remark')+'</button></div>'}
function sbRow(k){const dv=sbDraftOf(k.id),v=sbVal(k.id);const b=(val,code,lbl,c)=>'<button class="sbo'+(v===val?' on '+c:'')+'" data-sbv="'+k.id+'|'+code+'">'+lbl+'</button>';
  return nrow(esc(k.name),dots([esc(modeLabel(k)),S.sbReg[k.id]?'Regular list':'Today only',sbHow(k),dv!==undefined?'<b style="color:var(--late)">not saved</b>':''])+
    '<div class="sbopts">'+b(true,'S','Staying','s')+b(false,'N','Not staying','n')+b('A','A','Absent','a')+b('D','D','Doubt','d')+'</div>'+sbRemHtml(k),
    v===undefined?'<span class="sbdash">–</span>':'<span class="tag t-'+SBV[v][1]+'">'+SBV[v][0]+'</span>')}
function renderSB(){
  if(document.activeElement!==$('sbBy'))fillSbBy();
  cpRender('sbChips','sb');
  {const sv=LS.get('sbView','day');$('sbView').innerHTML=[['day','✓ Mark today'],['reg','📅 Class register (week / month)']].map(x=>'<button class="'+(sv===x[0]?'on':'')+'" data-sbview="'+x[0]+'">'+x[1]+'</button>').join('');
    ['sbList','sbSumCard','sbModeWrap','sbHint'].forEach(i=>{const e=$(i);if(e)e.classList.toggle('hide',sv==='reg')});$('sbRegCard').classList.toggle('hide',sv!=='reg');}
  {const el=$('sbSec');if(el)el.innerHTML=secRowHtml('sb');}
  try{renderSbReg()}catch(e){console.error(e)}
  const mode=$('sbMode').value;const view=$('sbBy').value===ALLBY;
  if(mode==='reg'){const cls=cpGet('sb');$('sbHint').textContent='Regular stay back list – applies to every date. Choose the classes, then tap a student to add or remove.';
    $('sbList').innerHTML=cls.length?catHead('Regular Stay Back List',Object.values(KID).filter(k=>cls.includes(k.cls)&&S.sbReg[k.id]).length,'SB')+strips(Object.values(KID).filter(k=>cls.includes(k.cls)).map(k=>({k})),r=>nrow(esc(r.k.name),esc(modeLabel(r.k)),'<button class="tg '+(S.sbReg[r.k.id]?'SB':'noSB')+'" data-sbreg="'+r.k.id+'">'+(S.sbReg[r.k.id]?'Regular':'—')+'</button>')):'<p class="muted empty">Choose one or more classes above to edit the regular list.</p>';
    renderSBSum();return}
  $('sbHint').innerHTML=view?'Viewing all entries. Choose your name in <b>Marked by</b> to mark.':'Mark each student yourself – <b>Staying</b>, <b>Not staying</b>, <b>Absent</b> or <b>Doubt</b> (Front Office confirms with the parent) – then press Save for the class. A grey dash means not marked yet.';
  const list=cpList('sb');let tot=0,h='';
  list.forEach(c=>{const ks=sbCands(c);if(!ks.length)return;tot+=ks.length;const sg=seg(c);const d=S.sb[sg];const dn=Object.keys((S.sbDraft||{})[sg]||{}).length;
    const n=x=>ks.filter(k=>sbVal(k.id)===x).length;const um=ks.filter(k=>sbVal(k.id)===undefined).length;
    h+='<div class="cstrip"><span>'+esc(clsName(c))+'</span><small>'+ks.length+'</small></div><div class="sbcount"><span class="tag t-SB">Staying '+n(true)+'</span><span class="tag t-U">Not staying '+n(false)+'</span><span class="tag t-A">Absent '+n('A')+'</span><span class="tag t-LATE">Doubt '+n('D')+'</span><span class="tag t-U">– Not marked '+um+'</span>'+(d&&d.by?'<em>Marked by '+esc(byShort(d.by))+' '+esc(d.time||'')+'</em>':'')+'</div>'+
      ks.map((k,i)=>'<div class="nrow'+(sbDraftOf(k.id)!==undefined?' drf':'')+'"><span class="no">'+(i+1)+'</span>'+sbRow(k)+'</div>').join('')+
      (view?'':'<div class="row sbact">'+(um?'<button class="btn ghost sm" data-sball="'+esc(c)+'">Mark remaining '+um+' as Staying</button>':'')+(dn?'<button class="btn" data-sbsave="'+esc(sg)+'" style="flex:1">Save '+esc(clsName(c))+' ('+dn+')</button><button class="btn ghost" data-sbcancel="'+esc(sg)+'">Cancel</button>':'')+'</div>')});
  const inL=k=>list.includes(k.cls);const srt=(a,b)=>CLASSES.indexOf(a.cls)-CLASSES.indexOf(b.cls)||a.name.localeCompare(b.name);
  const opts=arr=>arr.sort(srt).map(k=>'<option value="'+k.id+'">'+esc(secLbl(k.cls))+' – '+esc(k.name)+' ('+esc(modeLabel(k))+')</option>').join('');
  const add=view?'':'<div class="row" style="margin-top:16px"><select id="sbAdd" style="flex:1"><option value="">Add a student staying today only…</option>'+opts(Object.values(KID).filter(k=>inL(k)&&!S.sbReg[k.id]&&sbVal(k.id)===undefined))+'</select></div>';
  $('sbList').innerHTML=catHead('Stay Back – '+fmtDL(S.date),tot,'SB')+(h||'<p class="muted empty">No stay back students in the selected classes.</p>')+add;
  renderSBSum();
}
function renderSBSum(){
  const list=cpList('sb');let T={s:0,d:0,n:0,a:0,u:0},h='';
  list.forEach(c=>{const ks=sbCands(c);if(!ks.length)return;const g={s:[],d:[],n:[],a:[],u:[]};
    ks.forEach(k=>{const v=sbDay(k.id);const fo=((S.gate[k.id]||{}).out||{}).type==='SB';(v==='D'&&!fo?g.d:v===true||(v===undefined&&fo)?g.s:v===false?g.n:v==='A'?g.a:g.u).push(k)});
    Object.keys(T).forEach(x=>T[x]+=g[x].length);const d=S.sb[seg(c)];
    const ln=(arr,t,cc)=>arr.length?'<div class="sumline"><span class="tag t-'+cc+'">'+t+' · '+arr.length+'</span><ol>'+arr.map(k=>'<li><b>'+esc(k.name)+'</b><i>'+dots([esc(modeLabel(k)),sbHow(k),sbRem(k.id)?'💬 '+esc(sbRem(k.id).t)+' – '+esc(byShort(sbRem(k.id).by||'')):''])+'</i></li>').join('')+'</ol></div>':'';
    h+='<div class="cstrip"><span>'+esc(clsName(c))+'</span><small>'+g.s.length+' staying</small></div>'+ln(g.s,'Staying','SB')+ln(g.d,'Doubt – confirm with parent','LATE')+ln(g.n,'Not staying','U')+ln(g.a,'Absent','A')+ln(g.u,'Not marked','U')+(d&&d.by?'<p class="muted" style="margin:6px 6px 0">Marked by '+esc(byShort(d.by))+' '+esc(d.time||'')+'</p>':'')});
  $('sbSumH').innerHTML=catHead('Stay Back Summary',T.s,'SB')+'<div class="sbcount"><span class="tag t-SB">Staying '+T.s+'</span><span class="tag t-LATE">Doubt '+T.d+'</span><span class="tag t-U">Not staying '+T.n+'</span><span class="tag t-A">Absent '+T.a+'</span><span class="tag t-U">– Not marked '+T.u+'</span></div>';
  $('sbSum').innerHTML=h||'<p class="muted empty">Nothing to show.</p>';
}

/* ===== SMART STUDY SESSION ===== */
const SS_GRADES=()=>GRADES.filter(g=>/^\d+$/.test(String(ORD[g]))&&+ORD[g]>=1&&+ORD[g]<=10);
const SS_CLS=()=>CLASSES.filter(c=>SS_GRADES().includes(c.split(' - ')[0]));
function ssDoc(c){return S.ssList[seg(c)]||{}}
function ssEntry(id){return (ssDoc(KID[id].cls).kids||{})[id]}
function ssMembers(c){const kd=ssDoc(c).kids||{};const lv=ssLive(c);const ids=new Set(Object.keys(kd).concat(Object.keys(lv)));
  return [...ids].filter(id=>KID[id]&&!(kd[id]&&kd[id].rm)).map(id=>{const e=Object.assign({src:'poor'},kd[id]||{});if(SSR.st==='ok'&&e.src==='poor'){if(lv[id]){e.run=lv[id];delete e.pp}else e.pp=false}return Object.assign({k:KID[id]},e)}).sort((a,b)=>a.k.name.localeCompare(b.k.name))}
function ssRunN(){return +((S.ssList._meta||{}).run)||2}
function ssLive(c){if(SSR.st!=='ok')return {};if(SSR.runUsed!==ssRunN())ssComputePoor();return SSR.poorBy[c]||{}}
function ssComputePoor(){const run=ssRunN();const poor=ssPoor(SSR.raw||[],run);const by={},un=[];
  SS_CLS().forEach(c=>{const sk=Object.keys(poor).find(x=>ssClsOf(x)===c);const o={};(sk?poor[sk]:[]).forEach(p=>{const k=ssMatch(p.nm,c);if(k)o[k.id]=p.best;else un.push(secLbl(c)+': '+p.nm)});by[c]=o});
  SSR.poorBy=by;SSR.unm=un;SSR.runUsed=run}
async function ssAutoSync(){if(SSR.st!=='ok'||!S.ssListLoaded)return;const key=(SSR.asOf||'')+'#'+ssRunN()+'#'+S.date;if(S.ssSynced===key)return;S.ssSynced=key;const by='FIS Reports (auto)';
  for(const c of SS_CLS()){const lv=ssLive(c);const cur=(S.ssList[seg(c)]||{}).kids||{};const kids=JSON.parse(JSON.stringify(cur));let ch=false;
    Object.keys(lv).forEach(id=>{if(!kids[id]){kids[id]={src:'poor',run:lv[id],by,since:todayStr()};ch=true}else if(kids[id].src==='poor'&&kids[id].run!==lv[id]&&!kids[id].rm){kids[id].run=lv[id];delete kids[id].pp;ch=true}});
    if(ch){try{await store.set('config/ss-'+seg(c),Object.assign({},S.ssList[seg(c)]||{},{cls:c,kids,by,time:nowHM(),ts:Date.now()}))}catch(e){}}}}
function ssDayVal(id){return ((S.ss[seg(KID[id].cls)]||{}).kids||{})[id]}
function ssDraftOf(id){const d=(S.ssDraft||{})[seg(KID[id].cls)]||{};return id in d?d[id]:undefined}
function ssVal(id){const d=ssDraftOf(id);return d!==undefined?d:ssDayVal(id)}
const SSV={P:['Attended','P'],N:['Not attended','A'],A:['Absent','U']};
function ssWhy(m){return m.src==='poor'?(m.pp===false?'<span class="tag t-U">Improved – not in latest poor list</span>':'<span class="tag t-A">Poor performer'+(m.run?' · '+m.run+' low in a row':'')+'</span>'):'<span class="tag t-GOWALK">Added by '+esc(byShort(m.by||'PL'))+'</span>'}
function renderSS(){
  if(document.activeElement!==$('ssBy'))$('ssBy').innerHTML=byOpts(LS.get('ssBy','__ME'),[['PL – Classes 6 to 11',PL_NAMES],['PM – Classes 1 to 5',PM_NAMES],['Managers',mgrNames()]]);
  const ae=document.activeElement;if(!(ae&&$('ssCp').contains(ae)&&ae.classList.contains('cpq')))$('ssCp').innerHTML=cpHtml('ss',SS_GRADES());
  const mode=$('ssMode').value,view=$('ssBy').value===ALLBY;const P=S.ssPull||{};const meta=S.ssList._meta||{};
  ssLoadTests();const rs=SSR.st;const un=SSR.unm||[];
  $('ssPull').innerHTML='<div class="secthead" style="margin:0 0 8px"><i></i><span>FIS Reports – Poor Performers</span><small>'+(rs==='ok'?'connected ✓':rs==='loading'?'connecting…':'not connected')+'</small></div>'+
    (rs==='ok'?'<p class="muted" style="margin:0 0 10px">Names come automatically from FIS Reports (data as of <b>'+esc(SSR.asOf||'—')+'</b>). Rule as in FIS Reports: below 60% in the chosen number of tests in a row. Marks shown are the latest tests.</p>':
     rs==='loading'?'<p class="muted">Reading FIS Reports…</p>':
     '<p style="margin:0 0 8px;color:var(--a);font-weight:600">'+(rs==='badpw'?'Wrong FIS Reports password – try again.':rs==='err'?'Could not read FIS Reports ('+esc(SSR.err||'')+'). Check the network and press Connect again.':'Connect FIS Reports once on this phone to bring the poor performers and their marks here automatically.')+'</p><div class="row" style="align-items:flex-end"><div style="flex:1;min-width:180px"><label class="f">FIS Reports password</label><input type="password" id="ssPw" autocomplete="current-password" style="width:100%"></div><button class="btn" id="ssConnect">Connect</button></div>')+
    '<div class="row" style="align-items:flex-end;margin-top:10px"><div><label class="f">Poor performer = below 60% in</label><select id="ssRun">'+[2,3,4].map(n=>'<option value="'+n+'"'+(n===ssRunN()?' selected':'')+'>'+n+'+ tests in a row</option>').join('')+'</select></div>'+(rs==='ok'?'<button class="btn ghost" id="ssRefresh">Refresh from FIS Reports</button>':'')+'</div>'+
    (rs==='ok'&&un.length?'<details class="allst"><summary>'+un.length+' poor performers not found in the school list – add them by hand</summary><p class="muted" style="margin:8px 6px">'+un.map(esc).join(' · ')+'</p></details>':'');
    (P.needPw?'<div style="flex:1;min-width:180px"><label class="f">FIS Reports password</label><input type="password" id="ssPw" autocomplete="current-password" style="width:100%"></div>':'')+
    '<button class="btn" id="ssPullBtn"'+(P.busy?' disabled':'')+'>'+(P.busy?'Updating…':'Update list from Poor Performers')+'</button></div>'+
    '<p class="muted" style="margin:8px 0 0">'+(meta.asOf?'Last updated from FIS Reports (data as of '+esc(meta.asOf)+') by '+esc(byShort(meta.by||''))+' '+esc(meta.time||'')+'. ':'Not updated from FIS Reports yet. ')+'New poor performers are added; names a PL removed stay removed; frozen names stay frozen.</p>'+
    (P.msg?'<p class="muted" style="margin:6px 0 0;color:var(--navy)">'+P.msg+'</p>':'')+(P.unmatched&&P.unmatched.length?'<details class="allst"><summary>'+P.unmatched.length+' names not found in the school list – add them by hand</summary><p class="muted" style="margin:8px 6px">'+P.unmatched.map(esc).join(' · ')+'</p></details>':'');
  const list=cpList('ss').filter(c=>SS_CLS().includes(c));let h='',T={P:0,N:0,A:0,u:0,f:0,all:0};
  list.forEach(c=>{const ms=ssMembers(c);const act=ms.filter(m=>!m.frz),frz=ms.filter(m=>m.frz);const sg=seg(c);
    if(mode==='att'&&!ms.length)return;if(mode==='edit'&&!ms.length&&cpGet('ss').length===0)return;
    const n=x=>act.filter(m=>ssVal(m.k.id)===x).length;const um=act.filter(m=>ssVal(m.k.id)===undefined).length;T.P+=n('P');T.N+=n('N');T.A+=n('A');T.u+=um;T.f+=frz.length;T.all+=ms.length;
    const d=S.ss[sg];const dn=Object.keys((S.ssDraft||{})[sg]||{}).length;
    h+='<div class="cstrip"><span>'+esc(clsName(c))+'</span><small>'+act.length+(frz.length?' + '+frz.length+' frozen':'')+'</small></div>';
    if(mode==='att'){
      h+='<div class="sbcount"><span class="tag t-P">Attended '+n('P')+'</span><span class="tag t-A">Not attended '+n('N')+'</span><span class="tag t-U">Absent '+n('A')+'</span><span class="tag t-U">– Not marked '+um+'</span>'+(d&&d.by?'<em>Marked by '+esc(byShort(d.by))+' '+esc(d.time||'')+'</em>':'')+'</div>'+
        '<div class="tw sstw"><table class="sst"><tr><th>No.</th><th class="l">Student · recent test marks</th><th>'+esc(fmtD(S.date))+'</th></tr>'+act.map((m,i)=>{const v=ssVal(m.k.id);const b=(code,lbl,cc)=>'<button class="sbo'+(v===code?' on '+cc:'')+'" data-ssv="'+m.k.id+'|'+code+'">'+lbl+'</button>';
          return '<tr'+(ssDraftOf(m.k.id)!==undefined?' class="drf"':'')+'><td><b>'+(i+1)+'</b></td><td class="l"><div class="nn">'+esc(m.k.name)+'</div><div class="nd">'+dots([ssWhy(m),esc(modeLabel(m.k)),sbHow(m.k),ssDraftOf(m.k.id)!==undefined?'<b style="color:var(--late)">not saved</b>':''])+'</div><div>'+ssMarks(m.k.id,4)+'</div></td><td><div class="ssb">'+b('P','Attended','g')+b('N','Not attended','r')+b('A','Absent','a')+'</div></td></tr>'}).join('')+'</table></div>'+
        (frz.length?'<div class="sumline frz"><span class="tag t-U">Frozen – not staying · '+frz.length+'</span><ol>'+frz.map(m=>'<li><b>'+esc(m.k.name)+'</b><i>'+dots([esc(m.why||'Parents not allowing'),esc(modeLabel(m.k))])+'</i></li>').join('')+'</ol></div>':'')+
        (view?'':'<div class="row sbact">'+(um?'<button class="btn ghost sm" data-ssall="'+esc(c)+'">Mark remaining '+um+' as Attended</button>':'')+(dn?'<button class="btn" data-sssave="'+esc(sg)+'" style="flex:1">Save '+esc(clsName(c))+' ('+dn+')</button><button class="btn ghost" data-sscancel="'+esc(sg)+'">Cancel</button>':'')+'</div>');
    }else{
      const kd=ssDoc(c).kids||{};const rm=Object.keys(kd).filter(id=>KID[id]&&kd[id].rm);
      h+=ms.map((m,i)=>'<div class="nrow"><span class="no">'+(i+1)+'</span>'+nrow(esc(m.k.name),dots([ssWhy(m),m.frz?'<span class="tag t-U">Frozen'+(m.why?' – '+esc(m.why):'')+'</span>':'',esc(modeLabel(m.k))])+(view?'':'<div class="sbopts c2"><button class="sbo" data-ssfrz="'+m.k.id+'">'+(m.frz?'Unfreeze':'Freeze (not staying)')+'</button><button class="sbo" data-ssrm="'+m.k.id+'">Remove</button></div>'),'')+'</div>').join('')||'<p class="muted empty">No students in the list.</p>';
      if(rm.length)h+='<div class="sumline"><span class="tag t-U">Removed · '+rm.length+'</span><ol>'+rm.map(id=>'<li><b>'+esc(KID[id].name)+'</b>'+(view?'':' <button class="btn ghost sm" data-ssback="'+id+'">Add back</button>')+'</li>').join('')+'</ol></div>';
      if(!view){const opts=Object.values(KID).filter(k=>k.cls===c&&!(kd[k.id]&&!kd[k.id].rm)).sort(byName);h+='<div class="row" style="margin:10px 0 4px"><select data-ssadd="'+esc(c)+'" style="flex:1"><option value="">Add a student to '+esc(clsName(c))+'…</option>'+opts.map(k=>'<option value="'+k.id+'">'+esc(k.name)+' ('+esc(modeLabel(k))+')</option>').join('')+'</select></div>'}
    }});
  $('ssHint').innerHTML=view?'Viewing only. Choose your name in <b>Marked by</b> to mark or edit.':mode==='att'?'Tap <b>Attended</b> (green) if the child sat in Smart Study, <b>Not attended</b> (red) if he did not stay, or <b>Absent</b> if absent from school – then press Save. The grey tags under each name are his latest test marks from FIS Reports (e.g. 4/10 English Lesson 5). The date-wise record with marks is at the bottom.':'Freeze students whose parents do not allow them to stay, remove names, or add students. Changes save straight away.';
  const fun=list.map(c=>{const ms=ssMembers(c);if(!ms.length&&!Object.keys(ssLive(c)).length)return '';const act=ms.filter(m=>!m.frz);const n=x=>act.filter(m=>ssVal(m.k.id)===x).length;return '<tr><td class="l"><b>'+esc(secLbl(c))+'</b></td><td>'+(SSR.st==='ok'?Object.keys(ssLive(c)).length:'–')+'</td><td><b>'+act.length+'</b></td><td>'+ms.filter(m=>m.frz).length+'</td><td style="color:#1F6B47"><b>'+n('P')+'</b></td><td style="color:#A42A47"><b>'+n('N')+'</b></td><td>'+n('A')+'</td><td>'+act.filter(m=>ssVal(m.k.id)===undefined).length+'</td></tr>'}).join('');
  $('ssList').innerHTML=catHead('Smart Study Session – '+fmtDL(S.date),T.all,'SB')+(mode==='att'&&fun?'<h3>Class-wise</h3><div class="tw" style="max-height:none;margin-bottom:6px"><table class="cnum"><tr><th class="l">Class</th><th>Should join<br>(poor perf.)</th><th>Enrolled</th><th>Frozen</th><th>Attended</th><th>Not att.</th><th>Absent</th><th>Not marked</th></tr>'+fun+'</table></div>':'')+(mode==='att'?'<div class="sbcount"><span class="tag t-P">Attended '+T.P+'</span><span class="tag t-A">Not attended '+T.N+'</span><span class="tag t-U">Absent '+T.A+'</span><span class="tag t-U">– Not marked '+T.u+'</span><span class="tag t-U">Frozen '+T.f+'</span></div>':'')+(h||'<p class="muted empty">'+(mode==='att'?'No Smart Study students in the selected classes. Use "Update list from Poor Performers" or switch to Edit list to add students.':'Choose classes above.')+'</p>');
  if(mode==='att')renderSSRec(list);else if($('ssRec'))$('ssRec').innerHTML='';
}
/* Smart Study – test marks from FIS Reports + date-wise record */
const SSR={st:'',tests:null,asOf:''};
async function ssReadReports(pw){const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));const hex=h=>Uint8Array.from(h.match(/../g).map(x=>parseInt(x,16)));const base='../reports/';
  const lock=await (await fetch(base+'lock.json',{cache:'no-cache'})).json();let key=null;
  if(pw){const bk=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:hex(lock.salt),iterations:lock.iter},bk,256);
    key=await crypto.subtle.importKey('raw',bits,'AES-GCM',false,['decrypt']);const u=hex(lock.check);await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},key,u.slice(12));
    try{localStorage.setItem('fisReportsKey',JSON.stringify({salt:lock.salt,k:btoa(String.fromCharCode(...new Uint8Array(bits)))}))}catch(e){}}
  else{let sv=null;try{sv=JSON.parse(localStorage.getItem('fisReportsKey')||'null')}catch(e){}if(sv&&sv.salt===lock.salt)key=await crypto.subtle.importKey('raw',b64(sv.k),'AES-GCM',false,['decrypt'])}
  if(!key)return null;
  const buf=new Uint8Array(await (await fetch(base+'data.bin',{cache:'no-cache'})).arrayBuffer());
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12))))}
function ssSetTests(data){const T={};const mm={};
  (data.tests||[]).forEach(([sec,subj,lesson,date,max,marks])=>{lesson=ssLes(lesson);if(!/[A-Za-z]/.test(subj||'')||!max)return;const c=ssClsOf(sec);if(!c||!SS_CLS().includes(c))return;
    Object.keys(marks||{}).forEach(nm=>{const key=c+'|'+nm;if(!(key in mm)){const k=ssMatch(nm,c);mm[key]=k?k.id:null}const id=mm[key];if(!id)return;(T[id]=T[id]||[]).push({subj,lesson,date:date||'',max,v:marks[nm]})})});
  Object.values(T).forEach(a=>a.sort((x,y)=>y.date.localeCompare(x.date)));SSR.tests=T;SSR.asOf=data.asOf||'';SSR.raw=(data.tests||[]).map(([sec,subj,lesson,date,max,marks])=>({sec,subj,date,max,marks})).filter(t=>/[A-Za-z]/.test(t.subj||'')&&t.max);SSR.runUsed=null;SSR.st='ok'}
async function ssLoadTests(pw){if(SSR.st==='loading')return;if(!pw&&SSR.st)return;SSR.st='loading';if(pw&&S.view==='ss')render();
  try{const d=await ssReadReports(pw);if(!d)SSR.st='nokey';else{ssSetTests(d);ssAutoSync()}}catch(e){SSR.st=pw?'badpw':'err';SSR.err=String(e&&e.message||e)}if(S.view==='ss')render()}
function ssLes(l){const m=/^([A-Za-z]+)\s*-?\s*(\d.*)$/.exec(String(l||'').trim());return m?(/^l(esson)?$/i.test(m[1])?'Lesson '+m[2]:m[1]+'-'+m[2]):String(l||'').trim()}
function ssAddDays(d,n){const x=new Date(d+'T00:00');x.setDate(x.getDate()+n);return ymd(x)}
function ssTestTone(id,t){if(!t.date)return '';const from=ssAddDays(t.date,-7);let a=false,n=false;Object.keys(SSH.data).concat([S.date]).forEach(d=>{if(d<from||d>=t.date)return;const v=((ssH(d)[seg(KID[id].cls)]||{}).kids||{})[id];if(v==='P')a=true;else if(v==='N')n=true});return a?'g':n?'r':''}
function ssMarks(id,max){if(SSR.st!=='ok')return SSR.st==='loading'?'<span class="mk">Loading marks…</span>':'';const ts=(SSR.tests[id]||[]).slice(0,max||4);if(!ts.length)return '<span class="mk">No test marks found</span>';return ssChips(id,ts,false)}
function ssChips(id,ts,toned){
  return ts.map(t=>{const num=typeof t.v==='number';const pc=num?Math.round(t.v/t.max*100):null;const tone=toned===false?'':ssTestTone(id,t);
    return '<span class="mk '+tone+'" title="'+esc(t.subj+' '+(t.lesson||''))+'"><b class="'+(pc!==null&&pc<60?'low':'')+'">'+(num?t.v+'/'+t.max:t.v==='A'?'Ab':esc(String(t.v||'–')))+'</b> '+esc(t.subj)+(t.lesson?' '+esc(String(t.lesson)).slice(0,16):'')+(t.date?' · '+esc(fmtD(t.date).replace(/^\w+, /,'')):'')+(tone==='g'?' ✓':tone==='r'?' ✗':'')+'</span>'}).join('')}
const SSH={key:'',data:{},loading:false};
function ssH(d){return d===S.date?(S.ss||{}):(SSH.data[d]||{})}
function ssDays(from,to){const out=[];let d=from;let g=0;while(d<=to&&g++<400){if(new Date(d+'T00:00').getDay()!==0)out.push(d);d=ssAddDays(d,1)}return out.slice(-62)}
function ssFrom(){const f=LS.get('ssFrom','');return f&&f<=S.date?f:ssAddDays(S.date,-30)}
async function loadSSH(dates){const ds=dates.filter(d=>d!==S.date);const key=ds.join(',')+'#'+(S.recTick||0);if(SSH.key===key||SSH.loading)return;SSH.loading=true;SSH.key=key;const data={};
  if(store.prefetch)await store.prefetch(ds);await Promise.all(ds.map(async d=>{data[d]=await store.getCol('att/'+d+'/ss')}));SSH.data=data;SSH.loading=false;if(S.view==='ss')render()}
function renderSSRec(list){const el=$('ssRec');if(!el)return;const from=ssFrom();const days=ssDays(from,S.date);loadSSH(days);
  const ae=document.activeElement;if(ae&&ae.id==='ssFromIn')return;
  let h='<div class="row" style="justify-content:space-between;align-items:flex-end"><div class="secthead" style="margin:0"><i></i><span>Smart Study Record</span><small>date-wise · tap a date to open it</small></div><div class="row"><div><label class="f">From</label><input type="date" id="ssFromIn" value="'+from+'" max="'+S.date+'"></div><div><label class="f">Till</label><b style="display:block;padding:9px 0">'+esc(fmtD(S.date))+'</b></div></div></div>';
  if(SSH.loading){el.innerHTML=h+'<p class="muted empty">Loading '+days.length+' days…</p>';return}
  const cls=list.filter(c=>ssMembers(c).length);
  if(!cls.length){el.innerHTML=h+'<p class="muted empty">No Smart Study students in the selected classes.</p>';return}
  const wd=d=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(d+'T00:00').getDay()]+'<br>'+d.slice(8)+'/'+d.slice(5,7);
  cls.forEach(c=>{const ms=ssMembers(c);const sg=seg(c);const sd=days.filter(d=>d===S.date||Object.keys((ssH(d)[sg]||{}).kids||{}).length);
    h+='<div class="cstrip"><span>'+esc(clsName(c))+'</span><small>'+ms.length+' students · '+sd.length+' days</small></div><div class="tw" style="max-height:none"><table class="ssg"><tr><th>No.</th><th class="l">Student</th>'+sd.map(d=>'<th class="'+(d===S.date?'cur':'')+'" data-ssdate="'+d+'" style="cursor:pointer">'+wd(d)+'</th>').join('')+'<th>Att.</th><th>Not</th><th class="l">Test marks in this period</th></tr>'+
      ms.map((m,i)=>{let a=0,nn=0;const cells=sd.map(d=>{const v=d===S.date?ssVal(m.k.id):((ssH(d)[sg]||{}).kids||{})[m.k.id];if(v==='P')a++;if(v==='N')nn++;return '<td>'+(v?'<span class="sc '+v+'">'+(v==='P'?'✓':v==='N'?'✗':'A')+'</span>':'<span class="muted">·</span>')+'</td>'}).join('');
        const tl=SSR.st==='ok'?(SSR.tests[m.k.id]||[]).filter(t=>t.date>=from&&t.date<=S.date):[];
        return '<tr><td>'+(i+1)+'</td><td class="l"><b>'+esc(m.k.name)+'</b>'+(m.frz?' <span class="tag t-U">Frozen</span>':'')+'</td>'+cells+'<td><b style="color:#1F6B47">'+a+'</b></td><td><b style="color:#A42A47">'+nn+'</b></td><td class="l" style="white-space:normal;min-width:200px">'+(SSR.st!=='ok'?'':tl.length?ssChips(m.k.id,tl):'<span class="muted">No test in this period</span>')+'</td></tr>'}).join('')+'</table></div>'});
  h+='<p class="muted" style="margin:10px 0 0"><span class="sc P">✓</span> attended · <span class="sc N">✗</span> not attended · <span class="sc A">A</span> absent. Marks: green ✓ = attended Smart Study in the 7 days before the test, red ✗ = did not attend. '+(SSR.st==='nokey'?'<b>Test marks: enter the FIS Reports password once in the box above and press Update.</b>':SSR.asOf?'Marks from FIS Reports (data as of '+esc(SSR.asOf)+').':'')+'</p>';
  el.innerHTML=h}
async function ssWriteList(c,fn){const sg=seg(c);const cur=S.ssList[sg]||{cls:c,kids:{}};const kids=JSON.parse(JSON.stringify(cur.kids||{}));fn(kids);
  await store.set('config/ss-'+sg,Object.assign({},cur,{cls:c,kids,by:$('ssBy').value,time:nowHM(),ts:Date.now()}))}
async function ssSave(sg){const dr=(S.ssDraft||{})[sg];if(!dr)return;const ids=Object.keys(dr);if(!ids.length)return;const c=KID[ids[0]].cls;const cur=S.ss[sg]||{};const kids=Object.assign({},cur.kids||{});ids.forEach(id=>kids[id]=dr[id]);
  await store.set('att/'+S.date+'/ss/'+sg,{cls:c,kids,by:$('ssBy').value,time:nowHM(),ts:Date.now()});delete S.ssDraft[sg];toast(clsName(c)+' Smart Study saved');render()}
/* poor performers from FIS Reports (same site, staff password) */
const ssNorm=s=>String(s||'').toLowerCase().replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim();
function ssMatch(nm,cls){const ks=Object.values(KID).filter(k=>k.cls===cls);const n=ssNorm(nm);let m=ks.filter(k=>ssNorm(k.name)===n);if(m.length===1)return m[0];
  const t=n.split(' ');const f=t[0],l=t[t.length-1];m=ks.filter(k=>{const u=ssNorm(k.name).split(' ');return u[0]===f&&(t.length<2||u[u.length-1]===l)});if(m.length===1)return m[0];
  m=ks.filter(k=>ssNorm(k.name).split(' ')[0]===f);return m.length===1?m[0]:null}
function ssPoor(tests,run){const bySec={};tests.forEach(t=>(bySec[t.sec]=bySec[t.sec]||[]).push(t));const out={};
  Object.keys(bySec).forEach(sec=>{const ts=bySec[sec].slice().sort((a,b)=>(a.date||'').localeCompare(b.date||''));const names=[...new Set(ts.flatMap(t=>Object.keys(t.marks)))];
    names.forEach(nm=>{let r=0,best=0;ts.forEach(t=>{const v=t.marks[nm];if(v==='A'||v==='NG'||v===''||v===undefined)return;if(typeof v==='number'&&t.max&&v/t.max*100<60){r++;best=Math.max(best,r)}else r=0});if(best>=run)(out[sec]=out[sec]||[]).push({nm,best})})});return out}
function ssClsOf(sec){const m=/^(\d+)\s*-?\s*([A-Za-z])$/.exec(String(sec).trim());if(!m)return null;const g=GRADES.find(g=>String(ORD[g])===m[1]);return g&&CLASSES.find(c=>c===g+' - '+m[2].toUpperCase())}
async function ssPull(){if(needBy('ssBy'))return;S.ssPull={busy:true};render();
  const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));const hex=h=>Uint8Array.from(h.match(/../g).map(x=>parseInt(x,16)));const base='../reports/';
  try{const lock=await (await fetch(base+'lock.json',{cache:'no-cache'})).json();let key=null;
    const pwEl=$('ssPw');const pw=pwEl&&pwEl.value.trim();
    if(pw){const bk=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:hex(lock.salt),iterations:lock.iter},bk,256);
      key=await crypto.subtle.importKey('raw',bits,'AES-GCM',false,['decrypt']);try{const u=hex(lock.check);await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},key,u.slice(12))}catch(e){S.ssPull={needPw:true,msg:'Wrong Reports password. Please try again.'};render();return}
      try{localStorage.setItem('fisReportsKey',JSON.stringify({salt:lock.salt,k:btoa(String.fromCharCode(...new Uint8Array(bits)))}))}catch(e){}}
    else{let sv=null;try{sv=JSON.parse(localStorage.getItem('fisReportsKey')||'null')}catch(e){}if(sv&&sv.salt===lock.salt)key=await crypto.subtle.importKey('raw',b64(sv.k),'AES-GCM',false,['decrypt'])}
    if(!key){S.ssPull={needPw:true,msg:'Enter the FIS Reports password once on this phone, then press Update.'};render();return}
    const buf=new Uint8Array(await (await fetch(base+'data.bin',{cache:'no-cache'})).arrayBuffer());
    const data=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12))));
    const tests=(data.tests||[]).map(([sec,subj,lesson,date,max,marks])=>({sec,subj,date,max,marks})).filter(t=>/[A-Za-z]/.test(t.subj)&&t.max);
    const run=+($('ssRun')||{}).value||2;const poor=ssPoor(tests,run);const un=[];let added=0,total=0;const by=$('ssBy').value;
    for(const c of SS_CLS()){const secKey=Object.keys(poor).find(s=>ssClsOf(s)===c);const found={};
      (secKey?poor[secKey]:[]).forEach(p=>{const k=ssMatch(p.nm,c);if(k)found[k.id]=p.best;else un.push(secLbl(c)+': '+p.nm)});
      const cur=(S.ssList[seg(c)]||{}).kids||{};const kids=JSON.parse(JSON.stringify(cur));let ch=false;
      Object.keys(found).forEach(id=>{total++;if(!kids[id]){kids[id]={src:'poor',run:found[id],by,since:S.date};added++;ch=true}else if(kids[id].src==='poor'&&(kids[id].run!==found[id]||kids[id].pp===false)){kids[id].run=found[id];delete kids[id].pp;ch=true}});
      Object.keys(kids).forEach(id=>{if(kids[id].src==='poor'&&!found[id]&&kids[id].pp!==false){kids[id].pp=false;ch=true}});
      if(ch)await store.set('config/ss-'+seg(c),Object.assign({},S.ssList[seg(c)]||{},{cls:c,kids,by,time:nowHM(),ts:Date.now()}))}
    await store.set('config/ss-_meta',{asOf:data.asOf||'',run,by,time:fmtD(S.date)+' '+nowHM(),ts:Date.now()});
    S.ssPull={msg:'Done: '+total+' poor performers found in Classes 1–10, '+added+' newly added.',unmatched:un};try{ssSetTests(data)}catch(e){}}
  catch(e){S.ssPull={msg:'Could not read FIS Reports here ('+esc(e.message||e)+'). Open the app from the FIS hub and try again.'}}
  render()}
/* MORNING ATTENDANCE – names & numbers */
function morningNames(list){
  const vk=new Set(list.map(v=>v.k));const all=Object.values(KID).filter(k=>k.walk||vk.has(k.v));
  const cat={ABS:[],LATE:[],EARLY:[],SB:[]};
  all.forEach(k=>{const st=kidStatus(k.id);const g=st.g||{};
    if(st.IN==='A')cat.ABS.push([k,g.in&&g.in.type==='ABS'?(g.in.noinfo?'Absent without information (Transport)':'Front Office')+(g.rem&&g.rem!=='Absent without information'?' – '+g.rem:''):'Vehicle register']);
    if(st.IN==='LATE')cat.LATE.push([k,(g.in.time||'')+' → '+outPlan(k,g).t]);
    if(st.OUT==='EARLY')cat.EARLY.push([k,(g.out&&g.out.time||'')+(g.rem?' – '+g.rem:'')]);
    if(st.OUT==='SB')cat.SB.push([k,k.walk?'Walker':VBY[k.v].l]);});
  const blk=(key,title,cls)=>{const arr=cat[key];const by={};arr.forEach(x=>(by[x[0].cls]=by[x[0].cls]||[]).push(x));const cl=CLASSES.filter(c=>by[c]);
    return '<details class="nmblk"'+(arr.length&&arr.length<=40?' open':'')+'><summary><span class="tag t-'+cls+'" style="font-size:13px">'+title+'</span> <b>'+arr.length+'</b></summary>'+(cl.length?'<div class="tw" style="max-height:none;margin-top:8px"><table><tr><th>Class</th><th>No.</th><th>Names</th></tr>'+cl.map(c=>'<tr><td class="l"><b>'+esc(c)+'</b></td><td><b>'+by[c].length+'</b></td><td class="l" style="white-space:normal">'+by[c].map(x=>esc(x[0].name)+' <span class="muted">('+esc(key==='SB'?x[1]:modeLabel(x[0])+(x[1]?' · '+x[1]:''))+')</span>').join('; ')+'</td></tr>').join('')+'</table></div>':'<p class="muted">None.</p>')+'</details>'};
  return '<div class="secthead"><i></i><span>Student-wise – '+fmtD(S.date)+'</span><small>Names and numbers, class-wise</small></div>'+blk('ABS','Absent','A')+blk('LATE','Late Arrival','LATE')+blk('EARLY','Leaving Early','EARLY')+blk('SB','Stayback','SB');
}

async function saveSBClass(sg,by){const dr=(S.sbDraft||{})[sg];if(!dr)return;const ids=Object.keys(dr);if(!ids.length)return;const c=KID[ids[0]].cls;const cur=S.sb[sg]||{};const kids=Object.assign({},cur.kids||{});
  const who=by||$('sbBy').value||'PL';const dlog=dlogNext(cur,ids.map(id=>[id,dr[id]]),who);
  ids.forEach(id=>{kids[id]=dr[id]});
  await store.set('att/'+S.date+'/sb/'+sg,Object.assign({},cur,{cls:c,kids,by:who,time:nowT(),ts:Date.now()},dlog?{dlog}:{}));delete S.sbDraft[sg];toast(clsName(c)+' stay back saved')}
async function setDaySB(id,val,by){const c=KID[id].cls;const p='att/'+S.date+'/sb/'+seg(c);const cur=S.sb[seg(c)]||{};const kids=Object.assign({},cur.kids||{});
  const who=by||$('sbBy').value||'PL';const dlog=dlogNext(cur,[[id,val]],who);
  kids[id]=val;
  await store.set(p,Object.assign({},cur,{cls:c,kids,by:who,time:nowT(),ts:Date.now()},dlog?{dlog}:{}));}
/* stay back doubt log: when each doubt was raised and when / how it was cleared (kept for the Day Summary) */
const DRES={true:'Staying',false:'Not staying',A:'Absent'};
function dlogNext(cur,changes,who){const old=(cur.kids)||{};let log=null;
  changes.forEach(([id,v])=>{const prev=old[id];const L=log||(log=JSON.parse(JSON.stringify(cur.dlog||{})));
    if(v==='D'&&(prev!=='D'||!L[id]||L[id].clr))L[id]={at:nowT(),by:who};
    else if(v!=='D'&&prev==='D'){L[id]=Object.assign({at:cur.time||'',by:cur.by||''},L[id]||{},{clr:nowT(),clrBy:who,res:DRES[v]||String(v)})}});
  return log}
const OUTRES={SB:'Staying (Front Office)',VEH:'Sent in vehicle',HOME:'Went home',GOWALK:'Bus Child (Parent Pick Up)',EARLY:'Left early'};
function allDoubts(){const out=[];Object.keys(S.sb||{}).forEach(sg=>{const d=S.sb[sg]||{};const kids=d.kids||{},log=d.dlog||{};
  new Set(Object.keys(log).concat(Object.keys(kids).filter(id=>kids[id]==='D'))).forEach(id=>{const k=KID[id];if(!k||!cpHas('day',k.cls))return;
    const L=log[id]||{},g=S.gate[id]||{},o=g.out||{};const r={k,at:L.at||(kids[id]==='D'?d.time:'')||'',by:L.by||d.by||''};
    if(kids[id]==='D'&&o.type){r.clr=o.time||'';r.clrBy=o.by||g.by||'Front Office';r.res=OUTRES[o.type]||o.type}
    else if(kids[id]==='D'){r.pending=true}
    else if(L.clr){r.clr=L.clr;r.clrBy=L.clrBy;r.res=L.res}
    else return;
    out.push(r)})});
  return out.sort((a,b)=>CLASSES.indexOf(a.k.cls)-CLASSES.indexOf(b.k.cls)||a.k.name.localeCompare(b.k.name))}

/* DASHBOARD */
function renderDash(){$('dashT').classList.remove('tdt');renderDash0();repChips()}
function renderDash0(){
  const f=$('dashF').value, sf=$('dashS').value;
  const sel=$('dashS');const cur=sel.value;const staffs=[...new Set(VEH.map(v=>staffOf(v.k)))];
  sel.innerHTML='<option value="">All staff</option>'+staffs.map(s=>'<option'+(s===cur?' selected':'')+'>'+esc(s)+'</option>').join('');
  const list=VEH.filter(v=>(!f||v.t===f)&&(!sf||staffOf(v.k)===sf));
  if(S.view==='home'){if(!['smart','rec'].includes($('dashV').value))$('dashV').value='smart'}else if(!REPV.some(x=>x[0]===$('dashV').value))$('dashV').value=LS.get('repV','today');
  const dv=$('dashV').value;{const o=$('dashV').selectedOptions[0];$('dashTitle').textContent=o?o.textContent.replace(/^\d+\.\s*/,''):''}$('copyRep').classList.toggle('hide',!(dv===''||dv==='today'));$('dashExtra').classList.toggle('hide',!dv);$('dashT').parentElement.classList.remove('hide');$('dashNote').classList.remove('hide');$('dashF').classList.remove('hide');$('dashS').classList.remove('hide');
  if(dv==='today'){renderToday(list);return}
  if(dv==='smart'){renderSmartDash();return}
  if(dv==='rec'){renderDashRecords();return}
  if(dv==='latem'){renderLateMonthly();return}
  if(dv==='unifm'){renderUnifMonthly();return}
  if(dv==='vday'){renderVehDay(list);return}
  if(dv==='vehw'){renderVehWise(list);return}
  if(dv==='berr'){renderBusErr(list);return}
  if(dv==='arr'){renderDashArr(list);return}
  if(dv==='dep'){renderDashDep(list);return}
  if(dv==='week'){renderDashWeek(list);return}
  const T={roll:0,bus:0,abs:0,un:0,late:0,walkin:0,early:0,gowalk:0,sb:0,dep:0,present:0,sub:0};
  const rows=list.map(v=>{const s=vehStats(v);Object.keys(T).forEach(k=>{if(k!=='sub')T[k]+=s[k]});if(s.submitted)T.sub++;
    const status=s.submitted?'<span class="pill done">Done</span>':s.un<s.roll?'<span class="pill part">Partial</span>':'<span class="pill pend">Pending</span>';
    return '<tr class="click" data-veh="'+v.k+'"><td><b>'+esc(v.l)+'</b></td><td class="l">'+esc(staffOf(v.k))+'</td><td>'+s.roll+'</td><td>'+s.bus+'</td><td style="color:var(--a)">'+(s.abs||'')+'</td><td>'+(s.un||'')+'</td><td>'+(s.late+s.walkin||'')+'</td><td><b>'+s.present+'</b></td><td>'+(s.early||'')+'</td><td>'+(s.gowalk||'')+'</td><td style="color:var(--sb)">'+(s.sb||'')+'</td><td><b>'+s.dep+'</b></td><td>'+esc(s.arr||(S.veh[v.k]&&S.veh[v.k].arr)||'')+'</td><td>'+status+'</td></tr>'}).join('');
  $('dashT').innerHTML='<thead><tr><th>Vehicle</th><th>Duty</th><th>Total</th><th>IN (veh)</th><th>Absent</th><th>Pending</th><th>Late / Walk-in</th><th>Present in school</th><th>Early leave</th><th>Going by walk</th><th>SB</th><th>Departure</th><th>Arrival</th><th>Status</th></tr></thead><tbody>'+rows+
   '<tr class="tot"><td>Total</td><td class="l">'+T.sub+'/'+list.length+' submitted</td><td>'+T.roll+'</td><td>'+T.bus+'</td><td>'+T.abs+'</td><td>'+T.un+'</td><td>'+(T.late+T.walkin)+'</td><td>'+T.present+'</td><td>'+T.early+'</td><td>'+T.gowalk+'</td><td>'+T.sb+'</td><td>'+T.dep+'</td><td></td><td></td></tr></tbody>';
  $('kpis').innerHTML=[['Transport Students',T.roll],['Present in School',T.present,'var(--p)'],['Absent',T.abs,'var(--a)'],['Pending',T.un,'var(--un)'],['Late Arrivals',T.late+T.walkin,'var(--late)'],['Early Leavers + Pick-up',T.early+T.gowalk,'var(--early)'],['Stayback',T.sb,'var(--sb)'],['Departing by Vehicle',T.dep,'var(--brand)'],['Vehicles Submitted',T.sub+'/'+list.length]].map(k=>'<div class="kpi"><span>'+k[0]+'</span><b style="color:'+(k[2]||'var(--ink)')+'">'+k[1]+'</b></div>').join('');
  S.lastReport={list,T};
  $('dashExtra').classList.remove('hide');$('dashExtra').innerHTML=morningNames(list);
}
function reportText(){
  const {list,T}=S.lastReport;const d=new Date(S.date+'T00:00');
  let t='*FIS Student Entry Exit – '+d.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})+'*\n';
  t+='Total '+T.roll+' | Present '+T.present+' | Absent '+T.abs+' | Late/Walk-in '+(T.late+T.walkin)+' | Early '+T.early+' | By walk '+T.gowalk+' | SB '+T.sb+' | Departure '+T.dep+'\n\n';
  list.forEach(v=>{const s=vehStats(v);t+=v.l+' ('+staffOf(v.k)+'): '+s.present+'/'+s.roll+' present'+(s.abs?', '+s.abs+' abs':'')+(s.un?', '+s.un+' not marked':'')+(s.sb?', SB '+s.sb:'')+' → dep '+s.dep+(s.submitted?'':' ⏳')+'\n'});
  const pend=list.filter(v=>!vehStats(v).submitted);if(pend.length)t+='\n⏳ Pending: '+pend.map(v=>v.l).join(', ');
  return t;
}
let modalVeh=null;
function renderModal(){
  const v=VBY[modalVeh];const s=vehStats(v);const vd=S.veh[v.k]||{};
  $('modalRoot').innerHTML='<div class="modal" id="mbg"><div class="card"><button class="x" id="mx">×</button><h2>'+esc(v.l)+' — '+esc(staffOf(v.k))+'</h2><div class="muted">'+(vd.submitted?'Submitted by '+esc(byShort(vd.by))+' at '+esc(vd.time):'Not submitted')+(vd.arr?' · Arrival '+esc(vd.arr):'')+'</div>'+
  '<div class="counts"><div><b>'+s.roll+'</b>Total</div><div><b>'+s.present+'</b>Present</div><div><b>'+s.abs+'</b>Absent</div><div><b>'+s.sb+'</b>SB</div><div><b>'+s.dep+'</b>Departure</div></div>'+
  '<div class="tw"><table><tr><th>S.No.</th><th>SB</th><th>Name</th><th>Class</th><th>IN</th><th>OUT</th></tr>'+v.kids.map(k=>{const id=v.k+'-'+k[0];const st=kidStatus(id);return '<tr><td>'+k[0]+'</td><td>'+(st.OUT==='SB'||sbOf(id)?'<span class="tag t-SB">Stayback</span>':'')+'</td><td class="l">'+esc(k[1])+'</td><td>'+esc(k[2])+'</td><td><span class="tag t-'+st.IN+'">'+LBL[st.IN]+'</span></td><td>'+(st.OUT?'<span class="tag t-'+st.OUT+'">'+LBL[st.OUT]+'</span>':'')+'</td></tr>'}).join('')+'</table></div></div></div>';
}

/* DEPARTURE CHECKS & ERRORS */
const DERR_TYPES=['Wrong marking','Child stayed back (marked going)','Child not staying back (marked SB)','Child missing at departure','Driver uniform','Conductor uniform','Other'];
function depChecksHtml(v){
  const de=S.derr[v.k]||{};const ch=de.checks||{};const items=de.items||[];
  const chk=(key,lbl)=>'<div class="row" style="margin:4px 0"><span style="min-width:150px;font-weight:600">'+lbl+'</span>'+
    ['OK','NOT'].map(val=>'<button class="tg '+(ch[key]===val?(val==='OK'?'P':'A'):'U')+'" data-chk="'+key+':'+val+'">'+(val==='OK'?'In Uniform':'Not in Uniform')+'</button>').join(' ')+'</div>';
  return '<div class="card" style="margin:12px 0 0;border:1px solid var(--line)"><h2>Departure Checks</h2>'+(hasDrvU(v.k)?chk('driver','Driver uniform'):'')+(hasConU(v.k)?chk('conductor','Conductor uniform'):'')+(!hasDrvU(v.k)&&!hasConU(v.k)?'<p class="muted" style="margin:0 0 6px">No uniform check for this vehicle.</p>':'')+
    '<h3>Report an Error</h3><div class="row"><select id="derrType" style="min-width:200px">'+DERR_TYPES.map(t=>'<option>'+esc(t)+'</option>').join('')+'</select>'+
    '<select id="derrKid" style="min-width:180px"><option value="">Child (optional)</option>'+v.kids.map(k=>'<option value="'+v.k+'-'+k[0]+'">'+k[0]+'. '+esc(k[1])+'</option>').join('')+'</select></div>'+
    '<div class="row" style="margin-top:8px"><input type="text" id="derrRem" placeholder="What happened? (remark)" style="flex:1"><button class="btn" id="derrAdd">Add Error</button></div>'+
    (items.length?'<div style="margin-top:10px">'+items.map((it,i)=>'<div class="kid"><div class="nm"><div><span class="tag t-A">'+esc(it.type)+'</span> '+(it.kid&&KID[it.kid]?esc(KID[it.kid].name):'')+'</div><span>'+esc(it.time||'')+' · '+esc(it.by||'')+(it.rem?' · '+esc(it.rem):'')+'</span></div><button class="btn ghost sm" data-derrcp="'+i+'">Copy</button><button class="btn ghost sm" data-derrwa="'+i+'">WhatsApp</button><button class="btn ghost sm" data-derrdel="'+i+'">Remove</button></div>').join('')+'<div class="row" style="margin-top:8px"><button class="btn ghost sm" data-derrall="cp">Copy all errors</button><button class="btn ghost sm" data-derrall="wa">Send all to WhatsApp</button></div></div>':'<p class="muted" style="margin:8px 0 0">No errors reported.</p>')+'</div>';
}
async function saveDerr(vk,patch){const cur=S.derr[vk]||{};await store.set('att/'+S.date+'/derr/'+vk,Object.assign({checks:cur.checks||{},items:cur.items||[]},patch,{ts:Date.now()}))}

/* DASHBOARD VIEWS */
function weekDates(d){const x=new Date(d+'T00:00');const day=(x.getDay()+6)%7;x.setDate(x.getDate()-day);const out=[];for(let i=0;i<6;i++){const y=new Date(x);y.setDate(x.getDate()+i);out.push(y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0'))}return out}
const WK={key:'',data:{},loading:false};
async function loadWeek(){
  const dates=weekDates(S.date);const key=dates[0]+(S.weekTick||0);if(WK.key===key||WK.loading)return;
  WK.loading=true;WK.key=key;const data={};
  await store.prefetch(dates);
  for(const d of dates){data[d]={};for(const c of ['veh','gate','sb','out','derr']){data[d][c]=await store.getCol('att/'+d+'/'+c)}}
  WK.data=data;WK.loading=false;if(S.view==='dash'||S.view==='home')renderDash();
}
function withDate(dd,fn){const keep={veh:S.veh,gate:S.gate,sb:S.sb,out:S.out,derr:S.derr,ss:S.ss};Object.assign(S,dd);try{return fn()}finally{Object.assign(S,keep)}}
function fmtD(d){return new Date(d+'T00:00').toLocaleDateString('en-IN',{weekday:'short',day:'2-digit',month:'short'})}
function renderDashDep(list){
  let T={go:0,b:0,early:0,sb:0,walk:0,err:0,du:0,cu:0,dep:0};
  const rows=list.map(v=>{const od=S.out[v.k]||{};const de=S.derr[v.k]||{};const ch=de.checks||{};const s=vehStats(v);const b=Object.keys(od.marks||{}).length;const ne=(de.items||[]).length;
    T.go+=s.dep;T.b+=b;T.early+=s.early;T.sb+=s.sb;T.walk+=s.gowalk;T.err+=ne;if(ch.driver==='NOT')T.du++;if(ch.conductor==='NOT')T.cu++;if(od.submitted)T.dep++;
    const u=x=>x==='OK'?'<span class="tag t-P">✓</span>':x==='NOT'?'<span class="tag t-A">✗</span>':'<span class="muted">–</span>';
    return '<tr class="click" data-veh="'+v.k+'"><td><b>'+esc(v.l)+'</b></td><td class="l">'+esc(staffOf(v.k))+'</td><td><b>'+s.dep+'</b></td><td>'+b+'</td><td>'+(s.early||'')+'</td><td>'+(s.gowalk||'')+'</td><td>'+(s.sb||'')+'</td><td>'+u(ch.driver)+'</td><td>'+u(ch.conductor)+'</td><td style="color:var(--a)">'+(ne?'<b>'+ne+'</b>':'')+'</td><td>'+(od.submitted?'<span class="pill done">'+esc(od.time)+'</span>':'<span class="pill pend">Pending</span>')+'</td></tr>'}).join('');
  $('dashT').innerHTML='<thead><tr><th>Vehicle</th><th>Duty</th><th>Going</th><th>Boarded</th><th>Leaving early</th><th>By walk</th><th>SB</th><th>Driver uniform</th><th>Conductor uniform</th><th>Errors</th><th>Departed</th></tr></thead><tbody>'+rows+
    '<tr class="tot"><td>Total</td><td class="l">'+T.dep+'/'+list.length+' departed</td><td>'+T.go+'</td><td>'+T.b+'</td><td>'+T.early+'</td><td>'+T.walk+'</td><td>'+T.sb+'</td><td>'+(T.du?T.du+' ✗':'')+'</td><td>'+(T.cu?T.cu+' ✗':'')+'</td><td>'+T.err+'</td><td></td></tr></tbody>';
  $('kpis').innerHTML=[['Going in vehicles',T.go,'var(--brand)'],['Boarded',T.b,'var(--p)'],['Vehicles departed',T.dep+'/'+list.length],['Departure errors',T.err,'var(--a)'],['Driver not in uniform',T.du,'var(--a)'],['Conductor not in uniform',T.cu,'var(--a)']].map(k=>'<div class="kpi"><span>'+k[0]+'</span><b style="color:'+(k[2]||'var(--ink)')+'">'+k[1]+'</b></div>').join('');
  const errs=[];list.forEach(v=>((S.derr[v.k]||{}).items||[]).forEach(it=>errs.push([v,it])));
  $('dashExtra').innerHTML='<div class="row"><h2 style="margin:0">Departure errors – '+fmtD(S.date)+'</h2><button class="btn ghost sm" id="berrDayCp">Copy day-wise message</button><button class="btn sm" id="berrDayWa">Send to WhatsApp</button></div>'+(errs.length?'<div class="tw" style="max-height:none"><table><tr><th>Vehicle</th><th>Error</th><th>Child</th><th>Remark</th><th>By / time</th></tr>'+errs.map(([v,it])=>'<tr><td><b>'+esc(v.l)+'</b></td><td><span class="tag t-A">'+esc(it.type)+'</span></td><td class="l">'+(it.kid&&KID[it.kid]?esc(KID[it.kid].name)+' <span class="muted">'+esc(KID[it.kid].cls)+'</span>':'')+'</td><td class="l">'+esc(it.rem||'')+'</td><td>'+esc(it.by||'')+' '+esc(it.time||'')+'</td></tr>').join('')+'</table></div>':'<p class="muted">No departure errors.</p>');
}
function renderDashWeek(list){
  loadWeek();const dates=weekDates(S.date);
  if(WK.loading||!WK.data[dates[0]]){$('dashT').innerHTML='<tr><td>Loading week…</td></tr>';$('kpis').innerHTML='';$('dashExtra').innerHTML='';return}
  const per={};const obs=[];const uni={};
  dates.forEach(d=>withDate(WK.data[d],()=>{list.forEach(v=>{const s=vehStats(v);const marked=s.roll-s.un>0;(per[v.k]=per[v.k]||{})[d]=marked?{p:s.present,a:s.abs,sb:s.sb,dep:s.dep}:null;
    const de=S.derr[v.k]||{};const ch=de.checks||{};const u=(uni[v.k]=uni[v.k]||{d:0,c:0,e:0});if(ch.driver==='NOT'){u.d++;obs.push([d,v,'Driver not in uniform','',''])}if(ch.conductor==='NOT'){u.c++;obs.push([d,v,'Conductor not in uniform','',''])}
    (de.items||[]).forEach(it=>{u.e++;obs.push([d,v,it.type,it.kid&&KID[it.kid]?KID[it.kid].name:'',it.rem||''])});})}));
  const dayTot=dates.map(d=>list.reduce((a,v)=>{const c=per[v.k][d];if(c){a.p+=c.p;a.a+=c.a}return a},{p:0,a:0}));
  $('kpis').innerHTML=[['Week',fmtD(dates[0])+' – '+fmtD(dates[5])],['Departure errors',Object.values(uni).reduce((a,u)=>a+u.e,0),'var(--a)'],['Driver uniform ✗',Object.values(uni).reduce((a,u)=>a+u.d,0),'var(--a)'],['Conductor uniform ✗',Object.values(uni).reduce((a,u)=>a+u.c,0),'var(--a)']].map(k=>'<div class="kpi"><span>'+k[0]+'</span><b style="font-size:'+(k[0]==='Week'?'15px':'24px')+';color:'+(k[2]||'var(--ink)')+'">'+k[1]+'</b></div>').join('');
  $('dashT').innerHTML='<thead><tr><th>Vehicle</th><th>Duty</th>'+dates.map(d=>'<th>'+fmtD(d)+'<br><span style="font-weight:400">P / A</span></th>').join('')+'<th>Week absent</th></tr></thead><tbody>'+
    list.map(v=>{let wa=0;return '<tr class="click" data-veh="'+v.k+'"><td><b>'+esc(v.l)+'</b></td><td class="l">'+esc(staffOf(v.k))+'</td>'+dates.map(d=>{const c=per[v.k][d];if(!c)return '<td class="muted">–</td>';wa+=c.a;return '<td><b style="color:var(--p)">'+c.p+'</b> / <b style="color:'+(c.a?'var(--a)':'var(--un)')+'">'+c.a+'</b></td>'}).join('')+'<td style="color:var(--a)"><b>'+(wa||'')+'</b></td></tr>'}).join('')+
    '<tr class="tot"><td>Total</td><td></td>'+dayTot.map(t=>'<td>'+t.p+' / '+t.a+'</td>').join('')+'<td>'+dayTot.reduce((a,t)=>a+t.a,0)+'</td></tr></tbody>';
  $('dashExtra').innerHTML='<h2>Weekly observation</h2>'+
    '<div class="tw" style="max-height:none;margin-bottom:12px"><table><tr><th>Vehicle</th><th>Duty</th><th>Driver uniform ✗ (days)</th><th>Conductor uniform ✗ (days)</th><th>Departure errors</th></tr>'+
    list.filter(v=>{const u=uni[v.k];return u&&(u.d||u.c||u.e)}).map(v=>{const u=uni[v.k];return '<tr><td><b>'+esc(v.l)+'</b></td><td class="l">'+esc(staffOf(v.k))+'</td><td style="color:var(--a)">'+(u.d||'')+'</td><td style="color:var(--a)">'+(u.c||'')+'</td><td style="color:var(--a)">'+(u.e||'')+'</td></tr>'}).join('')+'</table></div>'+
    (obs.length?'<div class="tw" style="max-height:none"><table><tr><th>Date</th><th>Vehicle</th><th>Observation</th><th>Child</th><th>Remark</th></tr>'+obs.map(o=>'<tr><td>'+fmtD(o[0])+'</td><td><b>'+esc(o[1].l)+'</b></td><td><span class="tag t-A">'+esc(o[2])+'</span></td><td class="l">'+esc(o[3])+'</td><td class="l">'+esc(o[4])+'</td></tr>').join('')+'</table></div>':'<p class="muted">No observations this week.</p>')+
    '<button class="btn ghost sm" id="wkRefresh" style="margin-top:10px">Refresh Week</button>';
}

/* VEHICLE-WISE REPORT */
function vehWiseData(v){const vd=S.veh[v.k]||{},od=S.out[v.k]||{};const g={ABS:[],PEND:[],LATE:[],EARLY:[],SB:[],SBD:[],PARENT:[],PD:[],TODAY:[]};let present=0,going=0,boarded=0;
  v.kids.forEach(k=>{const id=v.k+'-'+k[0];if(!KID[id])return;const st=kidStatus(id);const gt=st.g||{};const nm={n:k[0],name:k[1],cls:k[2]};
    if(!st.present){(st.IN==='U'?g.PEND:g.ABS).push(nm);return}
    present++;if(st.IN==='LATE')g.LATE.push(Object.assign({t:gt.in&&gt.in.time},nm));if(st.IN==='PD')g.PD.push(nm);
    if(st.OUT==='VEH'){going++;if((od.marks||{})[k[0]])boarded++}
    else if(st.OUT==='EARLY')g.EARLY.push(Object.assign({t:gt.out&&gt.out.time},nm));
    else if(st.OUT==='SB')(sbDoubt(id)?g.SBD:g.SB).push(nm);
    else if(st.OUT==='GOWALK')g.PARENT.push(nm)});
  Object.entries(vd.extra||{}).forEach(([x,e])=>{const m=(vd.marks||{})[x];g.TODAY.push({n:'+',name:e.name,cls:e.cls||'',t:m==='P'?'Present':m==='A'?'Absent':''});if(m==='P'){going++;if((od.marks||{})[x])boarded++}});
  return {vd,od,g,present,going,boarded,roll:v.kids.filter(k=>KID[v.k+'-'+k[0]]).length}}
const VW_SEG=[['ABS','Absent','A'],['PEND','Not marked','U'],['LATE','Late Arrival','LATE'],['PD','Dropped by Parent','PD'],['EARLY','Leaving Early','EARLY'],['SB','Stayback','SB'],['SBD','Stayback doubt','LATE'],['PARENT','Bus Child (Parent Pick Up)','GOWALK'],['TODAY','Today only','VEH']];
/* Day View – one table, vehicle by vehicle: who came late, who left early, who is staying back */
function vdList(list){const f=$('dashF').value,sf=$('dashS').value;const all=list.concat(!f&&!sf?WALK:[]);const one=LS.get('vdVeh','');return one&&all.some(v=>v.k===one)?all.filter(v=>v.k===one):all}
function vdRow(v){const d=vehWiseData(v);return {v,d,late:d.g.LATE,early:d.g.EARLY,sb:d.g.SB,sbd:d.g.SBD,abs:d.g.ABS.length,n:d.g.LATE.length+d.g.EARLY.length+d.g.SB.length+d.g.SBD.length}}
function renderVehDay(list){
  $('dashT').parentElement.classList.add('hide');$('dashNote').classList.add('hide');
  const only=LS.get('vdOnly',true);const rows=vdList(list).map(vdRow);const T={late:0,early:0,sb:0,abs:0,veh:0};
  rows.forEach(r=>{T.late+=r.late.length;T.early+=r.early.length;T.sb+=r.sb.length+r.sbd.length;T.abs+=r.abs;if(r.n)T.veh++});
  const nm=(a,extra)=>a.length?a.map(x=>'<span class="vdn">'+esc(x.name)+' <span class="muted">'+esc(shortCls(x.cls))+(x.t?' · '+esc(x.t):'')+(extra||'')+'</span></span>').join(''):'<span class="muted">–</span>';
  $('kpis').innerHTML=[['Came late',T.late,'var(--late)'],['Left early',T.early,'var(--early,#B4541E)'],['Staying back',T.sb,'var(--brand)'],['Absent',T.abs,'var(--a)'],['Vehicles with changes',T.veh,'var(--brand)']].map(k=>'<div class="kpi"><span>'+k[0]+'</span><b style="color:'+k[2]+'">'+k[1]+'</b></div>').join('');
  const shown=rows.filter(r=>!only||r.n);
  $('dashExtra').innerHTML='<div class="row" style="margin-bottom:10px;gap:8px;flex-wrap:wrap"><b>Day View – '+esc(fmtDL(S.date))+'</b>'+
    '<button class="btn ghost sm" data-vdday="-1">◀ Previous day</button><input type="date" id="vdDate" value="'+esc(S.date)+'"><button class="btn ghost sm" data-vdday="1">Next day ▶</button>'+
    '<select id="vdVeh"><option value="">All vehicles</option>'+VEH.concat(WALK).map(v=>'<option value="'+esc(v.k)+'"'+(LS.get('vdVeh','')===v.k?' selected':'')+'>'+esc(v.l)+'</option>').join('')+'</select>'+'<label class="row" style="gap:4px;font-size:14px"><input type="checkbox" id="vdOnly"'+(only?' checked':'')+'> Only vehicles with late / early / stay back</label><button class="btn ghost sm" id="vdCopy">Copy (WhatsApp)</button></div>'+
    '<div class="vdg"><div class="vdr vdh"><div>Vehicle</div><div>🕘 Came late</div><div>🏃 Left early</div><div>🏫 Staying back</div><div>Absent</div></div>'+
    (shown.length?shown.map(r=>'<div class="vdr'+(r.n?'':' vd0')+'"><div class="vdv"><b>'+esc(r.v.l)+'</b> <span class="muted">'+esc(r.v.t==='Walk'?'':staffOf(r.v.k))+'</span><span class="vdab">Absent '+r.abs+'</span></div>'+
      '<div class="vdc c-late"><i>🕘 Late</i>'+nm(r.late)+'</div><div class="vdc c-early"><i>🏃 Early</i>'+nm(r.early)+'</div><div class="vdc c-sb"><i>🏫 Stay back</i>'+nm(r.sb)+nm(r.sbd.length?r.sbd:[],' · doubt').replace('<span class="muted">–</span>','')+'</div><div class="vdc vdabs">'+(r.abs||'<span class="muted">0</span>')+'</div></div>').join(''):
      '<p class="muted">No late comers, early leavers or stay back on this day.</p>')+'</div>'+
    (only&&rows.length>shown.length?'<p class="muted" style="margin:8px 0 0">'+(rows.length-shown.length)+' vehicles had no late comer, early leaver or stay back.</p>':'');
}
function vehDayText(){const f=$('dashF').value,sf=$('dashS').value;const rows=vdList(VEH.filter(v=>(!f||v.t===f)&&(!sf||staffOf(v.k)===sf))).map(vdRow).filter(r=>r.n);
  const L=a=>a.map(x=>x.name+' '+shortCls(x.cls)+(x.t?' ('+x.t+')':'')).join(', ');
  return '*Day View – '+fmtD(S.date)+'*\n'+(rows.length?rows.map(r=>'\n*'+r.v.l+'*'+(r.late.length?'\nLate: '+L(r.late):'')+(r.early.length?'\nLeft early: '+L(r.early):'')+(r.sb.length?'\nStay back: '+L(r.sb):'')+(r.sbd.length?'\nStay back doubt: '+L(r.sbd):'')).join('\n'):'\nNo late comers, early leavers or stay back.')}
function renderVehWise(list){
  $('dashT').parentElement.classList.add('hide');$('dashNote').classList.add('hide');
  let T={roll:0,present:0,abs:0,going:0,boarded:0};
  const cards=list.map(v=>{const d=vehWiseData(v);T.roll+=d.roll;T.present+=d.present;T.abs+=d.g.ABS.length;T.going+=d.going;T.boarded+=d.boarded;
    const nm=a=>a.map(x=>esc(x.name)+' <span class="muted">('+esc(shortCls(x.cls))+(x.t?' · '+esc(x.t):'')+')</span>').join(', ');
    return '<div class="card" style="margin-bottom:10px;padding:12px"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><b style="font-size:16px;color:var(--brand)">'+esc(v.l)+'</b> <span class="muted">· '+esc(staffOf(v.k))+'</span></div><span class="muted">'+(d.vd.arr?'Arrived '+esc(hm12(d.vd.arr)):'Arrival –')+'</span></div>'+
      '<div class="row" style="gap:6px;margin:6px 0"><span class="tag t-PRES">Present '+d.present+'/'+d.roll+'</span><span class="tag t-A">Absent '+d.g.ABS.length+'</span><span class="tag t-VEH">Going home '+d.going+'</span><span class="tag '+(d.od.submitted?'t-PRES':'t-U')+'">Boarded '+(d.od.submitted?d.boarded+'/'+d.going:'not submitted')+'</span>'+(d.vd.submitted?'':'<span class="tag t-U">Morning not submitted</span>')+'</div>'+
      VW_SEG.filter(s=>d.g[s[0]].length).map(s=>'<div style="margin:4px 0;font-size:14px"><span class="tag t-'+s[2]+'">'+s[1]+' '+d.g[s[0]].length+'</span> '+nm(d.g[s[0]])+'</div>').join('')+'</div>'}).join('');
  $('kpis').innerHTML=[['Students',T.roll,'var(--brand)'],['Present',T.present,'var(--p)'],['Absent',T.abs,'var(--a)'],['Going home in vehicles',T.going,'var(--brand)'],['Boarded',T.boarded,'var(--p)']].map(k=>'<div class="kpi"><span>'+k[0]+'</span><b style="color:'+k[2]+'">'+k[1]+'</b></div>').join('');
  $('dashExtra').innerHTML='<div class="row" style="margin-bottom:10px"><b>Departure Audit – '+esc(fmtD(S.date))+'</b><button class="btn ghost sm" id="vwCopy">Copy List (WhatsApp)</button><span class="muted">Use the vehicle-type and staff filters above.</span></div>'+(cards||'<p class="muted">No vehicles.</p>');
}
function vehWiseText(){const f=$('dashF').value,sf=$('dashS').value;const list=VEH.filter(v=>(!f||v.t===f)&&(!sf||staffOf(v.k)===sf));
  return '*Departure Audit – '+fmtD(S.date)+'*\n'+list.map(v=>{const d=vehWiseData(v);
    return '\n*'+v.l+'* ('+staffOf(v.k)+')'+(d.vd.arr?' · arrived '+hm12(d.vd.arr):'')+'\nPresent '+d.present+'/'+d.roll+' · Absent '+d.g.ABS.length+' · Going home '+d.going+(d.od.submitted?' · Boarded '+d.boarded:'')+
      VW_SEG.filter(s=>d.g[s[0]].length).map(s=>'\n'+s[1]+': '+d.g[s[0]].map(x=>x.name+' '+shortCls(x.cls)+(x.t?' ('+x.t+')':'')).join(', ')).join('')}).join('\n')}

/* UNIFORM DEFAULTERS – MONTHLY */
function unifMonthlyRows(){const dates=periodDates('month');const by={};dates.forEach(d=>{const gc=d===S.date?S.gate:((RG.data[d]||{}).gate||{});Object.entries(gc).forEach(([id,g])=>{if(g.unif&&(g.unif.items||[]).length&&KID[id])(by[id]=by[id]||[]).push({d,u:g.unif})})});
  const it=S.unifItem||'';const min=S.unifMin||1;
  return Object.entries(by).map(([id,a])=>{const c={};a.forEach(x=>x.u.items.forEach(i=>c[i]=(c[i]||0)+1));return {k:KID[id],a,c}}).filter(r=>(!it||r.c[it])&&r.a.length>=min)
    .sort((x,y)=>y.a.length-x.a.length||CLASSES.indexOf(x.k.cls)-CLASSES.indexOf(y.k.cls)||x.k.name.localeCompare(y.k.name))}
function renderUnifMonthly(){
  $('dashT').parentElement.classList.add('hide');$('dashNote').classList.add('hide');$('dashF').classList.add('hide');$('dashS').classList.add('hide');$('kpis').innerHTML='';
  const dates=periodDates('month');const mon=new Date(S.date+'T00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'});
  const ctl='<div class="row" style="margin-bottom:10px"><b>'+esc(mon)+'</b><select id="unifItem"><option value="">All defects</option>'+UNIF.map(u=>'<option value="'+u[0]+'"'+(S.unifItem===u[0]?' selected':'')+'>'+u[1]+'</option>').join('')+'</select><select id="unifMin">'+[1,2,3,4,5].map(n=>'<option value="'+n+'"'+((S.unifMin||1)===n?' selected':'')+'>'+(n===1?'All defaulters':n+'+ days')+'</option>').join('')+'</select><button class="btn ghost sm" id="unifCopy">Copy List (WhatsApp)</button></div>';
  loadRange(dates);if(RG.loading||!dates.every(d=>d===S.date||RG.data[d])){$('dashExtra').innerHTML=ctl+'<p class="muted">Loading '+dates.length+' days…</p>';return}
  const rows=unifMonthlyRows();const tc={};rows.forEach(r=>Object.entries(r.c).forEach(([i,n])=>tc[i]=(tc[i]||0)+n));
  $('kpis').innerHTML=[['Uniform defaulters',rows.length,'var(--late)'],['Defaulter days',rows.reduce((s,r)=>s+r.a.length,0),'var(--late)'],['3+ days',rows.filter(r=>r.a.length>=3).length,'var(--a)']].map(k=>'<div class="kpi"><span>'+k[0]+'</span><b style="color:'+k[2]+'">'+k[1]+'</b></div>').join('');
  $('dashExtra').innerHTML=ctl+'<div class="row" style="gap:6px;margin-bottom:10px">'+UNIF.map(u=>'<span class="tag '+(tc[u[0]]?'t-LATE':'t-U')+'">'+u[1]+' '+(tc[u[0]]||0)+'</span>').join('')+'</div>'+
    (rows.length?'<div class="tw"><table class="grid"><tr><th>#</th><th class="l">Student</th><th>Class</th><th>Vehicle / Mode</th><th>Days</th>'+UNIF.map(u=>'<th>'+u[1].replace(' Forget','').replace('Wrong ','')+'</th>').join('')+'<th class="l">Dates</th></tr>'+
    rows.map((r,i)=>'<tr><td>'+(i+1)+'</td><td class="l"><b>'+esc(r.k.name)+'</b></td><td>'+esc(shortCls(r.k.cls))+'</td><td>'+esc(vehShort(r.k))+'</td><td><b style="color:'+(r.a.length>=3?'var(--a)':'var(--late)')+'">'+r.a.length+'</b></td>'+UNIF.map(u=>'<td>'+(r.c[u[0]]||'')+'</td>').join('')+'<td class="l">'+r.a.map(x=>esc(fmtD(x.d).replace(/^\w+, /,''))+' ('+esc(unifTxt(x.u))+')').join('; ')+'</td></tr>').join('')+'</table></div>':'<p class="muted">No uniform defaulters recorded this month.</p>');
}
function unifMonthlyText(){const mon=new Date(S.date+'T00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'});
  return '*Uniform Defaulters – '+mon+(S.unifItem?' ('+UNIFL[S.unifItem]+')':'')+'*\n'+unifMonthlyRows().map((r,i)=>(i+1)+'. '+r.k.name+' '+shortCls(r.k.cls)+' - '+vehShort(r.k)+' - '+r.a.length+' time'+(r.a.length>1?'s':'')+' ('+UNIF.filter(u=>r.c[u[0]]).map(u=>u[1]+(r.c[u[0]]>1?' ×'+r.c[u[0]]:'')).join(', ')+')').join('\n')}


/* BUS ERROR REPORT – MONTHLY (departure errors + driver/conductor uniform, morning & departure) */
function busErrRows(list){const dates=periodDates('month');const rows=[];const per={};
  dates.forEach(d=>{const dd=d===S.date?{veh:S.veh,derr:S.derr}:(RG.data[d]||{});
    list.forEach(v=>{const p=(per[v.k]=per[v.k]||{v,n:0,t:{},du:0,cu:0});const vd=(dd.veh||{})[v.k]||{};const de=(dd.derr||{})[v.k]||{};const ch=de.checks||{};
      (de.items||[]).filter(it=>it.type!=='Driver uniform'&&it.type!=='Conductor uniform').forEach(it=>{p.n++;p.t[it.type]=(p.t[it.type]||0)+1;rows.push({d,v,type:it.type,kid:it.kid,rem:it.rem||'',by:(it.by||'')+(it.time?' · '+it.time:'')})});
      const dr=[];if(vd.driverU==='NOT')dr.push('morning');if(ch.driver==='NOT')dr.push('departure');((de.items||[]).filter(it=>it.type==='Driver uniform')).forEach(it=>{if(!dr.includes('departure'))dr.push('departure')});
      const cr=[];if(vd.condU==='NOT')cr.push('morning');if(ch.conductor==='NOT')cr.push('departure');((de.items||[]).filter(it=>it.type==='Conductor uniform')).forEach(it=>{if(!cr.includes('departure'))cr.push('departure')});
      if(dr.length){p.du++;p.n++;rows.push({d,v,type:'Driver not in uniform',kid:'',rem:dr.join(' & '),by:''})}
      if(cr.length){p.cu++;p.n++;rows.push({d,v,type:'Conductor not in uniform',kid:'',rem:cr.join(' & '),by:''})}})});
  if(S.berrType)return {rows:rows.filter(r=>r.type===S.berrType),per};return {rows,per}}

function errMsg(d,v,it){const k=it.kid&&KID[it.kid];return '*Bus Error – '+v.l+'*\nDate: '+fmtD(d)+'\nDuty: '+staffOf(v.k)+'\nError: '+it.type+(k?'\nChild: '+k.name+' ('+shortCls(k.cls)+')':'')+(it.rem?'\nRemark: '+it.rem:'')+(it.by?'\nReported by: '+it.by+(it.time?' at '+it.time:''):'')}
async function waSend(txt){try{await navigator.clipboard.writeText(txt);toast('Copied – opening WhatsApp')}catch(e){}window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank')}
async function copyTxt(txt){try{await navigator.clipboard.writeText(txt);toast('Copied')}catch(err){showText(txt)}}
let BERR_ROWS=[];
const BERR_T=['Wrong marking','Child stayed back (marked going)','Child not staying back (marked SB)','Child missing at departure','Other'];
function renderBusErr(list){
  $('dashT').parentElement.classList.add('hide');$('dashNote').classList.add('hide');$('dashS').classList.add('hide');$('kpis').innerHTML='';
  const dates=periodDates('month');const mon=new Date(S.date+'T00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'});
  const types=BERR_T.concat(['Driver not in uniform','Conductor not in uniform']);
  const ctl='<div class="row" style="margin-bottom:10px"><b>Bus Error Report – '+esc(mon)+'</b><select id="berrType"><option value="">All errors</option>'+types.map(t=>'<option'+(S.berrType===t?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select><button class="btn ghost sm" id="berrCopy">Copy List (WhatsApp)</button><button class="btn sm" id="berrDayWa">Day-wise Message ('+esc(fmtD(S.date))+')</button></div>';
  loadRange(dates);if(RG.loading||!dates.every(d=>d===S.date||RG.data[d])){$('dashExtra').innerHTML=ctl+'<p class="muted">Loading '+dates.length+' days…</p>';return}
  const {rows,per}=busErrRows(list);const pv=Object.values(per).filter(p=>p.n).sort((a,b)=>b.n-a.n);
  const tot={n:0,du:0,cu:0,t:{}};pv.forEach(p=>{tot.n+=p.n;tot.du+=p.du;tot.cu+=p.cu;Object.entries(p.t).forEach(([k,n])=>tot.t[k]=(tot.t[k]||0)+n)});
  $('kpis').innerHTML=[['Total errors',tot.n,'var(--a)'],['Vehicles with errors',pv.length+'/'+list.length,'var(--late)'],['Driver not in uniform (days)',tot.du,'var(--a)'],['Conductor not in uniform (days)',tot.cu,'var(--a)']].map(k=>'<div class="kpi"><span>'+k[0]+'</span><b style="color:'+k[2]+'">'+k[1]+'</b></div>').join('');
  const sh=t=>({'Wrong marking':'Wrong marking','Child stayed back (marked going)':'Stayed back (marked going)','Child not staying back (marked SB)':'Not staying (marked SB)','Child missing at departure':'Missing at departure','Other':'Other'})[t]||t;
  let h=ctl+'<div class="secthead"><i></i><span>Vehicle-wise summary</span></div>'+(pv.length?'<div class="tw"><table class="grid"><tr><th>#</th><th class="l">Vehicle</th><th class="l">Duty</th><th>Total</th>'+BERR_T.map(t=>'<th>'+esc(sh(t))+'</th>').join('')+'<th>Driver uniform ✗</th><th>Conductor uniform ✗</th></tr>'+
    pv.map((p,i)=>'<tr class="click" data-veh="'+p.v.k+'"><td>'+(i+1)+'</td><td class="l"><b>'+esc(p.v.l)+'</b></td><td class="l">'+esc(staffOf(p.v.k))+'</td><td><b style="color:var(--a)">'+p.n+'</b></td>'+BERR_T.map(t=>'<td>'+(p.t[t]||'')+'</td>').join('')+'<td>'+(p.du||'')+'</td><td>'+(p.cu||'')+'</td></tr>').join('')+
    '<tr class="tot"><td></td><td class="l">Total</td><td></td><td>'+tot.n+'</td>'+BERR_T.map(t=>'<td>'+(tot.t[t]||'')+'</td>').join('')+'<td>'+(tot.du||'')+'</td><td>'+(tot.cu||'')+'</td></tr></table></div>':'<p class="muted">No bus errors recorded this month.</p>');
  if(rows.length){rows.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:a.v.l.localeCompare(b.v.l));
    BERR_ROWS=rows;h+='<div class="secthead" style="margin-top:16px"><i></i><span>Error details</span><small>'+rows.length+' entries</small></div><div class="row" style="margin-bottom:8px"><button class="btn ghost sm" id="berrDetCopy">Copy details (WhatsApp)</button><button class="btn ghost sm" id="berrDetWa">Send details to WhatsApp</button></div><div class="tw" style="max-height:none"><table><tr><th>Date</th><th class="l">Vehicle</th><th>Error</th><th class="l">Child</th><th class="l">Remark</th><th class="l">By / time</th><th>Share</th></tr>'+
    rows.map((r,ri)=>'<tr><td>'+esc(fmtD(r.d))+'</td><td class="l"><b>'+esc(r.v.l)+'</b></td><td><span class="tag t-A">'+esc(r.type)+'</span></td><td class="l">'+(r.kid&&KID[r.kid]?esc(KID[r.kid].name)+' <span class="muted">'+esc(shortCls(KID[r.kid].cls))+'</span>':'')+'</td><td class="l">'+esc(r.rem)+'</td><td class="l muted">'+esc(byShort(r.by))+'</td><td style="white-space:nowrap"><button class="btn ghost sm" data-berrcp="'+ri+'">Copy</button> <button class="btn ghost sm" data-berrwa="'+ri+'">WhatsApp</button></td></tr>').join('')+'</table></div>'}
  $('dashExtra').innerHTML=h;
}
function busErrDetText(){const mon=new Date(S.date+'T00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'});return '*Bus Error Details – '+mon+(S.berrType?' ('+S.berrType+')':'')+'*\n'+BERR_ROWS.map((r,i)=>{const k=r.kid&&KID[r.kid];return (i+1)+'. '+fmtD(r.d)+' – '+r.v.l+' – '+r.type+(k?' – '+k.name+' ('+shortCls(k.cls)+')':'')+(r.rem?' – '+r.rem:'')+(r.by?' [by '+r.by+']':'')}).join('\n')}
function busErrDayText(list,d){d=d||S.date;const dd=new Date(d+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'long'});const rows=[];
  list.forEach(v=>{const vd=(d===S.date?S.veh:(RG.data[d]||{}).veh||{})[v.k]||{};const de=(d===S.date?S.derr:(RG.data[d]||{}).derr||{})[v.k]||{};const ch=de.checks||{};
    (de.items||[]).filter(it=>it.type!=='Driver uniform'&&it.type!=='Conductor uniform').forEach(it=>{const k=it.kid&&KID[it.kid];rows.push(v.l+' – '+it.type+(k?' – '+k.name+' ('+shortCls(k.cls)+')':'')+(it.rem?' – '+it.rem:''))});
    const dr=[];if(vd.driverU==='NOT')dr.push('morning');if(ch.driver==='NOT'||(de.items||[]).some(it=>it.type==='Driver uniform'))dr.push('departure');
    const cr=[];if(vd.condU==='NOT')cr.push('morning');if(ch.conductor==='NOT'||(de.items||[]).some(it=>it.type==='Conductor uniform'))cr.push('departure');
    if(dr.length)rows.push(v.l+' – Driver not in uniform – '+dr.join(' & '));if(cr.length)rows.push(v.l+' – Conductor not in uniform – '+cr.join(' & '))});
  return '*Bus Error Details – '+dd+'*\n'+(rows.length?rows.map((r,i)=>(i+1)+'. '+r).join('\n'):'No bus errors today ✅')}
function busErrText(list){const mon=new Date(S.date+'T00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'});const {rows,per}=busErrRows(list);
  const pv=Object.values(per).filter(p=>p.n).sort((a,b)=>b.n-a.n);
  return '*Bus Error Report – '+mon+(S.berrType?' ('+S.berrType+')':'')+'*\n'+(pv.length?pv.map((p,i)=>(i+1)+'. '+p.v.l+' ('+staffOf(p.v.k)+') - '+p.n+' error'+(p.n>1?'s':'')+': '+Object.entries(p.t).map(([k,n])=>k+(n>1?' ×'+n:'')).concat(p.du?['Driver uniform ×'+p.du]:[]).concat(p.cu?['Conductor uniform ×'+p.cu]:[]).join(', ')).join('\n'):'No errors this month.')}

/* LATE DEFAULTERS – MONTHLY */
const ORD={'P.G.':'PG','Nursery':'Nur','L.KG.':'LKG','U.KG.':'UKG',First:'1',Second:'2',Third:'3',Fourth:'4',Fifth:'5',Sixth:'6',Seventh:'7',Eighth:'8',Ninth:'9',Tenth:'10',Eleventh:'11',Twelfth:'12'};
function shortCls(c){const [g,s]=String(c||'').split(' - ');return (ORD[g]||g)+(s||'')}
function vehShort(k){const v=VBY[k.v];return v.t==='Walk'?(S.privVan[k.id]?'Private Van':'By Walk'):v.l.replace(' ','-')}
function lateMonthlyRows(){const dates=periodDates('month');const by={};collectEvents(dates).filter(e=>e.seg==='LATE').forEach(e=>{(by[e.id]=by[e.id]||[]).push(e)});
  const min=S.lateMin||1;return Object.entries(by).filter(([id,a])=>a.length>=min&&KID[id]).map(([id,a])=>({k:KID[id],a:a.sort((x,y)=>x.date.localeCompare(y.date))})).sort((x,y)=>y.a.length-x.a.length||CLASSES.indexOf(x.k.cls)-CLASSES.indexOf(y.k.cls)||x.k.name.localeCompare(y.k.name))}
function renderLateMonthly(){
  $('dashT').parentElement.classList.add('hide');$('dashNote').classList.add('hide');$('dashF').classList.add('hide');$('dashS').classList.add('hide');$('kpis').innerHTML='';
  const dates=periodDates('month');const mon=new Date(S.date+'T00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'});
  const ctl='<div class="row" style="margin-bottom:10px"><b>'+esc(mon)+'</b><select id="lateMin">'+[1,2,3,4,5].map(n=>'<option value="'+n+'"'+((S.lateMin||1)===n?' selected':'')+'>'+(n===1?'All late comers':n+'+ times late')+'</option>').join('')+'</select><button class="btn ghost sm" id="lateCopy">Copy List (WhatsApp)</button><span class="muted">Late = Late Arrival marked by Gate / Front Office (after '+hm12(S.lateAfter)+'). Date in the top bar sets the month.</span></div>';
  loadRange(dates);if(RG.loading||!dates.every(d=>RG.data[d])){$('dashExtra').innerHTML=ctl+'<p class="muted">Loading '+dates.length+' days…</p>';return}
  const rows=lateMonthlyRows();const tot=rows.reduce((s,r)=>s+r.a.length,0);
  $('kpis').innerHTML=[['Late defaulters',rows.length,'var(--late)'],['Late arrivals (month)',tot,'var(--late)'],['3+ times late',rows.filter(r=>r.a.length>=3).length,'var(--a)']].map(k=>'<div class="kpi"><span>'+k[0]+'</span><b style="color:'+k[2]+'">'+k[1]+'</b></div>').join('');
  $('dashExtra').innerHTML=ctl+(rows.length?'<div class="tw"><table class="grid"><tr><th>#</th><th class="l">Student</th><th>Class</th><th>Vehicle / Mode</th><th>Times late</th><th class="l">Dates (time)</th></tr>'+
    rows.map((r,i)=>'<tr><td>'+(i+1)+'</td><td class="l"><b>'+esc(r.k.name)+'</b></td><td>'+esc(shortCls(r.k.cls))+'</td><td>'+esc(vehShort(r.k))+'</td><td><b style="color:'+(r.a.length>=3?'var(--a)':'var(--late)')+'">'+r.a.length+'</b></td><td class="l">'+r.a.map(e=>esc(fmtD(e.date))+(e.time?' '+esc(e.time):'')).join(', ')+'</td></tr>').join('')+'</table></div>':'<p class="muted">No late arrivals recorded this month'+((S.lateMin||1)>1?' at this count':'')+'.</p>');
}
function lateMonthlyText(){const mon=new Date(S.date+'T00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'});
  return '*Late Defaulters – '+mon+'*\n'+lateMonthlyRows().map((r,i)=>(i+1)+'. '+r.k.name+' '+shortCls(r.k.cls)+' - '+vehShort(r.k)+' - '+r.a.length+' time'+(r.a.length>1?'s':'')+' late').join('\n')}

/* STUDENT RECORDS (Dashboard) */
const REC_SEGS=[['LATE','Late Comers'],['LBUS','Late Buses'],['MISS','Missed Bus'],['EARLY','Early Leavers'],['PARENT','Bus Child (Parent Pick Up)'],['DROP','Parent Drop'],['SB','Stay Back'],['DOUBT','Stay Back Doubt'],['MISSSB','Stay Back Defaulters'],['UNIF','Student Uniform'],['DRVU','Driver Uniform'],['CONU','Conductor Uniform'],['ABS','Absentees'],['LUNCH','Lunch Delivered'],['WELL','Wellbeing Checks'],['ERR','Error in Data']];
const REC_GROUPS=[['Arrival',['LATE','LBUS','MISS','DROP','ABS']],['Departure',['EARLY','PARENT','SB','DOUBT','MISSSB']],['Uniform',['UNIF','DRVU','CONU']],['Wellbeing',['LUNCH','WELL']],['Other',['ERR']]];
const VEH_SEGS={LBUS:'Late bus',DRVU:'Driver uniform',CONU:'Conductor uniform'};
/* report period: any day, any range (calendar), with quick choices */
function prevSchoolDay(d){const x=new Date(d+'T00:00');do{x.setDate(x.getDate()-1)}while(x.getDay()===0);return ymd(x)}
function recDates(){let f=S.recFrom||S.date,t=S.recTo||S.date;if(f>t){const x=f;f=t;t=x}const out=[];const x=new Date(f+'T00:00');let g=0;
  while(g++<400){const s=ymd(x);if(s>t)break;if(x.getDay()!==0)out.push(s);x.setDate(x.getDate()+1)}return out.length?out.slice(-93):[t]}
function recPreset(p){const T=todayStr();const x=new Date(T+'T00:00');
  if(p==='today'){S.recFrom=S.recTo=T}
  else if(p==='yday'){S.recFrom=S.recTo=prevSchoolDay(T)}
  else if(p==='7d'){const a=new Date(x);a.setDate(a.getDate()-6);S.recFrom=ymd(a);S.recTo=T}
  else if(p==='30d'){const a=new Date(x);a.setDate(a.getDate()-29);S.recFrom=ymd(a);S.recTo=T}
  else if(p==='month'){S.recFrom=ymd(new Date(x.getFullYear(),x.getMonth(),1));S.recTo=T}
  else if(p==='lmonth'){S.recFrom=ymd(new Date(x.getFullYear(),x.getMonth()-1,1));S.recTo=ymd(new Date(x.getFullYear(),x.getMonth(),0))}
  S.recPre=p}
function recRangeLbl(dates){return dates.length===1?fmtDL(dates[0]):fmtD(dates[0])+' – '+fmtD(dates[dates.length-1])+' ('+dates.length+' school days)'}
function gdoc(d,id){return (d===S.date?S.gate[id]:(((RG.data[d]||{}).gate||{})[id]))||null}
function vdoc(d,col,vk){return (d===S.date?(S[col]||{})[vk]:(((RG.data[d]||{})[col]||{})[vk]))||null}
const cntCls=n=>n>=3?'c3':n===2?'c2':'c1';
function actLine(f){return f?'<div class="ract rok">✅ '+fuLine(f)+'</div>':'<div class="ract rno2">⚠ No action yet</div>'}
/* late buses (arrival after the late time) */
function lateBusRows(dates){const rows=[];dates.forEach(d=>{VEH.forEach(v=>{const vd=vdoc(d,'veh',v.k)||{};const m=hmMin(vd.arr),c=hmMin(vehCut(v.k));if(m!==null&&c!==null&&m>c)rows.push({d,v,role:'Late bus',when:'Arrived '+hm12(vd.arr)+' · '+(m-c)+' min late',min:m-c})})});return rows}
/* vehicle-wise list with repeat count and action (late bus, driver / conductor uniform) */
function vehSegHtml(rows,sg,per){const by={};rows.forEach(r=>(by[r.v.k]=by[r.v.k]||[]).push(r));const vs=VEH.filter(v=>by[v.k]).sort((a,b)=>by[b.k].length-by[a.k].length||VEH.indexOf(a)-VEH.indexOf(b));
  const acted=rows.filter(r=>((vdoc(r.d,'derr',r.v.k)||{}).act||{})[sg]).length;
  let h='<div class="sbcount"><span class="tag t-U">'+vs.length+' vehicles</span><span class="tag t-U">'+rows.length+' times</span><span class="tag t-A">Repeat (2+) '+vs.filter(v=>by[v.k].length>1).length+'</span><span class="tag t-P">Action taken '+acted+'</span><span class="tag t-LATE">No action yet '+(rows.length-acted)+'</span></div>';
  if(!vs.length)return h+'<p class="muted empty">None in this period.</p>';
  return h+vs.map((v,i)=>{const rr=by[v.k].slice().sort((a,b)=>b.d.localeCompare(a.d));const n=rr.length;
    return '<div class="nrow rk '+cntCls(n)+'"><span class="no">'+(i+1)+'</span>'+nrow('<b>'+esc(v.l)+'</b> <span class="muted" style="font-weight:400">'+esc(staffOf(v.k))+'</span>',
      rr.map(r=>{const a=((vdoc(r.d,'derr',r.v.k)||{}).act||{})[sg];return '<div class="rev"><b>'+esc(fmtD(r.d))+'</b> · '+esc(r.when)+'</div>'+(a?'<div class="ract rok">✅ '+esc(a.act||'')+(a.rem?' · 📝 '+esc(a.rem):'')+(a.by?' · by '+esc(byShort(a.by))+(a.time?' '+esc(a.time):''):'')+'</div>':'<div class="ract rno2">⚠ No action yet</div>')}).join(''),
      '<span class="cnt '+cntCls(n)+'">'+n+'×</span><button class="btn ghost sm" data-vfu="'+sg+'|'+v.k+'|'+rr[0].d+'">📝 Action</button>')+'</div>'}).join('')}
/* stay back doubts of one day: raised, cleared, still open */
function dayDoubts(){const out=[];Object.keys(S.sb||{}).forEach(sk=>{const d=S.sb[sk]||{};const kids=d.kids||{},log=d.dlog||{};
  new Set(Object.keys(log).concat(Object.keys(kids).filter(id=>kids[id]==='D'))).forEach(id=>{const k=KID[id];if(!k)return;const L=log[id]||{},g=S.gate[id]||{},o=g.out||{};
    const r={id,at:L.at||(kids[id]==='D'?d.time:'')||'',by:L.by||d.by||''};
    if(kids[id]==='D'&&o.type){r.clr=o.time||'';r.clrBy=o.by||g.by||'Front Office';r.res=OUTRES[o.type]||o.type}else if(kids[id]==='D'){r.open=true}else if(L.clr){r.clr=L.clr;r.clrBy=L.clrBy;r.res=L.res}else return;out.push(r)})});return out}
const RG={key:'',data:{},loading:false};
function vehOrd(k){const i=VEH.findIndex(v=>v.k===k.v);return i<0?999:i}
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function periodDates(p){
  if(p==='range')return recDates();
  if(p==='day')return [S.date];
  if(p==='week')return weekDates(S.date);
  const x=new Date(S.date+'T00:00');const out=[];const last=new Date(x.getFullYear(),x.getMonth()+1,0).getDate();const today=todayStr();
  for(let i=1;i<=last;i++){const d=new Date(x.getFullYear(),x.getMonth(),i);if(d.getDay()===0)continue;const s=ymd(d);if(s>today&&s>S.date)break;out.push(s)}
  return out;
}
async function loadRange(dates){const key=dates.join(',')+'#'+(S.recTick||0);if(RG.key===key||RG.loading)return;
  RG.loading=true;RG.key=key;const data={};
  await store.prefetch(dates);
  await Promise.all(dates.map(async d=>{data[d]={};for(const c of ['veh','gate','sb','ss','derr']){data[d][c]=await store.getCol('att/'+d+'/'+c)}}));
  RG.data=data;RG.loading=false;if(S.view==='dash'||S.view==='home')renderDash();else if(S.view==='dlv')renderDlv();}
function dayEvents(date){const ev=[];
  Object.values(KID).forEach(k=>{const id=k.id;const st=kidStatus(id);const g=st.g||{};
    if(g.in&&g.in.type==='LATE')ev.push({date,id,seg:'LATE',time:g.in.time,rem:g.rem,by:g.by,extra:outPlan(k,g).t});
    if(g.unif&&(g.unif.items||[]).length)ev.push({date,id,seg:'UNIF',extra:unifTxt(g.unif),rem:g.unif.rem,by:g.unif.by});
    if(st.IN==='A'){const fo=g.in&&g.in.type==='ABS';ev.push({date,id,seg:'ABS',extra:fo?(g.in.noinfo?'Absent without information (marked by Transport)':'Marked absent by Front Office'):k.walk?'':'Absent in '+VBY[k.v].l,rem:fo?g.rem:'',by:fo?g.by:((S.veh[k.v]||{}).by||'')})}
    if(g.in&&g.in.type==='PD'&&!k.walk)ev.push({date,id,seg:'DROP',time:g.in.time,rem:g.rem,by:g.by,extra:'Dropped by parent (marked at the gate / Front Office)'});
    else if(!k.walk&&((S.veh[k.v]||{}).marks||{})[k.n]==='PD')ev.push({date,id,seg:'DROP',extra:'Dropped by parent – auto did not come',by:(S.veh[k.v]||{}).by||'Vehicle in-charge'});
    if(g.lunch&&(g.lunch.del||g.lunch.recv)){const L=g.lunch,d=L.del||L.recv;ev.push({date,id,seg:'LUNCH',time:d.time,extra:'Lunch delivered '+d.time+(d.by?' ('+byShort(d.by)+')':''),rem:L.rem,by:d.by})}
    {const sv=((S.ss||{})[seg(k.cls)]||{});const v=(sv.kids||{})[id];if(v)ev.push({date,id,seg:'SS',extra:{P:'Attended',N:'Not attended',A:'Absent'}[v],by:sv.by})}
    if(st.OUT==='EARLY')ev.push({date,id,seg:'EARLY',time:g.out&&g.out.time,rem:g.rem,by:g.by});
    if(st.OUT==='SB')ev.push({date,id,seg:'SB',rem:g.out&&g.out.type==='SB'?g.rem:'',by:g.out&&g.out.type==='SB'?g.by:(S.sbReg[id]?'Regular SB':'PL')});
    if(S.sbReg[id]&&st.present&&st.OUT!=='SB'){const why={EARLY:'Left early',GOWALK:'Went with parent / by walk',VEH:'Went by regular transport',HOME:'Went home'}[st.OUT]||'Not kept in stayback';
      const fo=g.out&&g.out.type&&g.out.type!=='SB';ev.push({date,id,seg:'MISSSB',time:fo?g.out.time:'',extra:why,rem:fo?g.rem:'',by:fo?g.by:'PL (day list)'});}
    if(!k.walk){const m=((S.veh[k.v]||{}).marks||{})[k.n];if(m==='A'&&st.present)ev.push({date,id,seg:'MISS',time:g.in&&g.in.time,rem:g.rem,by:g.by,extra:outPlan(k,g).t});}
    if(!k.walk&&st.OUT==='GOWALK')ev.push({date,id,seg:'PARENT',time:g.out&&g.out.time,rem:g.rem,by:g.out&&g.out.type==='GOWALK'?g.by:'Special by-walk list'});
  });
  Object.keys(S.gate||{}).forEach(id=>{const g=S.gate[id],k=KID[id];if(!k||!g||!g.wb)return;Object.keys(g.wb).forEach(T=>{const w=g.wb[T];if(!w)return;ev.push({date,id,seg:'WELL',time:w.time,extra:(WBN[T]||T)+': '+(w.met===1?'checked '+w.time+(w.res?' – '+wbResL(T,w.res):''):w.met===2?'ABSENT':w.met===0?'✗ not done '+w.time:w.met===3?'N/A – not applicable':'remark'),rem:w.rem,by:w.by})})});
  {const kr=lregKids(),rk={};Object.keys(kr).forEach(id=>{if(!rk[kr[id]])rk[kr[id]]=id});ldItems().forEach(x=>{const id=x.key[0]==='K'?x.key.slice(1):rk[+x.key.slice(1)];if(!id||!KID[id])return;
    ev.push({date,id,seg:'LUNCH',time:x.recv.time,extra:(x.l==='SB'?'Stayback lunch':'School lunch')+(x.key[0]==='R'?' ('+ldName(x.key)+')':'')+': received '+x.recv.time+' ('+nmOnly(x.recv.by)+')'+(x.del?' → delivered '+x.del.time+' ('+nmOnly(x.del.by)+')':' → NOT delivered'),by:x.recv.by})})}
  dayDoubts().forEach(r=>{ev.push({date,id:r.id,seg:'DOUBT',time:r.at,open:!!r.open,at:r.at,clr:r.clr||'',clrBy:r.clrBy||'',res:r.res||'',pby:r.by||'',extra:'Raised '+(r.at||'')+(r.by?' by '+byShort(r.by):'')+(r.open?' · STILL OPEN':' · cleared '+(r.clr||'')+': '+(r.res||'')+(r.clrBy?' ('+byShort(r.clrBy)+')':'')),by:r.by})});
  return ev;}
function collectEvents(dates){
  if(dates.length===1&&dates[0]===S.date)return (Object.keys(S.veh).length||Object.keys(S.gate).length||Object.keys(S.sb).length||Object.keys(S.ss||{}).length)?dayEvents(S.date):[];
  const ev=[];dates.forEach(d=>{const dd=RG.data[d];if(!dd||!(Object.keys(dd.veh||{}).length||Object.keys(dd.gate||{}).length||Object.keys(dd.sb||{}).length||Object.keys(dd.ss||{}).length))return;withDate(Object.assign({out:{},derr:{},ss:{}},dd),()=>{ev.push(...dayEvents(d))})});return ev;}
function staffURows(dates){const rows=[];dates.forEach(d=>{const dd=d===S.date?{veh:S.veh,derr:S.derr}:(RG.data[d]||{});
  VEH.forEach(v=>{const vd=(dd.veh||{})[v.k]||{};const de=(dd.derr||{})[v.k]||{};const ch=de.checks||{};
    const dr=[];if(hasDrvU(v.k)){if(vd.driverU==='NOT')dr.push('Morning');if(ch.driver==='NOT'||(de.items||[]).some(it=>it.type==='Driver uniform'))dr.push('Departure')}
    const cr=[];if(hasConU(v.k)){if(vd.condU==='NOT')cr.push('Morning');if(ch.conductor==='NOT'||(de.items||[]).some(it=>it.type==='Conductor uniform'))cr.push('Departure')}
    if(dr.length)rows.push({d,v,role:'Driver',when:dr.join(' & ')});if(cr.length)rows.push({d,v,role:'Conductor',when:cr.join(' & ')})})});return rows}
function staffUHtml(rows,per,range,role){const by={};rows.forEach(r=>(by[r.v.k]=by[r.v.k]||[]).push(r));const vs=VEH.filter(v=>by[v.k]);
  let h=catHead(role+' Uniform Defaulters – '+range,rows.length,'A')+'<div class="sbcount"><span class="tag t-U">'+vs.length+' vehicles</span></div>';
  if(!vs.length)return h+'<p class="muted empty">No '+role.toLowerCase()+' uniform defaults in this period.</p>';
  return h+vs.map(v=>'<div class="cstrip"><span>'+esc(v.l)+'</span><small>'+by[v.k].length+'</small></div>'+by[v.k].map((r,i)=>'<div class="nrow"><span class="no">'+(i+1)+'</span>'+nrow(r.role+' not in uniform',dots([per!=='day'?'<b>'+esc(fmtD(r.d))+'</b>':'',esc(r.when)]),'<span class="tag t-A">'+esc(r.role)+'</span>')+'</div>').join('')).join('')}
const tmin=t=>{const m=/(\d{1,2}):(\d\d)\s*([ap]m)?/i.exec(t||'');if(!m)return 9999;let h=+m[1];if(m[3]){const pm=/p/i.test(m[3]);if(pm&&h<12)h+=12;if(!pm&&h===12)h=0}return h*60+(+m[2])};
function errRows(dates){const rows=[];dates.forEach(d=>{const dd=d===S.date?{gate:S.gate,derr:S.derr}:(RG.data[d]||{});
  Object.entries(dd.gate||{}).forEach(([id,g])=>{(g.errs||[]).forEach(e=>{if(KID[id]&&cpHas('rep',KID[id].cls))rows.push({d,k:KID[id],ph:e.ph,type:e.type,rem:e.rem,by:e.by,time:e.time,ts:e.ts||0,src:'FO Entry-Exit'})})});
  Object.entries(dd.derr||{}).forEach(([vk,de])=>{(de.items||[]).forEach(it=>{const k=KID[it.kid];if(k&&!cpHas('rep',k.cls))return;rows.push({d,k,v:VBY[vk],ph:'Departure',type:it.type,rem:it.rem,by:it.by,time:it.time,ts:it.ts||0,src:'Departure – '+((VBY[vk]||{}).l||vk)})})})});
  return rows.sort((a,b)=>a.d.localeCompare(b.d)||(tmin(a.time)-tmin(b.time))||(a.ts-b.ts))}
function errHtml(rows,per,range){const ph=x=>rows.filter(r=>r.ph===x).length;
  let h=catHead(range,rows.length,'A')+'<div class="sbcount"><span class="tag t-LATE">Arrival '+ph('Arrival')+'</span><span class="tag t-EARLY">Departure '+ph('Departure')+'</span></div>';
  if(!rows.length)return h+'<p class="muted empty">No errors reported in this period.</p>';
  let last='';return h+rows.map((r,i)=>{let s='';if(per!=='day'&&r.d!==last){last=r.d;s='<div class="cstrip"><span>'+esc(fmtDL(r.d))+'</span><small>'+rows.filter(x=>x.d===r.d).length+'</small></div>'}
    return s+'<div class="nrow"><span class="no">'+(i+1)+'</span>'+nrow(esc(r.type),(r.k?'<b>'+esc(r.k.name)+'</b> · '+esc(clsName(r.k.cls))+' · '+esc(modeLabel(r.k))+'<br>':'')+(r.rem?'Case: <b>'+esc(r.rem)+'</b><br>':'')+dots([esc(r.src),'Reported by '+esc(byShort(r.by||'—'))]),'<span class="tag t-'+(r.ph==='Arrival'?'LATE':'EARLY')+'">'+esc(r.ph)+'</span><span class="tag t-U">'+esc(r.time||'')+'</span>')+'</div>'}).join('')}
/* ===== Smart Dashboard (15 Dec 2026): alerts, KPIs with trend, daily trend, heat map with drill-down, calls & actions, who did what, remarks =====
   Uses the same events as the School Report (dayEvents) for the chosen dates + the same number of school days before (for ↑ / ↓). */
const DS_SEGS=[['LATE','Late comers','#C2410C'],['BLATE','Bus late comers','#B45309'],['ABS','Absent','#B91C1C'],['MISS','Missed bus','#9F1239'],['EARLY','Early leavers','#1D4ED8'],
  ['PARENT','Bus Child (Parent Pick Up)','#0F766E'],['DROP','Parent drop','#0E7490'],['SB','Stay back','#6D28D9'],['DOUBT','Stay back doubt','#A16207'],['MISSSB','Stay back defaulters','#7C3AED'],
  ['UNIF','Uniform','#BE185D'],['LUNCH','Lunch','#15803D'],['WELL','Wellbeing checks','#047857']];
const DSN=Object.fromEntries(DS_SEGS.map(x=>[x[0],x[1]])),DSC=Object.fromEntries(DS_SEGS.map(x=>[x[0],x[2]]));
const DS_PERS=[['seg','Segment'],['cls','Class'],['sec','Section'],['area','Area / vehicle'],['staff','Staff']];
function dsPrevDates(dates){const out=[];const x=new Date(dates[0]+'T00:00');let g=0;while(out.length<dates.length&&g++<200){x.setDate(x.getDate()-1);if(x.getDay()!==0)out.unshift(ymd(x))}return out}
function dsEvents(dates){const ev=[];dates.forEach(d=>{if(d===S.date){ev.push(...dayEvents(S.date));return}const dd=RG.data[d];if(!dd)return;
  if(!(Object.keys(dd.veh||{}).length||Object.keys(dd.gate||{}).length||Object.keys(dd.sb||{}).length||Object.keys(dd.ss||{}).length))return;withDate(Object.assign({out:{},derr:{},ss:{}},dd),()=>{ev.push(...dayEvents(d))})});
  ev.forEach(e=>{if(e.seg==='LATE'){const g=gdoc(e.date,e.id);if(g&&g.in&&g.in.src==='Transport')e.seg='BLATE'}});
  return ev.filter(e=>KID[e.id]&&DSN[e.seg]&&cpHas('dsh',KID[e.id].cls))}
function dsGrp(e,P){const k=KID[e.id];if(P==='cls')return clsName(k.cls).replace(/ – [A-Z]$/,'').replace(/ - [A-Z]$/,'')||k.cls.split(' - ')[0];if(P==='sec')return shortCls(k.cls);if(P==='area')return k.walk?modeLabel(k):VBY[k.v].l;if(P==='staff')return nmOnly(e.by)||'—';return e.seg}
function dsGrpOrder(P,keys){if(P==='sec')return keys.sort((a,b)=>{const ia=CLASSES.findIndex(c=>shortCls(c)===a),ib=CLASSES.findIndex(c=>shortCls(c)===b);return ia-ib});
  if(P==='cls')return keys.sort((a,b)=>CLASSES.findIndex(c=>clsName(c).startsWith(a))-CLASSES.findIndex(c=>clsName(c).startsWith(b)));
  if(P==='area')return keys.sort((a,b)=>{const ia=VEH.findIndex(v=>v.l===a),ib=VEH.findIndex(v=>v.l===b);return (ia<0?999:ia)-(ib<0?999:ib)||a.localeCompare(b)});return keys}
function dsFu(e){return fuOf(gdoc(e.date,e.id),e.seg==='BLATE'?'LATE':e.seg)}
/* 19 Dec: a remark typed while marking the late comer / early leaver / uniform defaulter counts as handled (not due) when there is no call record */
function markRemFu(g,seg){if(!g||!['LATE','EARLY','UNIF'].includes(seg))return null;const rem=String(segRem(g,seg)||'').trim();if(!rem)return null;const u=seg==='UNIF'?(g.unif||{}):g;return {call:'REM',rem,by:u.by||'',time:seg==='UNIF'?(u.time||''):(seg==='EARLY'?((g.out||{}).time||''):((g.in||{}).time||''))}}
function fuOrRem(g,seg){return fuOf(g,seg)||markRemFu(g,seg)}
function dsFuR(e){const sg=e.seg==='BLATE'?'LATE':e.seg;return fuOrRem(gdoc(e.date,e.id),sg)}
function ldAwait(x,d){if((d||S.date)!==ymd(new Date())||!x||x.del||!x.recv)return null;const a=t2m(x.recv.time);if(a===null)return null;const n=new Date();return Math.max(0,n.getHours()*60+n.getMinutes()-a)}
function fmtWait(m){m=Math.max(0,Math.round(m));if(m<60)return m+' min';const h=Math.floor(m/60),mm=m%60;return h+' h'+(mm?' '+mm+' min':'')}
function dsMins(x){return Math.round((Date.now()-(x.at||Date.now()))/60000)}
function dsSpark(vals,col){const m=Math.max(1,...vals);const w=72,h=22,st=vals.length>1?w/(vals.length-1):w;
  return '<svg class="dsspark" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><polyline fill="none" stroke="'+col+'" stroke-width="2" points="'+vals.map((v,i)=>(i*st).toFixed(1)+','+(h-2-(v/m)*(h-4)).toFixed(1)).join(' ')+'"/></svg>'}
function dsPeriod(){const dates=recDates();const pre=S.recPre||'';const P=[['today','Today'],['yday','Yesterday'],['7d','Last 7 days'],['30d','Last 30 days'],['month','This month'],['lmonth','Last month']];
  return '<div class="recper"><div class="sbopts" style="display:flex;flex-wrap:wrap;gap:6px">'+P.map(p=>'<button class="sbo sm'+(pre===p[0]?' on l':'')+'" data-recpre="'+p[0]+'">'+p[1]+'</button>').join('')+'</div>'+
    '<div class="row" style="margin-top:8px;gap:8px;align-items:flex-end"><div><label class="f">From</label><input type="date" id="recFrom" value="'+dates[0]+'"></div><div><label class="f">To</label><input type="date" id="recTo" value="'+dates[dates.length-1]+'"></div><span class="muted" style="padding-bottom:9px">'+esc(recRangeLbl(dates))+'</span></div></div>'}
function dsMonthDates(dates){const out=[];const x=new Date(dates[0].slice(0,7)+'-01T00:00');const last=dates[dates.length-1];let g=0;while(ymd(x)<=last&&g++<70){if(x.getDay()!==0&&!dates.includes(ymd(x)))out.push(ymd(x));x.setDate(x.getDate()+1)}return out}
/* rank of each case in its calendar month (1 = first time). Category: F = 1st time, RN = repeat not called, RC = repeat called (call done / no answer / no call needed) */
function dsRanker(evAll){const m={};evAll.forEach(e=>{const sg=e.seg;const k=e.id+'|'+sg+'|'+e.date.slice(0,7);(m[k]=m[k]||new Set()).add(e.date)});const s={};Object.keys(m).forEach(k=>s[k]=[...m[k]].sort());
  return e=>{const L=s[e.id+'|'+e.seg+'|'+e.date.slice(0,7)]||[e.date];return L.filter(d=>d<=e.date).length}}
function dsCat(e,rk){const n=rk(e);return n<2?'F':n===2?'T':tcCalled(dsFuR(e))?'RC':'RN'}
function renderSmartDash(){
  $('dashT').parentElement.classList.add('hide');$('dashNote').classList.add('hide');$('dashF').classList.add('hide');$('dashS').classList.add('hide');$('kpis').innerHTML='';$('copyRep').classList.add('hide');$('dashExtra').classList.remove('hide');
  const ae=document.activeElement;if(ae&&ae.classList&&ae.classList.contains('cpq')&&$('dashExtra').contains(ae))return;
  const dates=recDates(),prev=dsPrevDates(dates),mdates=dsMonthDates(dates),need=[...new Set(prev.concat(dates,mdates))].filter(d=>d!==S.date).sort();
  if(need.length){loadRange(need);if(RG.loading||!need.every(d=>RG.data[d])){$('dashExtra').innerHTML=dsPeriod()+'<div class="dsload"><div class="dsspin"></div>Reading '+need.length+' school days…</div>';return}}
  const P=DS_PERS.some(x=>x[0]===S.dsP)?S.dsP:'seg';
  const ev=dsEvents(dates),pv=dsEvents(prev);const rk=dsRanker(ev.concat(dsEvents(mdates)));const today=dates.includes(S.date)&&S.date===todayStr();
  const cnt=s=>ev.filter(e=>e.seg===s).length,pcnt=s=>pv.filter(e=>e.seg===s).length;
  const lb=lateBusRows(dates),plb=lateBusRows(prev),sur=staffURows(dates);
  const kidsN=Object.values(KID).filter(k=>cpHas('dsh',k.cls)).length;const daysWith=dates.filter(d=>(d===S.date?Object.keys(S.veh).length||Object.keys(S.gate).length:RG.data[d]&&(Object.keys(RG.data[d].veh||{}).length||Object.keys(RG.data[d].gate||{}).length))).length;
  const att=daysWith?Math.max(0,100-cnt('ABS')*100/(kidsN*daysWith)):null;
  // ---------- alerts ----------
  const al=[];const add=(lvl,icon,title,body,go)=>al.push({lvl,icon,title,body,go});
  if(dates.includes(S.date)){const pend=ldItems().filter(x=>!x.del);if(pend.length){const old=pend.filter(x=>dsMins(x)>=20);
      add(old.length?'r':'a','🍱',pend.length+' lunch'+(pend.length>1?'es':'')+' received, not handed over',pend.slice(0,6).map(x=>esc(ldName(x.key))+' <i>'+(dsMins(x)>=1?fmtWait(dsMins(x)):'now')+'</i>').join(' · ')+(pend.length>6?' …':''),'dlv')}
    const wbAllL=WBT.flatMap(t=>wbList(t[0]).map(e=>({t:t[0],e})));const notC=wbAllL.filter(x=>!wbDay(S.gate[x.e.id],x.t)&&!wbSchoolAbs(x.e.id));if(notC.length&&new Date().getHours()>=11)add(notC.length>5?'r':'a','💧',notC.length+' wellbeing child'+(notC.length>1?'ren':'')+' not checked yet today',notC.slice(0,6).map(x=>esc(x.e.k.name)+' <i>'+WBN[x.t]+'</i>').join(' · '),'lunch');
    const dd=dayDoubts().filter(r=>r.open);if(dd.length)add('a','❓',dd.length+' stay back doubt'+(dd.length>1?'s':'')+' still open',dd.slice(0,6).map(r=>esc(KID[r.id].name)).join(' · '),'day');
    if(today&&new Date().getHours()*60+new Date().getMinutes()>=hmMin(S.lateAfter)+30){const nm=VEH.filter(v=>!PP_VEH.test(v.k)&&!Object.keys(((S.veh[v.k]||{}).marks)||{}).length);if(nm.length)add(nm.length>5?'r':'a','🚌',nm.length+' vehicle'+(nm.length>1?'s':'')+' – transport attendance not marked',nm.slice(0,12).map(v=>esc(v.l)+' <i>'+esc(staffOf(v.k))+'</i>').join(' · '),'duty')}}
  const byK={};ev.filter(e=>FUSEG[e.seg==='BLATE'?'LATE':e.seg]&&e.seg!=='SB'&&e.seg!=='LUNCH').forEach(e=>{const k=e.id+'|'+e.seg;(byK[k]=byK[k]||[]).push(e)});
  const rep=Object.values(byK).filter(a=>a.length>=3&&!a.some(dsFuR)).sort((a,b)=>b.length-a.length);
  if(rep.length)add('r','🔁',rep.length+' repeat case'+(rep.length>1?'s':'')+' (3+ times) with no call or action',rep.slice(0,8).map(a=>esc(KID[a[0].id].name)+' <i>'+a.length+'× '+DSN[a[0].seg].toLowerCase()+'</i>').join(' · '),'rec');
  /* 18 Dec: no separate 'calls pending or not answered' alert – a no-answer is recorded as a remark against the call */
  const lbv={};lb.forEach(r=>(lbv[r.v.l]=(lbv[r.v.l]||0)+1));const lbr=Object.keys(lbv).filter(k=>lbv[k]>=3).sort((a,b)=>lbv[b]-lbv[a]);if(lbr.length)add('a','⏰',lbr.length+' bus'+(lbr.length>1?'es':'')+' late 3 or more times',lbr.slice(0,8).map(v=>esc(v)+' <i>'+lbv[v]+'×</i>').join(' · '),'rec');
  const su={};sur.forEach(r=>{const k=r.v.l+' '+r.role;su[k]=(su[k]||0)+1});const sur2=Object.keys(su).filter(k=>su[k]>=2);if(sur2.length)add('a','👔',sur2.length+' driver / conductor uniform repeats',sur2.slice(0,8).map(k=>esc(k)+' <i>'+su[k]+'×</i>').join(' · '),'rec');
  // ---------- KPIs ----------
  const series=s=>dates.map(d=>ev.filter(e=>e.seg===s&&e.date===d).length);
  const kp=[['ABS','Absent'],['LATE','Late comers'],['BLATE','Bus late comers'],['EARLY','Early leavers'],['PARENT','Bus Child (Parent Pick Up)'],['UNIF','Uniform defaulters'],['MISS','Missed bus'],['SB','Stay back'],['LUNCH','Lunches'],['WELL','Wellbeing checks']];
  const split=s=>{if(s!=='LATE'&&s!=='EARLY')return '';const L=ev.filter(e=>e.seg===s);if(!L.length)return '';const f=L.filter(e=>rk(e)<2).length;
    const t2=L.filter(e=>rk(e)===2).length;return '<div class="dssplit"><button data-dsca="'+s+'|F" style="--k:'+TCCAT.F[1]+'">1× <b>'+f+'</b></button><button data-dsca="'+s+'|T" style="--k:'+TCCAT.T[1]+'">2× <b>'+t2+'</b></button><button data-dsca="'+s+'|R" style="--k:'+TCCAT.RN[1]+'">3+ <b>'+(L.length-f-t2)+'</b></button></div>'};
  const tile=(lbl,v,p,col,spark,good,s)=>{const d=v-p;const up=d>0;const cls=d===0||p===null?'':((up&&!good)||(!up&&good)?'bad':'good');
    return '<div class="dstile" style="--c:'+col+'"><span>'+lbl+'</span><b>'+v+'</b>'+(p!==null?'<em class="'+cls+'">'+(d===0?'= same':((up?'▲ ':'▼ ')+Math.abs(d)))+' <small>vs before</small></em>':'')+(spark||'')+(s?split(s):'')+'</div>'};
  let kh='<div class="dstiles">'+(att!==null?tile('Attendance',att.toFixed(1)+'%',null,'#1F2D5A',''):'')+kp.map(([s,l])=>tile(l,cnt(s),pcnt(s),DSC[s],dates.length>1?dsSpark(series(s),DSC[s]):'',s==='WELL'||s==='LUNCH',s)).join('')+
    (()=>{const D=ev.filter(e=>e.seg==='DOUBT'),o=D.filter(e=>e.open).length;return '<div class="dstile" style="--c:#A16207"><span>Stay back doubts</span><b>'+D.length+'</b><em class="'+(o?'bad':'good')+'">'+(o?o+' unresolved':'all resolved')+'</em><div class="dssplit"><button data-dsgo="recDOUBT" style="--k:#A16207">Times posted / resolved</button></div></div>'})()+
    tile('Late buses',lb.length,plb.length,'#92400E','')+tile('Staff uniform',sur.length,null,'#9D174D','')+'</div>';
  // ---------- trend ----------
  let th='';if(dates.length>1){const segs=['ABS','LATE','BLATE','EARLY','PARENT','UNIF','MISS'];const tot=dates.map(d=>segs.reduce((a,s)=>a+ev.filter(e=>e.seg===s&&e.date===d).length,0));const mx=Math.max(1,...tot);
    const W=Math.max(340,dates.length*(dates.length>31?22:14)),H=150,bw=Math.max(4,(W-30)/dates.length-(dates.length>20?2:6));
    th='<div class="dscard"><h3>Day by day</h3><div class="dschart"><svg viewBox="0 0 '+W+' '+(H+24)+'"'+(dates.length>31?' style="min-width:'+W+'px"':'')+'>'+dates.map((d,i)=>{let y=H;const x=24+i*((W-30)/dates.length);
      return segs.map(s=>{const v=ev.filter(e=>e.seg===s&&e.date===d).length;if(!v)return '';const h=v/mx*(H-10);y-=h;return '<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+h.toFixed(1)+'" fill="'+DSC[s]+'" rx="2"><title>'+fmtD(d)+' · '+DSN[s]+': '+v+'</title></rect>'}).join('')+
        '<text x="'+(x+bw/2).toFixed(1)+'" y="'+(H+14)+'" font-size="9" text-anchor="middle" fill="#646B80">'+d.slice(8)+'</text>'+(tot[i]?'<text x="'+(x+bw/2).toFixed(1)+'" y="'+(y-3).toFixed(1)+'" font-size="9" text-anchor="middle" fill="#1B2340" font-weight="700">'+tot[i]+'</text>':'')}).join('')+'</svg></div>'+
      '<div class="dslegend">'+segs.map(s=>'<span><i style="background:'+DSC[s]+'"></i>'+DSN[s]+'</span>').join('')+'</div></div>'}
  // ---------- heat map (perspective) ----------
  const cols=P==='seg'?dates.slice().reverse():DS_SEGS.map(x=>x[0]).filter(s=>ev.some(e=>e.seg===s));
  const rowsK=P==='seg'?DS_SEGS.map(x=>x[0]).filter(s=>ev.some(e=>e.seg===s)):dsGrpOrder(P,[...new Set(ev.map(e=>dsGrp(e,P)))]);
  const cell=(r,c)=>ev.filter(e=>P==='seg'?(e.seg===r&&e.date===c):(dsGrp(e,P)===r&&e.seg===c));
  const cmax={};cols.forEach(c=>{cmax[c]=Math.max(1,...rowsK.map(r=>cell(r,c).length))});
  const sel=S.dsSel||'';
  let hm='<div class="dscard"><div class="dshead"><h3>'+(P==='seg'?'Segments by day':'By '+DS_PERS.find(x=>x[0]===P)[1].toLowerCase())+'</h3><div class="dspers">'+DS_PERS.map(x=>'<button class="cpc sm'+(P===x[0]?' on':'')+'" data-dsp="'+x[0]+'">'+x[1]+'</button>').join('')+'</div></div>'+
    (rowsK.length?'<div class="dshm"><table><tr><th></th>'+cols.map(c=>'<th>'+(P==='seg'?esc(fmtD(c).replace(/^\w+, /,'').replace(/ \w+$/,'')):'<span style="color:'+DSC[c]+'">●</span> '+esc(DSN[c]))+'</th>').join('')+'<th>Total</th></tr>'+
      rowsK.map(r=>{const tot=ev.filter(e=>P==='seg'?e.seg===r:dsGrp(e,P)===r).length;return '<tr><td class="l">'+(P==='seg'?'<span style="color:'+DSC[r]+'">●</span> '+esc(DSN[r]):esc(r))+'</td>'+cols.map(c=>{const n=cell(r,c).length;const col=P==='seg'?DSC[r]:DSC[c];const a=n?0.12+0.78*n/cmax[c]:0;const key=r+'¦'+c;
        return '<td>'+(n?'<button class="dsc'+(sel===key?' on':'')+'" data-dsc="'+esc(key)+'" style="background:'+col+(Math.round(a*255).toString(16).padStart(2,'0'))+';color:'+(a>0.55?'#fff':'#1B2340')+'">'+n+'</button>':'<span class="dsz">·</span>')+'</td>'}).join('')+'<td class="tt">'+tot+'</td></tr>'}).join('')+'</table></div>':'<p class="muted empty">Nothing recorded in this period.</p>')+'<p class="muted" style="margin:8px 0 0">Tap a number to see the children, times, remarks and actions.</p>';
  if(sel){const [r,c]=sel.split('¦');const L=cell(r,c);if(L.length){const by={};L.forEach(e=>(by[e.id]=by[e.id]||[]).push(e));const mx=id=>Math.max(...by[id].map(rk));const ids=Object.keys(by).sort((a,b)=>mx(b)-mx(a)||by[b].length-by[a].length);
      hm+='<div class="dsdrill"><div class="dshead"><b>'+esc(P==='seg'?DSN[r]+' – '+fmtD(c):r+' – '+DSN[c])+' ('+L.length+')</b><button class="lnk" data-dsc="">close</button></div>'+ids.map((id,i)=>{const es=by[id].sort((a,b)=>b.date.localeCompare(a.date));const k=KID[id];const sg=es[0].seg==='BLATE'?'LATE':es[0].seg;
        const mr=rk(es[0]);const ord=x=>x+(x%100>10&&x%100<14?'th':x%10===1?'st':x%10===2?'nd':x%10===3?'rd':'th');
        return '<div class="nrow rk '+cntCls(mr)+'"><span class="no">'+(i+1)+'</span>'+nrow(esc(k.name)+' <span class="muted" style="font-weight:400">· '+esc(shortCls(k.cls))+' · '+esc(modeLabel(k))+'</span>',es.map(e=>'<div class="rev">'+dots(['<b>'+esc(fmtD(e.date))+'</b>',e.time?esc(e.time):'',e.extra?esc(e.extra):'',e.rem?'💬 '+esc(e.rem):'',e.by?'Source: '+esc(nmOnly(e.by)):'','<b>'+ord(rk(e))+' time this month</b>'])+'</div>'+(FUSEG[sg]&&sg!=='SB'?actLine(dsFuR(e)):'')).join(''),'<span class="cnt '+cntCls(mr)+'" title="Times this month (up to '+esc(fmtD(es[0].date))+')">'+mr+'×</span>'+(FUSEG[sg]&&sg!=='SB'?fuBtn(sg,id,es[0].date):''))+'</div>'}).join('')+'</div>'}}
  hm+='</div>';
  // ---------- calls & actions ----------
  const fsegs=['LATE','BLATE','ABS','MISS','EARLY','PARENT','DROP','UNIF','MISSSB','DOUBT'].filter(s=>ev.some(e=>e.seg===s));
  const NOCALL=['ABS'];  /* absentees are never called: 3+ shown in a neutral colour, not as due */
  const ca=fsegs.map(s=>{const L=ev.filter(e=>e.seg===s);const c={F:0,T:0,RN:0,RC:0,NC:0};L.forEach(e=>{let k=dsCat(e,rk);if(NOCALL.includes(s)&&(k==='RN'||k==='RC'))k='NC';c[k]++});return {s,n:L.length,c}});
  const CAK=['F','T','RN','RC'].map(k=>[k,TCCAT[k][0],TCCAT[k][1]]).concat([['NC','3+ – no call needed (absent)','#98A2B3']]);
  const tA=ca.reduce((a,x)=>a+x.c.RN+x.c.RC,0),tD=ca.reduce((a,x)=>a+x.c.RC,0);
  let ch='<div class="dscard" id="dsCA"><div class="dshead"><h3>Calls and actions</h3><span class="tag t-'+(!tA||tD/tA>=0.7?'P':'A')+'">'+(tA?Math.round(tD*100/tA)+'% of 3+ called':'no 3+ cases')+'</span></div>'+(ca.length?ca.map(x=>'<div class="dsbar"><span class="l">'+esc(DSN[x.s])+' <i>'+x.n+'</i></span><div class="b">'+CAK.map(k=>x.c[k[0]]?'<i data-dsca="'+x.s+'|'+k[0]+'" style="cursor:pointer;width:'+(x.c[k[0]]*100/x.n)+'%;background:'+k[2]+(S.dsCa===x.s+'|'+k[0]?';outline:3px solid #1B2340;outline-offset:-3px':'')+'" title="'+k[1]+': '+x.c[k[0]]+'">'+(x.c[k[0]]*100/x.n>=10?x.c[k[0]]:'')+'</i>':'').join('')+'</div></div>').join('')+
    '<div class="dslegend">'+CAK.filter(k=>k[0]!=='NC'||ca.some(x=>x.c.NC)).map(k=>'<span><i style="background:'+k[2]+'"></i>'+k[1]+'</span>').join('')+'</div><p class="muted" style="margin:6px 0 0">Each case is one child on one day. The colour shows which time it was for that child in the calendar month (1st, 2nd, 3rd or more). Tap a colour to see the children. Calls are made only for 3 or more.</p>':'<p class="muted empty">No cases that need a call in this period.</p>');
  if(S.dsCa){const [cs,ck]=S.dsCa.split('|');const L=ev.filter(e=>e.seg===cs&&(ck==='R'?rk(e)>=3:ck==='NC'?rk(e)>=3:dsCat(e,rk)===ck));const lab=ck==='R'?'3 or more times':CAK.find(k=>k[0]===ck)[1];
    const by={};L.forEach(e=>(by[e.id]=by[e.id]||[]).push(e));const sg=cs==='BLATE'?'LATE':cs;
    ch+='<div class="dsdrill" id="dsCaDrill"><div class="dshead"><b>'+esc(DSN[cs]+' – '+lab)+' ('+L.length+')</b><button class="lnk" data-dsca="">close</button></div>'+(L.length?strips(Object.keys(by).map(id=>({k:KID[id],es:by[id].sort((a,b)=>b.date.localeCompare(a.date))})),r=>{const n=rk(r.es[0]);
        return nrow(esc(r.k.name)+' <span class="muted" style="font-weight:400">· '+esc(modeLabel(r.k))+'</span>',r.es.map(e=>'<div class="rev">'+dots(['<b>'+esc(fmtD(e.date))+'</b>',e.time?esc(e.time):'',e.extra?esc(e.extra):'',e.rem?'💬 '+esc(e.rem):'','<b>'+rk(e)+(rk(e)===1?'st':rk(e)===2?'nd':rk(e)===3?'rd':'th')+' time this month</b>'])+'</div>'+(FUSEG[sg]&&!(NOCALL.includes(cs)&&!dsFuR(e))?actLine(dsFuR(e)):'')).join(''),'<span class="cnt '+(NOCALL.includes(cs)?'':cntCls(n))+'">'+n+'×</span>'+(FUSEG[sg]?fuBtn(sg,r.k.id,r.es[0].date):''))},
      {sort:(a,b)=>rk(b.es[0])-rk(a.es[0])||a.k.name.localeCompare(b.k.name),attr:r=>' class="nrow rk '+(NOCALL.includes(cs)?'':cntCls(rk(r.es[0])))+'"'}):'<p class="muted">Nobody.</p>')+'</div>'}
  ch+='</div>';
  // ---------- who did what ----------
  const W={};const w=(n,f,t)=>{n=nmOnly(n);if(!n||n==='—')return;const o=W[n]=W[n]||{n,mark:0,fu:0,wb:0,lr:0,ld:0,last:''};o[f]++;if(t&&t>o.last)o.last=t};
  ev.forEach(e=>{const tk=e.date+' '+(e.time||'');if(e.seg!=='LUNCH'&&e.seg!=='WELL'&&e.by)w(e.by,'mark',tk);if(e.seg==='WELL'&&e.by)w(e.by,'wb',tk);const f=dsFu(e);if(f&&f.by)w(f.by,'fu',(f.date||e.date)+' '+(f.time||''))});
  dates.forEach(d=>{const ss=d===S.date?S.ss:((RG.data[d]||{}).ss||{});Object.keys(ss||{}).filter(k=>k.startsWith('ld_')).forEach(k=>{const x=ss[k];if(!x||x.off||!x.recv)return;w(x.recv.by,'lr',d+' '+x.recv.time);if(x.del)w(x.del.by,'ld',d+' '+x.del.time)})});
  const WL=Object.values(W).map(o=>Object.assign(o,{tot:o.mark+o.fu+o.wb+o.lr+o.ld})).sort((a,b)=>b.tot-a.tot);
  let wh='<div class="dscard"><h3>Who did what</h3>'+(WL.length?'<div class="tw" style="max-height:none"><table class="cnum"><tr><th>No.</th><th>Staff</th><th>Entries</th><th>Calls / actions</th><th>Wellbeing</th><th>Lunch recd</th><th>Lunch deliv.</th><th>Last</th></tr>'+
    WL.slice(0,40).map((o,i)=>'<tr><td>'+(i+1)+'</td><td style="text-align:left"><b>'+esc(o.n)+'</b></td><td>'+(o.mark||'')+'</td><td>'+(o.fu||'')+'</td><td>'+(o.wb||'')+'</td><td>'+(o.lr||'')+'</td><td>'+(o.ld||'')+'</td><td class="muted" style="font-size:11.5px">'+esc(o.last?(dates.length>1?fmtD(o.last.slice(0,10)).replace(/^\w+, /,'')+' ':'')+o.last.slice(11):'')+'</td></tr>').join('')+'</table></div>':'<p class="muted empty">No entries in this period.</p>')+'</div>';
  // ---------- remarks feed ----------
  const RF=[];ev.forEach(e=>{if(e.rem)RF.push({d:e.date,t:e.time||'',k:KID[e.id],s:e.seg,r:e.rem,by:e.by});const f=dsFu(e);if(f&&(f.rem||f.call))RF.push({d:f.date||e.date,t:f.time||'',k:KID[e.id],s:e.seg,r:(f.call?FUCL[f.call]+(f.rem?' – ':''):'')+(f.rem||'')+(f.parent?' (spoke to '+f.parent+')':''),by:f.by,fu:1})});
  const seen=new Set();const RF2=RF.filter(x=>{const k=x.k.id+x.s+x.r;if(seen.has(k))return false;seen.add(k);return true}).sort((a,b)=>(b.d+b.t).localeCompare(a.d+a.t)).slice(0,30);
  let rh='<div class="dscard"><h3>Latest remarks and calls</h3>'+(RF2.length?RF2.map(x=>'<div class="dsfeed"><i style="background:'+DSC[x.s]+'"></i><div><b>'+esc(x.k.name)+'</b> <span class="muted">· '+esc(shortCls(x.k.cls))+' · '+esc(DSN[x.s])+'</span><br>'+(x.fu?'📞 ':'💬 ')+esc(x.r)+'<div class="muted" style="font-size:11.5px">'+esc(fmtD(x.d))+(x.t?' '+esc(x.t):'')+(x.by?' · '+esc(nmOnly(x.by)):'')+'</div></div></div>').join(''):'<p class="muted empty">No remarks in this period.</p>')+'</div>';
  // ---------- page ----------
  $('dashExtra').innerHTML=dsPeriod()+'<div style="margin-top:10px">'+cpHtml('dsh')+'</div>'+
    '<div class="dscard dsalerts"><div class="dshead"><h3>⚡ Needs attention</h3><span class="tag t-'+(al.some(a=>a.lvl==='r')?'A':al.length?'LATE':'P')+'">'+(al.length?al.length+' alert'+(al.length>1?'s':''):'All clear')+'</span></div>'+
      (al.length?al.sort((a,b)=>(a.lvl==='r'?0:1)-(b.lvl==='r'?0:1)).map(a=>'<div class="dsal '+a.lvl+'"><span class="ic">'+a.icon+'</span><div><b>'+esc(a.title)+'</b><div class="bd">'+a.body+'</div></div>'+(a.go?'<button class="btn ghost sm" data-dsgo="'+a.go+'">Open</button>':'')+'</div>').join(''):'<p class="muted" style="margin:4px 0 0">Nothing needs attention right now. ✓</p>')+'</div>'+
    kh+'<div class="dsgrid">'+th+ch+'</div>'+hm+'<div class="dsgrid">'+wh+rh+'</div>';
}
function renderDashRecords(){
  let sg=S.recSeg||'LATE';if(!REC_SEGS.some(x=>x[0]===sg))sg='LATE';
  const dates=recDates();const per=dates.length===1?'day':'range';
  $('dashT').parentElement.classList.add('hide');$('dashNote').classList.add('hide');$('dashF').classList.add('hide');$('dashS').classList.add('hide');$('kpis').innerHTML='';
  const ae=document.activeElement;if(ae&&ae.classList&&ae.classList.contains('cpq')&&$('dashExtra').contains(ae)&&!RG.loading)return;
  if(!(dates.length===1&&dates[0]===S.date)){loadRange(dates);if(RG.loading||!dates.every(d=>RG.data[d])){$('dashExtra').innerHTML=recControls(per,sg,{})+'<p class="muted empty">Loading '+dates.length+' days…</p>';return}}
  const all=collectEvents(dates).filter(e=>KID[e.id]&&cpHas('rep',KID[e.id].cls));
  const cnt={};REC_SEGS.forEach(s=>cnt[s[0]]=all.filter(e=>e.seg===s[0]).length);
  const sur=staffURows(dates);cnt.DRVU=sur.filter(r=>r.role==='Driver').length;cnt.CONU=sur.filter(r=>r.role==='Conductor').length;const er=errRows(dates);cnt.ERR=er.length;
  const lb=lateBusRows(dates);cnt.LBUS=lb.length;cnt.DOUBT=all.filter(e=>e.seg==='DOUBT').length;
  const range=recRangeLbl(dates);
  if(sg==='LBUS'||sg==='DRVU'||sg==='CONU'){const rr=sg==='LBUS'?lb:sur.filter(r=>r.role===(sg==='DRVU'?'Driver':'Conductor'));const label=REC_SEGS.find(x=>x[0]===sg)[1];
    $('dashExtra').innerHTML=recControls(per,sg,cnt,lb)+catHead(label+' – '+range,rr.length,'A')+vehSegHtml(rr,sg,per)+'<div class="row" style="margin-top:16px"><button class="btn ghost sm" id="recCopy">Copy List (WhatsApp)</button></div>';
    S.recLast={staff:rr,label,range,per,sg};return}
  if(sg==='ERR'){$('dashExtra').innerHTML=recControls(per,sg,cnt,lb)+errHtml(er,per,'Error in Data – '+range)+'<div class="row" style="margin-top:16px"><button class="btn ghost sm" id="recCopy">Copy List (WhatsApp)</button></div>';
    S.recLast={errs:er,range,per};return}
  const rep2=per!=='day'&&S.recRep;
  let ev=all.filter(e=>e.seg===sg);
  const byKid={};ev.forEach(e=>{(byKid[e.id]=byKid[e.id]||[]).push(e)});
  if(rep2){Object.keys(byKid).forEach(id=>{if(byKid[id].length<2)delete byKid[id]});ev=ev.filter(e=>byKid[e.id]);}
  const byCls={};Object.keys(byKid).forEach(id=>{(byCls[KID[id].cls]=byCls[KID[id].cls]||[]).push(id)});
  const clsList=CLASSES.filter(c=>byCls[c]);
  const label=REC_SEGS.find(s=>s[0]===sg)[1];const tc=sg==='MISS'||sg==='MISSSB'||sg==='UNIF'||sg==='ABS'?'A':sg==='PARENT'?'GOWALK':sg==='DOUBT'?'LATE':sg==='SS'?'SB':sg;
  const nK=Object.keys(byKid).length;
  const fuOfE=e=>fuOrRem(gdoc(e.date,e.id),sg==='BLATE'?'LATE':sg);const acted=ev.filter(e=>fuOfE(e)).length;
  let h=recControls(per,sg,cnt,lb)+catHead(label+' – '+range,nK,tc)+'<div class="sbcount"><span class="tag t-U">'+nK+' students</span><span class="tag t-U">'+ev.length+' times</span><span class="tag t-A">Repeat (2+) '+Object.keys(byKid).filter(id=>byKid[id].length>1).length+'</span>'+(sg==='DOUBT'?'<span class="tag t-LATE">Raised '+ev.length+'</span><span class="tag t-P">Resolved '+ev.filter(e=>!e.open).length+'</span><span class="tag t-A">Still open '+ev.filter(e=>e.open).length+'</span>':sg==='LUNCH'?'<span class="tag t-P">Delivered '+ev.filter(e=>/Delivered/.test(e.extra)).length+'</span><span class="tag t-LATE">Not delivered '+ev.filter(e=>!/Delivered/.test(e.extra)).length+'</span>':(FUSEG[sg]?'<span class="tag t-P">Action taken '+acted+'</span><span class="tag t-LATE">No action yet '+(ev.length-acted)+'</span>':''))+(per!=='day'?'<span class="tag t-U">'+dates.filter(d=>{const dd=d===S.date?S:RG.data[d];return dd&&(Object.keys(dd.veh||{}).length||Object.keys(dd.gate||{}).length)}).length+' school days with data</span>':'')+'</div>';
  if(sg==='DOUBT'&&ev.length){const evs=ev.slice().sort((a,b)=>a.date.localeCompare(b.date)||(t2m(a.at)??9999)-(t2m(b.at)??9999));const took=e=>{const a=t2m(e.at),b=t2m(e.clr);return e.open||a===null||b===null?null:Math.max(0,b-a)};
    const tk=evs.map(took).filter(x=>x!==null);
    h+='<h3>Stay back doubts – time posted and time resolved</h3><div class="sbcount"><span class="tag t-LATE">Received '+evs.length+'</span><span class="tag t-A">Unresolved '+evs.filter(e=>e.open).length+'</span>'+(tk.length?'<span class="tag t-SB">Average time to resolve '+Math.round(tk.reduce((a,b)=>a+b,0)/tk.length)+' min</span><span class="tag t-U">Longest '+Math.max(...tk)+' min</span>':'')+'</div>'+
      '<div class="tw" style="max-height:none"><table class="cnum mbt"><tr><th>No.</th>'+(per!=='day'?'<th>Date</th>':'')+'<th class="l">Child</th><th class="l">Class</th><th>Posted</th><th class="l">Posted by</th><th>Resolved</th><th class="l">Result / by</th><th>Time taken</th></tr>'+
      evs.map((e,i)=>{const k=KID[e.id],t=took(e);return '<tr'+(e.open?' style="background:#FEF3F2"':'')+'><td>'+(i+1)+'</td>'+(per!=='day'?'<td>'+esc(fmtD(e.date))+'</td>':'')+'<td class="l"><b>'+esc(k.name)+'</b></td><td class="l">'+esc(shortCls(k.cls))+'</td><td><b>'+esc(e.at||'–')+'</b></td><td class="l">'+esc(byShort(e.pby||'')||'–')+'</td><td>'+(e.open?'<b style="color:#B42318">Unresolved</b>':'<b>'+esc(e.clr||'–')+'</b>')+'</td><td class="l" style="white-space:normal">'+(e.open?'':esc(e.res||'')+(e.clrBy?' <span class="muted">('+esc(byShort(e.clrBy))+')</span>':''))+'</td><td>'+(t===null?'–':'<span class="tag t-'+(t>60?'A':t>30?'LATE':'P')+'">'+t+' min</span>')+'</td></tr>'}).join('')+'</table></div>'}
  if(sg==='MISS'&&ev.length){const evs=ev.slice().sort((a,b)=>vehOrd(KID[a.id])-vehOrd(KID[b.id])||a.date.localeCompare(b.date));h+='<h3>Missed bus – vehicle-wise</h3><div class="tw" style="max-height:none"><table class="cnum mbt"><tr><th>No.</th><th class="l">Bus / Van</th><th class="l">Child</th><th class="l">Class</th>'+(per!=='day'?'<th>Date</th>':'')+'<th class="l">Remark</th></tr>'+evs.map((e,i)=>{const k=KID[e.id];return '<tr><td>'+(i+1)+'</td><td class="l"><b>'+esc(VBY[k.v].l)+'</b></td><td class="l"><b>'+esc(k.name)+'</b></td><td class="l">'+esc(secLbl(k.cls))+'</td>'+(per!=='day'?'<td>'+esc(fmtD(e.date))+'</td>':'')+'<td class="l" style="white-space:normal">'+(e.rem?esc(e.rem):'<span class="muted">—</span>')+(e.time?' <span class="muted">(came '+esc(e.time)+')</span>':'')+'</td></tr>'}).join('')+'</table></div>'}
  // class-wise / transport-wise – names, not numbers
  const rv=S.recView||'cls';const kidsOf=ids=>ids.slice().sort((a,b)=>KID[a].name.localeCompare(KID[b].name));
  const nmL=(id,sub,i)=>{const e0=byKid[id][0];const n=byKid[id].length;return '<span class="rnm '+cntCls(n)+'"><span class="rno">'+(i+1)+'</span>'+esc(KID[id].name)+' <span class="muted">'+esc(sub)+'</span>'+(n>1?' <span class="cnt '+cntCls(n)+'">'+n+'×</span>':(e0.time?' <span class="muted">'+esc(e0.time)+'</span>':''))+'</span>'};
  h+='<div class="row" style="margin:14px 0 6px;gap:6px"><button class="btn sm '+(rv==='cls'?'':'ghost')+'" data-recview="cls">Class-wise</button><button class="btn sm '+(rv==='veh'?'':'ghost')+'" data-recview="veh">Transport-wise</button></div>';
  if(rv==='veh'){const byV={};Object.keys(byKid).forEach(id=>{(byV[KID[id].v]=byV[KID[id].v]||[]).push(id)});
    const vs=VEH.concat(WALK).filter(v=>byV[v.k]);const pick=S.recVeh&&byV[S.recVeh]?S.recVeh:'';
    h+='<div class="sbopts" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px"><button class="sbo sm'+(pick?'':' on l')+'" data-recveh="">All vehicles ('+nK+')</button>'+vs.map(v=>'<button class="sbo sm'+(pick===v.k?' on l':'')+'" data-recveh="'+esc(v.k)+'">'+esc(v.l)+' ('+byV[v.k].length+')</button>').join('')+'</div>';
    h+=vs.length?'<div class="rgrid">'+vs.filter(v=>!pick||v.k===pick).map(v=>'<div class="rrow"><div class="rh"><b>'+esc(v.l)+'</b> <span class="muted">'+esc(v.t==='Walk'?'':staffOf(v.k))+'</span> <span class="tag t-'+tc+'">'+byV[v.k].length+'</span></div><div class="rl">'+kidsOf(byV[v.k]).map((id,i)=>nmL(id,shortCls(KID[id].cls),i)).join('')+'</div></div>').join('')+'</div>':'<p class="muted">No '+label.toLowerCase()+' in this period.</p>';
  }else{
    h+=clsList.length?'<div class="rgrid">'+clsList.map(c=>'<div class="rrow"><div class="rh"><b>'+esc(clsName(c))+'</b> <span class="tag t-'+tc+'">'+byCls[c].length+'</span></div><div class="rl">'+kidsOf(byCls[c]).map((id,i)=>nmL(id,modeLabel(KID[id]),i)).join('')+'</div></div>').join('')+'</div>':'<p class="muted">No '+label.toLowerCase()+' in this period.</p>';
  }
  // student details, class-wise: how many times, every time with source, and the action taken
  const canAct=!!FUSEG[sg]&&sg!=='SB';
  h+='<h3>Student details – how many times, source and action</h3>'+strips(Object.keys(byKid).map(id=>({k:KID[id],es:byKid[id].slice().sort((a,b)=>b.date.localeCompare(a.date))})),r=>{const k=r.k,es=r.es,n=es.length;
      const line=e=>'<div class="rev">'+dots([per!=='day'?'<b>'+esc(fmtD(e.date))+'</b>':'',e.time?esc(e.time):'',e.extra?esc(e.extra):'',e.rem?'💬 '+esc(e.rem):'',e.by?'Source: '+esc(byShort(e.by)):''])+'</div>'+(canAct?actLine(fuOfE(e)):'');
      return nrow(esc(k.name)+' <span class="muted" style="font-weight:400">· '+esc(modeLabel(k))+'</span>',es.map(line).join(''),'<span class="cnt '+cntCls(n)+'">'+n+'×</span>'+(canAct?fuBtn(sg,k.id,es[0].date).replace(/📞 Follow-up|✎ Follow-up/,m=>m.indexOf('✎')===0?'✎ Action':'📞 Action'):''))},
    {sort:(a,b)=>b.es.length-a.es.length||a.k.name.localeCompare(b.k.name),attr:r=>' class="nrow rk '+cntCls(r.es.length)+'"',empty:'No '+label.toLowerCase()+' in this period.'});
  // datewise grid
  if(per!=='day'&&clsList.length){const ds=dates.filter(d=>{const dd=RG.data[d];return dd&&(Object.keys(dd.veh||{}).length||Object.keys(dd.gate||{}).length)});
    const wd=d=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(d+'T00:00').getDay()]+' '+d.slice(8);
    h+='<details class="allst"><summary>Date-wise chart</summary><div class="tw"><table class="grid"><tr><th class="l">Class</th><th class="l">Student</th>'+ds.map(d=>'<th>'+wd(d)+'</th>').join('')+'<th>Total</th></tr>'+
      clsList.map(c=>byCls[c].slice().sort((a,b)=>byKid[b].length-byKid[a].length||KID[a].name.localeCompare(KID[b].name)).map((id,i)=>{const m={};byKid[id].forEach(e=>m[e.date]=e);
        return '<tr><td class="l">'+(i?'':'<b>'+esc(secLbl(c))+'</b>')+'</td><td class="l">'+esc(KID[id].name)+'</td>'+ds.map(d=>{const e=m[d];return '<td>'+(e?'<span class="tag t-'+tc+'">'+esc(sg==='UNIF'?'✓':(e.time||'✓'))+'</span>':'')+'</td>'}).join('')+'<td><b>'+byKid[id].length+'</b></td></tr>'}).join('')).join('')+
      '<tr class="tot"><td>Total</td><td></td>'+ds.map(d=>'<td>'+ev.filter(e=>e.date===d).length+'</td>').join('')+'<td>'+ev.length+'</td></tr></table></div></details>';}
  h+='<div class="row" style="margin-top:16px"><button class="btn ghost sm" id="recCopy">Copy List (WhatsApp)</button>'+(per!=='day'?'<button class="btn ghost sm" id="recRefresh">Refresh</button>':'')+'</div>';
  $('dashExtra').innerHTML=h;
  S.recLast={label,range,clsList,byCls,byKid,per,sg};
}
function recControls(per,sg,cnt,lb){const dates=recDates();const pre=S.recPre||'';
  const P=[['today','Today'],['yday','Yesterday'],['7d','Last 7 days'],['30d','Last 30 days'],['month','This month'],['lmonth','Last month']];
  const lbBox=(lb&&lb.length)?(()=>{const by={};lb.forEach(r=>(by[r.v.k]=by[r.v.k]||[]).push(r));const vs=VEH.filter(v=>by[v.k]).sort((a,b)=>by[b.k].length-by[a.k].length);
    return '<div class="lbbox"><b>🚌 Late buses</b> '+vs.slice(0,12).map(v=>'<button class="lbv '+cntCls(by[v.k].length)+'" data-recseg="LBUS">'+esc(v.l)+' · '+by[v.k].length+'× <i>'+esc(by[v.k].map(r=>hm12(((vdoc(r.d,'veh',v.k)||{}).arr)||'')).slice(0,3).join(', '))+'</i></button>').join('')+(vs.length>12?' <span class="muted">+'+(vs.length-12)+' more</span>':'')+'</div>'})():'';
  return     '<div class="recper"><div class="sbopts" style="display:flex;flex-wrap:wrap;gap:6px">'+P.map(p=>'<button class="sbo sm'+(pre===p[0]?' on l':'')+'" data-recpre="'+p[0]+'">'+p[1]+'</button>').join('')+'</div>'+
    '<div class="row" style="margin-top:8px;gap:8px;align-items:flex-end"><div><label class="f">From</label><input type="date" id="recFrom" value="'+dates[0]+'"></div><div><label class="f">To</label><input type="date" id="recTo" value="'+dates[dates.length-1]+'"></div><span class="muted" style="padding-bottom:9px">'+esc(recRangeLbl(dates))+'</span></div></div>'+lbBox+
    REC_GROUPS.map(gr=>'<div class="recgrp">'+gr[0]+'</div><div class="recseg">'+gr[1].map(k=>{const s0=REC_SEGS.find(x=>x[0]===k);return '<button class="'+(sg===k?'on':'')+'" data-recseg="'+k+'"><b>'+(cnt[k]!==undefined?cnt[k]:'–')+'</b>'+s0[1]+'</button>'}).join('')+'</div>').join('')+
    (VEH_SEGS[sg]?'':'<div style="margin-top:12px">'+cpHtml('rep')+'</div>')+(per!=='day'&&!VEH_SEGS[sg]?'<div class="row" style="margin-top:10px"><label class="seck"><input type="checkbox" id="recRep"'+(S.recRep?' checked':'')+'> Repeat only (2+ times)</label></div>':'')+
    '<p class="muted" style="margin:10px 0 0">Tap a box to see its list below. Numbers = how many in the chosen dates.</p>';
}
function recText(plain){const r=S.recLast;if(!r)return '';if(r.errs&&plain){let t='*Error in Data – '+r.range+'*\n',n=0;r.errs.forEach(x=>{if(!x.k&&!x.rem)return;n++;t+='\n'+n+'. '+(r.per!=='day'?fmtD(x.d)+' – ':'')+'*'+x.type+'*'+' - '+[x.k?'*'+x.k.name+'* ('+secLbl(x.k.cls)+' · '+modeLabel(x.k)+')':'',x.rem?'Remark: *'+x.rem+'*':''].filter(Boolean).join(' ')});return t+'\n\n*Total: '+r.errs.length+'*'}if(r.errs){let t='*FIS Error in Data – '+r.range+'*\n';r.errs.forEach((x,i)=>{t+='\n'+(i+1)+'. '+(r.per!=='day'?fmtD(x.d)+' ':'')+(x.time||'')+' – '+x.ph+' – *'+x.type+'*'+(x.k?'\n   *'+x.k.name+'* ('+secLbl(x.k.cls)+' · '+modeLabel(x.k)+')':'')+(x.rem?'\n   Remark: *'+x.rem+'*':'')+'\n   By: '+byShort(x.by||'')+' · '+x.src});return t+'\n\n*Total: '+r.errs.length+'*'}if(r.staff){let t='*FIS '+r.label+' – '+r.range+'*\n';const by={};r.staff.forEach(x=>(by[x.v.k]=by[x.v.k]||[]).push(x));VEH.filter(v=>by[v.k]).sort((a,b)=>by[b.k].length-by[a.k].length).forEach((v,i)=>{t+='\n'+(i+1)+'. *'+v.l+'* – *'+by[v.k].length+'×*\n'+by[v.k].map(x=>'   '+fmtD(x.d)+' – '+(x.role==='Late bus'?x.when:x.role+' not in uniform ('+x.when+')')+(((vdoc(x.d,'derr',v.k)||{}).act||{})[r.sg]?' – action: '+((vdoc(x.d,'derr',v.k)||{}).act||{})[r.sg].act:'')).join('\n')});return t+'\n\n*Total: '+r.staff.length+'*'}let t='*FIS '+r.label+' – '+r.range+'*\n';if(r.sg==='MISS'){const all=Object.values(r.byKid).flat().sort((a,b)=>vehOrd(KID[a.id])-vehOrd(KID[b.id])||a.date.localeCompare(b.date));all.forEach((e,i)=>{const k=KID[e.id];t+='\n'+(i+1)+'. *'+VBY[k.v].l+'* – *'+k.name+'* ('+secLbl(k.cls)+')'+(r.per!=='day'?' – '+fmtD(e.date):'')+'\n   Remark: '+(e.rem||'—')});return t+'\n\n*Total: '+all.length+'*'}
  r.clsList.forEach(c=>{t+='\n*'+clsName(c)+'* ('+r.byCls[c].length+')\n';r.byCls[c].forEach((id,i)=>{const e0=r.byKid[id][0];const f0=fuOf(gdoc(e0.date,id),r.sg);t+=(i+1)+'. *'+KID[id].name+'* ('+modeLabel(KID[id])+')'+(r.per!=='day'?' – *'+r.byKid[id].length+'×*':'')+(f0?' – action: '+[f0.call?FUCL[f0.call]:'',f0.parent?'parent: '+f0.parent:'',f0.rem].filter(Boolean).join(', '):'')+(r.per==='day'&&e0.time?' – '+e0.time:'')+(r.per==='day'&&e0.extra&&r.sg!=='MISS'?' – '+e0.extra:'')+(r.per==='day'&&e0.rem?'\n   Remark: '+e0.rem:'')+'\n'})});
  return t+'\n*Total students: '+Object.keys(r.byKid).length+'*'}

/* ARRIVAL TIME & UNIFORM REPORT */
const hmMin=hm=>{const x=to24(hm)||hm;if(!x||!/^\d{1,2}:\d{2}$/.test(x))return null;const [h,m]=x.split(':').map(Number);return h*60+m};
const PP_VEH=/^(B[A-H]|VI)$/,PP_CLS=/^(P\.G\.|Nursery|L\.KG\.|U\.KG\.)/i;
function ppCut(){return S.lateAfterPP||'09:00'}
function vehCut(vk){return PP_VEH.test(vk)?ppCut():S.lateAfter}
function kidCut(id){const k=KID[id];return k&&(PP_VEH.test(k.v)||PP_CLS.test(k.cls||''))?ppCut():S.lateAfter}
function isPPveh(vk){return PP_VEH.test(vk)}
function uniOf(dd,vk){const v=(dd.veh||{})[vk]||{};const d=((dd.derr||{})[vk]||{}).checks||{};return {md:v.driverU,mc:v.condU,dd:d.driver,dc:d.conductor}}
function arrChart(list,vehDocs){
  const rows=list.map(v=>{const d=vehDocs[v.k]||{};return {v,m:hmMin(d.arr),arr:d.arr,c:hmMin(vehCut(v.k))}}).filter(r=>r.m!==null).sort((a,b)=>a.m-b.m);
  if(!rows.length)return '<p class="muted">No arrival times recorded.</p>';
  const cut=hmMin(S.lateAfter)||465;const lo=Math.min(...rows.map(r=>r.m),cut)-10,hi=Math.max(...rows.map(r=>Math.max(r.m,r.c)),cut)+5;const pct=m=>((m-lo)/(hi-lo)*100).toFixed(1);
  const late=rows.filter(r=>r.m>r.c).length;const anyPP=rows.some(r=>isPPveh(r.v.k));
  return '<div class="muted" style="margin-bottom:6px">Arrived after '+hm12(S.lateAfter)+(anyPP?' (Pre-Primary '+hm12(ppCut())+')':'')+': <b style="color:var(--a)">'+late+'</b> of '+rows.length+' · earliest '+hm12(rows[0].arr)+' · latest '+hm12(rows[rows.length-1].arr)+'</div>'+
    '<div class="achart">'+rows.map(r=>'<div class="arow"><span class="alab">'+esc(r.v.l)+'</span><div class="atrack"><div class="acut" style="left:'+pct(r.c)+'%"></div><div class="abar '+(r.m>r.c?'late':'')+'" style="width:'+pct(r.m)+'%"></div></div><span class="aval'+(r.m>r.c?' late':'')+'">'+hm12(r.arr)+'</span></div>').join('')+
    '<div class="arow"><span class="alab"></span><div class="atrack axis"><span style="left:0">'+hm12(String(Math.floor(lo/60)).padStart(2,'0')+':'+String(lo%60).padStart(2,'0'))+'</span><span style="left:'+pct(cut)+'%;color:var(--a)">'+hm12(S.lateAfter)+'</span><span style="right:0">'+hm12(String(Math.floor(hi/60)).padStart(2,'0')+':'+String(hi%60).padStart(2,'0'))+'</span></div><span class="aval"></span></div></div>';
}
function uniTag(x){return x==='OK'?'<span class="tag t-P">In Uniform</span>':x==='NOT'?'<span class="tag t-A">Not in Uniform</span>':'<span class="muted">–</span>'}
function renderDashArr(list){
  $('dashT').parentElement.classList.add('hide');$('dashNote').classList.add('hide');
  loadWeek();const dates=weekDates(S.date);const ready=!WK.loading&&WK.data[dates[0]];
  const today={veh:S.veh,derr:S.derr};
  // day non-uniform
  const nu=list.map(v=>({v,u:uniOf(today,v.k)})).filter(r=>[r.u.md,r.u.mc,r.u.dd,r.u.dc].includes('NOT'));
  const checked=list.filter(v=>{const u=uniOf(today,v.k);return u.md||u.mc||u.dd||u.dc}).length;
  let h='<div class="secthead"><i></i><span>Arrival Time – '+fmtD(S.date)+'</span><small>Bus / Van / Auto, earliest first · red = after '+hm12(S.lateAfter)+'</small></div>'+arrChart(list,S.veh);
  h+='<div class="secthead" style="margin-top:18px"><i></i><span>Non-Uniform – '+fmtD(S.date)+'</span><small>'+nu.length+' vehicle'+(nu.length===1?'':'s')+' · '+checked+' checked</small></div>'+
    (nu.length?'<div class="tw" style="max-height:none"><table><tr><th>Vehicle</th><th>In-charge</th><th>Morning – Driver</th><th>Morning – Conductor</th><th>Departure – Driver</th><th>Departure – Conductor</th></tr>'+nu.map(r=>'<tr><td><b>'+esc(r.v.l)+'</b></td><td class="l">'+esc(staffOf(r.v.k))+'</td><td>'+uniTag(r.u.md)+'</td><td>'+uniTag(r.u.mc)+'</td><td>'+uniTag(r.u.dd)+'</td><td>'+uniTag(r.u.dc)+'</td></tr>').join('')+'</table></div>':'<p class="muted">All checked staff in uniform.</p>');
  if(!ready){h+='<p class="muted" style="margin-top:14px">Loading week…</p>';$('dashExtra').innerHTML=h;$('kpis').innerHTML='';return}
  // weekly
  const cnt={};let tot={md:0,mc:0,dd:0,dc:0};
  dates.forEach(d=>list.forEach(v=>{const u=uniOf(WK.data[d],v.k);const c=(cnt[v.k]=cnt[v.k]||{md:0,mc:0,dd:0,dc:0,t:0});['md','mc','dd','dc'].forEach(x=>{if(u[x]==='NOT'){c[x]++;c.t++;tot[x]++}})}));
  const rank=list.filter(v=>cnt[v.k]&&cnt[v.k].t).sort((a,b)=>cnt[b.k].t-cnt[a.k].t);const mx=rank.length?cnt[rank[0].k].t:1;
  h+='<div class="secthead" style="margin-top:18px"><i></i><span>Non-Uniform Chart – Week</span><small>'+fmtD(dates[0])+' – '+fmtD(dates[5])+' · times found not in uniform</small></div>'+
    (rank.length?'<div class="achart">'+rank.map(v=>{const c=cnt[v.k];return '<div class="arow"><span class="alab">'+esc(v.l)+'</span><div class="atrack"><div class="sbar" style="width:'+(c.md/mx*100)+'%;background:#c8323c"></div><div class="sbar" style="width:'+(c.dd/mx*100)+'%;background:#e5737a"></div><div class="sbar" style="width:'+(c.mc/mx*100)+'%;background:#6a3a92"></div><div class="sbar" style="width:'+(c.dc/mx*100)+'%;background:#a88cc6"></div></div><span class="aval">'+c.t+'</span></div>'}).join('')+'</div>'+
      '<div class="row" style="margin-top:6px;font-size:12px"><span><i class="lg" style="background:#c8323c"></i>Driver – morning ('+tot.md+')</span><span><i class="lg" style="background:#e5737a"></i>Driver – departure ('+tot.dd+')</span><span><i class="lg" style="background:#6a3a92"></i>Conductor – morning ('+tot.mc+')</span><span><i class="lg" style="background:#a88cc6"></i>Conductor – departure ('+tot.dc+')</span></div>':'<p class="muted">No non-uniform records this week.</p>');
  // weekly arrival table
  h+='<div class="secthead" style="margin-top:18px"><i></i><span>Arrival Time – Week</span><small>red = after '+hm12(S.lateAfter)+'</small></div><div class="tw"><table><tr><th>Vehicle</th>'+dates.map(d=>'<th>'+fmtD(d)+'</th>').join('')+'<th>Late days</th></tr>'+
    list.map(v=>{let ld=0;const cut=hmMin(vehCut(v.k));return '<tr><td><b>'+esc(v.l)+'</b></td>'+dates.map(d=>{const a=((WK.data[d].veh||{})[v.k]||{}).arr;const m=hmMin(a);if(m===null)return '<td class="muted">–</td>';const late=m>cut;if(late)ld++;return '<td style="'+(late?'color:var(--a);font-weight:700':'')+'">'+hm12(a)+'</td>'}).join('')+'<td style="color:var(--a)"><b>'+(ld||'')+'</b></td></tr>'}).join('')+'</table></div>';
  $('kpis').innerHTML=[['Vehicles not in uniform (day)',nu.length,'var(--a)'],['Non-uniform this week',tot.md+tot.mc+tot.dd+tot.dc,'var(--a)'],['Arrived after '+hm12(S.lateAfter)+' (day)',list.filter(v=>{const m=hmMin((S.veh[v.k]||{}).arr);return m!==null&&m>hmMin(vehCut(v.k))}).length,'var(--late)']].map(k=>'<div class="kpi"><span>'+k[0]+'</span><b style="color:'+k[2]+'">'+k[1]+'</b></div>').join('');
  h+='<button class="btn ghost sm" id="wkRefresh" style="margin-top:10px">Refresh Week</button>';
  $('dashExtra').innerHTML=h;
}
function mchkHtml(vk){const c=mDraft||{};if(!hasDrvU(vk)&&!hasConU(vk))return '';const row=(key,lbl)=>'<div class="row" style="margin:4px 0"><span style="min-width:150px;font-weight:600">'+lbl+'</span>'+['OK','NOT'].map(val=>'<button class="tg '+(c[key]===val?(val==='OK'?'P':'A'):'U')+'" data-mchk="'+key+':'+val+'">'+(val==='OK'?'In Uniform':'Not in Uniform')+'</button>').join(' ')+'</div>';
  return '<div class="card" style="margin:10px 0;border:1px solid var(--line)"><h2 style="margin-bottom:6px">Vehicle Staff Check</h2>'+(hasDrvU(vk)?row('driverU','Driver uniform'):'')+(hasConU(vk)?row('condU','Conductor uniform'):'')+'</div>'}
let mDraft=null;

/* DEPARTURE */
let depDraft=null;
function depInfo(id){const st=kidStatus(id);const g=st.g||{};
  if(!st.present){return {go:false,tag:st.IN==='U'?'U':'A',txt:st.IN==='U'?'Pending (morning)':(g.in&&g.in.type==='ABS'?'Absent (Front Office)':'Absent'),rem:g.rem||''}}
  if(st.OUT==='VEH')return {go:true,tag:'VEH',txt:(st.IN==='LATE'?'Late Arrival · ':st.IN==='WALKIN'?'Came by walk · ':'')+'Going in vehicle',rem:g.rem||''};
  const t={EARLY:'Leaving Early'+(g.out&&g.out.time?' '+g.out.time:''),SB:sbDoubt(id)?'Stayback doubt – Front Office to confirm':'Stayback',GOWALK:'Bus Child (Parent Pick Up)'}[st.OUT];
  return {go:false,tag:st.OUT,txt:t,rem:g.rem||''};
}
function depRows(v){const vd=S.veh[v.k]||{};const rows=v.kids.map(k=>{const id=v.k+'-'+k[0];const i=depInfo(id),aw=exAway(id);return {k,id,i:aw&&i.go?{go:false,tag:'VEH',txt:'Going in '+aw+' today (not in this vehicle)',rem:i.rem}:i}});
  Object.entries(vd.extra||{}).forEach(([x,e])=>{const m=(vd.marks||{})[x];rows.push({k:[x,e.name+' (today only)',e.cls||''],id:null,i:m==='P'?{go:true,tag:'VEH',txt:'Going in vehicle'}:{go:false,tag:m==='A'?'A':'U',txt:m==='A'?'Absent':'Pending (morning)'}})});return rows}
function renderDep(){
  const who=$('depStaff').value;const mine=vehOf(who);
  if(S.depVeh&&!isMgr(who)&&staffOf(S.depVeh)!==who)S.depVeh=null;
  if(!S.depVeh){depDraft=null;
    $('depVeh').classList.add('hide');$('depList').classList.remove('hide');
    $('depList').innerHTML='<div class="secthead"><i></i><span>'+(isMgr(who)?'All Vehicles':'Assigned Vehicles')+'</span><small>Departure list</small></div><div class="grid">'+mine.map(v=>{const od=S.out[v.k]||{};const go=depRows(v).filter(r=>r.i.go).length;const b=Object.keys(od.marks||{}).length;
      return '<button class="vcard" data-depopen="'+v.k+'"><b>'+esc(v.l)+'</b>'+(isPPveh(v.k)?'<div class="st" style="color:var(--late);font-weight:700">Pre-Primary · 9:00 AM – 2:00 PM</div>':'')+(isMgr(who)?'<div class="st">'+esc(staffOf(v.k))+'</div>':'')+'<div class="st">Going '+go+' of '+v.kids.length+'</div>'+vcardInfo(v)+'<div style="margin-top:6px">'+(od.submitted?'<span class="pill done">Departed '+esc(od.time)+'</span>':'<span class="pill pend">Boarded '+b+'/'+go+'</span>')+'</div></button>'}).join('')+'</div>';
    return}
  $('depList').classList.add('hide');$('depVeh').classList.remove('hide');
  const v=VBY[S.depVeh];const od=S.out[v.k]||{};if(!depDraft)depDraft=Object.assign({},od.marks||{});
  const rows=depRows(v);
  const go=rows.filter(r=>r.i.go),no=rows.filter(r=>!r.i.go);
  const c=t=>no.filter(r=>r.i.tag===t).length;const boarded=go.filter(r=>depDraft[r.k[0]]).length;
  const line=r=>'<div class="kid"><div class="n">'+(/^x/.test(r.k[0])?'+':r.k[0])+'</div><div class="nm"><div>'+esc(r.k[1])+'</div><span>'+esc(r.k[2])+'</span>'+(r.id?foLine(r.id):'')+'</div>'+
    (r.i.go?'<button class="tg '+(depDraft[r.k[0]]?'P':'U')+'" data-dtg="'+r.k[0]+'">'+(depDraft[r.k[0]]?'Boarded ✓':'Board')+'</button>':'<span class="tag t-'+r.i.tag+'" style="min-width:84px;text-align:center;padding:8px 6px">'+esc(r.i.txt)+'</span>')+'</div>';
  $('depVeh').innerHTML='<div class="row" style="justify-content:space-between"><button class="btn ghost sm" id="depBack">← Back</button><b style="font-size:17px">'+esc(v.l)+' – Departure</b><span class="muted">'+esc(staffOf(v.k))+'</span></div>'+(isPPveh(v.k)?'<p class="muted" style="margin:4px 0 0;color:var(--late)"><b>Pre-Primary · Departure 2:00 PM</b></p>':'')+
    '<div class="counts"><div><b>'+v.kids.length+'</b>Total</div><div><b style="color:var(--brand)">'+go.length+'</b>Going in vehicle</div><div><b style="color:var(--p)">'+boarded+'</b>Boarded</div><div><b style="color:var(--a)">'+(c('A')+c('U'))+'</b>Absent</div><div><b style="color:var(--early)">'+c('EARLY')+'</b>Leaving Early</div><div><b style="color:var(--sb)">'+c('SB')+'</b>Stayback</div><div><b style="color:var(--walk)">'+c('GOWALK')+'</b>Bus Child (Parent Pick Up)</div></div>'+
    '<h3>Going in vehicle ('+go.length+')</h3><div class="row" style="margin-bottom:4px"><button class="btn green sm" id="depAll">Mark All Boarded</button><button class="btn ghost sm" id="depClr">Clear</button></div>'+go.map(line).join('')+
    (no.length?'<h3>Not going in vehicle ('+no.length+')</h3>'+no.sort((a,b)=>a.i.tag.localeCompare(b.i.tag)).map(line).join(''):'')+
    depChecksHtml(v)+
    '<div class="stick"><button class="btn" id="depSave">'+(od.submitted?'Update Departure':'Submit Departure')+'</button><span class="muted">'+(od.submitted?'Departed '+esc(od.time)+' by '+esc(byShort(od.by)):'')+'</span></div>';
}

/* SCHOOL LIST */
const GRADES=[...new Set(CLASSES.map(c=>c.split(' - ')[0]))];
function schRow(id){const k=KID[id];const st=kidStatus(id);const g=st.g||{};
  const pv=k.walk&&S.privVan[k.id];
  const inT=st.IN==='W'?(pv?'Private Van · In':'By Walk · In'):LBL[st.IN]||st.IN;
  const outT=!st.present?'—':st.OUT==='VEH'?'Going in '+VBY[k.v].l:st.OUT==='HOME'?(pv?'Home by private van':'Home by walk'):LBL[st.OUT];
  return {k,st,inT,outT,time:[g.in&&g.in.time,g.out&&g.out.time].filter(Boolean).join(' / '),rem:g.rem||'',by:g.by||''}}
function schMatch(r,f){if(!f)return true;const s=r.st;
  return f==='ABS'?s.IN==='A':f==='U'?s.IN==='U':f==='LATE'?(s.IN==='LATE'||s.IN==='WALKIN'):f==='EARLY'?s.OUT==='EARLY':f==='SB'?s.OUT==='SB':f==='GOWALK'?(s.OUT==='GOWALK'||s.OUT==='HOME'):f==='VEH'?s.OUT==='VEH':f==='FO'?s.fo:f==='SPW'?!!S.walkReg[r.k.id]:true}
function schoolRows(){const c=$('schCls').value,m=$('schMode').value,f=$('schSt').value,q=$('schQ').value.trim().toLowerCase();
  return Object.keys(KID).filter(id=>{const k=KID[id];return (!c||k.cls===c||k.cls.split(' - ')[0]===c)&&(!m||modeOf(k)===m)&&(!q||k.name.toLowerCase().includes(q))}).map(schRow).filter(r=>schMatch(r,f))}
/* month gate history (for late / uniform past record) */
const MG={key:'',data:{},loading:false};
async function loadMonthGate(){const dates=periodDates('month').filter(d=>d!==S.date);const key=dates.join(',')+'#'+(S.recTick||0);if(MG.key===key||MG.loading)return;
  MG.loading=true;MG.key=key;const data={};if(store.prefetch)await store.prefetch(dates);await Promise.all(dates.map(async d=>{data[d]=await store.getCol('att/'+d+'/gate')}));
  MG.data=data;MG.loading=false;if(['late','unif','early','lunch','day'].includes(S.view))render()}
function monthGate(){loadMonthGate();const out=Object.assign({},MG.data);out[S.date]=S.gate;return out}
function lateHist(id){const m=monthGate();return Object.keys(m).sort().filter(d=>d<=S.date).filter(d=>{const g=(m[d]||{})[id];return g&&g.in&&g.in.type==='LATE'}).map(d=>({d,t:m[d][id].in.time}))}
function unifHist(id){const m=monthGate();return Object.keys(m).sort().filter(d=>d<=S.date).filter(d=>{const g=(m[d]||{})[id];return g&&g.unif&&g.unif.items&&g.unif.items.length}).map(d=>({d,u:m[d][id].unif}))}
const UNIF=[['ID','ID Forget'],['UNIFORM','Wrong Uniform'],['SHOES','Wrong Shoes'],['SOCKS','Wrong Socks'],['BELT','Belt Forget'],['TIE','Tie Forget']];const UNIFL=Object.fromEntries(UNIF);
function histTag(n,word){return n?'<span class="tag '+(n>=3?'t-A':'t-LATE')+'">'+n+'× '+word+' this month</span>':''}
function gateRows(key,test){return Object.values(KID).filter(k=>cpHas(key,k.cls)&&test(S.gate[k.id]||{})).map(k=>({k,g:S.gate[k.id]}))}
function findRes(q,rowFn){if(q.length<2)return '';const r=Object.values(KID).filter(k=>k.name.toLowerCase().includes(q)).sort(byName).slice(0,25);return r.length?r.map(rowFn).join(''):'<p class="muted">No student found.</p>'}
/* ===== FOLLOW-UP: remark · call to parent · what the parent said (late comers, uniform defaulters, early leavers) ===== */
const FUSEG={LATE:'Late comer',UNIF:'Uniform defaulter',EARLY:'Early leaver',MISS:'Missed bus',PARENT:'Bus Child (Parent Pick Up)',DROP:'Parent drop',ABS:'Absent',MISSSB:'Stay back defaulter',DOUBT:'Stay back doubt',SB:'Stay back',LUNCH:'Lunch box'},FUTAG={LATE:'LATE',UNIF:'A',EARLY:'EARLY',MISS:'A',PARENT:'GOWALK',DROP:'GOWALK',ABS:'A',MISSSB:'A',DOUBT:'LATE',SB:'SB',LUNCH:'SB'};
const FUCALL=[['DONE','Call done'],['NOANS','No answer'],['PENDING','Call pending'],['NA','No call needed']];const FUCL=Object.fromEntries(FUCALL);FUCL.REM='Remark while marking';
const FUC_CLS={DONE:'P',NOANS:'LATE',PENDING:'A',NA:'U',REM:'P'};
function fuOf(g,seg){return ((g||{}).fu||{})[seg]||null}
function segHit(g,seg){if(!g)return false;return seg==='LATE'?!!(g.in&&g.in.type==='LATE'):seg==='EARLY'?!!(g.out&&g.out.type==='EARLY'):seg==='UNIF'?!!(g.unif&&(g.unif.items||[]).length):seg==='PARENT'?!!(g.out&&g.out.type==='GOWALK'):seg==='DROP'?!!(g.in&&g.in.type==='PD'):seg==='LUNCH'?!!g.lunch:!!(g.fu&&g.fu[seg])}
function segDet(g,seg){return seg==='LATE'?'Came '+((g.in||{}).time||''):seg==='EARLY'?'Left '+((g.out||{}).time||''):seg==='UNIF'?unifTxt(g.unif||{}):seg==='PARENT'?'Bus Child (Parent Pick Up) '+((g.out||{}).time||''):seg==='DROP'?'Dropped by parent '+((g.in||{}).time||''):seg==='LUNCH'?'Lunch box '+(((g.lunch||{}).recv||{}).time||''):(FUSEG[seg]||seg)}
function segRem(g,seg){return seg==='UNIF'?((g.unif||{}).rem||''):(g.rem||'')}
// last 40 school days of gate records (about 7 weeks), for history and the Remarks dashboard
const HG={key:'',data:{},loading:false,tick:0};
function histDates(){const out=[];const x=new Date(S.date+'T00:00');while(out.length<40){x.setDate(x.getDate()-1);if(x.getDay()!==0)out.push(ymd(x))}return out}
async function loadHistGate(){const dates=histDates();const key=dates[0]+'#'+(S.recTick||0)+'#'+Math.floor(Date.now()/20000);if(HG.key===key||HG.loading)return;   // re-read every 20 s from the synced copy (no extra download)
  HG.loading=true;HG.key=key;const data={};try{if(store.prefetch)await store.prefetch(dates);await Promise.all(dates.map(async d=>{data[d]=await store.getCol('att/'+d+'/gate')}))}catch(e){HG.key=''}
  HG.data=data;HG.loading=false;HG.tick++;if(['late','unif','early','rem'].includes(S.view)||fuPick)render()}
function histGate(){loadHistGate();const out=Object.assign({},HG.data);out[S.date]=S.gate;return out}
function fuHist(id,seg){const m=histGate();return Object.keys(m).sort().reverse().filter(d=>segHit((m[d]||{})[id],seg)).map(d=>{const g=m[d][id];return {d,det:segDet(g,seg),rem:segRem(g,seg),fu:fuOf(g,seg)}})}
function fuLine(fu,short){if(!fu)return '';const a=[];if(fu.call)a.push('<span class="tag t-'+FUC_CLS[fu.call]+'">'+esc(FUCL[fu.call]||fu.call)+'</span>');
  if(fu.rem)a.push('📝 '+esc(fu.rem));if(fu.parent)a.push('Parent: <b>'+esc(fu.parent)+'</b>');if(!short&&fu.by)a.push('by '+esc(byShort(fu.by))+(fu.time?' '+esc(fu.time):''));return a.join(' · ')}
// shown when the same child comes up again: what happened last time
function lastFuHtml(id,seg){const h=fuHist(id,seg).filter(x=>x.d!==S.date);if(!h.length)return '';const L=h[0];
  return '<span class="fulast"><b>Last '+esc(FUSEG[seg].toLowerCase())+': '+esc(fmtD(L.d).replace(/^\w+, /,''))+'</b> ('+esc(L.det)+(L.rem?' – '+esc(L.rem):'')+')'+(L.fu?' · '+fuLine(L.fu,true):' · <i>no follow-up recorded</i>')+(h.length>1?' · '+h.length+'× in 7 weeks':'')+'</span>'}
function fuBtn(seg,id,d){const g=(d&&d!==S.date?((HG.data[d]||{})[id]):S.gate[id])||{};const f=fuOf(g,seg);return '<button class="btn ghost sm fub" data-fu="'+seg+'|'+id+'|'+(d||S.date)+'">'+(f?'✎ Follow-up':'📞 Follow-up')+'</button>'}
let fuPick=null,fuDraft=null,vfuPick=null;
const VACT=['Spoke to driver / conductor','Warning given','Informed Transport Head','No action needed'];
function renderVfuPop(){if(!vfuPick)return;const [sg,vk,d]=vfuPick;const v=VBY[vk];const de=vdoc(d,'derr',vk)||{};const a=(de.act||{})[sg]||{};
  const ae=document.activeElement;if(ae&&$('modalRoot').contains(ae)&&ae.tagName==='INPUT')return;const cur=vfuPick[3]!==undefined?vfuPick[3]:(a.act||'');
  $('modalRoot').innerHTML='<div class="modal"><div class="card" style="max-width:520px;width:100%"><div class="row" style="justify-content:space-between"><h2 style="margin:0">'+esc(v.l)+'</h2><button class="btn ghost sm" id="vfuClose">Close</button></div><p class="muted" style="margin:4px 0 10px">'+esc(VEH_SEGS[sg])+' · '+esc(fmtD(d))+' · '+esc(staffOf(vk))+'</p>'+
    '<h3 style="margin:6px 0">Action taken</h3><div class="sbopts c4l">'+VACT.map(x=>'<button class="sbo'+(cur===x?' on l':'')+'" data-vact="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div>'+
    '<label class="f" style="margin-top:10px">Remark</label><input type="text" id="vfuRem" value="'+esc(a.rem||'')+'" style="width:100%" placeholder="What was done / said">'+
    '<div class="row" style="margin-top:12px"><button class="btn" id="vfuSave" style="flex:1">Save action</button></div><p class="muted" style="margin:8px 0 0">Saving as: <b>'+esc(meTeacher()||'—')+'</b>'+(a.by?' · last saved by '+esc(byShort(a.by))+' '+esc(a.time||''):'')+'</p></div></div>'}
async function saveVfu(){const [sg,vk,d]=vfuPick;const de=JSON.parse(JSON.stringify(vdoc(d,'derr',vk)||{}));const act=vfuPick[3]!==undefined?vfuPick[3]:(((de.act||{})[sg]||{}).act||'');const rem=($('vfuRem').value||'').trim();
  de.act=Object.assign({},de.act||{});if(!act&&!rem)delete de.act[sg];else de.act[sg]={act,rem,by:meTeacher()||'',time:nowT(),date:todayStr()};de.ts=Date.now();
  await store.set('att/'+d+'/derr/'+vk,de);if(d!==S.date&&RG.data[d]){(RG.data[d].derr=RG.data[d].derr||{})[vk]=de}toast(VBY[vk].l+' – action saved');vfuPick=null;$('modalRoot').innerHTML='';render()}
function fuDoc(d,id){return (d===S.date?S.gate[id]:(((HG.data[d]||{})[id])||(((RG.data[d]||{}).gate||{})[id])))||{}}
function renderFuPop(){if(!fuPick)return;const [seg,id,d]=fuPick;const k=KID[id];if(!k){fuPick=null;return}const g=fuDoc(d,id);const f=fuOf(g,seg)||{};
  if(!fuDraft)fuDraft={call:f.call||'',rem:f.rem||'',parent:f.parent||''};
  const ae=document.activeElement;if(ae&&$('modalRoot').contains(ae)&&ae.tagName==='INPUT')return;
  const h=fuHist(id,seg).filter(x=>x.d!==d);
  $('modalRoot').innerHTML='<div class="modal"><div class="card" style="max-width:560px;width:100%"><div class="row" style="justify-content:space-between"><h2 style="margin:0">'+esc(k.name)+'</h2><button class="btn ghost sm" id="fuClose">Close</button></div>'+
    '<p class="muted" style="margin:4px 0 8px">'+esc(clsName(k.cls))+' · '+esc(modeLabel(k))+'</p>'+
    '<p style="margin:0 0 10px"><span class="tag t-'+FUTAG[seg]+'">'+esc(FUSEG[seg])+'</span> '+esc(fmtD(d))+(segHit(g,seg)?' · '+esc(segDet(g,seg))+(segRem(g,seg)?' · '+esc(segRem(g,seg)):''):'')+'</p>'+
    '<h3 style="margin:6px 0">Earlier ('+h.length+'× in the last 7 weeks)</h3>'+(h.length?'<div class="fuhist">'+h.slice(0,8).map((x,i)=>'<div class="fuh'+(i?'':' last')+'"><b>'+(i?'':'Last time · ')+esc(fmtD(x.d))+'</b> – '+esc(x.det)+(x.rem?' · '+esc(x.rem):'')+'<br>'+(x.fu?fuLine(x.fu):'<i class="muted">No follow-up recorded</i>')+'</div>').join('')+'</div>':'<p class="muted" style="margin:0">First time in the last 7 weeks.</p>')+
    '<h3 style="margin:12px 0 6px">Call to parent</h3><div class="sbopts c4l">'+FUCALL.map(c=>'<button class="sbo'+(fuDraft.call===c[0]?' on l':'')+'" data-fucall="'+c[0]+'">'+c[1]+'</button>').join('')+'</div>'+
    '<label class="f" style="margin-top:10px">What the parent said</label><input type="text" id="fuPar" value="'+esc(fuDraft.parent)+'" style="width:100%" placeholder="e.g. will send in proper uniform from tomorrow">'+
    '<label class="f" style="margin-top:10px">Remark</label><input type="text" id="fuRem" value="'+esc(fuDraft.rem)+'" style="width:100%" placeholder="Action taken / note">'+
    '<div class="row" style="margin-top:12px"><button class="btn" id="fuSave" style="flex:1">Save follow-up</button></div>'+
    '<p class="muted" style="margin:8px 0 0">Saving as: <b>'+esc(meTeacher()||'—')+'</b>'+(f.by?' · last saved by '+esc(byShort(f.by))+' '+esc(f.time||''):'')+'</p></div></div>'}
async function saveFu(){const [seg,id,d]=fuPick;const g=JSON.parse(JSON.stringify(fuDoc(d,id)));const dr=fuDraft||{};
  dr.rem=($('fuRem')||{}).value!==undefined?$('fuRem').value.trim():dr.rem;dr.parent=($('fuPar')||{}).value!==undefined?$('fuPar').value.trim():dr.parent;
  g.fu=Object.assign({},g.fu||{});if(!dr.call&&!dr.rem&&!dr.parent)delete g.fu[seg];else g.fu[seg]={call:dr.call||'',rem:dr.rem||'',parent:dr.parent||'',by:meTeacher()||'',time:nowT(),date:todayStr()};
  if(!Object.keys(g.fu).length)delete g.fu;g.ts=Date.now();
  await store.set('att/'+d+'/gate/'+id,g);if(d!==S.date){(HG.data[d]=HG.data[d]||{})[id]=g;MG.data[d]&&(MG.data[d][id]=g);if(RG.data[d]){(RG.data[d].gate=RG.data[d].gate||{})[id]=g}}
  toast(KID[id].name+' – follow-up saved');fuPick=null;fuDraft=null;$('modalRoot').innerHTML='';render()}
/* Remarks dashboard */
function remRows(){const per=LS.get('remPer','month');const m=histGate();const today=S.date;
  const ds=per==='day'?[today]:per==='week'?weekDates(today).filter(d=>d<=today):per==='month'?periodDates('month').filter(d=>d<=today):Object.keys(m).concat([today]);
  const segF=LS.get('remSeg','ALL');let callF=LS.get('remCall','ALL');if(callF==='OPEN')callF='ALL';const q=(($('remQ')||{}).value||'').trim().toLowerCase();
  const out=[];[...new Set(ds)].sort().reverse().forEach(d=>{const gc=m[d]||{};Object.keys(gc).forEach(id=>{const k=KID[id];if(!k||!cpHas('rem',k.cls))return;if(q&&!k.name.toLowerCase().includes(q))return;
    ['LATE','UNIF','EARLY'].forEach(seg=>{if(segF!=='ALL'&&segF!==seg)return;const g=gc[id];if(!segHit(g,seg))return;const f=fuOrRem(g,seg);const cs=f&&f.call?f.call:'NONE';
      if(callF==='OPEN'&&!(cs==='NONE'||cs==='PENDING'||cs==='NOANS'))return;if(callF!=='ALL'&&callF!=='OPEN'&&cs!==callF)return;
      out.push({d,k,g,seg,f,n:fuHist(id,seg).filter(x=>x.d<=d).length})})})});
  return out}
/* To Call (17 Dec 2026): only children with 3 or more late arrivals / uniform defaults in the month; no early leavers.
   Reads the same gate records as everything else – nothing is changed or removed. */
/* ===== To Call + today's first-time / repeat report (17-18 Dec 2026) =====
   Counts are per calendar month up to the chosen date. Bus late (in.src Transport) is never a Late Comer here. */
function tcHit(g,seg){if(!g)return false;if(seg==='BLATE')return !!(g.in&&g.in.type==='LATE'&&g.in.src==='Transport');return seg==='LATE'?!!(g.in&&g.in.type==='LATE'&&g.in.src!=='Transport'):seg==='EARLY'?!!(g.out&&g.out.type==='EARLY'):segHit(g,'UNIF')}
const tcCalled=f=>!!(f&&(f.call==='DONE'||f.call==='NOANS'||f.call==='NA'||f.call==='REM'));
function offRows(seg){const m=histGate();const mon=S.date.slice(0,7);const days=Object.keys(m).filter(d=>d.startsWith(mon)&&d<=S.date).sort();
  const by={};days.forEach(d=>{const gc=m[d]||{};Object.keys(gc).forEach(id=>{const k=KID[id],g=gc[id];if(!k||!tcHit(g,seg))return;(by[id]=by[id]||[]).push({d,g})})});
  /* only children who offended on the chosen date; the call status is that day's call only */
  return Object.keys(by).filter(id=>by[id].some(e=>e.d===S.date)).map(id=>{const es=by[id].sort((a,b)=>b.d.localeCompare(a.d));const f=fuOrRem(es[0].g,seg);
    const last=f?{d:es[0].d,f}:null;const cs=f&&f.call?f.call:'NONE';const n=es.length;return {k:KID[id],es,n,last,cs,cat:n<2?'F':n===2?'T':tcCalled(f)?'RC':'RN'}})}
function tcRows(seg){return offRows(seg).filter(r=>r.n>=3)}
/* 18 Dec: calls are made only from the 3+ pool. 1× blue, 2× purple, 3+ not called orange, 3+ called green */
const TCCAT={F:['1st time (1×)','#2563EB'],T:['2nd time (2×)','#7C3AED'],RN:['3+ – not called','#EA580C'],RC:['3+ – called','#16A34A']};
const TCSEGS=[['UNIF','👔','Uniform Defaulters'],['LATE','⏰','Late Comers'],['EARLY','🚪','Early Leavers']];
function tcSegNow(){const v=LS.get('tcSeg','UNIF');return TCSEGS.some(x=>x[0]===v)?v:'UNIF'}
function tcListNow(seg){let v=LS.get('tcList_'+seg,seg==='EARLY'?'ALLT':'RN');if(v==='TC')v='RN';return ['F','T','RN','RC','ALLT'].includes(v)?v:'RN'}
function renderToCall(){const seg=tcSegNow();const lst=tcListNow(seg);
  const off=offRows(seg),offIn=off.filter(r=>cpHas('tc',r.k.cls));
  const badge=x=>offRows(x).filter(r=>r.cat==='RN'&&cpHas('tc',r.k.cls)).length;
  const mon=new Date(S.date+'T00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'});
  const segL=TCSEGS.find(x=>x[0]===seg)[2];const cc=c=>offIn.filter(r=>r.cat===c).length;const pool=cc('RN')+cc('RC');
  const chip=(v,l,col,n)=>'<button class="sbo sm'+(lst===v?' on l':'')+'" data-tclist="'+v+'"'+(col?' style="'+(lst===v?'background:'+col+';border-color:'+col+';color:#fff':'border-color:'+col+';color:'+col)+'"':'')+'>'+l+(n!==undefined?' · '+n:'')+'</button>';
  $('remF').innerHTML='<div class="wbtabs" style="grid-template-columns:repeat(3,minmax(0,1fr))">'+TCSEGS.map(x=>{const n=badge(x[0]);return '<button class="wbt'+(seg===x[0]?' on':'')+'" data-tcseg="'+x[0]+'"><span>'+x[1]+'</span>'+x[2]+(n?'<b>'+n+'</b>':'')+'</button>'}).join('')+'</div>'+
    '<div class="tcgrp"><span>Not called (1st / 2nd time)</span><div>'+chip('F',TCCAT.F[0],TCCAT.F[1],cc('F'))+chip('T',TCCAT.T[0],TCCAT.T[1],cc('T'))+'</div></div>'+
    '<div class="tcgrp"><span>📞 To call – 3 or more times this month</span><div>'+chip('RN','Not called yet',TCCAT.RN[1],cc('RN'))+chip('RC','Called',TCCAT.RC[1],cc('RC'))+'</div></div>'+
    '<div style="margin-top:6px">'+chip('ALLT','All '+segL.toLowerCase()+' today',null,offIn.length)+'</div>'+
    '<p class="muted" style="margin:8px 0 6px">'+esc(segL)+' on <b>'+esc(fmtD(S.date))+'</b>, counted in <b>'+esc(mon)+'</b> up to today. Calls are made only for the <b>3 or more</b> pool. A call with no answer counts as called – write it in the remark.</p>';
  cpRender('remCp','tc');
  const seg4=['F','T','RN','RC'].map(c=>[c,cc(c)]);
  $('remSum').innerHTML='<div class="tcpool">'+
    '<div class="tcbar">'+seg4.filter(x=>x[1]).map(x=>'<i data-tclist="'+x[0]+'" style="flex:'+x[1]+';background:'+TCCAT[x[0]][1]+'">'+x[1]+'</i>').join('')+(offIn.length?'':'<em>No '+esc(segL.toLowerCase())+' today</em>')+'</div>'+
    '<div class="tclegend">'+seg4.map(x=>'<span><i style="background:'+TCCAT[x[0]][1]+'"></i>'+TCCAT[x[0]][0]+' <b>'+x[1]+'</b></span>').join('')+'</div>'+
    '<div class="tcpoolbox"><b>3+ pool: '+pool+'</b>'+(pool?' → <span style="color:'+TCCAT.RC[1]+'">called '+cc('RC')+'</span> · <span style="color:'+TCCAT.RN[1]+'">not called '+cc('RN')+'</span> · '+Math.round(cc('RC')*100/pool)+'% done':' – nobody to call')+'</div></div>'+(HG.loading?'<p class="muted">Loading earlier days…</p>':'');
  const rows=lst==='ALLT'?offIn:offIn.filter(r=>r.cat===lst);
  const head=lst==='ALLT'?segL+' – today':segL+' – '+(lst==='RN'?'to call (3+), not called yet':lst==='RC'?'3+, called':TCCAT[lst][0]);
  const det1=(e)=>seg==='LATE'?'Came '+((e.g.in||{}).time||''):seg==='EARLY'?'Left '+((e.g.out||{}).time||''):unifTxt(e.g.unif||{});
  $('remList').innerHTML=catHead(head,rows.length,seg==='LATE'?'LATE':seg==='EARLY'?'EARLY':'A')+strips(rows,r=>{
      const det=r.es.map(e=>'<div class="rev"><b>'+esc(fmtD(e.d))+'</b> · '+esc(det1(e))+(segRem(e.g,seg)?' · 💬 '+esc(segRem(e.g,seg)):'')+'</div>').join('');
      const ct='<span class="tag" style="background:'+TCCAT[r.cat][1]+';color:#fff">'+esc(TCCAT[r.cat][0])+'</span> ';
      return nrow(esc(r.k.name)+' <span class="muted" style="font-weight:400">· '+esc(modeLabel(r.k))+'</span>',ct+det+(r.last?'<div class="ract rok">'+fuLine(r.last.f)+' <span class="muted">('+esc(fmtD(r.last.d))+')</span></div>':(r.n>=3?'<div class="ract rno2">⚠ Not called yet</div>':'')),
        '<span class="cnt '+cntCls(r.n)+'">'+r.n+'×</span>'+fuBtn(seg,r.k.id,r.es[0].d).replace(/📞 Follow-up|✎ Follow-up/,m=>m.indexOf('✎')===0?'✎ Call':'📞 Call'))},
    {sort:(a,b)=>b.n-a.n||a.k.name.localeCompare(b.k.name),attr:r=>' class="nrow rk '+cntCls(r.n)+'"',empty:'Nobody here in the selected classes.'});
}
function tcText(){const seg=tcSegNow(),lst=tcListNow(seg);const segL=TCSEGS.find(x=>x[0]===seg)[2];
  const rows=(lst==='ALLT'?offRows(seg):offRows(seg).filter(r=>r.cat===lst)).filter(r=>cpHas('tc',r.k.cls)).sort((a,b)=>CLASSES.indexOf(a.k.cls)-CLASSES.indexOf(b.k.cls)||b.n-a.n);
  let t='*FIS '+segL+' – '+(lst==='ALLT'?'today':lst==='RN'?'to call (3+ this month), not called yet':lst==='RC'?'3+ this month, called':TCCAT[lst][0])+' – '+fmtD(S.date)+'*\n';let c='';rows.forEach((r,i)=>{if(r.k.cls!==c){c=r.k.cls;t+='\n*'+clsName(c)+'*\n'}t+=(i+1)+'. '+r.k.name+' – *'+r.n+'×* – '+(r.last?FUCL[r.last.f.call]||'remark':(r.n>=3?'not called yet':r.n===2?'2nd time':'1st time'))+'\n'});return t+'\n*Total: '+rows.length+'*'}
function renderRem(){const mode=LS.get('remMode','TC');$('remMode').innerHTML=[['TC','📞 To Call'],['ALL','All remarks']].map(x=>'<button class="sbo'+(mode===x[0]?' on l':'')+'" data-remmode="'+x[0]+'">'+x[1]+'</button>').join('');
  if(mode==='TC'){renderToCall();return}
  const per=LS.get('remPer','month'),segF=LS.get('remSeg','ALL');let callF=LS.get('remCall','ALL');if(callF==='OPEN')callF='ALL';
  const chip=(key,v,cur,l)=>'<button class="sbo sm'+(cur===v?' on l':'')+'" data-remf="'+key+'|'+v+'">'+l+'</button>';
  $('remF').innerHTML='<div class="sbopts" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px">'+[['day','Today'],['week','This week'],['month','This month'],['all','7 weeks']].map(x=>chip('remPer',x[0],per,x[1])).join('')+'</div>'+
    '<div class="sbopts" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px">'+[['ALL','All'],['LATE','Late comers'],['UNIF','Uniform'],['EARLY','Early leavers']].map(x=>chip('remSeg',x[0],segF,x[1])).join('')+'</div>'+
    '<div class="sbopts" style="display:flex;flex-wrap:wrap;gap:6px">'+[['ALL','Any call'],['DONE','Call done'],['NOANS','No answer'],['NA','No call needed'],['REM','Remark while marking'],['NONE','No follow-up yet']].map(x=>chip('remCall',x[0],callF,x[1])).join('')+'</div>';
  cpRender('remCp','rem');
  const rows=remRows();const c={tot:rows.length,done:0,open:0,none:0,rep:0};rows.forEach(r=>{const cs=r.f&&r.f.call;if(cs==='DONE'||cs==='NA'||cs==='REM')c.done++;else c.open++;if(!r.f)c.none++;if(r.n>1)c.rep++});
  $('remSum').innerHTML='<div class="kpis"><div class="kpi"><span>Entries</span><b>'+c.tot+'</b></div><div class="kpi"><span>Call done / not needed / remark</span><b>'+c.done+'</b></div><div class="kpi"><span>Call to do</span><b style="color:var(--a)">'+c.open+'</b></div><div class="kpi"><span>No follow-up yet</span><b>'+c.none+'</b></div><div class="kpi"><span>Repeat children</span><b style="color:var(--late)">'+c.rep+'</b></div></div>'+(HG.loading?'<p class="muted">Loading earlier days…</p>':'');
  let last='';$('remList').innerHTML=rows.length?rows.map(r=>{const hd=r.d!==last?'<div class="cathead"><span>'+esc(fmtDL(r.d))+'</span></div>':'';last=r.d;
    return hd+'<div class="nrow">'+nrow(esc(r.k.name)+' <span class="muted" style="font-weight:400">'+esc(clsName(r.k.cls))+'</span>','<span class="tag t-'+FUTAG[r.seg]+'">'+esc(FUSEG[r.seg])+'</span> '+esc(segDet(r.g,r.seg))+(segRem(r.g,r.seg)?' · '+esc(segRem(r.g,r.seg)):'')+(r.n>1?' · <b style="color:var(--late)">'+r.n+(r.n===2?'nd':r.n===3?'rd':'th')+' time</b>':'')+'<br>'+(r.f?fuLine(r.f):'<i class="muted">No follow-up yet</i>'),fuBtn(r.seg,r.k.id,r.d))+'</div>'}).join(''):'<p class="muted">Nothing for these filters.</p>'}
function remText(){const rows=remRows();return '*Follow-up – Late comers, Uniform, Early leavers*\n'+rows.map(r=>fmtD(r.d)+' · '+r.k.name+' ('+r.k.cls+') · '+FUSEG[r.seg]+' – '+segDet(r.g,r.seg)+(r.n>1?' · '+r.n+'× ':'')+'\n   '+(r.f?[r.f.call?FUCL[r.f.call]:'',r.f.rem,r.f.parent?'Parent: '+r.f.parent:''].filter(Boolean).join(' · '):'No follow-up yet')).join('\n')}
function renderLate(){
  const cur=LS.get('lateBy','__ME');
  if(document.activeElement!==$('lateBy'))$('lateBy').innerHTML=byOpts(cur,[['Gate',LATE_NAMES],['Front Office',FO_NAMES],['You – signed in',meTeacher()?[meTeacher()]:[]],['PL – Classes 6 to 11',PL_NAMES],['PM – Classes 1 to 5',PM_NAMES],['CM – Class Managers',CM_NAMES],['Managers',mgrNames()]]);
  $('lateCut').textContent=hm12(S.lateAfter);
  const q=($('lateQ').value||'').trim().toLowerCase();
  $('lateRes').innerHTML=findRes(q,k=>{const st=kidStatus(k.id);const h=lateHist(k.id);return '<div class="kid" data-pick="'+k.id+'" data-foby="late" style="cursor:pointer"><div class="nm"><div>'+esc(k.name)+'</div><span>'+esc(clsName(k.cls))+' · '+esc(modeLabel(k))+'</span>'+(h.length?'<span style="font-size:12px;color:var(--late)">Late: '+h.map(x=>esc(fmtD(x.d).replace(/^\w+, /,''))+(x.t?' '+esc(x.t):'')).join(' · ')+'</span>':'')+lastFuHtml(k.id,'LATE')+'</div><div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end"><span class="tag t-'+(st.IN==='W'?'U':st.IN)+'">'+esc(LBL[st.IN]||st.IN)+'</span>'+histTag(h.length,'late')+'</div></div>'});
  cpRender('lateCp','late');
  // Bus Late Comers: marked in Transport Operations (bus came late / absent without information) — own list with remark and call
  const isBus=g=>g.in&&g.in.src==='Transport'&&(g.in.type==='LATE'||(g.in.type==='ABS'&&g.in.noinfo));
  const bus=gateRows('late',isBus),bl=bus.filter(r=>r.g.in.type==='LATE'),ba=bus.filter(r=>r.g.in.type==='ABS');
  const brow=r=>nrow(esc(r.k.name),dots([esc(modeLabel(r.k)),r.g.by?'by '+esc(byShort(r.g.by)):''])+'<div style="margin-top:6px"><input class="busrem" data-busrem="'+r.k.id+'" value="'+esc(r.g.rem&&r.g.rem!=='Absent without information'?r.g.rem:'')+'" placeholder="Remark" style="width:100%;min-height:36px"></div>'+(fuOf(r.g,'LATE')?'<div class="ful">'+fuLine(fuOf(r.g,'LATE'))+'</div>':lastFuHtml(r.k.id,'LATE')),
    '<span class="tag t-'+(r.g.in.type==='LATE'?'LATE':'A')+'">'+(r.g.in.type==='LATE'?(r.g.in.min?r.g.in.min+' min late':'Late'):'No information')+'</span>'+(r.g.in.type==='LATE'?histTag(lateHist(r.k.id).length,'late'):'')+fuBtn('LATE',r.k.id).replace(/📞 Follow-up|✎ Follow-up/,m=>m.indexOf('✎')===0?'✎ Call / remark':'📞 Call'));
  $('lateBus').innerHTML=catHead('Bus Late Comers – '+fmtDL(S.date),bus.length,'LATE')+'<p class="muted" style="margin:6px 0 8px">Marked in Transport Operations: '+bl.length+' late, '+ba.length+' absent without information. Write a remark here; 📞 Call records the call to the parent and its result.</p>'+
    (bl.length?'<h3 style="margin:10px 0 4px">Late</h3>'+strips(bl,brow,{attr:r=>'',empty:''}):'')+(ba.length?'<h3 style="margin:14px 0 4px">Absent without information</h3>'+strips(ba,brow,{attr:r=>'',empty:''}):'')+(bus.length?'':'<p class="muted empty">No bus late comers marked in the selected classes.</p>');
  const rows=gateRows('late',g=>g.in&&g.in.type==='LATE'&&g.in.src!=='Transport');
  $('lateToday').innerHTML=catHead('Late Comers – '+fmtDL(S.date),rows.length,'LATE')+strips(rows,r=>nrow(esc(r.k.name),dots([esc(modeLabel(r.k)),esc(r.g.rem),r.g.by?'by '+esc(byShort(r.g.by)):''])+(fuOf(r.g,'LATE')?'<div class="ful">'+fuLine(fuOf(r.g,'LATE'))+'</div>':lastFuHtml(r.k.id,'LATE')),'<span class="tag t-LATE">'+esc(r.g.in.time||'')+(r.g.in.min?' · '+r.g.in.min+' min late':'')+(r.g.in.src==='Transport'?' · Transport':'')+'</span>'+histTag(lateHist(r.k.id).length,'late')+fuBtn('LATE',r.k.id)),{attr:r=>' data-pick="'+r.k.id+'" data-foby="late"',empty:'No late comers in the selected classes.'});
}
/* ===== LUNCH BOXES ===== */
function lunchOf(id){return (S.gate[id]||{}).lunch||null}
function lunchState(L){return !L?'':L.del?'DEL':'WAIT'}
async function lunchSet(id,fn){const path='att/'+S.date+'/gate/'+id;const g=Object.assign({},S.gate[id]||{});const L=fn(Object.assign({},g.lunch||{}));
  if(L)g.lunch=L;else delete g.lunch;g.ts=Date.now();
  if(!Object.keys(g).some(k=>k!=='ts'))await store.del(path);else await store.set(path,g)}
const LTYP={A:'Approved',N:'Without approval',C:'New case'},LTYC={A:'SB',N:'U',C:'LATE'};
function lunchTyp(L){return (L&&L.typ)||(L&&L.appr?'A':'N')}
function lunchApprCur(){return LS.get('lunchTyp','A')}
/* config/settings is ONE shared record. Every save first reads the server's latest copy and changes only its own part,
   so a phone whose copy is empty or old can never wipe the rest (16 Dec 2026: Wellbeing lists were lost that way). */
function settingsPending(){try{return (JSON.parse(localStorage.getItem('fisTA:goutbox')||'[]')||[]).some(o=>o&&o.p==='config/settings')}catch(e){return false}}
async function settingsSave(fn){let cur;
  try{const r=await window.FIS_CALL('days',[[]]);const d=(r.docs||[]).find(x=>x.p==='config/settings');cur=(d&&d.j)||{}}catch(e){cur=null}
  if(!cur){if(!S.settingsLoaded){toast('Not connected – settings not loaded yet. Try again when online.');throw new Error('settings not loaded')}cur=JSON.parse(JSON.stringify(S.settings||{}))}
  else if(settingsPending()&&S.settings){['wb','left','lunchAppr'].forEach(k=>{if(S.settings[k])cur[k]=Object.assign({},cur[k]||{},S.settings[k])})}
  const next=fn(JSON.parse(JSON.stringify(cur)))||cur;next.ts=Date.now();await store.set('config/settings',next);S.settings=next;return next}
function lunchList(){return ((S.settings||{}).lunchAppr)||{}}
async function lunchListSet(id,on){const v={by:$('lunchBy').value,time:nowT(),date:S.date};await settingsSave(x=>{x.lunchAppr=Object.assign({},x.lunchAppr||{});if(on)x.lunchAppr[id]=v;else delete x.lunchAppr[id];return x})}
function lunchBtns(k,view){const L=lunchOf(k.id);const st=L?(L.del?'<span class="tag t-P">Delivered '+esc(L.del.time)+'</span>':'<span class="tag t-LATE">Received '+esc(L.recv.time)+'</span>'):'';
  if(view)return st||'<span class="muted">—</span>';
  return '<div class="lbtn">'+(L?'<button class="sbo on l sm" disabled>✓ Recd '+esc(L.recv.time)+'</button>':'<button class="sbo sm" data-lrecv="'+k.id+'">Received</button>')+
    (L&&L.del?'<button class="sbo on s sm" data-ldel="'+k.id+'">✓ Delivered '+esc(L.del.time)+'</button>':'<button class="sbo sm" data-ldel="'+k.id+'">Delivered</button>')+'</div>'}
function lunchKid(k,view,extra){return '<div class="kid"><div class="nm"><div>'+esc(k.name)+'</div><span>'+esc(clsName(k.cls))+' · '+esc(modeLabel(k))+(lunchList()[k.id]?' · <b style="color:var(--green,#1a7f37)">Approved list</b>':'')+'</span></div>'+lunchBtns(k,view)+(extra||'')+'</div>'}
/* ===== Delivery (15 Dec 2026): School Lunch (fixed register) · Stayback Lunch · Staff (parcel / lunch)
   Every lunch is its own record att/<date>/ss/ld_<id> = {l:'SCH'|'SB', key:'R<no>'|'K<kidId>', recv:{time,by}, del:{time,by}|null, at}
   so a guard and a manager saving at the same moment never overwrite each other.
   Day-only additions: att/<date>/ss/lt_<SCH|SB>_<kidId>. Register status (Admin): config/ss-lst_R<no> = {st:'A'|'U'|'NA', by, at}. ===== */
const DLV_DOC='dlvstaff';
function dlvStaff(){const it=(((S.ss||{})[DLV_DOC]||{}).items)||{};return Object.keys(it).map(k=>Object.assign({key:k},it[k])).filter(x=>x&&!x.off&&x.name).sort((a,b)=>(b.at||0)-(a.at||0))}
function dlvNames(){const used=LS.get('dlvNames',[]);const set=new Set([...used,...STAFF,...FO_NAMES,...LATE_NAMES,...PL_NAMES,...PM_NAMES,...mgrNames()].map(x=>String(x).replace(/\s*\((Front Office|Gate|PL|PM|Manager|Staff)\)$/,'').trim()).filter(Boolean));return [...set].sort()}
async function dlvStaffAdd(name,type){const id='e'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);const cur=(S.ss||{})[DLV_DOC]||{};const items=Object.assign({},cur.items||{});
  items[id]={name,type,time:nowT(),at:Date.now(),by:$('dlvBy').value};await store.set('att/'+S.date+'/ss/'+DLV_DOC,Object.assign({},cur,{items,ts:Date.now()}));
  const u=LS.get('dlvNames',[]).filter(x=>x!==name);u.unshift(name);LS.set('dlvNames',u.slice(0,80))}
async function dlvStaffDel(key){const cur=(S.ss||{})[DLV_DOC]||{};const items=Object.assign({},cur.items||{});if(!items[key])return;items[key]=Object.assign({},items[key],{off:true,offBy:$('dlvBy').value,offAt:nowT()});
  await store.set('att/'+S.date+'/ss/'+DLV_DOC,Object.assign({},cur,{items,ts:Date.now()}))}
/* fixed School Lunch register – from the Front Office notebook (15 Dec 2026); one line per lunch box (siblings share a line) */
/* the register is kept in the private backend (config/ss-lreg = {rows:[[no,[[name,class],…]],…]}), never in this public code */
function lregRows(){return ((S.ssList||{}).lreg||{}).rows||[]}
const LST={A:['Approved','P'],U:['Unapproved','A'],NA:['NA','U']};
function lregLabel(r){const ns=r[1].map(x=>x[0]);if(ns.length===1)return ns[0];const last=ns.map(n=>n.split(' ').slice(-1)[0]);
  return last.every(l=>l===last[0])&&ns.every(n=>n.includes(' '))?ns.map(n=>n.split(' ').slice(0,-1).join(' ')).join(' / ')+' '+last[0]:ns.join(' / ')}
function lregCls(r){return r[1].map(x=>x[1]).join(' / ')}
/* fuzzy name matching: partial names and common spelling variations (aa/a, ee/i, y/i, sh/s, double letters …) */
function fzk(s){return String(s||'').toLowerCase().replace(/[^a-z ]/g,' ').replace(/ph/g,'f').replace(/([kgcjtdpbsr])h/g,'$1').replace(/ee|ii|ey/g,'i').replace(/oo|uu/g,'u').replace(/y/g,'i').replace(/w/g,'v').replace(/z/g,'j').replace(/q/g,'k').replace(/(.)\1+/g,'$1').replace(/\s+/g,' ').trim()}
function lev1(a,b){if(Math.abs(a.length-b.length)>1)return 9;const m=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const t=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return m[b.length]}
function fzHit(q,name){const qk=fzk(q);if(!qk)return true;const nk=fzk(name);if(nk.includes(qk))return true;const nt=nk.split(' ');
  return qk.split(' ').every(w=>nt.some(t=>t.startsWith(w)||(w.length>=4&&lev1(w,t.slice(0,w.length+1))<=1)||(w.length>=4&&lev1(w,t)<=1)))}
const clsKey2=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
let LREG_KIDS=null,LREG_KIDS_N=0;
function lregKids(){const n=Object.keys(KID).length+':'+lregRows().length;if(LREG_KIDS&&LREG_KIDS_N===n)return LREG_KIDS;const m={};
  lregRows().forEach(r=>{r[1].forEach(([nm,c])=>{const cc=clsKey2(c);const pool=Object.values(KID).filter(k=>clsKey2(shortCls(k.cls)).startsWith(cc));
    const k=pool.find(k=>fzk(k.name)===fzk(nm))||pool.find(k=>fzk(k.name).startsWith(fzk(nm)))||pool.find(k=>fzHit(nm,k.name));if(k)m[k.id]=r[0]})});
  LREG_KIDS=m;LREG_KIDS_N=n;return m}
/* who is signed in: role from the school staff list (Leaves & Duty Cover list), so permissions follow the post */
let SSTAFF=LS.get('schoolStaff',[]);
async function loadSchoolStaff(){try{const h=await fetch('../index.html',{cache:'no-cache'}).then(r=>r.text());const m=h.match(/const STAFF_LIST = (\[[\s\S]*?\]\]);/);if(!m)return;
  const g=h.match(/const GONE = (\[[^\]]*\])/);const gone=g?JSON.parse(g[1].replace(/'/g,'"')):[];let fix={};try{const f=h.match(/const TEAM_FIX = (\{[\s\S]*?\});/);if(f)fix=JSON.parse(f[1].replace(/'/g,'"'))}catch(e){}
  SSTAFF=JSON.parse(m[1]).filter(r=>!gone.includes(String(r[0]).toLowerCase())&&fix[r[0]]!=='_left').map(r=>({n:r[0],p:r[1],c:fix[r[0]]||r[2]}));LS.set('schoolStaff',SSTAFF);render()}catch(e){}}
function meStaff(){const me=fzk(window.FIS_ME||'');if(!me)return null;const L=SSTAFF;let r=L.find(x=>fzk(x.n)===me);if(r)return r;
  const f=me.split(' ')[0],l=me.split(' ').slice(-1)[0];let c=L.filter(x=>fzk(x.n).split(' ')[0]===f);if(c.length>1)c=c.filter(x=>fzk(x.n).split(' ').slice(-1)[0]===l);return c.length===1?c[0]:null}
function meRole(){const st=meStaff();const me=String(window.FIS_ME||'').trim().toLowerCase();
  if(['rahul yadav','harsh yadav'].includes(me)||(S.managers||[]).some(m=>String(m).split(' (')[0].trim().toLowerCase()===me))return 'admin';
  if(!st)return '';if(/guard|security/i.test(st.p))return 'guard';if(st.c==='Admin'||st.c==='Admin & PL'||st.c==='Operations'||/operation/i.test(st.p))return 'admin';
  if(st.c==='Floor Manager'||st.c==='Primary Manager'||/floor manager|primary manager|program manager/i.test(st.p))return 'fm';return 'staff'}
const ROLE_L={admin:'Admin / Operations',guard:'Security guard',fm:'Floor / Primary Manager',staff:'Staff (view only)','':'Not in the staff list (view only)'};
function canRecv(){return ['guard','admin'].includes(meRole())}
function canDel(){return ['fm','admin'].includes(meRole())}
function canSt(){return meRole()==='admin'}
function canLst(){return meRole()==='admin'}  /* Approved / Unapproved is for management only (28 Dec) */
function meBy(){const st=meStaff();return (st?st.n:String(window.FIS_ME||'').trim())+' ('+(ROLE_L[meRole()]||'Staff').split(' (')[0]+')'}
/* records of the day */
function ldItems(l){return Object.keys(S.ss||{}).filter(k=>k.startsWith('ld_')).map(k=>Object.assign({id:k},S.ss[k])).filter(x=>x&&!x.off&&x.recv&&(!l||x.l===l)).sort((a,b)=>(a.at||0)-(b.at||0))}
function ldTemp(l){const p='lt_'+l+'_';return Object.keys(S.ss||{}).filter(k=>k.startsWith(p)).map(k=>Object.assign({id:k,kid:k.slice(p.length)},S.ss[k])).filter(x=>x&&!x.off&&KID[x.kid])}
function ldStatus(no){return ((S.ssList||{})['lst_R'+no]||{}).st||''}
function ldStDoc(no){return (S.ssList||{})['lst_R'+no]||{}}
function ldName(key){if(key[0]==='R'){const r=lregRows().find(x=>'R'+x[0]===key);return r?lregLabel(r):key}const k=KID[key.slice(1)];return k?k.name:key}
function ldClsOf(key){if(key[0]==='R'){const r=lregRows().find(x=>'R'+x[0]===key);return r?lregCls(r):''}const k=KID[key.slice(1)];return k?shortCls(k.cls):''}
async function ldRecv(l,key){if(ldItems(l).some(x=>x.key===key))return false;const id='ld_'+l+'_'+key;const old=(S.ss||{})[id];if(old&&!old.off)return false;
  const hist=old?(old.hist||[]).concat([{recv:old.recv,del:old.del||null,undoBy:old.offBy,undoAt:old.offAt}]).slice(-10):undefined;
  await store.set('att/'+S.date+'/ss/'+id,Object.assign({l,key,recv:{time:nowT(),by:meBy()},del:null,at:Date.now(),lock:1,ts:Date.now()},hist?{hist}:{}));return true}
/* 21 Dec: a manager can mark Delivered for a lunch the gate did not mark as Received (approved or not – status has nothing to do with delivery) */
async function ldDirect(l,key){if(ldItems(l).some(x=>x.key===key))return false;const id='ld_'+l+'_'+key;const old=(S.ss||{})[id];if(old&&!old.off)return false;
  const hist=old?(old.hist||[]).concat([{recv:old.recv,del:old.del||null,undoBy:old.offBy,undoAt:old.offAt}]).slice(-10):undefined;const t=nowT(),by=meBy();
  await store.set('att/'+S.date+'/ss/'+id,Object.assign({l,key,recv:{time:t,by,direct:1},del:{time:t,by},at:Date.now(),lock:1,ts:Date.now()},hist?{hist}:{}));LD_DELAT[id]=Date.now();return true}
async function ldSet(id,fn){const cur=(S.ss||{})[id];if(!cur)return;const v=fn(JSON.parse(JSON.stringify(cur)));v.ts=Date.now();await store.set('att/'+S.date+'/ss/'+id,v)}
function ldStats(l){const it=ldItems(l);const del=it.filter(x=>x.del).length;return {recv:it.length,del,pend:it.length-del,items:it}}
const nmOnly=b=>String(b||'').split(' (')[0];
let LD_ARM={k:'',t:0};
function ldEntriesHtml(l,key,view){const it=ldItems(l).filter(x=>x.key===key);if(!it.length)return '';
  return '<div class="lde">'+it.map((x,i)=>'<div class="ldx'+(x.del?' ok':' wait')+'"><b>🍱 '+(i+1)+'</b> '+(x.recv.direct?'<span class="tag t-U">Not marked at gate</span>':'Received <b>'+esc(x.recv.time)+'</b> <i>'+esc(nmOnly(x.recv.by))+'</i>')+
    (x.del?' → Delivered <b>'+esc(x.del.time)+'</b> <i>'+esc(nmOnly(x.del.by))+'</i>'+(!view&&canDel()?' <button class="lnk" data-ldundo="'+x.id+'">undo</button>':''):(!view&&canDel()?(ldAwait(x)!==null?' <span class="ldaw">waiting '+fmtWait(ldAwait(x))+'</span>':'')+' <button class="btn sm ldgo" data-lddel="'+x.id+'">✓ Delivered</button>':' <span class="ldaw">Awaiting delivery'+(ldAwait(x)!==null?' · '+fmtWait(ldAwait(x)):'')+'</span>'))+
    (!view&&!x.del&&(canSt()||(canRecv()&&x.recv.by===meBy()))?' <button class="lnk" data-ldur="'+x.id+'">undo</button>':'')+' <span class="ldlock" title="Locked – only undo is possible">🔒</span>'+'</div>').join('')+'</div>'}
const LD_DELAT={};
function ldRow(l,key,no,name,cls,extra,view){const it=ldItems(l).filter(x=>x.key===key);const pend=it.some(x=>!x.del);
  return '<div class="nrow ldrow'+(pend?' pend':it.length?' done':'')+'"><span class="no">'+no+'</span><div class="nb"><div class="nn">'+esc(name)+'</div><div class="nd">'+esc(cls)+(extra||'')+'</div>'+ldEntriesHtml(l,key,view)+'</div>'+
    '<div class="nr">'+(!view&&canRecv()&&!it.length?'<button class="btn sm ldrb'+(LD_ARM.k===l+'|'+key&&Date.now()-LD_ARM.t<3000?' armed':'')+'" data-ldrecv="'+l+'|'+key+'">'+(LD_ARM.k===l+'|'+key&&Date.now()-LD_ARM.t<3000?'Tap again to confirm':'+ Received')+'</button>':'')+(!view&&canDel()&&!canRecv()&&!it.length?'<button class="btn sm ghost ldrb'+(LD_ARM.k==='D|'+l+'|'+key&&Date.now()-LD_ARM.t<3000?' armed':'')+'" data-lddir="'+l+'|'+key+'">'+(LD_ARM.k==='D|'+l+'|'+key&&Date.now()-LD_ARM.t<3000?'Tap again to confirm':'✓ Delivered')+'</button>':'')+(it.length?'<span class="tag t-'+(pend?'LATE':'P')+'">'+it.filter(x=>x.del).length+'/'+it.length+' delivered</span>':'')+'</div></div>'}
function stChips(no,view){const st=ldStatus(no);if(view||!canLst())return st?' · <span class="tag t-'+LST[st][1]+'">'+LST[st][0]+'</span>':' · <span class="tag t-U">Status not set</span>';
  return '<div class="ldst">'+['A','U','NA'].map(k=>'<button class="sbo sm'+(st===k?' on '+(k==='A'?'g':k==='U'?'r':'n'):'')+'" data-ldst="'+no+'|'+k+'">'+LST[k][0]+'</button>').join('')+'</div>'}
function renderLunchAp(){const f=LS.get('apF','A');const all=lregRows().filter(r=>!cpGet('ld').length||lregRowCls(r).some(c=>cpHas('ld',c)));
  const cnt={A:0,U:0,NA:0,'':0};all.forEach(r=>cnt[ldStatus(r[0])]++);
  $('apF').innerHTML=[['A','Approved',cnt.A],['U','Unapproved',cnt.U],['NA','NA',cnt.NA],['N','Not set',cnt['']],['ALL','All lines',all.length]].map(x=>'<button class="cpc sm'+(f===x[0]?' on':'')+'" data-apf="'+x[0]+'">'+x[1]+' · '+x[2]+'</button>').join('');
  const rows=all.filter(r=>f==='ALL'||(f==='N'?!ldStatus(r[0]):ldStatus(r[0])===f));
  const today=no=>{const it=ldItems('SCH').filter(x=>x.key==='R'+no);if(!it.length)return '<span class="tag t-U">Not received today</span>';const x=it[it.length-1];return x.del?'<span class="tag t-P">Delivered '+esc(x.del.time)+'</span>':'<span class="tag t-LATE">Received '+esc(x.recv.time)+' · awaiting delivery</span>'};
  const row=r=>{const no=r[0];const d=ldStDoc(no);const st=d.st||'';
    return '<div class="nrow aprow'+(st==='U'&&ldItems('SCH').some(x=>x.key==='R'+no)?' apwarn':'')+'"><span class="no">'+esc(String(no))+'</span><div class="nb"><div class="nn">'+esc(lregLabel(r))+'</div><div class="nd">'+esc(lregCls(r))+' · '+today(no)+(d.by?' · <i>status by '+esc(byShort(d.by))+(d.at?' '+esc(d.at):'')+'</i>':'')+'</div>'+
      '<div class="ldst">'+['A','U','NA'].map(k=>'<button class="sbo sm'+(st===k?' on '+(k==='A'?'g':k==='U'?'r':'n'):'')+'" data-ldst="'+no+'|'+k+'">'+LST[k][0]+'</button>').join('')+'</div>'+
      '<div class="aprem"><input id="apr_'+no+'" value="'+esc(d.rem||'')+'" placeholder="Remark – e.g. parent letter given, call done…"><button class="btn sm ghost" data-aprem="'+no+'">Save</button></div>'+(d.remBy?'<div class="muted" style="font-size:11.5px">Remark by '+esc(byShort(d.remBy))+(d.remAt?' · '+esc(d.remAt):'')+'</div>':'')+'</div></div>'};
  const warn=all.filter(r=>ldStatus(r[0])==='U'&&ldItems('SCH').some(x=>x.key==='R'+r[0])).length;
  $('apList').innerHTML=(warn?'<div class="apalert">⚠ '+warn+' unapproved lunch'+(warn>1?'es':'')+' received today – action needed</div>':'')+catHead(({A:'Approved',U:'Unapproved',NA:'NA',N:'Status not set',ALL:'All lines'}[f])+' – class-wise',rows.length)+(rows.length?ldGroupHtml(rows,lregRowCls,row):'<p class="muted empty">No line in this list.</p>')}
function ldOverview(){const A=ldStats('SCH'),B=ldStats('SB');const cnt={A:0,U:0,NA:0,'':0};lregRows().forEach(r=>cnt[ldStatus(r[0])]++);
  const box=(t,x)=>'<div class="ldov"><b>'+t+'</b><div class="ldnums"><span><em>'+x.recv+'</em>Recd</span><span><em>'+x.del+'</em>Deliv.</span><span class="'+(x.pend?'red':'')+'"><em>'+x.pend+'</em>Pending</span></div></div>';
  const pend=A.items.concat(B.items).filter(x=>!x.del);
  return '<div class="ldovs">'+box('🍱 School Lunch',A)+box('🕓 Stayback Lunch',B)+'</div>'+
    (canLst()?'<div class="sbcount"><span class="tag t-P">Approved '+cnt.A+'</span><span class="tag t-A">Unapproved '+cnt.U+'</span><span class="tag t-U">NA '+cnt.NA+'</span>'+(cnt['']?'<span class="tag t-U">Not set '+cnt['']+'</span>':'')+'<em>School Lunch list: '+lregRows().length+' lines</em></div>':'')+
    (pend.length?'<details class="ldpend"'+(pend.length<=6?' open':'')+'><summary><b>⚠ Received at the gate – awaiting delivery ('+pend.length+')</b></summary>'+pend.map(x=>'<div>'+esc(ldName(x.key))+' <span class="muted">· '+esc(ldClsOf(x.key))+' · '+(x.l==='SB'?'Stayback · ':'')+'received '+esc(x.recv.time)+(ldAwait(x)!==null?' · waiting '+fmtWait(ldAwait(x)):'')+'</span></div>').join('')+'</details>':'')}
/* class of a register line: from the matched school-list children (siblings → several classes) */
function lregRowCls(r){const kr=lregKids();const cl=[...new Set(Object.keys(kr).filter(id=>kr[id]===r[0]).map(id=>KID[id].cls))];
  if(cl.length)return cl.sort((a,b)=>CLASSES.indexOf(a)-CLASSES.indexOf(b));return r[1].map(x=>CLASSES.find(c=>clsKey2(shortCls(c)).startsWith(clsKey2(x[1])))).filter(Boolean)}
function ldKeyCls(key){if(key[0]==='K'){const k=KID[key.slice(1)];return k?[k.cls]:[]}const r=lregRows().find(x=>'R'+x[0]===key);return r?lregRowCls(r):[]}
function ldGroupHtml(items,clsOf,rowHtml){const sel=cpGet('ld');if(!sel.length)return items.map(rowHtml).join('');
  const by={};items.forEach(it=>{const c=clsOf(it).find(c=>sel.includes(c))||clsOf(it)[0]||'—';(by[c]=by[c]||[]).push(it)});
  return Object.keys(by).sort((a,b)=>CLASSES.indexOf(a)-CLASSES.indexOf(b)).map(c=>'<div class="cstrip">'+esc(c==='—'?'Class not found':clsName(c))+'<small>'+by[c].length+'</small></div>'+by[c].map(rowHtml).join('')).join('')}
const t2m=s=>{const m=String(s||'').match(/(\d{1,2}):(\d{2})\s*([ap]m)?/i);if(!m)return null;let h=+m[1];if(m[3]){const pm=/p/i.test(m[3]);if(pm&&h<12)h+=12;if(!pm&&h===12)h=0}return h*60+(+m[2])};
const m2t=x=>{const h=Math.floor(x/60),mm=x%60;return ((h+11)%12+1)+':'+String(mm).padStart(2,'0')+(h<12?' am':' pm')};
function lrDates(){const p=LS.get('lrPer','today');if(p==='today')return [S.date];const out=[];const x=new Date(S.date+'T00:00');const n=p==='7d'?7:p==='30d'?30:0;
  if(p==='month'){const y=new Date(x.getFullYear(),x.getMonth(),1);while(ymd(y)<=S.date){if(y.getDay()!==0||ymd(y)===S.date)out.push(ymd(y));y.setDate(y.getDate()+1)}return out}
  let g=0;while(out.length<n&&g++<60){if(x.getDay()!==0)out.unshift(ymd(x));x.setDate(x.getDate()-1)}return out}
function renderLunchReport(){const ds=lrDates(),need=ds.filter(d=>d!==S.date);const per=LS.get('lrPer','today'),v=LS.get('lrView','TIME'),f=LS.get('lrF','');
  const chips=(k,cur,arr)=>arr.map(x=>'<button class="cpc sm'+(cur===x[0]?' on':'')+'" data-lrf="'+k+'|'+x[0]+'">'+x[1]+'</button>').join('');
  let h='<div class="cprow" style="display:flex;flex-wrap:wrap;gap:6px">'+chips('lrPer',per,[['today','Today'],['7d','Last 7 days'],['30d','Last 30 days'],['month','This month']])+'</div>'+
    '<div class="sbopts c2" style="margin-top:10px">'+[['TIME','⏱ Time-wise'],['CLS','🏫 Class-wise']].map(x=>'<button class="sbo'+(v===x[0]?' on l':'')+'" data-lrf="lrView|'+x[0]+'">'+x[1]+'</button>').join('')+'</div>'+
    '<div class="cprow" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">'+chips('lrF',f,[['','All lunches'],['P','Still awaiting delivery'],['D','Delivered']])+'</div>';
  if(need.length){loadRange(need);if(RG.loading||!need.every(d=>RG.data[d])){$('lrBody').innerHTML=h+'<div class="dsload"><div class="dsspin"></div>Reading '+need.length+' school days…</div>';return}}
  const E=[];ds.forEach(d=>{const ss=d===S.date?(S.ss||{}):((RG.data[d]||{}).ss||{});Object.keys(ss).filter(k=>k.startsWith('ld_')).forEach(k=>{const x=ss[k];if(!x||x.off||!x.recv)return;
    const cls=ldKeyCls(x.key);if(cpGet('ld').length&&!cls.some(c=>cpHas('ld',c)))return;const rm=t2m(x.recv.time),dm=x.del?t2m(x.del.time):null;
    E.push({d,x,cls:cls.find(c=>cpHas('ld',c))||cls[0]||'',name:ldName(x.key),rm,wait:!x.recv.direct&&dm!==null&&rm!==null?Math.max(0,dm-rm):null})})});
  const L=E.filter(e=>!f||(f==='P'?!e.x.del:!!e.x.del));const del=E.filter(e=>e.x.del),w=del.filter(e=>e.wait!==null);
  h+='<div class="sbcount" style="margin-top:12px"><span class="tag t-U">Received '+E.length+'</span><span class="tag t-P">Delivered '+del.length+'</span><span class="tag t-LATE">Awaiting '+(E.length-del.length)+'</span>'+(w.length?'<span class="tag t-SB">Average wait '+fmtWait(w.reduce((a,e)=>a+e.wait,0)/w.length)+'</span>':'')+'</div>';
  const line=e=>'<div class="nrow"><span class="no">'+esc(e.x.l==='SB'?'SB':'')+'</span><div class="nb"><div class="nn">'+esc(e.name)+' <span class="muted" style="font-weight:400">· '+esc(e.cls?shortCls(e.cls):'')+'</span></div><div class="nd">'+(ds.length>1?'<b>'+esc(fmtD(e.d))+'</b> · ':'')+'Received <b>'+esc(e.x.recv.time)+'</b> '+esc(nmOnly(e.x.recv.by))+(e.x.del?' → Delivered <b>'+esc(e.x.del.time)+'</b> '+esc(nmOnly(e.x.del.by)):' → <b style="color:#B42318">awaiting delivery'+(ldAwait(e.x,e.d)!==null?' · '+fmtWait(ldAwait(e.x,e.d)):'')+'</b>')+'</div></div><div class="nr">'+(e.wait!==null?'<span class="tag t-'+(e.wait>30?'A':e.wait>15?'LATE':'P')+'">'+fmtWait(e.wait)+'</span>':'')+'</div></div>';
  if(!L.length){$('lrBody').innerHTML=h+'<p class="muted empty">No lunch entries for this choice.</p>';return}
  if(v==='TIME'){const sl={};L.forEach(e=>{if(e.rm===null)return;const k=Math.floor(e.rm/30)*30;(sl[k]=sl[k]||[]).push(e)});const ks=Object.keys(sl).map(Number).sort((a,b)=>a-b);const mx=Math.max(...ks.map(k=>sl[k].length));
    h+='<h3 style="margin:14px 0 6px">Lunches by time of arrival (30-minute slots)</h3>'+ks.map(k=>'<div class="dsbar"><span class="l">'+m2t(k)+' – '+m2t(k+30)+'</span><div class="b"><i style="width:'+(sl[k].length*100/mx)+'%;background:'+(sl[k].length===mx?'#B42318':'#1F2D5A')+'">'+sl[k].length+'</i></div></div>').join('')+
      '<p class="muted">Busiest slot: <b>'+ks.filter(k=>sl[k].length===mx).map(k=>m2t(k)+' – '+m2t(k+30)).join(', ')+'</b> ('+mx+' lunches)'+(ds.length>1?' over '+ds.length+' school days':'')+'.</p>'+
      '<h3 style="margin:14px 0 6px">In order of arrival</h3>'+L.slice().sort((a,b)=>a.d.localeCompare(b.d)||(a.rm||0)-(b.rm||0)).map(line).join('')}
  else{const by={};L.forEach(e=>(by[e.cls||'—']=by[e.cls||'—']||[]).push(e));
    h+=Object.keys(by).sort((a,b)=>CLASSES.indexOf(a)-CLASSES.indexOf(b)).map(c=>{const a=by[c],dl=a.filter(e=>e.x.del),ww=dl.filter(e=>e.wait!==null);
      return '<div class="cstrip">'+esc(c==='—'?'Class not found':clsName(c))+'<small>'+a.length+' · delivered '+dl.length+(ww.length?' · avg '+fmtWait(ww.reduce((s,e)=>s+e.wait,0)/ww.length):'')+'</small></div>'+a.sort((x,y)=>x.d.localeCompare(y.d)||(x.rm||0)-(y.rm||0)).map(line).join('')}).join('')}
  $('lrBody').innerHTML=h}
/* ===== Stayback Lunch regular list (18 Dec 2026) =====
   config/ss-lsbreg = {kids:{kidId:{by,at}}, off:{kidId:{by,at,d}}}. Regular = kept in the list, or auto: stayback lunch on each of the
   last 2 school days, or on 3+ of the last 10 school days. Removing writes off[kid].d = today; auto ignores lunches up to that date. */
const SBH={key:'',data:{},loading:false};
function sbhDates(){const out=[];const x=new Date(S.date+'T00:00');let g=0;while(out.length<10&&g++<30){x.setDate(x.getDate()-1);if(x.getDay()!==0)out.push(ymd(x))}return out}
async function loadSbHist(){const ds=sbhDates();const key=ds[0]+'#'+(S.recTick||0);if(SBH.key===key||SBH.loading)return;SBH.loading=true;SBH.key=key;const data={};
  try{if(store.prefetch)await store.prefetch(ds);await Promise.all(ds.map(async d=>{data[d]=await store.getCol('att/'+d+'/ss')}))}catch(e){SBH.key=''}
  SBH.data=data;SBH.loading=false;if(S.view==='dlv')renderDlv()}
function sbLunchDays(){loadSbHist();const m={};sbhDates().forEach(d=>{const ss=SBH.data[d]||{};Object.keys(ss).forEach(k=>{const x=ss[k];if(!x||x.off)return;let id=null;
    if(k.startsWith('ld_SB_')&&x.recv&&x.key&&x.key[0]==='K')id=x.key.slice(1);else if(k.startsWith('lt_SB_'))id=k.slice(6);if(id&&KID[id])(m[id]=m[id]||new Set()).add(d)})});return m}
function lsbDoc(){return (S.ssList||{}).lsbreg||{}}
function sbRegular(){const doc=lsbDoc(),kept=doc.kids||{},off=doc.off||{};const ds=sbhDates(),m=sbLunchDays();const out={};
  Object.keys(kept).forEach(id=>{if(KID[id]&&!off[id])out[id]={src:'kept',by:kept[id].by}});
  Object.keys(m).forEach(id=>{if(out[id])return;const L=[...m[id]].filter(d=>!off[id]||d>off[id].d);const two=L.includes(ds[0])&&L.includes(ds[1]);if(two||L.length>=3)out[id]={src:'auto',n:L.length,two}});
  return out}
async function lsbSave(fn){let cur=null;try{const r=await window.FIS_CALL('days',[[]]);const d=(r.docs||[]).find(x=>x.p==='config/ss-lsbreg');if(d)cur=d.j||{};else if(r.docs)cur={}}catch(e){}
  if(!cur)cur=JSON.parse(JSON.stringify(lsbDoc()));cur.kids=cur.kids||{};cur.off=cur.off||{};const next=fn(cur)||cur;next.ts=Date.now();await store.set('config/ss-lsbreg',next);return next}

/* ===== SMART STUDY SESSION (27 Dec 2026) – Classes 1-11 (10, 11 added 28 Dec) stay-back study (like a coaching centre) =====
   Roster per class: config/ss-smt_<class> {cls, kids:{id:{by,at,from,to,rm?}}, tests:{id:[{d,subj,les,test,max,mk,by,at}]}}
   Daily record per child: att/<date>/ss/smt_<kidId> {p:'P'|'A', hw:'D'|'N', from, to, by, at}
   Who can add / mark: Admin & management, Divyanshi, Sanjana, Sarita, Anita. Everyone else views. */
const SMT_GRADES=()=>GRADES.filter(g=>/^\d+$/.test(String(ORD[g]))&&+ORD[g]>=1&&+ORD[g]<=11);
const SMT_CLS=()=>CLASSES.filter(c=>SMT_GRADES().includes(c.split(' - ')[0]));
const SMT_EDIT=['divyanshi','sanjana','sarita','anita'];
function canSmt(){const r=meRole();if(r==='admin'||r==='fm')return true;const st=meStaff();if(st&&(['PL','CM','Floor Manager','Primary Manager'].includes(st.c)||/program leader|class manager|in-?charge|floor manager|primary manager/i.test(st.p)))return true;  /* 28 Dec: incharges, PLs, floor / primary managers and CMs can add too */
  const n=(st?st.n:String(window.FIS_ME||'')).trim().toLowerCase().split(' ')[0];return SMT_EDIT.includes(n)}
const SMT_SLOTS=[['15:00','16:00'],['16:00','17:00'],['17:00','18:00'],['15:00','17:00'],['16:00','18:00'],['15:00','18:00']];
const smtKey=c=>'smt_'+seg(c);
function smtDoc(c){return (S.ssList||{})[smtKey(c)]||{}}
function smtDay(id){return (S.ss||{})['smt_'+id]||null}
function smtMembers(c){const kd=smtDoc(c).kids||{};return Object.keys(kd).filter(id=>KID[id]&&!kd[id].rm).map(id=>Object.assign({k:KID[id]},kd[id]))}
function smtTests(id){const c=KID[id]&&KID[id].cls;return ((smtDoc(c).tests||{})[id]||[]).slice().sort((a,b)=>String(b.d).localeCompare(String(a.d))||(b.at||0)-(a.at||0))}
const smh12=t=>{const m=String(t||'').match(/^(\d{1,2}):(\d{2})/);if(!m)return '';const h=+m[1];return ((h+11)%12+1)+(m[2]!=='00'?':'+m[2]:'')};
const smtMin=(a,b)=>{const p=x=>{const m=String(x||'').match(/^(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:null};const x=p(a),y=p(b);return x!==null&&y!==null&&y>x?y-x:0};
function smtSlotL(f,t){return f&&t?smh12(f)+'–'+smh12(t)+' · '+fmtWait(smtMin(f,t)):'Timing not set'}
async function smtSaveDoc(c,fn){const p='config/ss-'+smtKey(c);let cur=null;try{const r=await window.FIS_CALL('days',[[]]);const d=(r.docs||[]).find(x=>x.p===p);if(d)cur=d.j||{};else if(r.docs)cur={}}catch(e){}
  if(!cur)cur=JSON.parse(JSON.stringify(smtDoc(c)));cur.cls=c;cur.kids=cur.kids||{};cur.tests=cur.tests||{};const next=fn(cur)||cur;next.ts=Date.now();await store.set(p,next);return next}
async function smtSetDay(id,fn){const p='att/'+S.date+'/ss/smt_'+id;const cur=Object.assign({},smtDay(id)||{});const m=(smtDoc(KID[id].cls).kids||{})[id]||{};
  if(!cur.from&&m.from){cur.from=m.from;cur.to=m.to}const next=fn(cur)||cur;next.by=meBy();next.at=nowT();next.ts=Date.now();await store.set(p,next)}
function smtLastTest(id){const t=smtTests(id)[0];if(!t)return '';const pc=t.max?Math.round(t.mk/t.max*100):null;
  return '<span class="smk'+(pc!==null&&pc<60?' low':'')+'"><b>'+esc(String(t.mk))+'/'+esc(String(t.max))+'</b>'+(pc!==null?' ('+pc+'%)':'')+' '+esc(t.subj)+(t.les?' · L-'+esc(t.les):'')+(t.test?' · '+esc(t.test):'')+' · '+esc(fmtD(t.d).replace(/^\w+, /,''))+'</span>'}
function renderSmt(){const view=!canSmt();const tab=LS.get('smtTab','DAY');
  const ae=document.activeElement;if(!(ae&&$('smtCp').contains(ae)&&ae.classList.contains('cpq')))$('smtCp').innerHTML=cpHtml('smt',SMT_GRADES());
  {const el=$('smtSec');if(el)el.innerHTML=secRowHtml('smt',SMT_GRADES());}
  $('smtTabs').innerHTML=[['DAY','✓','Today'],['MK','📝','Marks'],['RP','📅','Register (week / month)']].map(x=>'<button class="wbt'+(tab===x[0]?' on':'')+'" data-smttab="'+x[0]+'"><span>'+x[1]+'</span>'+x[2]+'</button>').join('');
  $('smtWho').innerHTML=view?'View only – adding and marking: Admin / management, PLs, Floor / Primary Managers, Class Managers / incharges, Divyanshi, Sanjana, Sarita, Anita.':'Marking as <b>'+esc(meBy())+'</b>';
  const cls=SMT_CLS().filter(c=>cpHas('smt',c));const all=[];cls.forEach(c=>smtMembers(c).forEach(m=>all.push(m)));
  // dashboard: class-wise table
  const st=m=>{const d=smtDay(m.k.id)||{};return d};const cnt=(L,f)=>L.filter(f).length;
  const rowsC=cls.map(c=>{const L=smtMembers(c);if(!L.length)return '';const P=cnt(L,m=>st(m).p==='P'),A=cnt(L,m=>st(m).p==='A'),HD=cnt(L,m=>st(m).hw==='D'),HN=cnt(L,m=>st(m).hw==='N');const mins=L.filter(m=>st(m).p==='P').map(m=>smtMin(st(m).from||m.from,st(m).to||m.to)).filter(Boolean);
    return '<tr data-smtcls="'+esc(c)+'" style="cursor:pointer"><td class="l"><b>'+esc(secLbl(c))+'</b></td><td><b>'+L.length+'</b></td><td style="color:#1F6B47"><b>'+P+'</b></td><td style="color:#A42A47">'+A+'</td><td>'+(L.length-P-A)+'</td><td style="color:#1F6B47">'+HD+'</td><td style="color:#A42A47">'+HN+'</td><td>'+(mins.length?fmtWait(Math.round(mins.reduce((a,b)=>a+b,0)/mins.length)):'–')+'</td></tr>'}).join('');
  const T={n:all.length,P:cnt(all,m=>st(m).p==='P'),A:cnt(all,m=>st(m).p==='A'),HD:cnt(all,m=>st(m).hw==='D'),HN:cnt(all,m=>st(m).hw==='N')};
  $('smtDash').innerHTML='<div class="kpis"><div class="kpi"><span>Enrolled</span><b>'+T.n+'</b></div><div class="kpi"><span>Present</span><b style="color:#1F6B47">'+T.P+'</b></div><div class="kpi"><span>Absent</span><b style="color:#A42A47">'+T.A+'</b></div><div class="kpi"><span>Not marked</span><b>'+(T.n-T.P-T.A)+'</b></div><div class="kpi"><span>Homework done</span><b style="color:#1F6B47">'+T.HD+'</b></div><div class="kpi"><span>Homework not done</span><b style="color:#A42A47">'+T.HN+'</b></div></div>'+
    (rowsC?'<div class="tw" style="max-height:none;margin-top:10px"><table class="cnum"><tr><th class="l">Class</th><th>Enrolled</th><th>Present</th><th>Absent</th><th>Not marked</th><th>HW done</th><th>HW not</th><th>Avg time</th></tr>'+rowsC+'</table></div><p class="muted" style="margin:6px 0 0">Tap a class to open only that class.</p>':'<p class="muted empty">No student added yet'+(view?'.':' – search a name below and tap <b>+ Add</b>.')+'</p>');
  // add student
  const q=($('smtQ')||{}).value||'';const ids=new Set(all.map(m=>m.k.id));
  $('smtAddBox').classList.toggle('hide',view||tab!=='DAY');
  if(!view&&q.trim().length>=2){const res=Object.values(KID).filter(k=>SMT_CLS().includes(k.cls)&&cpHas('smt',k.cls)&&!ids.has(k.id)&&fzHit(q,k.name)).sort((a,b)=>CLASSES.indexOf(a.cls)-CLASSES.indexOf(b.cls)||a.name.localeCompare(b.name)).slice(0,15);
    $('smtRes').innerHTML=res.length?res.map(k=>'<div class="kid"><div class="nm"><div>'+esc(k.name)+'</div><span>'+esc(clsName(k.cls))+' · '+esc(modeLabel(k))+'</span></div><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">'+SMT_SLOTS.slice(0,3).map(x=>'<button class="btn sm" data-smtadd="'+k.id+'|'+x[0]+'|'+x[1]+'">+ '+smh12(x[0])+'–'+smh12(x[1])+'</button>').join('')+'<button class="btn ghost sm" data-smtadd="'+k.id+'||">+ Add</button></div></div>').join(''):'<p class="muted" style="padding:8px">No student of Classes 1–9 matches.</p>'}
  else $('smtRes').innerHTML='';
  if(tab==='DAY'){
    $('smtList').innerHTML=catHead('Smart Study – '+fmtDL(S.date),all.length,'SB')+(all.length?strips(all,m=>{const d=st(m);const f=d.from||m.from,t=d.to||m.to;const op=S.smtOpen===m.k.id;
        const b=(k,v,l,c2)=>'<button class="sbo'+(d[k]===v?' on '+c2:'')+'" data-smtset="'+m.k.id+'|'+k+'|'+v+'">'+l+'</button>';
        return '<div class="nb"><div class="nn">'+esc(m.k.name)+' <span class="wbveh">'+esc(shortCls(m.k.cls))+'</span></div><div class="nd"><div class="smt2">⏱ '+esc(smtSlotL(f,t))+(d.p?' <span class="muted">· '+esc(wbFirst(d.by))+' '+esc(String(d.at||'').replace(/\s?(am|pm)$/i,''))+'</span>':'')+'</div>'+
          '<div class="smt2">'+(smtLastTest(m.k.id)||'<span class="muted">No test marks yet</span>')+'</div>'+
          (view?'':'<div class="smtb">'+b('p','P','Present','g')+b('p','A','Absent','r')+'<span class="smtsep"></span>'+b('hw','D','HW ✓','g')+b('hw','N','HW ✗','r')+'<button class="sbo'+(op?' on d':'')+'" data-smtopen="'+m.k.id+'">⋯</button></div>')+
          (op&&!view?'<div class="wbpanel" style="margin-top:8px"><b>Timing today</b><div class="smtb" style="margin-top:6px">'+SMT_SLOTS.map(x=>'<button class="sbo'+(f===x[0]&&t===x[1]?' on d':'')+'" data-smtslot="'+m.k.id+'|'+x[0]+'|'+x[1]+'">'+smh12(x[0])+'–'+smh12(x[1])+'</button>').join('')+'</div>'+
            '<div class="row" style="margin-top:6px;gap:6px;align-items:flex-end"><div><label class="f">From</label><input type="time" id="smtF" value="'+esc(f||'')+'"></div><div><label class="f">To</label><input type="time" id="smtT" value="'+esc(t||'')+'"></div><button class="btn sm" data-smtslot="'+m.k.id+'|custom">Save time</button></div>'+
            '<label class="f" style="margin-top:6px"><input type="checkbox" id="smtReg" checked> Also make this his regular timing</label>'+
            '<div class="wbclose"><button class="btn ghost sm" data-smtrm="'+m.k.id+'" style="color:var(--a)">Remove from Smart Study</button></div></div>':'')+'</div></div>'},
      {sort:(a,b)=>a.k.name.localeCompare(b.k.name),attr:r=>' class="nrow"'}):'<p class="muted empty">No students in Smart Study for the selected classes.</p>');
  }else if(tab==='MK'){
    $('smtList').innerHTML=catHead('Test marks',all.length,'SB')+(all.length?'<p class="muted">Add the latest test of each child (subject, lesson, test, marks). Below 60% shows red.</p>'+strips(all,m=>{const ts=smtTests(m.k.id);const op=S.smtMk===m.k.id;
        return '<div class="nb"><div class="nn">'+esc(m.k.name)+'</div><div class="nd">'+(ts.length?ts.slice(0,4).map(t=>{const pc=t.max?Math.round(t.mk/t.max*100):null;return '<div class="smt2"><span class="smk'+(pc!==null&&pc<60?' low':'')+'"><b>'+esc(String(t.mk))+'/'+esc(String(t.max))+'</b>'+(pc!==null?' ('+pc+'%)':'')+'</span> '+esc(t.subj)+(t.les?' · L-'+esc(t.les):'')+(t.test?' · '+esc(t.test):'')+' <span class="muted">· '+esc(fmtD(t.d))+' · '+esc(wbFirst(t.by))+'</span></div>'}).join(''):'<span class="muted">No marks yet</span>')+
          (op&&!view?'<div class="wbpanel" style="margin-top:8px"><div class="row" style="gap:6px;flex-wrap:wrap"><select id="smkS">'+['English','Hindi','Maths','Science','S.St.','Sanskrit','GK','Computer','EVS','Other'].map(x=>'<option>'+x+'</option>').join('')+'</select><input id="smkL" placeholder="Lesson no." style="width:90px"><input id="smkT" placeholder="Test (e.g. CT-2)" style="width:120px"></div>'+
            '<div class="row" style="gap:6px;margin-top:6px;align-items:flex-end"><div><label class="f">Marks</label><input id="smkM" type="number" step="0.25" min="0" style="width:80px"></div><div><label class="f">Out of</label><input id="smkX" type="number" step="0.25" min="1" value="20" style="width:80px"></div><div><label class="f">Test date</label><input id="smkD" type="date" value="'+S.date+'" max="'+S.date+'"></div><button class="btn sm" data-smksave="'+m.k.id+'">Save marks</button></div></div>':'')+'</div></div>'+
          (view?'':'<div class="nr"><button class="btn sm'+(op?' ghost':'')+'" data-smtmk="'+m.k.id+'">'+(op?'Close':'+ Marks')+'</button></div>')},{sort:(a,b)=>a.k.name.localeCompare(b.k.name)}):'<p class="muted empty">No students in Smart Study for the selected classes.</p>');
  }else renderSmtReport(all);
}
const SMH={key:'',data:{},loading:false};
function smtDates(){const p=LS.get('smtPer','7d');const out=[];const x=new Date(S.date+'T00:00');if(p==='month'){const y=new Date(x.getFullYear(),x.getMonth(),1);while(ymd(y)<=S.date){if(y.getDay()!==0||ymd(y)===S.date)out.push(ymd(y));y.setDate(y.getDate()+1)}return out}
  const n=p==='30d'?30:7;let g=0;while(out.length<n&&g++<70){if(x.getDay()!==0||ymd(x)===S.date)out.unshift(ymd(x));x.setDate(x.getDate()-1)}return out}
async function loadSmh(ds){const need=ds.filter(d=>d!==S.date);const key=need.join(',');if(SMH.key===key||SMH.loading)return;SMH.loading=true;SMH.key=key;const data={};
  try{if(store.prefetch)await store.prefetch(need);await Promise.all(need.map(async d=>{data[d]=await store.getCol('att/'+d+'/ss')}))}catch(e){SMH.key=''}SMH.data=data;SMH.loading=false;if(S.view==='smt')renderSmt()}
function renderSmtReport(all){const ds=smtDates();loadSmh(ds);const per=LS.get('smtPer','7d');
  let h='<div class="cprow" style="display:flex;flex-wrap:wrap;gap:6px">'+[['7d','Last 7 days'],['30d','Last 30 days'],['month','This month']].map(x=>'<button class="cpc sm'+(per===x[0]?' on':'')+'" data-smtper="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>';
  if(SMH.loading){$('smtList').innerHTML=h+'<div class="dsload"><div class="dsspin"></div>Reading '+ds.length+' school days…</div>';return}
  const get=(d,id)=>d===S.date?smtDay(id):((SMH.data[d]||{})['smt_'+id]||null);
  const rows=all.map(m=>{let P=0,A=0,HD=0,HN=0,mins=0;ds.forEach(d=>{const x=get(d,m.k.id);if(!x)return;if(x.p==='P'){P++;mins+=smtMin(x.from||m.from,x.to||m.to)}if(x.p==='A')A++;if(x.hw==='D')HD++;if(x.hw==='N')HN++});
    const ts=smtTests(m.k.id).filter(t=>t.d>=ds[0]&&t.d<=S.date);const avg=ts.length?Math.round(ts.reduce((a,t)=>a+(t.max?t.mk/t.max*100:0),0)/ts.length):null;return {k:m.k,P,A,HD,HN,mins,avg,ts}});
  h+='<p class="muted" style="margin:8px 0">'+ds.length+' school days: '+esc(fmtD(ds[0]))+' – '+esc(fmtD(S.date))+'</p>';
  rows.forEach(r=>{const mk=r.P+r.A;r.flag=r.A>=2||(mk>=3&&r.P/mk<0.6);r.um=ds.filter(d=>{const x=get(d,r.k.id);return !x||!x.p}).length});
  const irr=rows.filter(r=>r.flag).length;
  h+='<div class="sbcount"><span class="tag t-P">Coming regularly '+(rows.length-irr)+'</span><span class="tag t-A">Not coming / irregular '+irr+'</span></div>'+REGLEG([['S','✓ Present'],['A','✗ Absent'],['U','Not marked']]);
  const byC={};rows.forEach(r=>(byC[r.k.cls]=byC[r.k.cls]||[]).push(r));
  h+=rows.length?CLASSES.filter(c=>byC[c]).map(c=>{const L=byC[c].sort((a,b)=>(b.flag?1:0)-(a.flag?1:0)||b.A-a.A||a.k.name.localeCompare(b.k.name));
    return '<div class="cstrip"><span>'+esc(clsName(c))+'</span><small>'+L.length+'</small></div>'+regHead(ds)+L.map((r,i)=>'<div class="rgr'+(r.flag?' rgf':'')+'"><div class="rgn"><b>'+(i+1)+'. '+esc(r.k.name)+'</b>'+(r.flag?'<span class="cnt c3">Not coming regularly</span>':'')+(r.avg!==null?'<span class="cnt '+(r.avg<60?'c3':'c1')+'">'+r.avg+'%</span>':'')+'</div>'+
      regCells(ds,d=>{const x=get(d,r.k.id);const v=x&&x.p==='P'?'S':x&&x.p==='A'?'A':'U';return [v,v==='S'?'Present':v==='A'?'Absent':'Not marked',v==='S'?'✓':v==='A'?'✗':'']})+
      '<div class="smt2" style="margin-top:4px"><span class="tag t-P">Present '+r.P+'</span> <span class="tag t-A">Absent '+r.A+'</span> <span class="tag t-SB">Time '+(r.mins?fmtWait(r.mins):'0 min')+'</span> <span class="tag t-P">HW ✓ '+r.HD+'</span> <span class="tag t-A">HW ✗ '+r.HN+'</span></div>'+
      '<div class="smt2">'+(r.ts.length?r.ts.map(t=>{const pc=t.max?Math.round(t.mk/t.max*100):null;return '<span class="smk'+(pc!==null&&pc<60?' low':'')+'"><b>'+esc(String(t.mk))+'/'+esc(String(t.max))+'</b> '+esc(t.subj)+(t.les?' L-'+esc(t.les):'')+'</span>'}).join(' '):'<span class="muted">No test in this period</span>')+'</div></div>').join('')}).join(''):'<p class="muted empty">No student in Smart Study for these classes.</p>';
  $('smtList').innerHTML=h}
function smtText(){const cls=SMT_CLS().filter(c=>cpHas('smt',c));let t='*FIS Smart Study Session – '+fmtDL(S.date)+'*\n';let n=0;
  cls.forEach(c=>{const L=smtMembers(c).sort((a,b)=>a.k.name.localeCompare(b.k.name));if(!L.length)return;t+='\n*'+clsName(c)+'*\n';L.forEach((m,i)=>{n++;const d=smtDay(m.k.id)||{};const f=d.from||m.from,to=d.to||m.to;
    t+=(i+1)+'. '+m.k.name+' – '+(d.p==='P'?'Present':d.p==='A'?'Absent':'not marked')+(f&&to?' · '+smh12(f)+'–'+smh12(to):'')+(d.hw==='D'?' · HW done':d.hw==='N'?' · HW not done':'')+'\n'})});return t+'\n*Total: '+n+'*'}
/* ---------- shared: section chips under a class picker ---------- */
function secRowHtml(key,gl){const a=new Set(cpGet(key));const okC=c=>key==='smt'?SMT_CLS().includes(c):true;
  const gs=(gl||GRADES).filter(g=>CLASSES.some(c=>c.split(' - ')[0]===g&&a.has(c)));
  return gs.length?'<label class="f">Section</label>'+gs.map(g=>{const sc=CLASSES.filter(c=>c.split(' - ')[0]===g&&okC(c));const all=sc.length>1&&sc.every(c=>a.has(c));
    return '<div class="rpsrow">'+(sc.length>1?'<button class="rpsec rpall'+(all?' on':'')+'" data-secp="'+esc(key+'|'+g+' - *')+'">All '+esc(ORD[g]||g)+'</button>':'')+sc.map(c=>'<button class="rpsec'+(a.has(c)&&!all?' on':'')+'" data-secp="'+esc(key+'|'+c)+'">'+esc(shortCls(c))+'</button>').join('')+'</div>'}).join(''):'<p class="muted" style="margin:8px 0 0;font-size:12.5px">Tap a class above, then choose its section here.</p>'}
function secPick(key,c){const g=c.split(' - ')[0];const secs=CLASSES.filter(x=>x.split(' - ')[0]===g);const a=new Set(cpGet(key));
  if(c.endsWith(' - *')){secs.forEach(x=>a.add(x));cpSet(key,[...a]);return}
  if(secs.length>1&&secs.every(x=>a.has(x))){secs.forEach(x=>a.delete(x));a.add(c)}else if(a.has(c))a.delete(c);else a.add(c);cpSet(key,[...a])}
/* ---------- shared: past days of one collection, read once per session ---------- */
const HIST={};const HISTL={};
function histGet(coll,d){return d===S.date?(coll==='sb'?S.sb:coll==='ss'?S.ss:coll==='gate'?S.gate:coll==='veh'?S.veh:{}):HIST[coll+'|'+d]}
function histLoad(coll,ds){const need=ds.filter(d=>d!==S.date&&HIST[coll+'|'+d]===undefined);if(!need.length)return true;const key=coll+'|'+need.join(',');if(HISTL[key])return false;HISTL[key]=1;
  (async()=>{try{if(store.prefetch)await store.prefetch(need);await Promise.all(need.map(async d=>{HIST[coll+'|'+d]=await store.getCol('att/'+d+'/'+coll)}))}catch(e){need.forEach(d=>{if(HIST[coll+'|'+d]===undefined)HIST[coll+'|'+d]={}})}delete HISTL[key];render()})();return false}
function regDates(p){const out=[];const x=new Date(S.date+'T00:00');
  if(p==='M'){const y=new Date(x.getFullYear(),x.getMonth(),1);while(ymd(y)<=S.date){if(y.getDay()!==0||ymd(y)===S.date)out.push(ymd(y));y.setDate(y.getDate()+1)}return out}
  let g=0;while(out.length<(p==='W2'?12:6)&&g++<40){if(x.getDay()!==0||ymd(x)===S.date)out.unshift(ymd(x));x.setDate(x.getDate()-1)}return out}
function regPerBtns(lsKey,attr){const p=LS.get(lsKey,'W');return '<div class="rpord" style="margin:0 0 10px">'+[['W','This week'],['M','This month']].map(x=>'<button class="'+(p===x[0]?'on':'')+'" '+attr+'="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>'}
function regHead(ds){return '<div class="rgw"><span></span><div class="rg" style="grid-template-columns:repeat('+ds.length+',minmax(0,1fr))">'+ds.map(d=>'<i class="rgd">'+(+d.slice(8))+'</i>').join('')+'</div></div>'}
function regCells(ds,fn){return '<div class="rg" style="grid-template-columns:repeat('+ds.length+',minmax(0,1fr))">'+ds.map(d=>{const c=fn(d);return '<i class="rgc rg-'+c[0]+'" title="'+esc(fmtD(d)+' · '+c[1])+'">'+(c[2]||'')+'</i>'}).join('')+'</div>'}
const REGLEG=(a)=>'<div class="rgleg">'+a.map(x=>'<span><i class="rgc rg-'+x[0]+'"></i>'+x[1]+'</span>').join('')+'</div>';
/* Stay Back: month / week register per section */
function renderSbReg(){const el=$('sbRegCard');if(!el)return;const cls=cpGet('sb').filter(c=>CLASSES.includes(c));
  if(!cls.length||cls.length>6){el.innerHTML=catHead('Class view – who really stays','')+'<p class="muted empty">'+(cls.length?'Choose up to 6 sections to see the class view.':'Choose a class and its section above to see who stays back each day.')+'</p>';return}
  const p=LS.get('sbRegPer','W');const ds=regDates(p);const ok=histLoad('sb',ds);
  let h=catHead('Class view – who really stays',ds.length+' days')+regPerBtns('sbRegPer','data-sbper');
  if(!ok){el.innerHTML=h+'<div class="dsload"><div class="dsspin"></div>Reading '+ds.length+' school days…</div>';return}
  h+=REGLEG([['S','✓ Stayed'],['N','✗ Not staying'],['A','A Absent'],['D','? Doubt'],['U','Not marked'],['X','Class not marked']]);
  cls.forEach(c=>{const sg=seg(c);const dayDoc=d=>((histGet('sb',d)||{})[sg]);
    const val=(d,id)=>{const dd=dayDoc(d);if(!dd)return 'X';const v=(dd.kids||{})[id];return v===true?'S':v===false?'N':v==='A'?'A':v==='D'?'D':'U'};
    const ks=Object.values(KID).filter(k=>k.cls===c&&(S.sbReg[k.id]||ds.some(d=>{const v=val(d,k.id);return v!=='X'&&v!=='U'})));
    const marked=ds.filter(d=>dayDoc(d)).length;
    const rows=ks.map(k=>{const n={S:0,N:0,A:0,D:0,U:0,X:0};ds.forEach(d=>n[val(d,k.id)]++);const reg=!!S.sbReg[k.id];
      const flag=reg&&n.N>=2?['c3','Not staying '+n.N+' days']:(!reg&&n.S>=3?['c2','Stays often – not in regular list']:null);return {k,n,reg,flag}});
    rows.sort((a,b)=>(b.flag?1:0)-(a.flag?1:0)||b.n.N-a.n.N||a.k.name.localeCompare(b.k.name));
    const every=rows.filter(r=>r.n.S>0&&r.n.N===0&&r.n.U===0).length,miss=rows.filter(r=>r.n.N>0).length;
    h+='<div class="cstrip"><span>'+esc(clsName(c))+'</span><small>'+rows.length+'</small></div><div class="sbcount"><span class="tag t-SB">Stayed every marked day '+every+'</span><span class="tag t-U">Missed some days '+miss+'</span><span class="tag t-LATE">Class marked '+marked+' of '+ds.length+' days</span></div>'+
      (rows.length?regHead(ds)+rows.map((r,i)=>'<div class="rgr'+(r.flag?' rgf':'')+'"><div class="rgn"><b>'+(i+1)+'. '+esc(r.k.name)+'</b><small>'+dots([r.reg?'Regular':'Today only / extra','Stayed '+r.n.S,r.n.N?'Not '+r.n.N:'',r.n.A?'Absent '+r.n.A:'',r.n.D?'Doubt '+r.n.D:''])+'</small>'+(r.flag?'<span class="cnt '+r.flag[0]+'">'+esc(r.flag[1])+'</span>':'')+'</div>'+regCells(ds,d=>{const v=val(d,r.k.id);return [v,{S:'Stayed',N:'Not staying',A:'Absent',D:'Doubt',U:'Not marked',X:'Class not marked'}[v],{S:'✓',N:'✗',A:'A',D:'?'}[v]||'']})+'</div>').join(''):'<p class="muted empty">No stay back child in this section for these days.</p>')});
  el.innerHTML=h}
/* Route Plan: the chosen day – absent / not marked (safety) and notes from this app */
function rpWeek(){const x=new Date(S.date+'T00:00');const dw=(x.getDay()+6)%7;x.setDate(x.getDate()-dw);const out=[];for(let i=0;i<7;i++){out.push(ymd(x));x.setDate(x.getDate()+1)}return out}
function rpDaysHtml(){const w=rpWeek();const DN=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];const t=todayStr();
  return '<div class="rpdays"><button class="rpwk" data-rpwk="-7" aria-label="Previous week">‹</button>'+w.map((d,i)=>'<button class="rpday'+(d===S.date?' on':'')+(d===t?' td':'')+'" data-rpday="'+d+'">'+(+d.slice(8))+'<small>'+DN[i]+'</small></button>').join('')+'<button class="rpwk" data-rpwk="7" aria-label="Next week">›</button></div>'}
function rpNotMarkedOk(k){const vd=S.veh[k.v]||{};if(vd.submitted)return true;if(new Date(S.date+'T00:00').getDay()===0)return false;
  if(!VEH.some(v=>(S.veh[v.k]||{}).submitted))return false;/* no sheet at all that day = holiday or not started */const t=todayStr();return S.date<t||(S.date===t&&nowHM()>='08:30')}
function rpDayInfo(cls){const chk=[],notes=[];
  Object.values(KID).filter(k=>cls.includes(k.cls)).sort((a,b)=>CLASSES.indexOf(a.cls)-CLASSES.indexOf(b.cls)||a.name.localeCompare(b.name)).forEach(k=>{
    const st=kidStatus(k.id);const g=S.gate[k.id]||{};const vd=k.walk?{}:(S.veh[k.v]||{});const veh=k.walk?modeOf(k):VBY[k.v].l;const who=x=>x?' by '+byShort(x):'';
    if(st.IN==='A'){chk.push({k,t:'A',d:g.in&&g.in.type==='ABS'?'Absent · marked at gate (FO)'+(g.in.time?' at '+g.in.time:'')+who(g.by):'Absent · marked in '+veh+' sheet'+(vd.time?' at '+vd.time:'')+who(vd.by),veh})}
    else if(!k.walk&&st.IN==='U'&&rpNotMarkedOk(k)){chk.push({k,t:'U',d:'Not marked · no entry in '+veh+' sheet and none at gate',veh})}
    const away=k.walk?null:exAway(k.id);if(away)notes.push({k,t:'V',d:'Going in '+away+' today (usually '+veh+')'});
    const it=g.in&&g.in.type,ot=g.out&&g.out.type;
    if(it==='PD')notes.push({k,t:'P',d:'Dropped by parent'+(g.in.time?' at '+g.in.time:'')});
    if(it==='LATE')notes.push({k,t:'L',d:'Late arrival'+(g.in.time?' at '+g.in.time:'')});
    if(ot==='EARLY')notes.push({k,t:'E',d:'Left early'+(g.out.time?' at '+g.out.time:'')+who(g.by)});
    if(ot==='GOWALK')notes.push({k,t:'P',d:'Parent pick-up (bus child)'+(g.out.time?' at '+g.out.time:'')});
    if(ot==='HOME'&&!k.walk)notes.push({k,t:'P',d:'Went home'+(g.out.time?' at '+g.out.time:'')});
    const sv=sbDay(k.id);
    if(sv==='D')notes.push({k,t:'S',d:'Stay back doubt – confirm with parent'});
    else if(S.sbReg[k.id]&&sv===false)notes.push({k,t:'S',d:'Regular stay back – NOT staying today'});
    else if(!S.sbReg[k.id]&&st.IN!=='A'&&sbOf(k.id))notes.push({k,t:'S',d:'Staying back today only'});
    if(g.rem)notes.push({k,t:'R',d:'Front Office remark: '+g.rem})});
  return {chk,notes}}
const RPIC={A:['✕','#fcebeb','#a32d2d'],U:['!','#faeeda','#854f0b'],V:['⇄','#eeedfe','#3c3489'],P:['P','#e1f5ee','#085041'],L:['L','#faeeda','#633806'],E:['↗','#faece7','#993c1d'],S:['SB','#efefef','#444'],R:['💬','#e6f1fb','#0c447c']};
function rpInfoRow(x){const c=RPIC[x.t]||RPIC.R;return '<div class="rpnt"><span class="rpic" style="background:'+c[1]+';color:'+c[2]+'">'+c[0]+'</span><div class="rpn"><b>'+esc(x.k.name)+' <i class="rpcl">'+esc(shortCls(x.k.cls))+'</i></b><small>'+esc(x.d)+'</small></div>'+(x.veh?'<span class="rpv rpv-'+rpCat(x.k).toLowerCase()+'">'+esc(x.veh)+'</span>':'')+'</div>'}
const HA_ACTS=[["Clubs", ["Dramatics Club", "Environment Club", "Farming Club", "Literary Club"]], ["Dance", ["Dance (Classical)", "Dance (Western)"]], ["Fitness", ["Karate", "Taekwondo", "Wushu", "Yoga"]], ["Foreign Language", ["French", "German"]], ["Music", ["Guitar", "Harmonium", "Keyboard", "Tabla", "Ukulele"]], ["Skill Courses", ["Abacus", "Acting", "Agriculture", "Culinary Skill", "Photography", "Pottery", "Textile Designing", "Vedic Maths"]], ["Sports", ["Archery", "Basketball", "Cricket", "Lawn Tennis", "Shooting", "Skating", "Table Tennis"]]];
const HA_P="q623cj:C0031243,13qr3lu:Z0011215,hn253g:Z0100253,srdppe:A0111212,ks5ssu:A0130232,1v8sdr0:Z0110455,1wodry5:C0111412,y22z0j:C0031251,br33ny:C0100446,1jowzyy:Z0120251,1u6cvph:Z0100405,1u2w9fn:C0131405,kj74pp:Z0111202,1crbbpv:Z1001165,nae4yl:A1130412,1veup4c:Z1120245,1aw2w8f:Z2120442,4um4m9:C2130211,1e4fjwd:Z2110211,8m66q0:C2110244,1a3i0s:A2030151,1mhis2t:Z2131443,11sq31c:A2110312,erjvl0:J3030201,40pal1:A3011405,agldlr:C3111312,1e0jlzo:C3101313,1fbjk55:Z3110155,1slvjvg:A3130105,1bvesl1:J3110212,iocuej:J3110104,f1ftl1:C3130455,r6bg4b:Z3111432,1rotiaz:C3130201,oav2h4:C3130231,419ral:A0100215,1fj1mmj:A0030103,ibd8wl:C0111204,i903ft:J0100403,yhl5rt:A0110204,jgblv0:C0101145,1fbvdff:Z0100413,1uu4wnk:Z0030205,1do57rv:C0111331,16ap6gw:C0110404,1euajn3:J0101455,yqtfqt:A0130243,4np5xl:A0100454,boyzm3:Z0101304,1oqknig:C1101205,1u6of6c:J1100205,1r67s8r:A1010404,1qrr42h:Z1110465,a7t0kl:A1100354,as05so:Z1030110,hqufq8:C1110402,1hhy9pk:J1130342,1lw7he2:C1130142,1s867n1:C1121104,1jupmvp:A2130105,19l2u1z:A2100202,1x9z8sx:C2131141,vs0hqy:J2110244,qe78dd:C2100405,zdzp48:Z3000165,1q0e2d:C3101441,of0m2x:Z3131404,xt6472:J3031255,p7fot6:Z3111252,5492ib:C3110405,1e1qfm9:A3011256,4uu09w:A0100455,1ukoim9:Z0130412,122vu0w:Z0101435,1vgvgsw:Z0111205,1ce8wrh:C0011455,1xrxel4:J0030103,17l0sec:Z0110452,zrlzas:J0120155,1k7gjut:C0110256,1r09vpv:Z0031451,1810faj:C0011455,9x254y:Z0101455,9xgyl0:J0131404,1nnh0gq:C0130211,5qnz9o:A0111255,1umq53i:A0130454,2nsi6p:Z0100111,1l127jc:J1131405,u9mik6:A1031205,1roewtx:C1131135,1h1hes9:A1131136,cczfob:A1010455,1dyc7f6:Z1130403,1xwivzm:J1101331,1eap3uq:C1100400,1l1ns21:J1131202,8nk96p:Z2120465,x31jmj:Z2030105,oh4rgb:J2130435,i9485z:Z2100451,nkfdv5:J3100355,a7yj9v:A3111235,18omv7t:A3101205,1deared:A3101205,fvkqsh:C-110135,spamzi:J0030254,i9effj:A0120432,b61vpq:J0110403,1raa0uw:Z0100413,4bj7hv:J0100101,1wql47t:C0121302,l5x2vt:A0131205,xh0lyj:C0110255,a2xgsf:A0100255,nkjrsr:J0001356,5unj8w:C0111455,1yi1j5y:C0110240,1k66v4c:C0110115,rx4f2b:C0100402,1g64vrj:C0131436,1ieq4t1:J0020236,1hflbca:J0131200,jj3tnt:Z1030206,1vajdz4:A1110202,vvsq35:Z1001455,v7scpg:Z1111333,1epm5gw:A1111212,lgtfg9:A1130131,yey3j6:J2001355,badcei:C2120152,1l6bt9u:Z2110235,k3w83d:A2110422,17myds8:A2110202,12ztz18:A2121406,1kejulw:C3130202,re4x6x:A3010455,y00htk:Z3131213,1f89q79:J3110453,74kb98:A3130201,196yj3t:J3110426,4cd4ps:A3020251,1ecdq53:A0110251,p8beqj:A0020114,rb67fh:Z0111455,1awsph2:Z0110206,a3lgqo:Z0100232,1e13h58:J0130201,og2wsx:C0110202,pr1yl3:Z0120215,d8f1g:J0020265,1u325dq:A0130404,1grhtlv:Z0131410,e8b7p2:C0101451,1gzqm0r:A0120214,1q6n4sm:A1110442,11myjdw:A1100251,bkcudt:J1121355,1tjad1a:Z1001435,1ret219:-1130412,1wrm41p:Z1000215,jjxyl0:Z1101451,1utztmk:Z2120163,z2o05u:Z2130113,5d1zos:C2110215,95unqf:A3100215,l6k33l:J3110402,sh5hq2:J3131404,sii9yk:C3111432,111yf38:Z3131401,1grehjs:J3030155,1scu4hp:Z3101224,1vq832w:J3130405,481lo2:J3000405,1c18ls3:Z3000235,j3lxy8:A3100435,q1xpel:Z3030405,19977l6:Z0130432,1d7bzio:C0131465,s9kbeb:Z0110251,13u8633:A0130155,1i8l0c3:Z0100453,17tzvai:Z0101143,14b9xxu:Z0110202,1rju0r4:Z0101202,1mptwao:A0130205,1pvts5t:A0111255,12rl59o:Z0110451,1skyxma:A0111455,11wcq82:Z1100122,1hsmzkt:Z1100213,18a9ahs:J1101254,h0lyb2:J1101202,xjqlny:J1111302,5pspzl:C1101201,rwam15:Z1101252,1an689b:Z1111135,1fm5am:A1121444,k07b21:A2111151,161nki2:J2100224,1054j21:J2130451,1ow5s3s:J2131305,1raq0sx:Z2101224,spkkpj:J2101252,1h1ijfd:Z2010405,1h5r78d:A2121252,1861sby:A3100255,wk8nsk:C3110102,vmt0j7:C3121414,1mtt7o6:C3130105,dgjzl7:Z3121403,gk2lcg:A3110212,1258sph:J-131206,6g16y0:C-100231,92p1s0:Z0110353,ow3n3r:Z0130254,13k6347:Z0100202,ppzbbq:Z0120450,x87xq3:C0130202,1dimux1:C0100403,16fbhz:J0100230,pe0581:Z0130230,7k42hn:C0011251,1c9542z:A0130253,dkeasn:C0030131,rr9g8t:J0120255,113srjd:Z0110205,b3hyv2:C0111236,179rpts:J1120441,2ctsaz:A1131242,58y9s6:A1121202,1nh5d7y:A1121255,17cj6c9:A1120442,am6w5e:Z2130152,54n291:C2120451,1fw76y0:Z2120404,1xfse71:J2131101,w3w64m:A2130250,1nmkw14:C2130413,3ugaxc:Z2130202,1otnzoj:C2001401,1osa4n4:C2100232,181cykk:Z3101405,13er7i4:A3001251,zy5460:Z3101144,ikv6g:C3111224,12wheti:A3130231,urbvv0:J3110452,1m97q43:J-120442,iyivl:A0000114,1uyinmy:J0131251,11nztgs:A0100213,1n406m6:J0101412,1gbdvo2:C0010465,ai66ls:J0031216,13pmvhu:J0130450,18uuk9a:Z0100462,jldm6i:J0030414,1fiuhr3:J1110252,1xi1x3b:A1121155,t19thq:J1010115,puwbg1:C1131205,1mp3834:C1100261,b9rstp:C2101242,1bddjc7:C2110231,1lp5wrh:Z2120404,14dlcqp:A2131135,135ph00:Z2130235,1v0ouan:J2130162,wek38r:Z2130432,12d41cb:Z2101452,a8idau:J2110222,1xesbis:C2130260,tve218:Z3110202,lenc50:C3030112,1h1oim3:C3110252,fp49lt:Z3111466,zt8oi1:J3010206,gttft2:A3110232,1fugcmn:J3111434,emmnr3:Z3130146,1x0dafm:C3110404,h0y5rn:A-130205,1c5ou7y:J0100155,86fm8o:J0100401,112ymw1:A0100434,kaidry:Z0110202,12zbyll:J0100232,2uj8gh:A0110202,yagvaj:J0010205,v8jl73:Z0110202,ly3wq1:A0110232,13jzg0m:A0011435,a7lppl:A0101236,4hc71h:C0100412,1mddytf:C0130466,4ngdb3:C0131165,waoks6:A0100212,1enhm9u:C0111350,1lw0hb7:J0011235,1l5s7qr:J0100402,kctk02:C1111453,1cbk7p4:Z1100401,ficvxa:A1001230,ydyfst:J1110262,112lqz6:A1101434,1hxreta:C1100455,mz95o1:C2130232,im23tf:J2100305,jatrzi:C2111342,vazmbk:A2101342,9ps1j5:C2131111,1dz5504:Z3100403,1vkqedv:J3130204,10matcq:Z3120405,ibn013:A3100231,1ct7qhw:C3130256,1g1673f:J3110401,ol6r4e:C0130236,nlxoc6:J0110232,1x65dh:C0110001,1cblvu5:J0030200,dgfct3:J0101032,4v69mr:Z0031253,jdw4po:J0110232,4f6wxw:C0131051,lru6t6:Z0100235,d2lqgs:A0030231,ujindq:A0130101,12x4d7u:Z0120226,1l4wkz0:Z0130153,fzrnwd:Z0130331,1hzb8nf:Z0130005,6x6cr7:C0111253,1ae25vz:Z0000023,yu69vm:Z0001051,arlhgq:C0131242,12zfwnt:Z0131110,1gf4a4j:C0130033,jk5q6h:Z1100135,1bckucl:J1130303,9qjjyp:C1110022,7wll59:J2101236,cw0bfg:C2130252,1e10caq:Z2130253,1nhe9r1:Z2110303,1xpqomg:C2111242,1fxhc4:C3031021,16evpi8:C3031066,3pb55r:C3100052,qp027n:J3110232,1stzv6c:A-131233,efcgfl:J0130016,1e2yleb:Z0100133,1cqa6dq:C0111201,mek81f:A0100203,1dr00g4:Z0120053,i2b2go:C0130354,1offi4j:A0000133,18pw905:J0131242,1fu0uwf:Z0111001,1rpim5q:C0101263,bd41ry:J0030053,zlvm6u:Z0111012,o8486d:C0131255,1k36cwq:A1111244,1ja6g16:A1130230,91x7ww:A1121140,l3f88f:Z1130011,1wrsczz:C1001236,2iby4o:A2100166,1xnqfxw:A2120303,145pokx:A2121136,ioe84w:J2120352,uoyuj2:J2111055,msb5k8:C2111001,9oj2ep:J2031263,k2tfku:A2101202,k5canp:Z2101252,18kkegc:C3130235,d7fgvt:A3131001,1ocb4t1:C3131236,u11v9b:J3100203,1be44tk:Z3120055,19xyjf5:C3100010,1q3lcfy:A3100102,4hn0gz:C3120040,1nydsm3:J0101241,19ag1fc:C0100221,6jruem:J0110005,4ir0tn:C0110045,k8c54r:Z0031062,iwwpl3:J0010230,arq04u:Z0130202,1qffljh:Z0100010,erbalp:J0130265,wsmt2f:Z0110251,er3bz6:C0130255,hyqefz:A0010003,yxqfxs:A0100203,1k64ujg:Z0110264,s3f28p:C0101241,3zmwvp:J0110251,10xilod:C0130254,1r1k6e9:J1130215,lce9yt:J1011034,ngi1ra:J1111053,1mb24hm:C2110302,1etjjy9:A2000065,1a7z187:A2100002,4axczi:Z2110254,xpguz1:C2100002,69ek28:Z2130032,zw0hov:C2000230,1uvqo7s:Z2001265,1gu8l9i:J2110052,25qqs3:C3120340,sf4xph:J3101005,1ukphrx:Z3130111,udplm3:J3131102,3xlot:J3130332,68dk8f:A3130105,vo37rf:A-110352,1nh5gkx:Z0111035,1ocgv0d:A0110034,16zk86i:Z0130263,riokkb:Z0000254,3qjak2:C0030265,o5wn9q:Z0110216,do9ewa:J0130034,ub9dow:A0100030,1ffw6n2:Z0100116,ve1czb:C0130063,1jxe42t:J0131032,yupli3:Z0001251,1fvmptp:A0130333,gclqfw:J1130255,17u7e:Z1110043,16sammi:Z1130255,133nkmj:Z2130065,haeadr:Z2131133,82fjwo:A2031231,1dlficp:C2130033,aen0tl:Z2030130,ft8oxm:Z2120242,vtxabu:C2031231,115zfv2:J2110032,1qvy7mj:J2030255,1djqxa8:Z2110032,1ldbxxe:A2110332,cuxjy:Z3100004,18rlwst:C3000160,jhov7h:Z3131006,1jo3tar:J3030056,4yxdix:C3111352,gc11yo:C3111242,uppqo9:A3110355,ps60gp:J3110230,dgt38o:C0110313,kzxjhq:A0000032,w03lbm:C0100065,1yjk8wk:C0111352,cgv4p1:J0100031,y4lyx4:A0130055,uka1yz:J0120352,1agc5vn:C0120042,9potys:J0031333,1emcvcp:A0030053,13n1vte:Z0120036,x2jevr:J0100352,1wdq3ss:Z1110055,1p2juvb:J1130130,12ivtbm:C1100011,9tt2kr:J1130131,t8o50h:C1121336,myk90b:Z2130041,1ti4mmr:J2130253,18v8k98:C2101140,6tiiat:A2100232,7wsfp5:C2130204,13vvjsc:A2131336,ddk7ci:C2100064,1vm96t5:Z2101032,vbw8wm:C2110036,1ey20n0:J2110341,3tif0w:J2100035,x6bgmo:J3121051,z6ia50:J3120246,1bzsevg:C3031231,vzgkv2:Z3121051,eofqt9:J3001263,1na0ucw:C3101054,16gde80:Z3110252,10uc52f:J0030034,1henh73:A0110100,13lqa98:C0000003,1kp84bg:J0110014,1v55qgi:Z0000005,1kyujoz:C0120065,1vqf9rq:J0100054,1ohovhg:A0130214,38qtjm:Z0121231,1o7bcpg:A0100346,uzo9v6:J0130042,174htq9:Z0130206,q9v16n:J0100214,1nxezdc:Z0101161,1dfuzy9:C0111055,1g7xqyu:C0000213,152jssn:J1111052,b8016p:Z1111032,1rxlawx:C1000254,1xd8vn1:C1121032,1e3pbjz:J1131226,1ud6ykc:C1031050,1k6cuoh:Z1120032,1d8gmqz:C2030235,rnehny:Z2000254,1re4kze:A2111352,11wcaq9:A2120355,1p4927r:A2110050,14iv129:A2130055,vjvpok:Z2110241,afc67b:J2110132,v5ofn:C2130151,1yyvuyt:C3011015,ks4lnf:A3130263,1rfw95x:A3130033,1129lfe:Z0-10233,1323vr0:Z0130-30,yqhd35:C0-00311,22nxyp:A0130-73,11h1pkd:J0-31032,atvtpq:Z0131-30,1xwj1rp:Z0030-35,1kckq79:Z0-31166,3b2lzk:Z0-31363,1f6axo4:A0030-63,1xk12ij:C0-00335,13so2sc:C0-21013,1l8hv0q:J0-10255,r7uoix:J0-20072,1qz4q6a:A0-30134,1qeoadk:A0-21314,11zeglo:C0130-35,lmrwk3:A0131-31,12y0ij4:J0-10331,1nr4w64:A0-11234,1y6hr73:C1-10370,115qhj6:C1-10011,ja5fkf:C1-31246,1sx6whg:Z2-01033,9dmozt:C2-00034,1rt65p5:J2-10345,1se28gv:C2-30031,1jzucia:J2-21226,3rd7zs:A2-20352,66055d:J3131-71,zx0nxn:A3-30342,rk2n6t:C3-21241,m8k3ix:C3-31051,1g3nlo9:A--01072,7b3mxo:Z0-10353,1i6yf19:Z0-01163,1sdlw5a:J0-10072,2c1ozg:C0-20342,1pnco73:C0-01063,n4wyyc:J0-10042,1jzb3ht:J0101-74,c78prv:J1-00032,1k37ge7:Z1-10052,hn249s:Z1-30253,1illqzy:C1-31054,uauuqg:Z1-00164,kqifmo:C1-10072,omq5m0:J1-11074,112ibt5:Z1-10052,8sy9jp:C1-10172,qgzl05:Z1100-35,1k0im24:A2-11011,25d8pr:J2100-14,1q6ae7h:A2-11152,1wypr5p:A2-00033,1ab9g5w:J2-30274,12xl76m:Z2-01274,1wt5lfk:C2-01031,1kj26vf:Z2-21033,19sodb0:Z3-00234,gos99h:C3-01233,vi4y5:A3-11071,v3qdy7:A3-01052,maqby2:Z3-01066,1dnvg4y:Z3-00244,12uxxlj:C3100-52,s0vev0:C-110-35,1nq3aok:Z0030-53,slky1b:J0-21012,1fmzgjp:J0-01012,8xnn9z:J0-11032,ou9ltt:Z0-00311,1sk1zjg:C0131-72,1tv2jd1:C0-30041,bjdmgj:Z0-20032,j9uhmj:A0-11112,1dlooy:A0-01035,xkv1fw:J1-21042,1aswpo2:C1-11053,iosxef:C1131-76,1njqrzd:J1100-54,1281fey:A1-11212,1vxtl46:A1110-55,u7zdm:A1-11234,1kil8o7:J1-00254,1driqdc:J2-10035,jjrkhn:J2-30072,kdp1vu:J2-11242,kkntkw:A2-10112,1apiiu2:Z2100-50,i0zyzr:A2031-66,z98r44:A2-11242,prisxy:A3-00231,12mmk3q:A3-21033,11v71ql:Z3130-30,j3hza8:C3-11043,1yyl0i7:Z3-11236,10zx2in:Z3-01132,1vnz131:A3-00052,1fyeecj:C0-31150,1ygbwlf:C0120-32,1qdlb9s:J0-00043,15uhcwi:C0-10031,1g37ul:Z0-10042,1dr3a5y:J0011-54,uj1odr:Z0-20032,fzmjyr:J0-10332,wwz34w:Z0-01036,fgz8lv:C0121-32,27xuj3:J0031-23,jlb6d3:J0-10231,y8fhl5:C0-10245,1m9pmku:C1-21234,cjp8bn:C1-00243,1svfqwo:A1130-36,1mz6r4z:J1030-53,1vu2pzv:C1100-51,t6klz7:A1-21342,3svz3y:A1-21351,gqyzpu:Z2-20035,yjtu1o:Z2-30054,1r0rws6:J3131-36,24bo5:A3-01354,1v9zhnu:J3100-35,1qthx1h:J3-30371,1mpxrde:J3131-36,1epcys7:A3-31254,1hjrekd:Z--20041,1b9vdxu:A--20024,12lhohm:C0-20012,1r11qdk:A0-20312,1ndx0tu:J0-20312,hum59q:Z0-20311,1k2ai14:J0101-60,1fdh4lc:A0000-66,1w6qlxk:Z0-31063,1mcmdtl:A0-00271,16xy8c1:C0-31032,1bmqdol:Z0-20312,1tbsu8v:Z0-20244,1jgaf7j:A0031-36,1nsta2f:Z1-11012,1suzv0h:A1-31033,pkbf7o:J1100-30,1pkhzcu:C1-11016,190s6cm:Z1100-66,3eqlbv:J2-20312,1rsin7i:A2-31333,135wtdb:Z2-20333,o9u58g:A2-21341,19xwwca:J2-31336,4972x4:C2-20352,1vpiio9:C2011-24,1ww3f95:A2101-11,1at4by4:C3-31033,vfzl19:Z3-01053,8enn59:C3100-56,pjb9uj:J3-00032,1lqmuio:A3-00272,yhuliz:A3-31353,1ripxas:A--21074,a47kze:A0-10272,vfykfo:J0-10052,1pyxmuq:J0111-30,17nom10:J0131-64,1v9280r:Z0-11053,rw0woy:J0030-53,1tu3thu:J0130-45,1pl6xv:C0-11144,5xfzrf:Z0-21073,1r3qiij:Z0-20072,1i4xbw9:A0-21012,1vtx6kt:Z0-30051,ktqc0g:C1-31036,186yfxg:Z1-11252,e6hf1o:C2-20052,qvsitd:C2130-75,7dkkx7:C3100-65,19lk2nj:C3-01073,a4xgkh:A3130-50,1kq68b2:J3130-33,epujmt:Z3-10232,xcq5fj:C3100-75,1wov50t:J3131-66,19hbw5d:C-111-65,1kks4vh:J-111-41,opx8h1:Z-130-50,xeix8q:Z--21052,tzyyhl:C--20252,wzfqqj:C--20312,1i3oisu:C0-11044,ehpw5i:J0110-11,1fvyl4i:C0-31213,1p2buir:Z0-31053,sqq3ux:A0031-13,13nloop:J0-31163,phhkjs:Z0101-15,bgrzkv:J0131-53,jllddo:J0-20271,x0u6gb:Z0-30066,zb7krp:J1110-20,1ntj6r0:C1-00246,iuzh5k:J1-01023,13ah560:Z1-21271,tmkbt2:J2-00233,1hh3ba0:C2-21251,1v8f6rn:Z2-31035,1lrp7q9:A3-20071,1ocr5p3:A3-30266,7u7p6k:Z3-10053,lvdmi8:Z3-20371,swyld9:Z3131-33,1aai2ta:Z3100-53,1hldz2i:C3-00232,173d4sd:A3-30342,1b1f5xr:C--00144,zyduh6:C0-01136,133kq8f:C0-30236,94oqa5:C0-10045,18k8dq9:Z0-01232,odvgww:J0-30133,jpg2cc:A0-30234,40vwep:Z0-00234,1uwgw3v:A0-10046,7vtfpr:A0-01253,1uwnxn5:A1100-36,uvrobj:Z1-10072,j7hhx1:C1-01132,4ie8h7:J1-01234,16dddr:C1-00034,1auldjr:A1-30254,15713er:A1-11052,1oql6go:Z1-30135,1tg8m77:Z1-00144,1c8fapm:J1-01036,1hq13tw:Z2-01144,135boh8:C2-00273,163kebe:C2010-33,1l43qto:C2-30135,1hasggp:Z3-01232,lrkw1u:J3-01234,po91if:J3-01132,1g6s1wj:J0-10342,19t6loj:C0111-31,1krqw1q:A0-20244,1k2lnjx:C0-11242,1raz70e:A0-30132,85slxc:C0-00231,19ee6io:J0101-64,xpr7aa:Z0130-64,1swd43e:J0-20032,1gliqof:Z1-10242,1de6mn0:J1-00132,1uj07k9:Z1031-46,vx2f6d:C1-10232,j73u6r:Z2-01251,o03t6k:J2-30051,1qnftfl:J2031-53,gxn0ka:J3030-34,yuzydj:C3-10272,15a0y3k:Z3130-54,1b54ks7:J3-10233,1gre549:C3131-34,1ggqpmp:A3130-11,139hria:J-130-73,1hbog7m:C-130-66,1pu6yn5:Z--11054,1ezwwyn:Z--10273,bjd96c:J--30072,9fdv5b:A0-00246,wdfs9f:J0-10334,1pi0m61:Z0-30213,1cfha5k:J0131-64,13o05ng:C0-11274,1r6w53g:A0-31136,14rekee:J0-01112,mawqf5:C0030-66,j31uey:C0130-73,qwia6u:A0-30065,1cyatql:Z0110-36,1jiomx5:Z1-21331,shaqtk:J1-31272,e830mj:A1-30032,d6fmsl:Z1-30136,1invk8u:Z1-30251,1luvjh2:Z2-31323,t18er1:Z2-00252,1do0k3s:C3-11032,qt859j:C3000-71,kjpywz:A3-30072,1e1ui92:Z3030-60,xy1uj1:Z3-30063,pzconf:A3-11056,f8rjzv:C3-11032,65agh2:C3-21161,1jli649:J3000-71,11s1f0z:C3130-54,ykj237:Z3-30232,vehnnt:A3-20234,c3plgp:J3-10065,1dcz6or:J3-10336,1x4mvit:Z-130-34,nxki3e:C--31160,632061:A0-00151,1dwcj7k:J0-01332,1sggfix:C0120-33,qcjppk:C0-00013,lxzeeb:A0-10043,rmzh52:J0-00231,evtjj2:A0-31351,w4yamy:J0-30343,1izwlkm:Z1-20072,1xv5ij1:J1030-50,sjxy2k:A1-11211,kb3qt9:Z1-01142,16z3rsq:J1-30032,1udttc6:A1-11034,rpmjcz:A2-30044,16d786q:Z2-20141,1hfx2p6:A2131-33,svp3i3:J2131-45,1bpnlpt:A2101-34,q73tfc:A2-30032,1vcjb9p:Z2-21131,enobn3:Z2-30244,hxhpb4:A2-11032,1mpjq3p:J2-30246,1jizh4a:C2-01032,ajkany:C3-10256,q87qfz:C3010-76,ddrz5p:C3130-31,vkpwcu:C3-30053,6yydez:A3-00014,ibdft6:C3-01276,ntlu00:A3100-64,9u4hds:Z3-30274,1mfwvhz:C--10272,1gak1hg:J--21141,1pa3u66:C0-20012,1nx6rb5:A0-11341,9y5lf0:Z0-10052,1ggiu2n:A0-11352,164v9mb:J0-11332,1j9fe7j:J0-20332,17qdldp:A0-10351,ifut13:J0-10042,1rj1ta0:C1-10351,3c6mc9:J1-20312,jobk4v:A1-10033,11xgl3w:A1-20032,1bcfgln:A2-20032,2gm6ui:J2-20252,1939mhj:A2-10341,cplrks:J2-20042,gfwa2a:Z0-11043,r3cjjn:A0-31113,1814wb5:C0-10341,a94d0h:A0-11254,1fv6azq:Z0130-30,2u0q8v:Z0-30214,1hnze1k:C0110-13,29uqnc:A0110-11,wxl76h:J0-31234,rq8bc0:C0-30013,1g0ottd:J1-00253,j45l7w:C1-10212,1m0qsxh:J1-20076,1ypv91j:C1-00141,ap73u9:J1-30274,1dgxqte:A2-10072,1tmf16e:J2-10074,37tlsl:A2-10141,1n5smbp:Z2-10171,5mtnr6:Z3-30042,db5tcd:J3-10053,1u3aup:A3-10214,1kerap:Z3-11342,kh49xb:A-130-31,py3fdv:J--00251,17851cj:J--11011,cyfc7h:J--10270,tjljde:A--20272,n31llz:J0-30223,o2rekq:Z0-20053,1etxa0p:J0-30036,141aln2:C0-11042,1yt3qhy:C0100-41,1k33jzq:A0-00036,13i43os:A0-30136,9iot0:C0130-36,mt2gur:C0131-64,1u4z1tr:A1-30036,b98xvf:C2-00024,wuwt7o:Z2-10020,q40x6a:J2-10341,1s4trmq:A2-10043,ctetgq:Z3-10343,1m76cu9:A-030-46,ycxq4s:J--11023";
const HA_N="byl8uv:1~C0031243,ro8rns:1~Z0011215,3k0j72:1~Z0100253,k2gei0:1~A0111212,14sv8n8:1~A0130232,1pfodwe:1~Z0110455,1ibqxw5:1~C0111412,4vqszr:1~C0031251,oni0xw:1~C0100446,1mn45q8:1~Z0120251,8i4dzx:1~Z0100405,akw953:1~C0131405,1ywdgxh:1~Z0111202,171p67r:1~Z1001165,1syz0fp:1~A1130412,typlla:1~Z1120245,1wtri6b:1~Z2120442,1alf9nt:1~C2130211,zat6qd:1~Z2110211,1xm0wje:1~C2110244,vgt7em:1~A2030151,1qzipz1:1~Z2131443,1vidu:1~A2110312,2nqbd2:1~J3030201,1921gy5:1~A3011405,1ih6cpf:1~C3111312,1mnrumu:1~C3101313,mmodgh:1~Z3110155,1nmbjxa:1~A3130105,1rj9699:1~J3110212,zxps0f:1~J3110104,12h5lul:1~C3130455,1kirj6n:1~Z3111432,psg7j:1~C3130201,18xwxru:1~C3130231,1emnzq:1~A0100215,rkm390:1~A0030103,gpu7oe:1~C0111204,1opotc2:1~J0100403,12tiek2:1~A0110204,6ouhkt:1~C0101145,pvl2dg:1~Z0100413,1fhm53l:1~Z0030205,1qxdm78:1~C0111331,2p78kh:1~C0110404,1q538nc:1~J0101455,1xw0cxq:1~A0130243,c5g8rm:1~A0100454,1l7y86s:1~Z0101304,178mydl:1~C1101205,yggshx:1~J1100205,mkids4:1~A1010404,r836ky:1~Z1110465,fd6nda:1~A1100354,1p2vny1:1~Z1030110,1ttosw1:1~C1110402,1q48lyh:1~J1130342,1t9muyz:1~C1130142,4mcenq:1~C1121104,seqhlq:1~A2130105,ynib6o:1~A2100202,1vah3ze:1~C2131141,zpyjsr:1~J2110244,13dg7iy:1~C2100405,2v4g6h:1~Z3000165,17dmpmm:1~C3101441,arp97m:1~Z3131404,1ws0vkf:1~J3031255,35eez:1~Z3111252,18u2ljw:1~C3110405,13pbhgq:1~A3011256,1v3ick0:1~A0100455,n2itr3:1~Z0130412,1nuy54s:1~Z0101435,3vdmr0:1~Z0111205,e5nrnv:1~C0011455,1u7dhp0:1~J0030103,rgv7xs:1~Z0110452,of82rk:1~J0120155,tcoz2r:1~C0110256,13mfvtt:1~Z0031451,1bgjm9l:1~C0011455,19e4hb2:1~Z0101455,1nay6n4:1~J0131404,18g0w1i:1~C0130211,exgvmg:1~A0111255,1sp2d0a:1~A0130454,64c7in:1~Z0100111,154hzus:1~J1131405,bff0de:1~A1031205,zcm0wz:1~C1131135,22kbdj:1~A1131136,tpmebt:1~A1010455,1569n7y:1~Z1130403,g46c6m:1~J1101331,imp1em:1~C1100400,19y0bzb:1~J1131202,1caovrz:1~Z2120465,903e6h:1~Z2030105,1hq07e1:1~J2130435,gvbz2t:1~Z2100451,1uo47ov:1~J3100355,mjew81:1~A3111235,yx1147:1~A3101205,1uaz4bn:1~A3101205,llxvun:1~C-110135,12w5x2d:2~J0030254,wfp5fa:2~A0120432,13qrj79:2~J0110403,swvtfr:2~Z0100413,3va88q:2~J0100101,1elt5jk:2~C0121302,1bktu8:2~A0131205,90arle:2~C0110255,uiqkwm:2~A0100255,nt8tsy:2~J0001356,1qdpyfz:2~C0111455,3hjk0d:2~C0110240,1y97swb:2~C0110115,n6b6lm:2~C0100402,ntkdhi:2~C0131436,14flcs:2~J0020236,ycca5d:2~J0131200,e51kow:2~Z1030206,149c1e7:2~A1110202,99ykso:2~Z1001455,14nj4tv:2~Z1111333,4ob5i7:2~A1111212,1spopps:2~A1130131,mfw1i1:2~J2001355,5xp0sh:2~C2120152,xsjd8p:2~Z2110235,da9pdc:2~A2110422,vppnyv:2~A2110202,1fyg73v:2~A2121406,1vr2lxv:2~C3130202,1ewnj1c:2~A3010455,q9ki3r:2~Z3131213,1a7ztsc:2~J3110453,x2mct7:2~A3130201,1kectbk:2~J3110426,sw5yy7:2~A3020251,jq0cf5:2~A0110251,1ay9gr9:2~A0020114,s0aqxv:2~Z0111455,1qkiukq:2~Z0110206,1x2cank:2~Z0100232,1jym0a4:2~J0130201,195nidj:2~C0110202,x5z7dt:2~Z0120215,1mqd404:2~J0020265,4uwisy:2~A0130404,19i6bj1:2~Z0131410,1mv6o3u:2~C0101451,16er48l:2~A0120214,28nvcq:2~A1110442,1i8fo5g:2~A1100251,1om93lz:2~J1121355,ft19iq:2~Z1001435,1w3ewn7:2~Z1000215,kydllg:2~Z1101451,bwi2rg:2~Z2120163,3fwk0m:2~Z2130113,gwqr4c:2~C2110215,14qccb5:2~A3100215,1oa3pif:2~J3110402,1gj3932:2~J3131404,6q5n7w:2~C3111432,1ljw2pw:2~Z3131401,17q3b2g:2~J3030155,1etkb5v:2~Z3101224,1oqhwnc:2~J3130405,tuwc1i:2~J3000405,1k56eil:2~Z3000235,oo91xs:2~A3100435,1nnpa8z:2~Z3030405,dbaadf:2~Z0130432,ze7c9p:2~C0131465,1mnr9xs:2~Z0110251,21odto:2~A0130155,1r00w5s:2~Z0100453,1xglt6r:2~Z0101143,1w4msbv:2~Z0110202,2cd1y5:2~Z0101202,a719yl:2~A0130205,1rrvgky:2~A0111255,pvc9ux:2~Z0110451,88gwwb:2~A0111455,19gnp4r:2~Z1100122,1rkrsku:2~Z1100213,fdebbh:2~J1101254,l63oyf:2~J1101202,s3s2c7:2~J1111302,n07xte:2~C1101201,n3s8ga:2~Z1101252,qkycfw:2~Z1111135,1cohkhj:2~A1121444,lay5cq:2~A2111151,lpvkkj:2~J2100224,2s8gka:2~J2130451,1m7n9ed:2~J2131305,qyudiq:2~Z2101224,13499r8:2~J2101252,ja2qt6:2~Z2010405,5m1lta:2~A2121252,eehbo7:2~A3100255,162ocz5:2~C3110102,1gxl87k:2~C3121414,1jp8jxb:2~C3130105,1233xe0:2~Z3121403,mb2lzx:2~A3110212,17hggx2:2~J-131206,1e9e4ad:2~C-100231,qaar50:3~Z0110353,z1cntd:3~Z0130254,k1dzep:3~Z0100202,677596:3~Z0120450,194mmh1:3~C0130202,3z1uhj:3~C0100403,vstox:3~J0100230,1aqs2b:3~Z0130230,4pds2t:3~C0011251,mllxat:3~A0130253,c16p9d:3~C0030131,169arv3:3~J0120255,rlo7or:3~Z0110205,czeasi:3~C0111236,72sskk:3~J1120441,1saa8s5:3~A1131242,18ac4iy:3~A1121202,rcvhu:3~A1121255,1cbcv3v:3~A1120442,dy509i:3~Z2130152,1q48xiv:3~C2120451,jvccek:3~Z2120404,1noz2en:3~J2131101,1xbi76y:3~A2130250,1j5vr0s:3~C2130413,10jto0k:3~Z2130202,290i3x:3~C2001401,1wza3ac:3~C2100232,14uuj6g:3~Z3101405,y7yi40:3~A3001251,nai7z0:3~Z3101144,1siqel8:3~C3111224,1mbizsa:3~A3130231,jzf6o:3~J3110452,1bra6vx:3~J-120442,q0h87w:3~A0000114,1ynq2y9:3~J0131251,1qh3j93:3~A0100213,1wbu8l:3~J0101412,1rfbyt5:3~C0010465,f1cii3:3~J0031216,10svpzt:3~J0130450,l0wxtx:3~Z0100462,1623tch:3~J0030414,1loybmu:3~J1110252,13y130u:3~A1121155,qp0v5x:3~J1010115,15o8yf0:3~C1131205,xvn5d7:3~C1100261,1chyp60:3~C2101242,a9p01a:3~C2110231,1t1wzug:3~Z2120404,1b0k4to:3~A2131135,13u4j2j:3~Z2130235,1trbfqe:3~J2130162,n95jhe:3~Z2130432,qvq9j6:3~Z2101452,1id2ob1:3~J2110222,9264n3:3~C2130260,geaoev:3~Z3110202,62pylb:3~C3030112,meihsi:3~C3110252,14rjcng:3~Z3111466,v5mv9w:3~J3010206,12g84v1:3~A3110232,1ryrfx2:3~J3111434,1ps63ie:3~Z3130146,9babnd:3~C3110404,1tn8ucq:3~A-130205,qi2jq4:3~J0100155,o0saxu:3~J0100401,c5ug05:3~A0100434,1gju0ws:3~Z0110202,18pr7rh:3~J0100232,1ancthx:3~A0110202,a0oc6r:3~J0010205,1ljcy7b:3~Z0110202,op5yml:3~A0110232,1dxlyus:3~A0011435,4mqvt9:3~A0101236,1eskmt5:3~C0100412,mh8trf:3~C0130466,scs107:3~C0131165,59ewb8:3~A0100212,1wrbgwg:3~C0111350,1573irv:3~J0011235,okset7:3~J0100402,n2lr68:3~C1111453,v3w8aq:3~Z1100401,yr07p8:3~A1001230,1dtlmep:3~J1110262,121e0u8:3~A1101434,ua1zmk:3~C1100455,165n35h:3~C2130232,1xz08ij:3~J2100305,1po8wj0:3~C2111342,l01g0a:3~A2101342,il9q3p:3~C2131111,fhi2y6:3~Z3100403,18pktcr:3~J3130204,1kccve0:3~Z3120405,raoe7:3~A3100231,nu1zoe:3~C3130256,1ktlfn:4~C0130236,1v295uz:4~J0110232,1x7p40u:4~C0110001,sto2c6:4~J0030200,1dqtprg:4~J0101032,1ahw8a8:4~Z0031253,1vihlv1:4~J0110232,1mqdhit:4~C0131051,57ijp3:4~Z0100235,ezc4st:4~A0030231,1g41shf:4~A0130101,1sdzzd3:4~Z0120226,rfne8t:4~Z0130153,pqd93a:4~Z0130331,4udtug:4~Z0130005,18lcmow:4~C0111253,ie4vvo:4~Z0000023,w3riov:4~Z0001051,1hfs6iv:4~C0131242,1qkneve:4~Z0131110,y3u7lc:4~C0130033,1mh2nq2:4~Z1100135,88v4mm:4~J1130303,johxs2:4~C1110022,1hlwl9y:4~J2101236,1tb49v1:4~C2130252,158inbz:4~Z2130253,1omm7l2:4~Z2110303,yx3sr5:4~C2111242,1igv4fp:4~C3031021,jk3hl5:4~C3031066,nwxuz8:4~C3100052,38awzk:4~J3110232,1rm99np:4~A-131233,12dbetd:4~J0130016,1lkqzuj:4~Z0100133,1id6m7c:4~C0111201,1j4l0pn:4~A0100203,m25qti:4~Z0120053,stx6g2:4~C0130354,1hnlci3:4~A0000133,178lpt9:4~J0131242,qyfg7z:4~Z0111001,t1t2rs:4~C0101263,1jwq75k:4~J0030053,5bl1o0:4~Z0111012,1ubfgpp:4~C0131255,13avni4:4~A1111244,1yuuii4:4~A1130230,1exw2my:4~A1121140,124602n:4~Z1130011,1y4r873:4~C1001236,129zspe:4~A2100166,19xf7me:4~A2120303,3lqrep:4~A2121136,1p2v73u:4~J2120352,1qkg1pk:4~J2111055,suoicy:4~C2111001,1xtxloh:4~J2031263,1o36zq0:4~A2101202,3blo3x:4~Z2101252,dhzh7y:4~C3130235,y1hh0p:4~A3131001,1qsjcdp:4~C3131236,1n1t3m7:4~J3100203,v5sjua:4~Z3120055,kfz1lt:4~C3100010,1qf7bso:4~A3100102,10jmo4r:4~C3120040,gzux3m:4~J0101241,1xe8ws3:4~C0100221,9xwfqp:4~J0110005,1wp0zk2:4~C0110045,149md0y:4~Z0031062,14sx4t2:4~J0010230,16rkqi9:4~Z0130202,7zd63g:4~Z0100010,fm5wak:4~J0130265,18chbna:4~Z0110251,170azil:4~C0130255,13oklam:4~A0010003,1mp6bt7:4~A0100203,1ewcsgv:4~Z0110264,1g3l60w:4~C0101241,1les6p0:4~J0110251,1foupt8:4~C0130254,1alksmg:4~J1130215,1cedn1g:4~J1011034,1a9r44p:4~J1111053,1ldlvhh:4~C2110302,xbl0i0:4~A2000065,15l25k6:4~A2100002,1w7l3j5:4~Z2110254,17hmf4s:4~C2100002,nw2dd7:4~Z2130032,k1na8u:4~C2000230,1spa383:4~Z2001265,9hf0q1:4~J2110052,12vybai:4~C3120340,j10vjo:4~J3101005,14q2aek:4~Z3130111,1ufh002:4~J3131102,1tp0zx8:4~J3130332,ii65ha:4~A3130105,q9vvm:4~A-110352,1ehgqv9:5~Z0111035,rqn4a1:5~A0110034,m24hjw:5~Z0130263,1bhau9f:5~Z0000254,1kdjflw:5~C0030265,1b7fsrc:5~Z0110216,uasm8s:5~J0130034,1q5xed2:5~A0100030,imuedk:5~Z0100116,rv0s1j:5~C0130063,uvzpxt:5~J0131032,b0dvoz:5~Z0001251,dr0dux:5~A0130333,1ed52ru:5~J1130255,1xk9a58:5~Z1110043,1rdhvgc:5~Z1130255,hstizn:5~Z2130065,g9yxan:5~Z2131133,jcqlam:5~A2031231,ciaaql:5~C2130033,1a0kecd:5~Z2030130,h5jgjw:5~Z2120242,4cm398:5~C2031231,uo3fh4:5~J2110032,cacvxv:5~J2030255,3o77q:5~Z2110032,unf46s:5~A2110332,pt3vk8:5~Z3100004,u8eqs9:5~C3000160,qs2uh:5~Z3131006,1dn037v:5~J3030056,5p34wd:5~C3111352,99t9cm:5~C3111242,1mw1qil:5~A3110355,1ly5ynh:5~J3110230,9gy2z9:5~C0110313,sqnjhv:5~A0000032,qxvb5r:5~C0100065,xsk9zt:5~C0111352,nbls7u:5~J0100031,1390et1:5~A0130055,2l7yfs:5~J0120352,hiajk:5~C0120042,sju795:5~J0031333,7opza:5~A0030053,1vh57fj:5~Z0120036,8e8fq4:5~J0100352,7ydsu9:5~Z1110055,ihg358:5~J1130130,lp2lrz:5~C1100011,7icjyg:5~J1130131,1gc0uwe:5~C1121336,1j720qg:5~Z2130041,ocjsnk:5~J2130253,1fpc1ip:5~C2101140,1czh4ca:5~A2100232,1y1vr9i:5~C2130204,13jdl01:5~A2131336,1mogbzz:5~C2100064,1x99kzq:5~Z2101032,6fpnh7:5~C2110036,10vr60x:5~J2110341,zf8eil:5~J2100035,1ssyjfh:5~J3121051,10z8ee1:5~J3120246,11rv08h:5~C3031231,1d0279f:5~Z3121051,17qxpua:5~J3001263,1prcw7x:5~C3101054,11tqafh:5~Z3110252,16w2fmh:5~J0030034,yiovcx:5~A0110100,u96bvo:5~C0000003,7n019w:5~J0110014,i3zo4a:5~Z0000005,11mj50t:5~C0120065,xuphti:5~J0100054,ic79j0:5~A0130214,1m7xu4a:5~Z0121231,14vm2ks:5~A0100346,zi7j16:5~J0130042,1skg08j:5~Z0130206,lfkw29:5~J0100214,1x2iv5s:5~Z0101161,vussj7:5~C0111055,h6b1ra:5~C0000213,6k27ll:5~J1111052,1ydchrn:5~Z1111032,1sfwewj:5~C1000254,1dtz3vr:5~C1121032,nchhzl:5~J1131226,tuikr8:5~C1031050,1w7atlv:5~Z1120032,o3entx:5~C2030235,y8ou8e:5~Z2000254,pkq1xe:5~A2111352,1hcmc0z:5~A2120355,19l4k95:5~A2110050,rxkuxf:5~A2130055,1avvm8s:5~Z2110241,g9ukex:5~J2110132,109f3ot:5~C2130151,17yqfwf:5~C3011015,16vsc1h:5~A3130263,140lylb:5~A3130033,1jifepp:6~Z0-10233,1x4epfr:6~Z0130-30,2fbe2s:6~C0-00311,bxm3is:6~A0130-73,z47gzs:6~J0-31032,7tqoa1:6~Z0131-30,1e4z4cw:6~Z0030-35,1krew68:6~Z0-31166,lubeqb:6~Z0-31363,10ef267:6~A0030-63,1le37jq:6~C0-00335,6wsxyf:6~C0-21013,1n68d4d:6~J0-10255,1o25uwc:6~J0-20072,b1p5b9:6~A0-30134,cifduz:6~A0-21314,1i0wuev:6~C0130-35,n7z7se:6~A0131-31,8d4hub:6~J0-10331,kry5gn:6~A0-11234,g324pe:6~C1-10370,1c41krp:6~C1-10011,x0j2wi:6~C1-31246,ordepr:6~Z2-01033,e69kss:6~C2-00034,a3yjgc:6~J2-10345,g22tsy:6~C2-30031,1tyv251:6~J2-21226,1e1fvsr:6~A2-20352,14rw3sk:6~J3131-71,1dwdvwm:6~A3-30342,1pnynfk:6~C3-21241,1my8fwc:6~C3-31051,1jgp6l8:6~A--01072,1py2rhs:6~Z0-10353,1g3ovrj:6~Z0-01163,1ged75y:6~J0-10072,15zjnkg:6~C0-20342,18ibvpx:6~C0-01063,zyfr2g:6~J0-10042,15nrmwr:6~J0101-74,9gdqa1:6~J1-00032,de7cwl:6~Z1-10052,3r4dq4:6~Z1-30253,1ne6386:6~C1-31054,1l7loxg:6~Z1-00164,putmv0:6~C1-10072,1nk5hd0:6~J1-11074,y1odxv:6~Z1-10052,32olwn:6~C1-10172,1e6ynxj:6~Z1100-35,kuw1sw:6~A2-11011,a0w6r9:6~J2100-14,1i93oqn:6~A2-11152,17ih5rj:6~A2-00033,drqeeg:6~J2-30274,1wlpzmu:6~Z2-01274,s731cs:6~C2-01031,qmqb7d:6~Z2-21033,k414c0:6~Z3-00234,fpdqtz:6~C3-01233,1k1lt7j:6~A3-11071,175pugl:6~A3-01052,1ewvy22:6~Z3-01066,1cp7kde:6~Z3-00244,jv8txp:6~C3100-52,o1z8i8:6~C-110-35,1vcvlrx:6~Z0030-53,nhlma8:6~J0-21012,5bn2w2:6~J0-01012,8arbzs:6~J0-11032,1ly2kd2:6~Z0-00311,d4oob9:6~C0131-72,filvfm:6~C0-30041,1x9fu4c:6~Z0-20032,1wfjpb8:6~A0-11112,1q16bjb:6~A0-01035,19zbbp1:6~J1-21042,1139qrb:6~C1-11053,d9gt14:6~C1131-76,7x4ovy:6~J1100-54,1l5a0lr:6~A1-11212,ohhgyr:6~A1110-55,yr5fqg:6~J1-00254,1h6iqdd:6~J2-10035,ygvns4:6~J2-30072,b4fea7:6~J2-11242,kt9b41:6~A2-10112,1sazk73:6~Z2100-50,cjs6y0:6~A2031-66,wk8hl9:6~A2-11242,981z43:6~A3-00231,launr7:6~A3-21033,27bpka:6~Z3130-30,1kd2sip:6~C3-11043,sqok28:6~Z3-11236,13pg1cw:6~Z3-01132,1f4mvay:6~A3-00052,ll97y9:7~C0-31150,106ljtt:7~C0120-32,a07gq0:7~J0-00043,ni3tde:7~C0-10031,1nwplpf:7~Z0-10042,bc33im:7~J0011-54,1hbclpx:7~Z0-20032,173duoh:7~J0-10332,1pvtk9k:7~Z0-01036,hu5tch:7~C0121-32,1rcwwet:7~J0031-23,1vm2fnh:7~J0-10231,1p30xtj:7~C0-10245,tvvko6:7~C1-21234,c3aam9:7~C1-00243,hhmwpc:7~A1130-36,1hauvgh:7~J1030-53,xgw8s9:7~C1100-51,1kfixwh:7~A1-21342,1q5nx86:7~A1-21351,6q0b76:7~Z2-20035,1mjjk1o:7~Z2-30054,9e40em:7~J3131-36,my4xi3:7~A3-01354,1wnmnl6:7~J3100-35,89eyzv:7~J3-30371,1g8f1o2:7~J3131-36,1cqigyl:7~A3-31254,1la589v:7~Z--20041,1m8t702:7~A--20024,krrmml:7~C0-20012,uvsfov:7~A0-20312,1ftdrut:7~J0-20312,rnatq1:7~Z0-20311,b8fomn:7~J0101-60,1t89rgn:7~A0000-66,dm2wtr:7~Z0-31063,lrrvg8:7~A0-00271,oqr5e8:7~C0-31032,ue3t3g:7~Z0-20312,1pont3m:7~Z0-20244,1m8zy7m:7~A0031-36,1uvfb0q:7~Z1-11012,1staark:7~A1-31033,o0uxpf:7~J1100-30,1pe1rjd:7~C1-11016,603lht:7~Z1100-66,1ql4qna:7~J2-20312,17rf7c9:7~A2-31333,1hrugoy:7~Z2-20333,gqmksn:7~A2-21341,d6fh71:7~J2-31336,n20zan:7~C2-20352,htqs88:7~C2011-24,v6oznc:7~A2101-11,1hkg57:7~C3-31033,1ticqys:7~Z3-01053,1kxb9qs:7~C3100-56,joxq86:7~J3-00032,lzsfrb:7~A3-00272,4y4y5i:7~A3-31353,1rxz6z7:7~A--21074,ied2no:7~A0-10272,orgj7w:7~J0111-30,1e79hey:7~J0131-64,3ekecv:7~Z0-11053,jl07y4:7~J0030-53,h9fy0c:7~J0130-45,h498xj:7~C0-11144,1ebron3:7~Z0-21073,13su7rj:7~Z0-20072,l0iac1:7~A0-21012,112n1cd:7~Z0-30051,i2m3wu:7~C1-31036,luoxl6:7~Z1-11252,2ljp82:7~C2-20052,dofat5:7~C2130-75,hvfulb:7~C3100-65,1v8o74r:7~C3-01073,13p2fdl:7~A3130-50,5topuo:7~J3130-33,myumcl:7~Z3-10232,1awtavf:7~C3100-75,1x4enh:7~J3131-66,1c201mh:7~C-111-65,q6pnl9:7~J-111-41,lry15x:7~Z-130-50,1r8vt7o:7~Z--21052,9merjl:7~C--20252,gd823z:7~C--20312,yr0btz:8~C0-11044,z4dlf3:8~J0110-11,11p3jh7:8~C0-31213,tshw1w:8~Z0-31053,xizh2:8~A0031-13,18p7a06:8~J0-31163,qq2eth:8~Z0101-15,h1q5j4:8~J0131-53,lcl9op:8~J0-20271,wtlwe4:8~Z0-30066,1sdpqiq:8~J1110-20,1rv3p3t:8~C1-00246,10l3s39:8~J1-01023,wun7vp:8~Z1-21271,x5sjcf:8~J2-00233,1kzh31x:8~C2-21251,1cuelz8:8~Z2-31035,xhg0pq:8~A3-20071,id48rs:8~A3-30266,oq2cqx:8~Z3-10053,wyixq5:8~Z3-20371,1789gii:8~Z3131-33,p1cuxj:8~Z3100-53,6ewp9f:8~C3-00232,ufufnu:8~A3-30342,bvondc:8~C--00144,sfczew:8~C0-01136,50725n:8~C0-30236,zerlch:8~C0-10045,ki19fp:8~Z0-01232,1q0ojba:8~J0-30133,z1kjrm:8~A0-30234,1usiv79:8~Z0-00234,1yhmm47:8~A0-10046,1nwm9wr:8~A0-01253,16s0oxh:8~A1100-36,v66yxn:8~Z1-10072,q91895:8~C1-01132,1g3zl1z:8~J1-01234,1x2n3i3:8~C1-00034,7ly5fn:8~A1-30254,113vk0v:8~A1-11052,1k7n632:8~Z1-30135,9dadqw:8~J1-01036,1jbrg6i:8~Z2-01144,14qndoi:8~C2-00273,1883tzs:8~C2010-33,csejmq:8~C2-30135,17fa631:8~Z3-01232,1gjg6cw:8~J3-01234,jiyk4z:8~J3-01132,kirtcm:8~J0-10342,j5v7na:8~C0111-31,1fp91it:8~A0-20244,164k2i0:8~C0-11242,1b87pth:8~A0-30132,t7uf9r:8~C0-00231,33i5an:8~J0101-64,t7uojt:8~Z0130-64,nsw8r5:8~J0-20032,1agenm:8~Z1-10242,67uayz:8~J1-00132,8j7vms:8~Z1031-46,6olkfk:8~C1-10232,f05x46:8~Z2-01251,z5tsa3:8~J2-30051,18pmih8:8~J2031-53,1q6uzqp:8~J3030-34,q1nk4a:8~C3-10272,kdcd7z:8~Z3130-54,12180x6:8~J3-10233,1hdtjes:8~C3131-34,uazerw:8~A3130-11,1lt6syx:8~J-130-73,cf2kex:8~C-130-66,cnagfg:8~Z--11054,zyrqci:8~Z--10273,x5qs43:8~J--30072,1611pi3:9~A0-00246,1sm5frz:9~J0-10334,2big21:9~Z0-30213,1h8mdxe:9~J0131-64,4lljly:9~C0-11274,jk29qu:9~A0-31136,2flsas:9~J0-01112,108jsdd:9~C0030-66,t0xetk:9~C0130-73,1hiyh84:9~A0-30065,1b0y271:9~Z0110-36,12fg1h5:9~Z1-21331,pu12jm:9~J1-31272,19tgmav:9~A1-30032,1vp5hnp:9~Z1-30136,j704vg:9~Z1-30251,15klkz8:9~Z2-31323,jc7yxu:9~C3-11032,26oytf:9~C3000-71,1qp14bz:9~A3-30072,1x5unc4:9~Z3030-60,1836h99:9~Z3-30063,ql5nt3:9~A3-11056,h4u6dz:9~C3-11032,4kka78:9~C3-21161,zop2tl:9~J3000-71,1vluw0v:9~C3130-54,15uw7fj:9~Z3-30232,mv0qrd:9~A3-20234,1blr0bd:9~J3-10065,nbbwc7:9~J3-10336,14o5mnp:9~Z-130-34,13dj7ag:9~C--31160,vyrn56:9~A0-00151,18y3tvt:9~J0-01332,748f56:9~C0120-33,1xmpjup:9~C0-00013,1wvr2ok:9~A0-10043,1v5dadb:9~J0-00231,wtln2f:9~A0-31351,1fr2grn:9~J0-30343,agzfji:9~J1030-50,1f67x05:9~A1-11211,irouwu:9~Z1-01142,1ryfksj:9~J1-30032,s3r81r:9~A1-11034,om6r8:9~A2-30044,1qsju3v:9~Z2-20141,xx124z:9~A2131-33,twah98:9~J2131-45,16wzxbm:9~A2101-34,gd0a41:9~A2-30032,an4432:9~Z2-21131,1lou4ps:9~Z2-30244,130ixbd:9~A2-11032,iz0z06:9~J2-30246,1103vrn:9~C2-01032,1vo38n:9~C3-10256,1bpw7jk:9~C3010-76,x17mm6:9~C3130-31,k6dsuv:9~C3-30053,qxl9t8:9~A3-00014,8wmwhf:9~C3-01276,zlxpbd:9~A3100-64,1yjo1mx:9~Z3-30274,kltyrc:9~C--10272,5ajotp:9~J--21141,171p1h6:10~C0-20012,1eydhh1:10~A0-11341,7i7smg:10~Z0-10052,19msxiz:10~A0-11352,itha2v:10~J0-11332,1ot7r9n:10~J0-20332,odjxeh:10~A0-10351,1srlgqr:10~J0-10042,emjtcs:10~C1-10351,16bkqmj:10~A1-10033,1y9txbs:10~A1-20032,1y49bhq:10~J2-20252,1pk4nxf:10~A2-10341,akse7s:10~J2-20042,17newd7:10~Z0-11043,177kb76:10~A0-31113,13e38sc:10~C0-10341,sq70vg:10~A0-11254,1lpdduv:10~Z0130-30,1vg1tqe:10~Z0-30214,14aelb9:10~C0110-13,5n6jh1:10~A0110-11,1git32s:10~J0-31234,1p17zy5:10~C0-30013,199eal8:10~J1-00253,z7bh1t:10~C1-10212,l14ggo:10~J1-20076,7xtev2:10~C1-00141,qcqwkc:10~J1-30274,fkbvrf:10~A2-10072,1ng99xz:10~J2-10074,1sww7aw:10~A2-10141,1qlea14:10~Z2-10171,vbm22z:10~Z3-30042,1ymlw00:10~J3-10053,g38o2k:10~A3-10214,10xvkyk:10~Z3-11342,942aw6:10~A-130-31,12ez79e:10~J--00251,13n3txu:10~J--11011,1hke03k:10~J--10270,k4cgxn:10~A--20272,12e88dq:11~J0-30223,wq5neb:11~Z0-20053,23e0rc:11~J0-30036,130lmfj:11~C0-11042,emu7rr:11~C0100-41,icpg1z:11~A0-00036,1a5enot:11~A0-30136,1nmtz1h:11~C0130-36,m4axuq:11~C0131-64,1nv7zna:11~A1-30036,1x407yt:11~Z2-10020,1fibrm3:11~J2-10341,85vqaj:11~A2-10043,aq0a8j:11~Z3-10343,6nsxhs:11~A-030-46,jxh8lp:11~J--11023";
/* ===== HOUSES & ACTIVITIES (28 Dec 2026) – from the 2026-27 house lists and the Studybase activity report (Classes 1-11).
   No names here: each child is matched by a hash of name + section (or of a school-wide unique name). ===== */
const HA_HOUSES=[['A','Amber','#f2a93b','#412402'],['C','Coral','#f0997b','#4a1b0c'],['J','Jade','#1d9e75','#fff'],['Z','Zircon','#378add','#fff']];
const HA_HL=Object.fromEntries(HA_HOUSES.map(h=>[h[0],h]));
let HA_MAP=null;
function haMaps(){if(HA_MAP)return HA_MAP;const p={},n={};HA_P.split(',').forEach(x=>{const i=x.indexOf(':');p[x.slice(0,i)]=x.slice(i+1)});HA_N.split(',').forEach(x=>{const i=x.indexOf(':');n[x.slice(0,i)]=x.slice(i+1)});return HA_MAP={p,n}}
const haNm=s=>String(s||'').toLowerCase().replace(/[^a-z]/g,'');
const HA_LANE={sports:'Sports',fitness:'Fitness',music:'Music',dance:'Dance',lang:'Foreign Language',skill:'Skill Courses',clubs:'Clubs'};
const HA_ALIAS={'Classical Dance':'Dance (Classical)','Western Dance':'Dance (Western)','Culinary Skills':'Culinary Skill'};
const HA_HN={Amber:'A',Coral:'C',Jade:'J',Zircon:'Z'};
let HALV={ts:-1,m:null};
function haLive(){const d=S.ssList.ccenr;if(!d||!Array.isArray(d.kids))return null;if(HALV.ts===d.ts)return HALV.m;const m={};const acts=d.acts||{};
  d.kids.forEach(r=>{if(!Array.isArray(r))return;const a=HA_ACTS.map(()=>'');String(r[3]||'').split('.').filter(Boolean).forEach(code=>{const x=acts[code];if(!x)return;const cat=HA_LANE[x[1]];const ci=HA_ACTS.findIndex(c=>c[0]===cat);if(ci<0)return;const nm=HA_ALIAS[x[0]]||x[0];a[ci]=nm;if(!HA_ACTS[ci][1].includes(nm))HA_ACTS[ci][1].push(nm)});
    m[rpNorm(r[0])+'|'+rpSecN(r[1])]={h:HA_HN[r[2]]||'',a}});
  HALV={ts:d.ts,m};return m}
function haOf(k){const lv=haLive();if(lv){const x=lv[rpNorm(k.name)+'|'+rpSecN(shortCls(k.cls))];if(x)return x}const m=haMaps();const nm=haNm(k.name);const sec=String(shortCls(k.cls)).toLowerCase().replace(/[^a-z0-9]/g,'');let v=m.p[fnvH(nm+'|'+sec)];if(!v){const g=m.n[fnvH(nm)];const gr=(sec.match(/^\d+/)||[''])[0];if(g&&gr&&g.split('~')[0]===gr)v=g.split('~')[1]}if(!v)return null;  /* name-only match only inside the same class (e.g. a section change) */
  return {h:v[0]==='-'?'':v[0],a:HA_ACTS.map((c,i)=>{const ch=v[i+1];return ch==='-'||ch===undefined?'':c[1][parseInt(ch,36)]})}}
const HA_ICON={'Clubs':'🎭','Dance':'💃','Fitness':'🥋','Foreign Language':'🌍','Music':'🎵','Skill Courses':'🛠','Sports':'🏅'};
function haKids(){const picked=cpGet('ha').filter(c=>CLASSES.includes(c));const ks=Object.values(KID).filter(k=>!picked.length||picked.includes(k.cls));return {picked,ks}}
function haSecOrder(a,b){return CLASSES.indexOf(a.k.cls)-CLASSES.indexOf(b.k.cls)||a.k.name.localeCompare(b.k.name)}
function renderHA(){
  const tab=LS.get('haTab','H');
  $('haTabs').innerHTML=[['H','🏠 Houses'],['A','🎯 Activities'],['C','🎭 Clubs']].map(x=>'<button class="'+(tab===x[0]?'on':'')+'" data-hatab="'+x[0]+'">'+x[1]+'</button>').join('');
  {const ae=document.activeElement;if(!(ae&&$('haCp').contains(ae)&&ae.classList.contains('cpq')))$('haCp').innerHTML=cpHtml('ha');$('haSec').innerHTML=secRowHtml('ha');}
  const {picked,ks}=haKids();const rows=ks.map(k=>({k,d:haOf(k)}));const school=!picked.length;
  const missing=rows.filter(r=>!r.d&&/^\d/.test(shortCls(r.k.cls)));
  let h='';
  const multi=school||picked.length>1;
  const chip=r=>'<span class="hachip">'+(r.d.h?'<i style="background:'+HA_HL[r.d.h][2]+'"></i>':'')+esc(r.k.name)+'</span>';
  const bySec=(L,showCnt)=>multi?CLASSES.filter(c=>L.some(r=>r.k.cls===c)).map(c=>{const S2=L.filter(r=>r.k.cls===c);return '<div class="hasec">'+esc(clsName(c))+' · '+S2.length+'</div><div class="hachips">'+S2.map(chip).join('')+'</div>'}).join(''):'<div class="hachips">'+L.map(chip).join('')+'</div>';
  const selOf=(k)=>String(LS.get(k,'')||'').split('~').filter(Boolean);
  if(tab==='H'){
    const fs=selOf('haHouse').filter(h=>HA_HL[h]);const cnt={};HA_HOUSES.forEach(x=>cnt[x[0]]=rows.filter(r=>r.d&&r.d.h===x[0]).length);
    $('haCat').innerHTML='<div class="hahc">'+HA_HOUSES.map(x=>'<button class="hah'+(fs.includes(x[0])?' on':'')+(fs.length&&!fs.includes(x[0])?' off':'')+'" data-hahouse="'+x[0]+'" style="--hc:'+x[2]+';--ht:'+x[3]+'"><b>'+cnt[x[0]]+'</b>'+x[1]+'</button>').join('')+'</div><p class="muted hahint">'+(fs.length?'Showing '+fs.map(h=>HA_HL[h][1]).join(', ')+' · tap a house again to remove it':'Showing all 4 houses · tap one or more houses to see only those')+'</p>';
    if(school){
      const secs=CLASSES.filter(c=>rows.some(r=>r.k.cls===c&&r.d));
      h+='<div class="card hawide"><details class="hatbl"><summary>'+catHead('Whole school – children per house, section-wise','')+'</summary><div class="crwrap"><table class="crt hat"><tr><th class="crnm">Section</th>'+HA_HOUSES.map(x=>'<th><i style="background:'+x[2]+'"></i>'+x[1]+'</th>').join('')+'<th>Total</th></tr>'+
        secs.map(c=>{const L=rows.filter(r=>r.k.cls===c&&r.d);return '<tr><td class="crnm"><b>'+esc(shortCls(c))+'</b></td>'+HA_HOUSES.map(x=>{const n=L.filter(r=>r.d.h===x[0]).length;return '<td style="background:color-mix(in srgb,'+x[2]+' 35%,#fff)">'+n+'</td>'}).join('')+'<td class="crz" style="color:#344054!important">'+L.length+'</td></tr>'}).join('')+
        '<tr class="crtot"><td class="crnm"><b>School</b></td>'+HA_HOUSES.map(x=>'<td style="background:'+x[2]+';color:'+x[3]+'">'+cnt[x[0]]+'</td>').join('')+'<td>'+rows.filter(r=>r.d&&r.d.h).length+'</td></tr></table></div></details></div>';
    }
    HA_HOUSES.filter(x=>!fs.length||fs.includes(x[0])).forEach(x=>{const L=rows.filter(r=>r.d&&r.d.h===x[0]).sort(haSecOrder);
      h+='<div class="card"><div class="hahd" style="background:'+x[2]+';color:'+x[3]+'"><span>'+x[1]+' House</span><b>'+L.length+'</b></div>'+
        (!L.length?'<p class="muted empty">No child in '+x[1]+' for this choice.</p>':multi?bySec(L):L.map((r,i)=>'<div class="hanm"><span class="no">'+(i+1)+'</span>'+esc(r.k.name)+'</div>').join(''))+'</div>'});
    const noH=rows.filter(r=>r.d&&!r.d.h);
    if(noH.length&&!fs.length)h+='<div class="card hawide">'+catHead('No house given',noH.length)+noH.map(r=>'<div class="hanm">'+esc(r.k.name)+' <i class="rpcl">'+esc(shortCls(r.k.cls))+'</i></div>').join('')+'</div>';
  } else {
    const isClub=tab==='C';const cats=HA_ACTS.map((c,i)=>[c,i]).filter(x=>isClub?x[0][0]==='Clubs':x[0][0]!=='Clubs');
    const clubIdx=HA_ACTS.findIndex(c=>c[0]==='Clubs');
    let csel=isClub?[]:selOf('haCatSel').filter(c=>cats.some(x=>x[0][0]===c));
    const clubs=isClub?selOf('haClub').filter(c=>HA_ACTS[clubIdx][1].includes(c)):[];
    $('haCat').innerHTML=isClub?'<div class="hacats hawrap"><button class="'+(!clubs.length?'on':'')+'" data-haclub="">⭐ All clubs</button>'+HA_ACTS[clubIdx][1].map(a=>'<button class="'+(clubs.includes(a)?'on':'')+'" data-haclub="'+esc(a)+'">'+esc(a)+'</button>').join('')+'</div>':
      '<div class="hacats hawrap"><button class="'+(!csel.length?'on':'')+'" data-hacat="ALL">⭐ All activities</button>'+cats.map(x=>'<button class="'+(csel.includes(x[0][0])?'on':'')+'" data-hacat="'+esc(x[0][0])+'">'+HA_ICON[x[0][0]]+' '+esc(x[0][0])+'</button>').join('')+'</div>';
    $('haCat').innerHTML+='<p class="muted hahint">Tap one or more to choose · tap again to remove</p>';
    const show=isClub?cats:(csel.length?cats.filter(x=>csel.includes(x[0][0])):cats);const open=LS.get('haOpen','');
    const compact=school&&!isClub&&!csel.length;  /* whole school + all activities: counts first, tap a line for names */
    show.forEach(x=>{const C=x[0],idx=x[1];let body='';
      C[1].filter(act=>!clubs.length||clubs.includes(act)).forEach(act=>{const L=rows.filter(r=>r.d&&r.d.a[idx]===act).sort(haSecOrder);if(!L.length)return;
        if(compact){const by={};L.forEach(r=>by[r.k.cls]=(by[r.k.cls]||0)+1);const isOpen=open===act;
          body+='<div class="haline"><div class="haact hal" data-haact="'+esc(act)+'"><b>'+esc(act)+'</b><span class="hacnt">'+L.length+'</span><span class="hamore">'+(isOpen?'▾ hide':'▸ names')+'</span></div><div class="hasecs">'+CLASSES.filter(c=>by[c]).map(c=>'<span>'+esc(shortCls(c))+' <b>'+by[c]+'</b></span>').join('')+'</div>'+(isOpen?bySec(L):'')+'</div>'}
        else body+='<div class="haline"><div class="hal"><b>'+esc(act)+'</b><span class="hacnt">'+L.length+'</span></div>'+bySec(L)+'</div>'});
      const none=(school||clubs.length)?[]:rows.filter(r=>r.d&&!r.d.a[idx]).sort(haSecOrder);
      if(none.length)body+='<div class="haline hanone"><div class="hal"><b>Not enrolled</b><span class="hacnt">'+none.length+'</span></div>'+bySec(none)+'</div>';
      h+='<div class="card'+(school?' hawide':'')+'"><div class="hahd"><span>'+HA_ICON[C[0]]+' '+esc(C[0])+'</span><b>'+(picked.length?esc(picked.map(shortCls).join(', ')):'Whole school')+'</b></div>'+(compact?'<p class="muted" style="font-size:12px;margin:0 0 4px">Tap an activity for names, or choose a category above to see all names class-wise.</p>':'')+(body||'<p class="muted empty">No child in this list.</p>')+'</div>'});
  }
  if(missing.length&&!school)h+='<div class="card hawide">'+catHead('Not found in the house / activity lists',missing.length)+'<p class="muted" style="font-size:12px;margin:0 0 6px">Name or section differs from the 2026-27 lists, or a new admission – please get it checked.</p>'+missing.map(r=>'<div class="hanm">'+esc(r.k.name)+' <i class="rpcl">'+esc(shortCls(r.k.cls))+'</i></div>').join('')+'</div>';
  {const lv=S.ssList.ccenr;h='<p class="muted hasrc">'+(lv&&lv.at?'Live from Co-Curricular Desk · updated '+esc(new Date(lv.at).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})):'From the 2026-27 house and activity lists (Co-Curricular Desk changes appear here once it is opened on a phone logged in to this app)')+'</p>'+h}
  $('haBody').innerHTML=h||'<div class="card"><p class="muted empty">No data for this choice. The lists cover Classes 1–11.</p></div>';
}
/* ---------- Route Plan: how every child goes home, per section (read only) ---------- */
const RPLS={f:'',v:''};
function rpCat(k){if(k.walk)return 'Walk';const m=modeOf(k);return m==='Auto'?'Auto':m==='School Van'?'Van':'Bus'}
const rpNorm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const rpSecN=s=>rpNorm(String(s||'').replace(/nursery/i,'Nur').replace(/^p\.?\s*g\.?/i,'PG').replace(/l\.?\s*kg\.?/i,'LKG').replace(/u\.?\s*kg\.?/i,'UKG'));
let RPAC={ts:-1,m:{}};
function rpAcad(){const d=S.ssList.acad||{};const ts=d.ts||0;if(RPAC.ts===ts)return RPAC.m;const m={};const byName={};
  Object.values(KID).forEach(k=>{const nk=rpNorm(k.name);(byName[nk]=byName[nk]||[]).push(k.id)});
  const secOf={};Object.values(KID).forEach(k=>{secOf[rpNorm(k.name)+'|'+rpSecN(shortCls(k.cls))]=k.id});
  const sl=d.slots||{};
  (Array.isArray(d.kids)?d.kids:[]).forEach(r=>{if(!Array.isArray(r))return;const [n,sec,slot,act,from]=r;if(from&&from>S.date)return;
    let id=secOf[rpNorm(n)+'|'+rpSecN(sec)];if(!id){const c=byName[rpNorm(n)];if(c&&c.length===1)id=c[0]}if(!id)return;
    const s=sl[slot]||{};(m[id]=m[id]||[]).push({act:act||'',slot:slot||'',f:s.f||'',t:s.t||''})});
  RPAC={ts,m};return m}
function rpRows(cls){const ac=rpAcad();return Object.values(KID).filter(k=>k.cls===cls).map(k=>{const st=kidStatus(k.id);const away=k.walk?null:exAway(k.id);
  return {k,cat:rpCat(k),veh:k.walk?modeOf(k):VBY[k.v].l,vk:k.walk?'~walk':k.v,away,sb:st.IN!=='A'&&sbOf(k.id),ab:st.IN==='A',nm:!k.walk&&st.IN==='U'&&rpNotMarkedOk(k),ac:ac[k.id]||null}})}
function rpVehOrd(vk){if(vk==='~walk')return 9999;const i=VEH.findIndex(v=>v.k===vk);return i<0?9998:i}
function rpChip(r){const c=r.cat.toLowerCase();if(r.away)return '<span class="rpv rpv-'+c+'"><s>'+esc(r.veh)+'</s></span><span class="rpv rpv-today">Today: '+esc(r.away)+'</span>';return '<span class="rpv rpv-'+c+'">'+esc(r.veh)+'</span>'}
function rpRowHtml(r,i){const tags=[];if(r.ab)tags.push('Absent');if(r.nm)tags.push('Not marked');if(r.sb)tags.push('Stay back today');
  if(r.ac)tags.push('Academy: '+r.ac.map(a=>a.act+(a.f?' ('+hm12(a.f)+(a.t?'–'+hm12(a.t):'')+')':'')).join(', '));
  if(r.away)tags.push('Usually '+r.veh);
  return '<div class="rprow'+(r.sb?' rp-sb':r.ac?' rp-ac':'')+(r.ab?' rp-ab':'')+(r.nm?' rp-nm':'')+'"><span class="no">'+(i+1)+'</span><div class="rpn"><b>'+esc(r.k.name)+'</b>'+(tags.length?'<small>'+esc(tags.join(' · '))+'</small>':'')+'</div><div class="rpc">'+rpChip(r)+'</div></div>'}
function rpHit(r){const f=RPLS.f;if(RPLS.v)return r.vk===RPLS.v||(r.away&&VBY[RPLS.v]&&r.away===VBY[RPLS.v].l);if(!f)return true;if(f==='SB')return r.sb;if(f==='AC')return !!r.ac;return r.cat===f}
function renderRoute(){
  const ae=document.activeElement;if(!(ae&&$('rpCp').contains(ae)&&ae.classList.contains('cpq')))$('rpCp').innerHTML=cpHtml('rp');
  $('rpSec').innerHTML=secRowHtml('rp');
  const ord=LS.get('rpOrd','VEH');
  $('rpOrd').innerHTML=[['VEH','By vehicle'],['NAME','Name order']].map(x=>'<button class="'+(ord===x[0]?'on':'')+'" data-rpord="'+x[0]+'">'+x[1]+'</button>').join('');
  const picked=cpGet('rp');const cls=CLASSES.filter(c=>picked.includes(c));
  const acd=S.ssList.acad;
  $('rpNote').innerHTML='<b>'+esc(fmtDL(S.date))+'</b> · Grey = Stay back today · Purple = Academy (evening co-curricular)'+(acd&&acd.at?'<br><small>Academy list from Co-Curricular Desk, updated '+esc(new Date(acd.at).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}))+'</small>':'<br><small>Academy list not received yet – it comes in when the Co-Curricular Desk is opened on a phone that is also logged in here.</small>');
  $('rpDays').innerHTML=rpDaysHtml();
  if(cls.length){const I=rpDayInfo(cls);$('rpChk').innerHTML='<div class="rpbox rpbox-chk"><div class="rpbh"><span>Attendance check · '+esc(fmtD(S.date))+'</span><b>'+I.chk.length+'</b></div>'+(I.chk.length?I.chk.map(rpInfoRow).join(''):'<p class="muted" style="margin:4px 0">No absent or unmarked child.'+(S.date===todayStr()&&nowHM()<'08:30'?' Not-marked children show after the vehicle sheet is submitted or after 8:30 am.':'')+'</p>')+'</div><div class="rpbox"><div class="rpbh"><span>Notes for this day</span><b>'+I.notes.length+'</b></div>'+(I.notes.length?I.notes.map(rpInfoRow).join(''):'<p class="muted" style="margin:4px 0">No special note for this day.</p>')+'</div>'}else $('rpChk').innerHTML='';
  if(!cls.length){$('rpSum').innerHTML='';$('rpVeh').innerHTML='';$('rpList').innerHTML='<p class="muted empty">Choose a class or section above to see each child and how they go home.</p>';return}
  const all=[];cls.forEach(c=>rpRows(c).forEach(r=>all.push(r)));
  if(RPLS.v&&!all.some(r=>r.vk===RPLS.v||(r.away&&VBY[RPLS.v]&&r.away===VBY[RPLS.v].l)))RPLS.v='';
  const n=f=>all.filter(r=>f==='SB'?r.sb:f==='AC'?!!r.ac:r.cat===f).length;
  const cats=[['Bus','Bus'],['Van','Van'],['Auto','Auto'],['Walk','Walk / Parent'],['SB','Stay back'],['AC','Academy']];
  $('rpSum').innerHTML='<button class="rps'+(!RPLS.f&&!RPLS.v?' on':'')+'" data-rpf="">All<b>'+all.length+'</b></button>'+cats.map(c=>{const x=n(c[0]);return x?'<button class="rps rps-'+c[0].toLowerCase()+(RPLS.f===c[0]?' on':'')+'" data-rpf="'+c[0]+'">'+c[1]+'<b>'+x+'</b></button>':''}).join('');
  // vehicle chips under a chosen type (e.g. Bus → Bus 1, Bus 15 …)
  if(['Bus','Van','Auto','Walk'].includes(RPLS.f)||RPLS.v){const f=RPLS.f||(RPLS.v==='~walk'?'Walk':rpCat({walk:false,v:RPLS.v}));const by={};all.filter(r=>r.cat===f).forEach(r=>{(by[r.vk]=by[r.vk]||{l:r.veh,n:0}).n++});
    const ks=Object.keys(by).sort((a,b)=>rpVehOrd(a)-rpVehOrd(b));
    $('rpVeh').innerHTML=ks.length>1||RPLS.v?'<div class="rpvrow">'+ks.map(k=>'<button class="rpvb'+(RPLS.v===k?' on':'')+'" data-rpv="'+esc(k)+'">'+esc(k==='~walk'?'Walk / Parent':by[k].l)+' <b>'+by[k].n+'</b></button>').join('')+'</div>':''}
  else $('rpVeh').innerHTML='';
  const rows=all.filter(rpHit);
  let h='';
  cls.forEach(c=>{const L=rows.filter(r=>r.k.cls===c);if(!L.length)return;h+='<div class="cstrip"><span>'+esc(clsName(c))+'</span><small>'+L.length+'</small></div>';
    if(ord==='NAME'){h+=L.sort((a,b)=>a.k.name.localeCompare(b.k.name)).map(rpRowHtml).join('');return}
    const g={};L.forEach(r=>(g[r.vk]=g[r.vk]||[]).push(r));let ix=0;
    Object.keys(g).sort((a,b)=>rpVehOrd(a)-rpVehOrd(b)).forEach(vk=>{const G=g[vk].sort((a,b)=>a.k.name.localeCompare(b.k.name));const r0=G[0];
      h+='<div class="rpgh rpv-'+r0.cat.toLowerCase()+'"><span>'+esc(vk==='~walk'?'Walk / Parent pick up':r0.veh)+'</span><b>'+G.length+'</b></div>'+G.map(r=>rpRowHtml(r,ix++)).join('')})});
  $('rpList').innerHTML=h||'<p class="muted empty">No child in this list for the chosen classes.</p>';
}
function renderDlv(){const T=LS.get('dlvTab','SCH');const tab=['SCH','SB','SF','RP'].concat(canLst()?['AP']:[]).includes(T)?T:'SCH';
  const A=ldStats('SCH'),B=ldStats('SB'),FL=dlvStaff();
  $('dlvTabs').style.gridTemplateColumns='repeat('+(canLst()?5:4)+',minmax(0,1fr))';$('dlvTabs').innerHTML=[['SCH','🍱','School Lunch',A.pend?A.pend+'⏳':A.recv],['SB','🕓','Stayback Lunch',B.pend?B.pend+'⏳':B.recv],['SF','👤','Staff',FL.length],['RP','📊','Reports','']].concat(canLst()?[['AP','🗂','Approved / Unapproved','']]:[]).map(x=>'<button class="wbt'+(tab===x[0]?' on':'')+'" data-dlvt="'+x[0]+'"><span>'+x[1]+'</span>'+x[2]+(x[3]?'<b>'+x[3]+'</b>':'')+'</button>').join('');
  const role=meRole();$('dlvWho').innerHTML='Signed in as <b>'+esc(String(window.FIS_ME||'—'))+'</b> · '+esc(ROLE_L[role]||'')+(role==='guard'?' – you mark <b>Received</b>':role==='fm'?' – you mark <b>Delivered</b>':role==='admin'?' – you can mark Received, Delivered and keep the Approved / Unapproved list':'');
  $('dlvOv').innerHTML=ldOverview();
  ['SCH','SB','SF','RP','AP'].forEach(x=>$('dlv'+x).classList.toggle('hide',x!==tab));if(tab==='AP'){cpRender('apCp','ld');renderLunchAp();return}if(tab==='SCH'||tab==='SB'||tab==='RP')cpRender(tab==='SB'?'lsCp':tab==='RP'?'lrCp':'ldCp','ld');
  if(tab==='RP'){renderLunchReport();return}$('dlvByRow').classList.toggle('hide',tab!=='SF');
  const view=!(canRecv()||canDel()||canSt());
  if(tab==='SCH'){const q=($('ldQ').value||'').trim();const f=LS.get('ldF','');const kidsOnReg=lregKids();
    const stF='';const stCnt={A:0,U:0,NA:0,'':0};lregRows().filter(r=>lregRowCls(r).some(c=>cpHas('ld',c))||!cpGet('ld').length).forEach(r=>stCnt[ldStatus(r[0])]++);
    if(false)$('ldSt').innerHTML=[['','All lines',''],['A','Approved',stCnt.A],['U','Unapproved',stCnt.U],['NA','NA',stCnt.NA],['N','Status not set',stCnt['']]].map(x=>'<button class="cpc sm'+(stF===x[0]?' on':'')+'" data-lds="'+x[0]+'">'+x[1]+(x[2]!==''?' · '+x[2]:'')+'</button>').join('');
    const rows=lregRows().filter(r=>(!cpGet('ld').length||lregRowCls(r).some(c=>cpHas('ld',c)))&&(!stF||(stF==='N'?!ldStatus(r[0]):ldStatus(r[0])===stF))).filter(r=>!q||fzHit(q,lregLabel(r))||r[1].some(x=>fzHit(q,x[0]))||Object.keys(kidsOnReg).some(id=>kidsOnReg[id]===r[0]&&fzHit(q,KID[id].name)));
    const keep=key=>{const it=ldItems('SCH').filter(x=>x.key===key);return !f||(f==='P'&&it.some(x=>!x.del))||(f==='R'&&it.length)||(f==='N'&&!it.length)};
    const temps=ldTemp('SCH').filter(t=>!q||fzHit(q,KID[t.kid].name));
    $('ldF').innerHTML=[['','All'],['P','Awaiting delivery'],['R','Received today'],['N','Not received']].map(x=>'<button class="cpc sm'+(f===x[0]?' on':'')+'" data-ldf="'+x[0]+'">'+x[1]+'</button>').join('');
    let h=(stF?'<div class="cathead"><span>'+({A:'Approved',U:'Unapproved',NA:'NA',N:'Status not set'}[stF])+' cases</span><b>'+rows.length+'</b></div>':'')+ldGroupHtml(rows.filter(r=>keep('R'+r[0])),lregRowCls,r=>ldRow('SCH','R'+r[0],r[0],lregLabel(r),lregCls(r),(canSt()&&q?' <button class="lnk" data-lregdel="'+r[0]+'">remove from fixed list</button>':''),view));
    const tt=stF?[]:temps.filter(t=>keep('K'+t.kid)&&cpHas('ld',KID[t.kid].cls));
    if(tt.length)h+='<h3 style="margin:16px 0 4px">Added for today only</h3>'+tt.map((t,i)=>ldRow('SCH','K'+t.kid,'+'+(i+1),KID[t.kid].name,shortCls(KID[t.kid].cls)+' · added by '+byShort(t.by||''),(!view&&!ldItems('SCH').some(x=>x.key==='K'+t.kid)?' <button class="lnk" data-ldtx="'+t.id+'">remove</button>':''),view)).join('');
    if(q.length>=2){const on=new Set(tt.map(t=>t.kid));const other=Object.values(KID).filter(k=>!kidsOnReg[k.id]&&!on.has(k.id)&&fzHit(q,k.name)).sort((a,b)=>a.name.localeCompare(b.name)).slice(0,12);
      h+='<h3 style="margin:16px 0 4px">Other students in school matching “'+esc(q)+'”</h3>'+(other.length?other.map(k=>'<div class="kid"><div class="nm"><div>'+esc(k.name)+'</div><span>'+esc(clsName(k.cls))+' · '+esc(modeLabel(k))+'</span></div>'+'<div style="display:flex;flex-direction:column;gap:4px">'+(!view&&(canRecv()||canDel())?'<button class="btn ghost sm" data-ldadd="SCH|'+k.id+'">+ Add for today</button>':'')+(canSt()?'<button class="lnk" data-lregadd="'+k.id+'">add to fixed list</button>':'')+'</div></div>').join(''):'<p class="muted">No other student matches.</p>')}
    $('ldList').innerHTML=!lregRows().length?'<p class="muted empty">The fixed School Lunch list has not loaded yet. Check the connection – it loads after login.</p>'+h:(h||'<p class="muted empty">No line matches.</p>');
  }else if(tab==='SB'){const q=($('lsQ').value||'').trim();const reg=sbRegular();const canReg=!view&&(canDel()||canSt());
    const temps=ldTemp('SB').filter(t=>cpHas('ld',KID[t.kid].cls));const tset=new Set(temps.map(t=>t.kid));
    const regIds=Object.keys(reg).filter(id=>cpHas('ld',KID[id].cls));const on=new Set(regIds.concat([...tset]));
    let h='';if(q.length>=2){const res=Object.values(KID).filter(k=>!on.has(k.id)&&fzHit(q,k.name)).sort((a,b)=>a.name.localeCompare(b.name)).slice(0,15);
      h+='<div class="res" style="margin:0 0 12px">'+(res.length?res.map(k=>'<div class="kid"><div class="nm"><div>'+esc(k.name)+'</div><span>'+esc(clsName(k.cls))+' · '+esc(modeLabel(k))+'</span></div><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">'+(!view&&(canRecv()||canDel())?'<button class="btn sm" data-ldadd="SB|'+k.id+'">+ Add for today</button>':'')+(canReg?'<button class="btn ghost sm" data-lsbreg="'+k.id+'|1">+ Regular list</button>':'')+'</div></div>').join(''):'<p class="muted" style="padding:10px">No student matches.</p>')+'</div>'}
    $('lsRes').innerHTML=h;
    const items=regIds.map(id=>({kid:id,reg:reg[id],t:temps.find(t=>t.kid===id)})).concat(temps.filter(t=>!reg[t.kid]).map(t=>({kid:t.kid,t})));
    items.sort((a,b)=>CLASSES.indexOf(KID[a.kid].cls)-CLASSES.indexOf(KID[b.kid].cls)||KID[a.kid].name.localeCompare(KID[b.kid].name));
    const sub=x=>{const k=KID[x.kid];const has=ldItems('SB').some(y=>y.key==='K'+x.kid);let t=clsName(k.cls);
      if(x.reg)t+=' · <span class="tag t-SB">Regular'+(x.reg.src==='auto'?' – auto ('+(x.reg.two?'last 2 days':x.reg.n+' of last 10 days')+')':'')+'</span>'+(canReg?' <button class="lnk" data-lsbreg="'+x.kid+'|0">remove from regular list</button>':'');
      else t+=' · added today by '+esc(byShort(x.t.by||''))+(!view&&!has?' <button class="lnk" data-ldtx="'+x.t.id+'">remove</button>':'')+(canReg?' <button class="lnk" data-lsbreg="'+x.kid+'|1">make regular</button>':'');return t};
    const nReg=items.filter(x=>x.reg).length;
    $('lsList').innerHTML=catHead('Stayback Lunch – '+fmtDL(S.date),items.length,'SB')+'<div class="sbcount"><span class="tag t-SB">Regular '+nReg+'</span><span class="tag t-U">Added for today '+(items.length-nReg)+'</span>'+(SBH.loading?'<em>Reading the last 10 days…</em>':'')+'</div>'+
      (items.length?ldGroupHtml(items,x=>[KID[x.kid].cls],(x,i)=>ldRow('SB','K'+x.kid,i+1,KID[x.kid].name,'',' '+sub(x),view)):'<p class="muted empty">No stayback lunch today. Search a student above and tap <b>+ Add for today</b>.</p>');
  }else{
    if(document.activeElement!==$('dlvBy'))$('dlvBy').innerHTML=byOpts(LS.get('dlvBy','__ME'),[['Front Office',FO_NAMES],['Gate',LATE_NAMES],['PL – Classes 6 to 11',PL_NAMES],['PM – Classes 1 to 5',PM_NAMES],['Managers',mgrNames()]]);
    const sview=$('dlvBy').value===ALLBY;$('dlvSfAdd').classList.toggle('hide',sview);
    const q=($('dlvName').value||'').trim();const sel=S.dlvSel||'';
    const names=[...new Set(SSTAFF.map(x=>x.n).concat(dlvNames()))];
    const res=q&&!sel?names.filter(n=>fzHit(q,n)).sort((a,b)=>a.localeCompare(b)).slice(0,8):[];
    $('dlvPick').innerHTML=sel?'<div class="ldsel">Selected: <b>'+esc(sel)+'</b> <button class="lnk" data-dlvsel="">change</button></div>':
      (q?(res.length?'<div class="res">'+res.map(n=>{const st=SSTAFF.find(x=>x.n===n);return '<button class="kid kidbtn" data-dlvsel="'+esc(n)+'"><div class="nm"><div>'+esc(n)+'</div><span>'+esc(st?st.p:'')+'</span></div><span class="tag t-VEH">Select</span></button>'}).join('')+'</div>':'<p class="muted">No staff matches. Tap Parcel or Lunch to save the typed name.</p>'):'');
    $('dlvTypeBox').classList.toggle('dim',!sel&&!q);
    const pc=FL.filter(x=>x.type==='Parcel').length;
    $('dlvFList').innerHTML=catHead('Staff deliveries – '+fmtDL(S.date),FL.length,'P')+'<div class="sbcount"><span class="tag t-U">📦 Parcel '+pc+'</span><span class="tag t-SB">🍱 Lunch '+(FL.length-pc)+'</span></div>'+
      (FL.length?FL.map((x,i)=>'<div class="nrow"><span class="no">'+(FL.length-i)+'</span><div class="nb"><div class="nn">'+esc(x.name)+'</div><div class="nd">'+(x.type==='Parcel'?'<span class="tag t-U">📦 Parcel</span>':'<span class="tag t-SB">🍱 Lunch</span>')+(x.by?' · by '+esc(byShort(x.by)):'')+'</div></div><div class="nr"><span class="dlvtime">'+esc(x.time)+'</span>'+(sview?'':'<button class="btn ghost sm" data-dlvfx="'+x.key+'" aria-label="Remove">✕</button>')+'</div></div>').join(''):'<p class="muted empty">No staff delivery yet today.</p>');
  }
}
function dlvText(){const T=LS.get('dlvTab','SCH');
  if(T==='SF'){const L=dlvStaff().reverse();return '*FIS Staff Deliveries – '+fmtDL(S.date)+'*\n'+L.map((x,i)=>(i+1)+'. *'+x.name+'* – '+x.type+' – '+x.time).join('\n')+'\n\n*Total: '+L.length+'*'}
  const l=T==='SB'?'SB':'SCH';const st=ldStats(l);
  let t='*FIS '+(l==='SB'?'Stayback':'School')+' Lunch – '+fmtDL(S.date)+'*\nReceived '+st.recv+' · Delivered '+st.del+' · Pending '+st.pend+'\n';
  st.items.forEach((x,i)=>{t+='\n'+(i+1)+'. *'+ldName(x.key)+'* ('+ldClsOf(x.key)+') – received '+x.recv.time+' ('+byShort(x.recv.by)+')'+(x.del?' – delivered '+x.del.time+' ('+byShort(x.del.by)+')':' – *awaiting delivery*')});
  return t}

/* ===== Student Wellbeing: Lunch · Fruit break · Washroom · Medical · Water intake ===== */
const WBT=[['LUNCH','Lunch','🍱'],['FRUIT','Fruit break','🍎'],['WASH','Washroom','🚻'],['MED','Medical','💊'],['WATER','Water intake','💧']];
const WBN=Object.fromEntries(WBT.map(x=>[x[0],x[1]]));
/* what the checker saw, per tab (Lunch: how much the child ate) */
const WBRES={LUNCH:[['FULL','Ate full','ok'],['HALF','Ate half','part'],['LITTLE','Ate little','part'],['NONE','Did not eat','no'],['NOTIFFIN','No tiffin','no']]};
const wbResL=(T,c)=>((WBRES[T]||[]).find(x=>x[0]===c)||[])[1]||'';
const wbResC=(T,c)=>((WBRES[T]||[]).find(x=>x[0]===c)||[])[2]||'ok';
function wbBox(){return LS.get('wbBox','')==='1'}
const WBKW={LUNCH:/lunch|tiffin|food|eat|meal|khana|khaana|hungry/i,FRUIT:/fruit|apple|banana|snack|break/i,WASH:/wash ?room|toilet|potty|urin|pee|loo|bath ?room|diaper|wet|nappy/i,
  MED:/medic|medicine|syrup|tablet|fever|sick|ill\b|injur|hurt|asthma|allerg|doctor|health|vomit|cough|cold|pain|inhaler|dose/i,WATER:/water|bottle|thirst|dehydrat|drink/i};
function wbTab(){const t=LS.get('wbTab','LUNCH');return WBN[t]?t:'LUNCH'}
function wbAll(){return ((S.settings||{}).wb)||{}}
function wbList(T){const m=wbAll();return Object.keys(m).filter(k=>k.split('|')[0]===T&&m[k]&&!m[k].off&&KID[k.split('|')[1]]).map(k=>Object.assign({key:k,id:k.split('|')[1],k:KID[k.split('|')[1]]},m[k]))}
async function wbSave(key,val){await settingsSave(x=>{x.wb=Object.assign({},x.wb||{});x.wb[key]=val;return x})}
function wbDay(g,T){return ((g||{}).wb||{})[T]||null}
/* 18 Dec: a child absent from school today (attendance / Front Office) is not a missed check */
function wbSchoolAbs(id){try{return S.date&&KID[id]&&kidStatus(id).IN==='A'}catch(e){return false}}
async function wbSet(id,T,fn){const path='att/'+S.date+'/gate/'+id;const g=Object.assign({},S.gate[id]||{});const w=Object.assign({},g.wb||{});const v=fn(Object.assign({},w[T]||{}));
  if(v)w[T]=v;else delete w[T];if(Object.keys(w).length)g.wb=w;else delete g.wb;g.ts=Date.now();
  if(!Object.keys(g).some(k=>k!=='ts'))await store.del(path);else await store.set(path,g)}
function wbSrc(e){return (e.src==='PC'?'Parent Connect'+(e.srcDate?' · '+fmtD(e.srcDate):''):'Added by '+byShort(e.by||''))+(e.at?' · '+e.at:'')}
function wbHist(id,T){const H=histGate();const ds=histDates().slice(0,5).reverse().concat([S.date]);
  return ds.map(d=>{const w=wbDay(d===S.date?S.gate[id]:(H[d]||{})[id],T);return {d,w}})}
const WB_PC={st:'',rows:[],at:0,err:''};
async function wbPCLoad(force){let tok='';try{tok=JSON.parse(localStorage.getItem('pc_tok')||'""')}catch(e){}
  if(!tok){WB_PC.st='nolog';render();return}
  if(WB_PC.st==='load'||(!force&&WB_PC.st==='ok'&&Date.now()-WB_PC.at<300000))return;
  WB_PC.st='load';render();
  try{const r=await fetch(PC_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({fn:'data',args:[false,true,0],code:tok})});const j=await r.json();
    if(!j.ok){WB_PC.st=j.auth?'nolog':'err';WB_PC.err=j.error||'';render();return}
    WB_PC.rows=(j.data&&j.data.fb)||[];WB_PC.st='ok';WB_PC.at=Date.now()}catch(e){WB_PC.st='err';WB_PC.err='No connection to Parent Connect.'}
  render()}
const PC_API='https://script.google.com/macros/s/AKfycbz7s2dv7a3mtqyvLodOfr-X6aiALC3QsdEqhkDxqgl826kFHKjsKYGvCxFGjlNhqqcMfw/exec';
const nkey=x=>String(x||'').toLowerCase().replace(/[^a-z]/g,'');
const ckey=x=>String(x||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
function wbPCRows(T,all){const byN={};Object.values(KID).forEach(k=>{if(cpHas('well',k.cls))(byN[nkey(k.name)]=byN[nkey(k.name)]||[]).push(k)});
  const out=[];WB_PC.rows.forEach(r=>{const ks=byN[nkey(r[2])];if(!ks)return;let k=ks[0];if(ks.length>1){const c=ckey(r[3]);k=ks.find(x=>ckey(shortCls(x.cls))===c)||ks[0]}
    const txt=String(r[8]||'');if(!all&&!WBKW[T].test(txt))return;out.push({k,id:r[0],date:r[1],txt,cls:r[3]})});
  return out.sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,60)}
function wbClosedHtml(T,view){const m=wbAll();const L=Object.keys(m).filter(k=>k.split('|')[0]===T&&m[k]&&m[k].off&&KID[k.split('|')[1]]&&cpHas('well',KID[k.split('|')[1]].cls)).map(k=>Object.assign({key:k,k:KID[k.split('|')[1]]},m[k])).sort((a,b)=>String(b.offDate||'').localeCompare(String(a.offDate||'')));
  if(!L.length)return '';return '<div style="margin-top:8px"><button class="lnk" data-wbshowc="1">'+(S.wbShowClosed?'Hide':'Show')+' closed cases ('+L.length+')</button></div>'+(S.wbShowClosed?'<div class="wbpanel">'+L.map(e=>'<div class="kid"><div class="nm"><div>'+esc(e.k.name)+' <span class="muted" style="font-weight:400">· '+esc(shortCls(e.k.cls))+'</span></div><span>'+esc(e.why||'')+'<br>Closed '+esc(e.offAt||'')+(e.offBy?' by '+esc(byShort(e.offBy)):'')+(e.closeRem?' – 💬 '+esc(e.closeRem):'')+'</span></div>'+(view?'':'<button class="btn ghost sm" data-wbopen="'+e.key+'">Reopen</button>')+'</div>').join('')+'</div>':'')}
const WBCYC=[null,1,0,3,2];const WBCYC_L={1:'✓',0:'✗',3:'N/A',2:'Abs'};const WBCYC_N={1:'✓ checked',0:'✗ not done',3:'N/A',2:'absent'};
function wbFirst(by){const n=String(nmOnly?nmOnly(by||''):by||'').replace(/\s*\(.*$/,'').trim();return n.split(' ')[0]||''}
function wbShortDate(a){const m=String(a||'').match(/(\d{1,2}) ([A-Za-z]{3})/);return m?m[1]+' '+m[2]:''}
function wbVeh(k){if(k.walk){const l=String(modeOf(k)||'Walk');return /walk/i.test(l)?'Walk':l.replace(/^By\s+/i,'')}const l=String((VBY[k.v]||{}).l||'');return l.replace(/^(Bus|Van|Auto)\s*/i,(x,a)=>a[0].toUpperCase())}
function renderWell(){const T=wbTab();
  $('wbTabs').innerHTML=WBT.map(x=>{const n=wbList(x[0]).length;return '<button class="wbt'+(x[0]===T?' on':'')+'" data-wbt="'+x[0]+'"><span>'+x[2]+'</span>'+esc(x[1])+(n?'<b>'+n+'</b>':'')+'</button>'}).join('');
  if(document.activeElement!==$('lunchBy'))$('lunchBy').innerHTML=byOpts(LS.get('lunchBy','__ME'),[['Front Office',FO_NAMES],['Gate',LATE_NAMES],['PL – Classes 6 to 11',PL_NAMES],['PM – Classes 1 to 5',PM_NAMES],['Managers',mgrNames()]]);
  const view=$('lunchBy').value===ALLBY;
  const ae=document.activeElement;if(!(ae&&$('wbCp').contains(ae)&&ae.classList.contains('cpq')))$('wbCp').innerHTML=cpHtml('well');
  const q=($('wbQ').value||'').trim().toLowerCase();
  const L=wbList(T).filter(e=>cpHas('well',e.k.cls)&&(!q||e.k.name.toLowerCase().includes(q))).sort((a,b)=>clsKey(a.k.cls)[0]-clsKey(b.k.cls)[0]||a.k.cls.localeCompare(b.k.cls)||a.k.name.localeCompare(b.k.name));
  const met=L.filter(e=>{const w=wbDay(S.gate[e.id],T);return w&&w.met===1}).length,not=L.filter(e=>{const w=wbDay(S.gate[e.id],T);return w&&w.met===0}).length,wab=L.filter(e=>{const w=wbDay(S.gate[e.id],T);return w&&w.met===2}).length,nap=L.filter(e=>{const w=wbDay(S.gate[e.id],T);return w&&w.met===3}).length,sAbs=L.filter(e=>!wbDay(S.gate[e.id],T)&&wbSchoolAbs(e.id)).length;
  const allN=wbList(T).length,sel=cpGet('well');const hid=allN-wbList(T).filter(e=>cpHas('well',e.k.cls)).length;
  const flt=sel.length?'<div class="wbflt">Showing <b>'+esc(sel.map(shortCls).join(', '))+'</b> only'+(hid?' – <b>'+hid+' more '+(hid>1?'children':'child')+'</b> on this list in other classes.':'.')+' <button class="btn sm" data-cpall="well">Show all classes</button></div>':'';
  $('wbHead').innerHTML=flt+'<div class="cathead"><span>'+esc(WBN[T])+' – children to check daily</span><b>'+L.length+'</b></div><div class="sbcount"><span class="tag t-U">Watching '+L.length+'</span><span class="tag t-P">✓ '+met+'</span><span class="tag t-A">✗ '+not+'</span>'+(wab?'<span class="tag t-A">Absent '+wab+'</span>':'')+(nap?'<span class="tag t-U">N/A '+nap+'</span>':'')+(sAbs?'<span class="tag t-U">Absent from school '+sAbs+'</span>':'')+'<span class="tag t-LATE">Not checked yet '+(L.length-met-not-wab-nap-sAbs)+'</span></div>'+wbClosedHtml(T,view);
  $('wbAct').innerHTML=view?'<p class="muted" style="margin:8px 0 0">Choose your name in <b>Marked by</b> to add children or mark checks.</p>':
    '<div class="row" style="margin-top:10px;gap:8px"><button class="btn sm" data-wbadd="1">+ Add child</button><button class="btn ghost sm" data-wbpc="1">⬇ From Parent Connect</button></div>';
  let ph='';
  if(S.wbAdd&&!view){const A=S.wbAdd;const cl=A.cls||'';const kids=cl?Object.values(KID).filter(k=>k.cls===cl&&(!A.q||k.name.toLowerCase().includes(A.q.toLowerCase()))).sort((a,b)=>a.name.localeCompare(b.name)):[];const on=new Set(wbList(T).map(e=>e.id));
    ph+='<div class="wbpanel"><div class="row" style="justify-content:space-between"><b>Add child – '+esc(WBN[T])+'</b><button class="btn ghost sm" data-wbaddx="1">Close</button></div>'+
      '<div class="row" style="margin-top:8px;gap:8px"><select id="wbAddCls" style="flex:1;min-width:140px"><option value="">Choose class…</option>'+CLASSES.map(c=>'<option value="'+esc(c)+'"'+(c===cl?' selected':'')+'>'+esc(clsName(c))+'</option>').join('')+'</select><input type="search" id="wbAddQ" placeholder="Search name…" value="'+esc(A.q||'')+'" style="flex:1;min-width:120px" autocomplete="off"></div>'+
      '<input type="text" id="wbAddWhy" placeholder="Concern (optional) – e.g. parent says he does not use the washroom" value="'+esc(A.why||'')+'" style="width:100%;margin-top:8px">'+
      (cl?kids.map(k=>'<div class="kid"><div class="nm"><div>'+esc(k.name)+'</div><span>'+esc(modeLabel(k))+'</span></div>'+(on.has(k.id)?'<span class="tag t-P">On list</span>':'<button class="btn sm" data-wbaddk="'+k.id+'">+ Add</button>')+'</div>').join('')||'<p class="muted">No names match.</p>':'<p class="muted" style="margin:8px 0 0">Choose the class first.</p>')+'</div>'}
  if(S.wbPCOpen&&!view){const st=WB_PC.st;const rows=st==='ok'?wbPCRows(T,!!S.wbPCAll):[];const on=new Set(wbList(T).map(e=>e.id));
    ph+='<div class="wbpanel"><div class="row" style="justify-content:space-between"><b>Parent Connect cases – '+esc(WBN[T])+'</b><button class="btn ghost sm" data-wbpcx="1">Close</button></div>'+
      (st==='nolog'?'<p class="muted">Open <a href="../parentconnect/" target="_blank" rel="noopener">Parent Connect</a> once on this phone and log in. Then come back and tap <b>From Parent Connect</b> again.</p>':
       st==='load'?'<p class="muted">Loading parent feedback…</p>':st==='err'?'<p class="muted">Could not load Parent Connect. '+esc(WB_PC.err)+' <button class="btn ghost sm" data-wbpcr="1">Try again</button></p>':
       '<label class="seck" style="margin:8px 0"><input type="checkbox" id="wbPCAll"'+(S.wbPCAll?' checked':'')+'> Show all feedback of the chosen classes (not only '+esc(WBN[T].toLowerCase())+')</label>'+
       (rows.length?rows.map(r=>'<div class="kid"><div class="nm"><div>'+esc(r.k.name)+' <span class="muted" style="font-weight:400">· '+esc(shortCls(r.k.cls))+(r.date?' · '+esc(fmtD(r.date)):'')+'</span></div><span>'+esc(r.txt.slice(0,220))+'</span></div>'+(on.has(r.k.id)?'<span class="tag t-P">On list</span>':'<button class="btn sm" data-wbpck="'+r.k.id+'|'+esc(r.id)+'|'+esc(r.date||'')+'">+ Add</button>')+'</div>').join(''):'<p class="muted">No matching parent feedback for the chosen classes.</p>'))+'</div>'}
  $('wbPanel').innerHTML=ph;
  /* 22 Dec: compact row – name + short vehicle on one line, concern · who · date on the next, week dots, one big tap button that cycles ✓ → ✗ → N/A → Absent → clear, and ⋯ for remark / close case */
  $('wbList').innerHTML=L.length?strips(L,e=>{const w=wbDay(S.gate[e.id],T);const h=wbHist(e.id,T);const op=S.wbOpen===e.key;
      const m=w&&typeof w.met==='number'?w.met:null;const sAbs=!w&&wbSchoolAbs(e.id);
      const who=e.src==='PC'?'Parent Connect':'by '+wbFirst(e.by);const when=wbShortDate(e.src==='PC'?(e.srcDate?fmtD(e.srcDate):''):e.at);
      const done=m!==null?'<span class="wbst k'+m+'">'+WBCYC_L[m]+(w.time&&m!==2&&m!==3?' '+esc(String(w.time).replace(/\s?(am|pm)$/,'')):'')+' · '+esc(wbFirst(w.by))+'</span>':sAbs?'<span class="wbst k4">Absent from school</span>':'';
      const det='<div class="wbl2">'+esc(e.why||'—')+' <span class="muted">· '+esc(who)+(when?' · '+esc(when):'')+'</span></div>'+
        (done||(w&&w.rem)?'<div class="wbl3">'+done+(w&&w.rem?' <span class="wbrm">💬 '+esc(w.rem)+'</span>':'')+(w&&w.res?' <span class="tag t-U">'+esc(wbResL(T,w.res))+'</span>':'')+'</div>':'')+
        '<div class="wbdots2">'+h.map(x=>{const k=x.w&&typeof x.w.met==='number'?x.w.met:-1;return '<i class="k'+k+(x.d===S.date?' today':'')+'" data-wbdot="'+esc(fmtD(x.d)+' – '+(k<0?'not checked':WBCYC_N[k]+(x.w.by?' · '+wbFirst(x.w.by):''))+(x.w&&x.w.rem?' – '+x.w.rem:''))+'"></i>'}).join('')+'</div>'+
        (op&&!view?'<div class="wbpanel" style="margin-top:8px"><input type="text" id="wbRem" placeholder="Remark – what you saw or did" value="'+esc((w&&w.rem)||'')+'" style="width:100%"><input type="text" id="wbWhy" placeholder="Concern" value="'+esc(e.why||'')+'" style="width:100%;margin-top:6px">'+
          '<div class="row" style="margin-top:8px;gap:6px"><button class="btn sm" data-wbsv="'+e.key+'">Save remark</button></div>'+
          '<div class="wbclose"><b>Close this case</b><input type="text" id="wbCloseRem" placeholder="Closing remark (optional)" style="width:100%;margin-top:6px"><button class="btn ghost sm" data-wbdel="'+e.key+'" style="color:var(--a);margin-top:6px">✔ Close case</button></div>'+
          '<div class="muted" style="margin-top:6px;font-size:11.5px">'+esc(wbSrc(e))+'</div>'+
          h.filter(x=>x.w&&x.w.rem).reverse().map(x=>'<div class="muted" style="margin-top:4px">'+esc(fmtD(x.d))+' – '+esc(x.w.rem)+' ('+esc(wbFirst(x.w.by))+')</div>').join('')+'</div>':'');
      return '<div class="nb"><div class="nn wbl1">'+esc(e.k.name)+' <span class="wbveh">'+esc(wbVeh(e.k))+'</span></div><div class="nd">'+det+'</div></div>'+
        (view?(m!==null?'<div class="nr"><span class="wbcyc k'+m+'">'+WBCYC_L[m]+'</span></div>':''):'<div class="nr wbbtns"><button class="wbcyc k'+(m===null?'n':m)+'" data-wbcyc="'+e.id+'" aria-label="Mark">'+(m===null?'Tap':WBCYC_L[m])+'</button><button class="wbmore'+(op?' on':'')+'" data-wbo="'+e.key+'" aria-label="Remark or close case">'+(op?'✕':'⋯')+'</button></div>')},
    {empty:'No child on the '+WBN[T].toLowerCase()+' list.'}):'<p class="muted empty">No child on the '+esc(WBN[T].toLowerCase())+' list'+(q?' for this search':'')+'. Use <b>+ Add child</b> or take a case from Parent Connect.</p>';
}
function wbText(){const T=wbTab();const L=wbList(T).filter(e=>cpHas('well',e.k.cls));let t='*FIS Student Wellbeing – '+WBN[T]+' – '+fmtDL(S.date)+'*\n';
  L.forEach((e,i)=>{const w=wbDay(S.gate[e.id],T);t+=(i+1)+'. *'+e.k.name+'* ('+shortCls(e.k.cls)+') – '+(e.why||'')+' – '+(w?(w.met===1?'✓ checked '+w.time:w.met===2?'absent':w.met===0?'✗ not done':w.met===3?'N/A':'remark')+' ('+byShort(w.by)+')'+(w.rem?' – '+w.rem:''):'*not checked yet*')+'\n'});return t+'\n*Total: '+L.length+'*'}
function lunchText(){const rows=gateRows('lunch',g=>!!g.lunch);let t='*FIS Lunch Boxes – '+fmtDL(S.date)+'*\n';const by={};rows.forEach(r=>(by[r.k.cls]=by[r.k.cls]||[]).push(r));
  CLASSES.filter(c=>by[c]).forEach(c=>{t+='\n*'+clsName(c)+'*\n';by[c].sort((a,b)=>a.k.name.localeCompare(b.k.name)).forEach((r,i)=>{const L=r.g.lunch;t+=(i+1)+'. '+r.k.name+' – received '+L.recv.time+(L.del?', delivered '+L.del.time:', *not delivered yet*')+' ('+LTYP[lunchTyp(L)].toLowerCase()+')'+(L.rem?' – '+L.rem:'')+'\n'})});
  return t+'\nTotal: '+rows.length}
function renderEarly(){
  const cur=LS.get('earlyBy','__ME');
  if(document.activeElement!==$('earlyBy'))$('earlyBy').innerHTML=byOpts(cur,[['Front Office',FO_NAMES],['Gate',LATE_NAMES],['PL – Classes 6 to 11',PL_NAMES],['PM – Classes 1 to 5',PM_NAMES],['Managers',mgrNames()]]);
  const q=($('earlyQ').value||'').trim().toLowerCase();
  $('earlyRes').innerHTML=findRes(q,k=>{const st=kidStatus(k.id);return '<div class="kid" data-pick="'+k.id+'" data-foby="early" style="cursor:pointer"><div class="nm"><div>'+esc(k.name)+'</div><span>'+esc(clsName(k.cls))+' · '+esc(modeLabel(k))+'</span>'+lastFuHtml(k.id,'EARLY')+'</div><span class="tag t-'+(st.OUT||'U')+'">'+esc(st.OUT?LBL[st.OUT]:(st.IN==='A'?'Absent':'—'))+'</span></div>'});
  cpRender('earlyCp','early');
  const rows=gateRows('early',g=>g.out&&g.out.type==='EARLY');
  $('earlyToday').innerHTML=catHead('Early Leavers – '+fmtDL(S.date),rows.length,'EARLY')+strips(rows,r=>nrow(esc(r.k.name),dots(['Regular: '+esc(modeLabel(r.k)),r.g.rem?'<b>'+esc(r.g.rem)+'</b>':'',r.g.by?'by '+esc(byShort(r.g.by)):''])+(fuOf(r.g,'EARLY')?'<div class="ful">'+fuLine(fuOf(r.g,'EARLY'))+'</div>':lastFuHtml(r.k.id,'EARLY')),'<span class="tag t-EARLY">Left '+esc(r.g.out.time||'')+'</span>'+fuBtn('EARLY',r.k.id)),{attr:r=>' data-pick="'+r.k.id+'" data-foby="early"',empty:'No early leavers in the selected classes.'});
}
function unifTxt(u){return (u.items||[]).map(i=>UNIFL[i]||i).join(', ')}
function renderUnif(){
  const me=meTeacher();let cur=LS.get('unifBy',null);if(!cur)cur=me||'__ME';
  if(document.activeElement!==$('unifBy'))$('unifBy').innerHTML=byOpts(cur,[['You – signed in',me?[me]:[]],['PL – Classes 6 to 11',PL_NAMES],['PM – Classes 1 to 5',PM_NAMES],['CM – Class Managers',CM_NAMES],['Gate',LATE_NAMES],['Front Office',FO_NAMES],['Managers',mgrNames()]]);
  const q=($('unifQ').value||'').trim().toLowerCase();
  const hl=h=>h.length?'<span class="hl">'+h.map(x=>esc(fmtD(x.d).replace(/^\w+, /,''))+': '+esc(unifTxt(x.u))).join(' · ')+'</span>':'';
  $('unifRes').innerHTML=findRes(q,k=>{const h=unifHist(k.id);return '<div class="kid" data-unif="'+k.id+'" style="cursor:pointer"><div class="nm"><div>'+esc(k.name)+'</div><span>'+esc(clsName(k.cls))+' · '+esc(modeLabel(k))+'</span>'+(h.length?'<span style="font-size:12px;color:var(--late)">'+h.map(x=>esc(fmtD(x.d).replace(/^\w+, /,''))+': '+esc(unifTxt(x.u))).join(' · ')+'</span>':'')+lastFuHtml(k.id,'UNIF')+'</div><div>'+histTag(h.length,'defaulter')+'</div></div>'});
  cpRender('unifCp','unif');
  const rows=gateRows('unif',g=>g.unif&&(g.unif.items||[]).length);
  const cnt={};rows.forEach(r=>r.g.unif.items.forEach(i=>cnt[i]=(cnt[i]||0)+1));
  $('unifToday').innerHTML=catHead('Uniform Defaulters – '+fmtDL(S.date),rows.length,'A')+(rows.length?'<div class="sbcount">'+UNIF.filter(u=>cnt[u[0]]).map(u=>'<span class="tag t-LATE">'+u[1]+' '+cnt[u[0]]+'</span>').join('')+'</div>':'')+
    strips(rows,r=>{const u=r.g.unif;return nrow(esc(r.k.name),'<span class="tag t-A" style="white-space:normal">'+esc(unifTxt(u))+'</span><br>'+dots([esc(modeLabel(r.k)),esc(u.rem),u.by?(u.first?'<b>Logged by '+esc(byShort(u.first.by))+'</b> '+esc(u.first.time||'')+' · edited by <b>'+esc(byShort(u.by))+'</b>':'<b>Logged by '+esc(byShort(u.by))+'</b>')+(u.time?' '+esc(u.time):'')+(u.login&&u.by.indexOf(u.login)<0?' (login: '+esc(u.login)+')':''):''])+(fuOf(r.g,'UNIF')?'<div class="ful">'+fuLine(fuOf(r.g,'UNIF'))+'</div>':lastFuHtml(r.k.id,'UNIF')),histTag(unifHist(r.k.id).length,'defaulter')+fuBtn('UNIF',r.k.id))},{attr:r=>' data-unif="'+r.k.id+'"',empty:'No uniform defaulters in the selected classes.'});
}
let unifPick=null,unifDraft=null;
function renderUnifPop(){const k=KID[unifPick];const g=S.gate[unifPick]||{};const u=g.unif||{};if(!unifDraft)unifDraft=new Set(u.items||[]);const h=unifHist(unifPick).filter(x=>x.d!==S.date);
  $('modalRoot').innerHTML='<div class="modal"><div class="card" style="max-width:520px;width:100%"><div class="row" style="justify-content:space-between"><h2 style="margin:0">'+esc(k.name)+'</h2><button class="btn ghost sm" id="unifClose">Close</button></div><p class="muted" style="margin:4px 0 10px">'+esc(k.cls)+' · '+esc(modeLabel(k))+' · '+esc(fmtD(S.date))+'</p>'+
    '<label class="f">Uniform defects (tick all that apply)</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px">'+UNIF.map(x=>'<button class="tg '+(unifDraft.has(x[0])?'A':'U')+'" data-uitem="'+x[0]+'" style="width:100%">'+(unifDraft.has(x[0])?'✓ ':'')+x[1]+'</button>').join('')+'</div>'+
    '<label class="f" style="margin-top:10px">Remark</label><input type="text" id="unifRem" value="'+esc(u.rem||'')+'" style="width:100%" placeholder="Optional">'+
    (h.length?'<p style="margin:10px 0 0;color:var(--late);font-size:13px"><b>Earlier this month ('+h.length+'×):</b> '+h.map(x=>esc(fmtD(x.d))+' – '+esc(unifTxt(x.u))).join('; ')+'</p>':'<p class="muted" style="margin:10px 0 0">No uniform record earlier this month.</p>')+(lastFuHtml(unifPick,'UNIF')?'<p style="margin:6px 0 0;font-size:13px">'+lastFuHtml(unifPick,'UNIF')+'</p>':'')+
    '<div class="row" style="margin-top:12px"><button class="btn" id="unifSave" style="flex:1">Save</button>'+(u.items&&u.items.length?'<button class="btn ghost" id="unifClear">Remove record</button>':'')+'</div>'+
    '<p class="muted" style="margin:8px 0 0">Saving as: <b>'+esc($('unifBy').value)+'</b>'+(u.by?' · last marked by '+esc(byShort(u.by))+' '+esc(u.time||''):'')+'</p></div></div>';}
async function saveUnif(items){const path='att/'+S.date+'/gate/'+unifPick;const g=Object.assign({},S.gate[unifPick]||{});
  if(items.length){const pu=g.unif||{};const by=$('unifBy').value;const first=pu.first||(pu.by&&pu.by!==by?{by:pu.by,time:pu.time||''}:null);g.unif={items,by,login:window.FIS_ME||'',time:nowT(),rem:($('unifRem')||{}).value||''};if(first)g.unif.first=first}else delete g.unif;g.ts=Date.now();
  if(!Object.keys(g).some(x=>x!=='ts'))await store.del(path);else await store.set(path,g);
  toast(KID[unifPick].name+(items.length?' – uniform defaulter saved':' – record removed'));unifPick=null;unifDraft=null;$('modalRoot').innerHTML='';render()}
function renderSchool(){
  const dk=Object.values(KID).filter(k=>sbDoubt(k.id)).sort((a,b)=>CLASSES.indexOf(a.cls)-CLASSES.indexOf(b.cls)||a.name.localeCompare(b.name));
  $('schDoubt').classList.toggle('hide',!dk.length);
  $('schDoubt').innerHTML=dk.length?'<div class="secthead"><i></i><span>Stay back doubt cases – confirm with parent</span><small>'+dk.length+'</small></div>'+dk.map(k=>{const d=S.sb[seg(k.cls)]||{};
    return '<div class="kid"><div class="nm"><div>'+esc(k.name)+'</div><span>'+esc(clsName(k.cls))+' · '+esc(modeLabel(k))+(d.by?' · marked by '+esc(byShort(d.by))+' '+esc(d.time||''):'')+'</span></div><div style="display:flex;gap:6px"><button class="tg SB" data-dclr="'+k.id+'|1">Staying</button><button class="tg noSB" data-dclr="'+k.id+'|0">Not Staying</button></div></div>'}).join(''):'';
  const rows=schoolRows();const by={};rows.forEach(r=>(by[r.k.cls]=by[r.k.cls]||[]).push(r));
  const cls=CLASSES.filter(c=>by[c]);const sum=$('gateBy').value===ALLBY&&!$('schSt').value&&!$('schQ').value.trim();
  const CATS=[['Absent','A',r=>r.st.IN==='A'],['Late arrival','LATE',r=>r.st.IN==='LATE',r=>r.st.g.in&&r.st.g.in.time],['Early leavers','EARLY',r=>r.st.OUT==='EARLY',r=>r.st.g.out&&r.st.g.out.time],['Stay back','SB',r=>r.st.OUT==='SB'],['Bus Child (Parent Pick Up)','GOWALK',r=>r.st.OUT==='GOWALK'],['Stay back doubt – confirm with parent','LATE',r=>sbDoubt(r.k.id)],['Errors reported','A',r=>((r.st.g||{}).errs||[]).length,r=>((r.st.g||{}).errs||[]).map(e=>e.type+(e.rem?' – '+e.rem:'')).join('; ')]];
  $('schList').innerHTML=cls.length?cls.map(c=>{const rs=by[c].sort((a,b)=>a.k.name.localeCompare(b.k.name));
    const cs=sum?CATS.map(ct=>{const a=rs.filter(ct[2]);return a.length?'<div class="sumline"><span class="tag t-'+ct[1]+'">'+ct[0]+' · '+a.length+'</span><ol>'+a.map(r=>'<li><b>'+esc(r.k.name)+'</b><i>'+dots([esc(modeLabel(r.k)),ct[3]?esc(ct[3](r)||''):'',esc(r.rem)])+'</i></li>').join('')+'</ol></div>':''}).join(''):'';
    return '<div class="cstrip"><span>'+esc(clsName(c))+'</span><small>'+rs.length+'</small></div>'+(sum?(cs||'<p class="muted" style="margin:6px">No absent, late, early or stay back entry.</p>')+'<details class="allst"><summary>All '+rs.length+' students</summary>':'')+
    rs.map((r,i)=>{const it=r.st.IN==='W'?'U':r.st.IN==='A'&&r.st.g.in&&r.st.g.in.type==='ABS'?'ABS':r.st.IN;
      return '<div class="nrow" data-pick="'+r.k.id+'" style="cursor:pointer"><span class="no">'+(i+1)+'</span>'+nrow(esc(r.k.name)+(S.walkReg[r.k.id]?' <span class="tag t-GOWALK">Special</span>':'')+(r.st.fo?' <span class="tag t-LATE">FO</span>':''),dots([esc(modeLabel(r.k)),esc(r.time),esc(r.rem),r.by?'by '+esc(byShort(r.by)):'']),
      '<span class="tag t-'+it+'">'+(r.st.IN==='W'?'':'IN: ')+esc(r.inT)+'</span>'+(r.st.OUT?'<span class="tag t-'+(r.st.OUT==='HOME'?'U':r.st.OUT)+'">OUT: '+esc(r.outT)+'</span>':'<span class="tag t-U">OUT: —</span>'))+'</div>'}).join('')+(sum?'</details>':'')}).join(''):'<p class="muted empty">No students match.</p>';
}
/* DAY SUMMARY */
/* 19 Dec: how many times this calendar month (up to the chosen date) – 1×, 2×, 3+ – for Late Comers, Bus Late Comers, Early Leavers */
function monthTimes(id,seg){const m=histGate();const mon=S.date.slice(0,7);let n=0;Object.keys(m).forEach(d=>{if(d.startsWith(mon)&&d<=S.date&&tcHit((m[d]||{})[id],seg))n++});return Math.max(1,n)}
function timesSplit(L,seg){const c={1:0,2:0,3:0};L.forEach(x=>c[Math.min(3,monthTimes(x.k.id,seg))]++);return c}
function timesChips(L,seg){const c=timesSplit(L,seg);return '<div class="tchips"><span style="--k:'+TCCAT.F[1]+'">1× <b>'+c[1]+'</b></span><span style="--k:'+TCCAT.T[1]+'">2× <b>'+c[2]+'</b></span><span style="--k:'+TCCAT.RN[1]+'">3+ <b>'+c[3]+'</b></span></div>'}
function timesTag(id,seg){const n=monthTimes(id,seg);return '<span class="tag" style="background:'+(n<2?TCCAT.F[1]:n===2?TCCAT.T[1]:TCCAT.RN[1])+';color:#fff">'+n+'×</span> '}
function dayData(){const ks=Object.values(KID).filter(k=>cpHas('day',k.cls));const G=k=>S.gate[k.id]||{};
  const isBusL=g=>g.in&&g.in.type==='LATE'&&g.in.src==='Transport';
  return {late:ks.filter(k=>G(k).in&&G(k).in.type==='LATE'&&!isBusL(G(k))).map(k=>({k,g:G(k)})),busLate:ks.filter(k=>isBusL(G(k))).map(k=>({k,g:G(k)})),early:ks.filter(k=>G(k).out&&G(k).out.type==='EARLY').map(k=>({k,g:G(k)})),
    sb:ks.filter(k=>{const s=kidStatus(k.id);return s.present&&s.OUT==='SB'&&!sbDoubt(k.id)}).map(k=>({k,g:G(k)})),doubt:ks.filter(k=>sbDoubt(k.id)).map(k=>({k,g:G(k)})),ss:ks.filter(k=>ssDayVal(k.id)==='P').map(k=>({k,g:G(k)})),unif:ks.filter(k=>G(k).unif&&(G(k).unif.items||[]).length).map(k=>({k,g:G(k)})),lunch:ks.filter(k=>G(k).lunch).map(k=>({k,g:G(k)}))}}
function sbSrc(k){const v=sbDay(k.id);const d=S.sb[seg(k.cls)]||{};if(((S.gate[k.id]||{}).out||{}).type==='SB')return 'Front Office';if(v===true)return 'Marked by '+byShort(d.by||'PL');if(v==='D')return 'Doubt – to confirm';return 'Regular list – not marked yet'}
/* ===== CLASS RECORD – Class performance (28 Dec): scorecard per section + calendar card per child ===== */
const CRC=[['L','Late','#EF9F27','#412402'],['B','Bus late','#378ADD','#fff'],['U','Uniform','#E24B4A','#fff'],['E','Early leave','#D85A30','#fff'],['S','Stay back missed','#7F77DD','#fff'],['A','Absent','#5E5E5E','#fff']];
const CRL=Object.fromEntries(CRC.map(c=>[c[0],c]));
const CRS={open:'',cell:'',zero:false};
function crRange(){const r=LS.get('crRange','M');const t=S.date;const x=new Date(t+'T00:00');let from;
  if(r==='7'||r==='15'){const y=new Date(x);y.setDate(y.getDate()-(+r-1));from=ymd(y)}
  else if(r==='M')from=t.slice(0,8)+'01';
  else if(r==='LM'){const y=new Date(x.getFullYear(),x.getMonth()-1,1);const z=new Date(x.getFullYear(),x.getMonth(),0);return {from:ymd(y),to:ymd(z),r}}
  else if(r==='2M'||r==='3M'){const y=new Date(x.getFullYear(),x.getMonth()-(r==='2M'?1:2),1);from=ymd(y)}
  else {const c=LS.get('crCustom',{});from=c.from||t.slice(0,8)+'01';let to=c.to||t;if(to<from)to=from;return {from,to,r}}
  return {from,to:t,r}}
function crDates(){const {from,to}=crRange();const out=[];const y=new Date(from+'T00:00');let g=0;while(ymd(y)<=to&&g++<120){if(y.getDay()!==0)out.push(ymd(y));y.setDate(y.getDate()+1)}return out}
function crDay(d,k){const gate=(histGet('gate',d)||{})[k.id]||{};const out=[];const it=gate.in&&gate.in.type;
  if(it==='LATE')out.push(gate.in.src==='Transport'?['B',gate.in.time||'']:['L',(gate.in.time||'')+(gate.in.min?', '+gate.in.min+' min':'')]);
  if(gate.unif&&(gate.unif.items||[]).length)out.push(['U',unifTxt(gate.unif)]);
  if(gate.out&&gate.out.type==='EARLY')out.push(['E',gate.out.time||'']);
  const vm=k.walk?null:(((histGet('veh',d)||{})[k.v]||{}).marks||{})[k.n];
  if(it==='ABS'||(!it&&vm==='A'))out.push(['A',it==='ABS'?'gate':'vehicle sheet']);
  else if(S.sbReg[k.id]){const sd=(histGet('sb',d)||{})[seg(k.cls)];if(sd&&(sd.kids||{})[k.id]===false)out.push(['S','']);}
  return out}
function crCell(n,c){if(!n)return '<td class="crz">–</td>';const L=CRL[c];const a=n>=3?1:n===2?.7:.42;return '<td class="crn" style="background:'+L[2]+';opacity:1;'+(n>=3?'color:'+L[3]:'color:#1f2937;background:color-mix(in srgb,'+L[2]+' '+Math.round(a*100)+'%,#fff)')+'" data-crc="__ID__|'+c+'">'+n+'</td>'}
function crCal(k,ds,per){const set=new Set(ds);const months=[...new Set(ds.map(d=>d.slice(0,7)))];const t=todayStr();
  return months.map(m=>{const [y,mo]=m.split('-').map(Number);const first=new Date(y,mo-1,1);const last=new Date(y,mo,0).getDate();const lead=(first.getDay()+6)%7;
    let h='<div class="crmh">'+first.toLocaleDateString('en-IN',{month:'long',year:'numeric'})+'</div><div class="crcal">'+['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>'<b>'+x+'</b>').join('')+'<i></i>'.repeat(lead);
    for(let d=1;d<=last;d++){const ds2=m+'-'+String(d).padStart(2,'0');const dow=new Date(y,mo-1,d).getDay();const ev=per[ds2]||[];
      if(!set.has(ds2)){h+='<div class="crd '+(dow===0?'crsun':'crout')+'">'+d+'</div>';continue}
      h+='<div class="crd" title="'+esc(ev.map(e=>CRL[e[0]][1]+(e[1]?' '+e[1]:'')).join(' · '))+'">'+d+(ev.length?'<span>'+ev.map(e=>'<i style="background:'+CRL[e[0]][2]+';color:'+CRL[e[0]][3]+'">'+e[0]+'</i>').join('')+'</span>':'<span class="crok">✓</span>')+'</div>'}
    return h+'</div>'}).join('')}
function renderCR(){const el=$('crBody');if(!el)return;
  {const ae=document.activeElement;if(!(ae&&$('crCp').contains(ae)&&ae.classList.contains('cpq')))$('crCp').innerHTML=cpHtml('crp');$('crSec').innerHTML=secRowHtml('crp');}
  const rg=crRange();
  $('crRange').innerHTML='<div class="cprow" style="display:flex;flex-wrap:wrap;gap:6px">'+[['7','7 days'],['15','15 days'],['M','This month'],['LM','Last month'],['2M','2 months'],['3M','3 months'],['C','Custom']].map(x=>'<button class="cpc sm'+(rg.r===x[0]?' on':'')+'" data-crr="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>'+
    (rg.r==='C'?'<div class="crcust"><label>From<input type="date" id="crFrom" value="'+rg.from+'" max="'+S.date+'"></label><label>To<input type="date" id="crTo" value="'+rg.to+'" max="'+S.date+'"></label></div>':'<p class="muted" style="margin:6px 0 0;font-size:12.5px">'+esc(fmtD(rg.from))+' – '+esc(fmtD(rg.to))+'</p>');
  const cls=cpGet('crp').filter(c=>CLASSES.includes(c));
  if(!cls.length||cls.length>4){el.innerHTML='<div class="card"><p class="muted empty">'+(cls.length?'Choose up to 4 sections.':'Choose a class above, then its section, to see the class record.')+'</p></div>';return}
  const ds=crDates();const ok=[histLoad('gate',ds),histLoad('veh',ds),histLoad('sb',ds)].every(Boolean);
  if(!ok){el.innerHTML='<div class="card"><div class="dsload"><div class="dsspin"></div>Reading '+ds.length+' school days…</div></div>';return}
  let h='';
  cls.forEach(c=>{const ks=Object.values(KID).filter(k=>k.cls===c);
    const rows=ks.map(k=>{const per={};const n={L:0,B:0,U:0,E:0,S:0,A:0};ds.forEach(d=>{const ev=crDay(d,k);if(ev.length){per[d]=ev;ev.forEach(e=>n[e[0]]++)}});return {k,per,n,tot:Object.values(n).reduce((a,b)=>a+b,0)}});
    rows.sort((a,b)=>b.tot-a.tot||a.k.name.localeCompare(b.k.name));
    const T={L:0,B:0,U:0,E:0,S:0,A:0};rows.forEach(r=>CRC.forEach(x=>T[x[0]]+=r.n[x[0]]));
    const withE=rows.filter(r=>r.tot),zero=rows.filter(r=>!r.tot);const call=rows.filter(r=>CRC.some(x=>x[0]!=='A'&&r.n[x[0]]>=3)).length;
    h+='<div class="card"><div class="cstrip"><span>'+esc(clsName(c))+'</span><small>'+ks.length+'</small></div>'+
      '<p class="muted" style="margin:6px 0 8px;font-size:12.5px">'+ds.length+' school days · '+withE.length+' children with entries · <b style="color:#a32d2d">'+call+' with 3+ in one type (to call)</b></p>'+
      '<div class="crwrap"><table class="crt"><tr><th class="crnm">Child</th>'+CRC.map(x=>'<th><i style="background:'+x[2]+'"></i>'+({L:'Late',B:'Bus late',U:'Unif.',E:'Early',S:'SB miss',A:'Absent'}[x[0]])+'</th>').join('')+'</tr>'+
      withE.map(r=>{const open=CRS.open===r.k.id;const cellOpen=CRS.cell.startsWith(r.k.id+'|')?CRS.cell.split('|')[1]:'';
        let row='<tr'+(open?' class="cron"':'')+'><td class="crnm" data-crk="'+r.k.id+'"><b>'+esc(r.k.name)+'</b><small>'+r.tot+' entries ▸</small></td>'+CRC.map(x=>crCell(r.n[x[0]],x[0]).replace('__ID__',r.k.id)).join('')+'</tr>';
        if(cellOpen){const L=CRL[cellOpen];const list=Object.keys(r.per).sort().map(d=>{const e=r.per[d].find(e=>e[0]===cellOpen);return e?fmtD(d)+(e[1]?' ('+e[1]+')':''):''}).filter(Boolean);
          row+='<tr><td colspan="7" class="crdet"><b style="color:'+L[2]+'">'+L[1]+' – '+list.length+'×</b> '+esc(list.join(' · '))+'</td></tr>'}
        if(open)row+='<tr><td colspan="7" class="crdet">'+crCal(r.k,ds,r.per)+'<div class="crlegs">'+CRC.filter(x=>r.n[x[0]]).map(x=>'<span style="background:'+x[2]+';color:'+x[3]+'">'+x[1]+' '+r.n[x[0]]+'×</span>').join('')+'</div></td></tr>';
        return row}).join('')+
      (zero.length?'<tr><td colspan="7" class="crzero" data-crz="1">'+(CRS.zero?'▾ ':'▸ ')+zero.length+' children with no entries – all clear'+(CRS.zero?': '+esc(zero.map(r=>r.k.name).join(', ')):'')+'</td></tr>':'')+
      '<tr class="crtot"><td class="crnm"><b>Section total</b></td>'+CRC.map(x=>'<td style="background:'+x[2]+';color:'+x[3]+'">'+T[x[0]]+'</td>').join('')+'</tr></table></div>'+
      '<p class="muted" style="margin:8px 0 0;font-size:11.5px">Tap a number to see its dates · tap a name for the calendar. Late = came late at the gate; Bus late = boarded the bus late (Transport Operations); Stay back missed = on the regular stay back list but marked not staying.</p></div>'});
  el.innerHTML=h}
function renderDay(){
  {const t=LS.get('dayTab','DAY');$('dayTabs').innerHTML=[['DAY','📋 Day Summary'],['CR','📊 Class performance']].map(x=>'<button class="'+(t===x[0]?'on':'')+'" data-daytab="'+x[0]+'">'+x[1]+'</button>').join('');
   ['dayTop','dayBody'].forEach(i=>$(i).classList.toggle('hide',t==='CR'));$('crWrap').classList.toggle('hide',t!=='CR');if(t==='CR'){renderCR();return}}
  $('dayH').textContent='Day Summary – '+fmtDL(S.date);cpRender('dayCp','day');const D=dayData();const DA=allDoubts();
  const kp=[['Late Comers'+timesChips(D.late,'LATE'),D.late.length,'LATE'],['Bus Late Comers'+timesChips(D.busLate,'BLATE'),D.busLate.length,'LATE'],['Early Leavers'+timesChips(D.early,'EARLY'),D.early.length,'EARLY'],['Stay Back',D.sb.length,'SB'],['Uniform Defaulters',D.unif.length,'A'],['Stay Back Doubts received',DA.length,'LATE'],['Unresolved doubts',DA.filter(x=>x.pending).length,DA.filter(x=>x.pending).length?'A':'SB'],['Lunches received',ldItems().length+(ldItems().some(x=>!x.del)?' <small style="font-size:12px">('+ldItems().filter(x=>!x.del).length+' pending)</small>':''),'SB'],['Errors',errRows([S.date]).length,'A'],['Smart Study present',(()=>{const L=SMT_CLS().filter(c=>cpHas('day',c)).flatMap(c=>smtMembers(c));return L.filter(m=>(smtDay(m.k.id)||{}).p==='P').length+' <small style="font-size:12px">of '+L.length+'</small>'})(),'P']];
  $('dayBody').innerHTML='<div class="daykp">'+kp.map(x=>'<div class="c-'+x[2]+'"><b>'+x[1]+'</b><span>'+x[0]+'</span></div>').join('')+'</div>'+
    '<div class="card">'+catHead('Late Comers',D.late.length,'LATE')+timesChips(D.late,'LATE')+strips(D.late,r=>nrow(timesTag(r.k.id,'LATE')+esc(r.k.name),dots([esc(modeLabel(r.k)),esc(r.g.rem),r.g.by?'by '+esc(byShort(r.g.by)):'']),'<span class="tag t-LATE">'+esc(r.g.in.time||'')+'</span>'),{empty:'No late comers.'})+'</div>'+
    '<div class="card">'+catHead('Bus Late Comers – boarded the bus late',D.busLate.length,'LATE')+'<p class="muted" style="margin:0 0 6px">Marked in Transport Operations. Not counted in Late Comers above.</p>'+timesChips(D.busLate,'BLATE')+strips(D.busLate,r=>nrow(timesTag(r.k.id,'BLATE')+esc(r.k.name),dots([esc(modeLabel(r.k)),r.g.rem?'<b>'+esc(r.g.rem)+'</b>':'',r.g.by?'by '+esc(byShort(r.g.by)):'']),r.g.in.time?'<span class="tag t-LATE">'+esc(r.g.in.time)+'</span>':''),{empty:'No bus late comers.'})+'</div>'+
    '<div class="card">'+catHead('Early Leavers',D.early.length,'EARLY')+timesChips(D.early,'EARLY')+strips(D.early,r=>nrow(timesTag(r.k.id,'EARLY')+esc(r.k.name),dots(['Regular: '+esc(modeLabel(r.k)),r.g.rem?'<b>'+esc(r.g.rem)+'</b>':'',r.g.by?'by '+esc(byShort(r.g.by)):'']),'<span class="tag t-EARLY">Left '+esc(r.g.out.time||'')+'</span>'),{empty:'No early leavers.'})+'</div>'+
    '<div class="card">'+catHead('Stay Back',D.sb.length,'SB')+strips(D.sb,r=>nrow(esc(r.k.name),dots([esc(modeLabel(r.k)),esc(sbSrc(r.k))]),''),{empty:'No stay back students.'})+'</div>'+
    '<div class="card">'+catHead('Uniform Defaulters',D.unif.length,'A')+strips(D.unif,r=>nrow(esc(r.k.name),'<span class="tag t-A" style="white-space:normal">'+esc(unifTxt(r.g.unif))+'</span><br>'+dots([esc(modeLabel(r.k)),esc(r.g.unif.rem),r.g.unif.by?'Logged by '+esc(byShort(r.g.unif.by))+(r.g.unif.time?' '+esc(r.g.unif.time):''):'']),''),{empty:'No uniform defaulters.'})+'</div>'+
    '<div class="card">'+catHead('Stay Back Doubt – confirm with parent',D.doubt.length,'LATE')+strips(D.doubt,r=>nrow(esc(r.k.name),dots([esc(modeLabel(r.k)),'Marked by '+esc(byShort((S.sb[seg(r.k.cls)]||{}).by||''))]),''),{empty:'No doubt cases.'})+'</div>'+
    '<div class="card">'+catHead('Stay Back Doubts – all received today',DA.length,'LATE')+'<p class="muted" style="margin:0 0 6px">'+DA.filter(x=>!x.pending).length+' resolved · <b>'+DA.filter(x=>x.pending).length+' unresolved</b></p>'+
      strips(DA,r=>nrow(esc(r.k.name),dots([esc(modeLabel(r.k)),'Posted '+esc(r.at||'–')+(r.by?' by '+esc(byShort(r.by)):''),r.pending?'<b style="color:var(--late)">Pending</b>':'Cleared '+esc(r.clr||'–')+(r.clrBy?' by '+esc(byShort(r.clrBy)):'')]),r.pending?'<span class="tag t-LATE">Pending</span>':'<span class="tag t-SB">'+esc(r.res||'Cleared')+'</span>'),{empty:'No stay back doubts today.'})+'</div>'+
    '<div class="card">'+catHead('Lunch Delivery',ldItems().length,'SB')+ldOverview()+(D.lunch.length?'<h3>Recorded on the earlier student screen</h3>'+strips(D.lunch,r=>{const L=r.g.lunch,d=L.del||L.recv;return nrow(esc(r.k.name),dots([esc(modeLabel(r.k)),d.by?'by '+esc(byShort(d.by)):'']),'<span class="tag t-P">'+esc(d.time)+'</span>')},{empty:''}):'')+'</div>'+
    '<div class="card">'+errHtml(errRows([S.date]).filter(r=>!r.k||cpHas('day',r.k.cls)),'day','Errors of the Day')+'</div>';
}
function dayText(){const D=dayData();const a=cpGet('day');let t='*FIS Day Summary – '+fmtDL(S.date)+'*'+(a.length?'\nClasses: '+a.map(secLbl).join(', '):'')+'\n';
  const blk=(title,rows,fn)=>{t+='\n*'+title+' ('+rows.length+')*\n';if(!rows.length){t+='None\n';return}const by={};rows.forEach(r=>(by[r.k.cls]=by[r.k.cls]||[]).push(r));
    CLASSES.filter(c=>by[c]).forEach(c=>{t+='_'+clsName(c)+'_\n';by[c].sort((x,y)=>x.k.name.localeCompare(y.k.name)).forEach((r,i)=>{t+=(i+1)+'. '+r.k.name+fn(r)+'\n'})})};
  blk('Late Comers',D.late,r=>' – '+(r.g.in.time||'')+' ('+modeLabel(r.k)+')');
  blk('Bus Late Comers (boarded the bus late)',D.busLate,r=>(r.g.in.time?' – '+r.g.in.time:'')+' ('+modeLabel(r.k)+')'+(r.g.rem?' – '+r.g.rem:''));
  blk('Early Leavers',D.early,r=>' – '+(r.g.out.time||'')+(r.g.rem?' – '+r.g.rem:'')+' ('+modeLabel(r.k)+')');
  blk('Stay Back',D.sb,r=>' ('+modeLabel(r.k)+')');
  blk('Uniform Defaulters',D.unif,r=>' – '+unifTxt(r.g.unif));
  blk('Stay Back Doubt',D.doubt,r=>' ('+modeLabel(r.k)+')');
  blk('Stay Back Doubts – all received today',allDoubts(),r=>' – posted '+(r.at||'–')+(r.pending?' – pending':' – cleared '+(r.clr||'–')+(r.res?' ('+r.res+')':'')));
  {const A=ldStats('SCH'),B=ldStats('SB');t+='\n*Lunch Delivery*\nSchool Lunch: received '+A.recv+', delivered '+A.del+', pending '+A.pend+'\nStayback Lunch: received '+B.recv+', delivered '+B.del+', pending '+B.pend+'\n';A.items.concat(B.items).filter(x=>!x.del).forEach((x,i)=>{t+=(i===0?'_Awaiting delivery_\n':'')+(i+1)+'. '+ldName(x.key)+' ('+ldClsOf(x.key)+') – received '+x.recv.time+'\n'})}
  if(D.lunch.length)blk('Lunch (earlier student screen)',D.lunch,r=>' – '+((r.g.lunch.del||r.g.lunch.recv).time||''));
  return t}
function schoolText(){const rows=schoolRows();const d=new Date(S.date+'T00:00');
  let t='*FIS Student List – '+d.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})+'*\n';let cur='';
  rows.sort((a,b)=>CLASSES.indexOf(a.k.cls)-CLASSES.indexOf(b.k.cls)||a.k.name.localeCompare(b.k.name)).forEach(r=>{if(r.k.cls!==cur){cur=r.k.cls;t+='\n*'+cur+'*\n'}
    t+='• '+r.k.name+' ('+modeLabel(r.k)+') – IN: '+r.inT+' | OUT: '+r.outT+(r.time?' | '+r.time:'')+(r.rem?' | '+r.rem:'')+'\n'});
  return t}

/* ALLOC */
function renderAlloc(){
  const ids=Object.keys(LEFT);
  $('leftList').innerHTML=ids.length?ids.map(id=>{const x=LEFT[id];const a=ALLKIDS[id];return '<div class="kid"><div class="nm"><div>'+esc(x.name||(a&&a.kid[1])||id)+'</div><span>'+esc(x.cls||'')+' · '+esc((a&&a.l)||'')+(x.note?' · '+esc(x.note):'')+'</span></div><button class="btn ghost sm" data-leftdel="'+id+'">↺ Restore</button></div>'}).join(''):'<span class="muted">None</span>';
  if(document.activeElement!==$('leftAdd'))$('leftAdd').innerHTML='<option value="">Remove a student (left / TC)…</option>'+Object.values(KID).sort((a,b)=>a.name.localeCompare(b.name)).map(k=>'<option value="'+k.id+'">'+esc(k.name)+' – '+esc(k.cls)+' ('+esc(VBY[k.v].l)+')</option>').join('');
  if(document.activeElement!==$('lateAfter'))$('lateAfter').value=S.lateAfter;
  if($('lateAfterPP')&&document.activeElement!==$('lateAfterPP'))$('lateAfterPP').value=ppCut();
  $('mgrList').innerHTML=S.managers.length?S.managers.map((m,i)=>'<span class="tag t-VEH" style="font-size:13px;padding:6px 10px">'+esc(m)+' <button class="x" style="float:none;font-size:16px;padding:0 0 0 6px;color:var(--brand)" data-mgrdel="'+i+'">×</button></span>').join(''):'<span class="muted">No managers added yet.</span>';
  $('allocT').innerHTML='<tr><th>Vehicle</th><th>Students</th><th>Default In-charge</th><th>Assigned In-charge</th></tr>'+VEH.map(v=>'<tr><td><b>'+esc(v.l)+'</b></td><td>'+v.kids.length+'</td><td class="l muted">'+esc(defaultStaff(v))+'</td><td class="l"><select data-alloc="'+v.k+'" style="min-width:170px">'+STAFF.map(s=>'<option'+(s===staffOf(v.k)?' selected':'')+'>'+esc(s)+'</option>').join('')+'</select></td></tr>').join('');
}

/* ---------- events ---------- */
document.addEventListener('click',async e=>{
  const t=e.target.closest('button,[data-haact],[data-crk],[data-crc],[data-crz],[data-dsca],[data-smtcls],[data-wbdot],[data-tclist],[data-pick],[data-unif],[data-veh],#mbg,#fobg');if(!t)return;
  if(t.dataset.repv){$('dashV').value=t.dataset.repv;if(S.view==='dash')LS.set('repV',t.dataset.repv);render();return}
  if(t.dataset.repf!==undefined){$('dashF').value=t.dataset.repf;render();return}
  if(t.dataset.reps!==undefined){$('dashS').value=t.dataset.reps;render();return}
  if(t.dataset.v){setView(t.dataset.v);return}
  if(t.dataset.pvan){const id=t.dataset.pvan;const kids=Object.assign({},S.privVan);if(kids[id])delete kids[id];else kids[id]=true;await store.set('config/privateVan',{kids,ts:Date.now()});toast(KID[id].name+' → '+(kids[id]?'Private Van':'By Walk'));renderFO();return}
  if(t.id==='mgrAdd'){const n=$('mgrName').value.trim();if(!n)return;if(S.managers.includes(n)||STAFF.includes(n)){toast('Already in the list');return}
    await store.set('config/managers',{names:S.managers.concat([n]),ts:Date.now()});$('mgrName').value='';toast(n+' added as manager');return}
  if(t.dataset.mgrdel!==undefined){const i=+t.dataset.mgrdel;const n=S.managers[i];const names=S.managers.filter((_,j)=>j!==i);await store.set('config/managers',{names,ts:Date.now()});toast(n+' removed');return}
  if(t.dataset.chk){const [key,val]=t.dataset.chk.split(':');const cur=S.derr[S.depVeh]||{};const checks=Object.assign({},cur.checks||{});checks[key]=checks[key]===val?null:val;checks[key+'By']=markBy('depStaff',S.depVeh);await saveDerr(S.depVeh,{checks});return}
  if(t.id==='derrAdd'){const cur=S.derr[S.depVeh]||{};const it={type:$('derrType').value,kid:$('derrKid').value,rem:$('derrRem').value.trim(),by:markBy('depStaff',S.depVeh),time:nowT(),ts:Date.now()};
    await saveDerr(S.depVeh,{items:(cur.items||[]).concat([it])});toast('Error added');return}
  if(t.dataset.derrdel!==undefined){const cur=S.derr[S.depVeh]||{};const items=(cur.items||[]).filter((_,i)=>i!==+t.dataset.derrdel);await saveDerr(S.depVeh,{items});return}
  if(t.id==='wkRefresh'){S.weekTick=(S.weekTick||0)+1;WK.key='';renderDash();return}
  if(t.dataset.recper){S.recPer=t.dataset.recper;renderDash();return}
  if(t.dataset.recseg){S.recSeg=t.dataset.recseg;renderDash();return}
  if(t.dataset.dsp){S.dsP=t.dataset.dsp;S.dsSel='';renderDash();return}
  if(t.dataset.dsc!==undefined){S.dsSel=S.dsSel===t.dataset.dsc?'':t.dataset.dsc;renderDash();return}
  if(t.dataset.dsca!==undefined){S.dsCa=S.dsCa===t.dataset.dsca?'':t.dataset.dsca;renderDash();if(S.dsCa)setTimeout(()=>{const d=$('dsCaDrill');if(d)d.scrollIntoView({behavior:'smooth',block:'start'})},60);return}
  if(t.dataset.dsgo==='recDOUBT'){S.recSeg='DOUBT';$('dashV').value='rec';if(S.view!=='home')setView('home');else renderDash();return}
  if(t.dataset.dsgo){const g=t.dataset.dsgo;if(g==='rec'){$('dashV').value='rec';if(S.view!=='home')setView('home');else renderDash()}else setView(g);return}
  if(t.id==='recRefresh'){S.recTick=(S.recTick||0)+1;RG.key='';renderDash();return}
  if(t.dataset.derrcp!==undefined||t.dataset.derrwa!==undefined){const v=VEH.find(x=>x.k===S.depVeh);const it=((S.derr[S.depVeh]||{}).items||[])[+(t.dataset.derrcp!==undefined?t.dataset.derrcp:t.dataset.derrwa)];if(!it)return;const m=errMsg(S.date,v,it);if(t.dataset.derrwa!==undefined)await waSend(m);else await copyTxt(m);return}
  if(t.dataset.derrall){const v=VEH.find(x=>x.k===S.depVeh);const its=(S.derr[S.depVeh]||{}).items||[];const m='*Bus Errors – '+v.l+' – '+fmtD(S.date)+'*\nDuty: '+staffOf(v.k)+'\n'+its.map((it,i)=>{const k=it.kid&&KID[it.kid];return (i+1)+'. '+it.type+(k?' – '+k.name+' ('+shortCls(k.cls)+')':'')+(it.rem?' – '+it.rem:'')+(it.by?' [by '+it.by+(it.time?' '+it.time:'')+']':'')}).join('\n');if(t.dataset.derrall==='wa')await waSend(m);else await copyTxt(m);return}
  if(t.dataset.berrcp!==undefined||t.dataset.berrwa!==undefined){const r=BERR_ROWS[+(t.dataset.berrcp!==undefined?t.dataset.berrcp:t.dataset.berrwa)];if(!r)return;const m=errMsg(r.d,r.v,{type:r.type,kid:r.kid,rem:r.rem,by:r.by});if(t.dataset.berrwa!==undefined)await waSend(m);else await copyTxt(m);return}
  if(t.id==='berrDetCopy'){await copyTxt(busErrDetText());return}
  if(t.id==='berrDetWa'){await waSend(busErrDetText());return}
  if(t.id==='berrDayWa'||t.id==='berrDayCp'){const f=$('dashF').value;const m=busErrDayText(VEH.filter(v=>!f||v.t===f));if(t.id==='berrDayWa')await waSend(m);else await copyTxt(m);return}
  if(t.id==='berrCopy'){const f=$('dashF').value;const txt=busErrText(VEH.filter(v=>!f||v.t===f));try{await navigator.clipboard.writeText(txt);toast('Copied')}catch(err){showText(txt)}return}
  if(t.id==='unifCopy'){const txt=unifMonthlyText();try{await navigator.clipboard.writeText(txt);toast('Copied')}catch(err){showText(txt)}return}
  if(t.id==='goVday'){LS.set('repV','today');$('dashV').value='today';setView('dash');return}
  if(t.id==='csvDay'){exportDayCsv();return}
  if(t.id==='csvMonth'){toast('Preparing the month…');for(let i=0;i<60&&(await loadMonthGate(),MG.loading);i++)await new Promise(r=>setTimeout(r,500));exportMonthCsv();return}
  if(t.dataset.recview){S.recView=t.dataset.recview;render();return}
  if(t.dataset.recveh!==undefined&&t.closest('#dashExtra')){S.recVeh=t.dataset.recveh;render();return}
  if(t.id==='vdCopy'){const txt=vehDayText();try{await navigator.clipboard.writeText(txt);toast('Copied')}catch(err){showText(txt)}return}
  if(t.dataset.vdday){const x=new Date(S.date+'T00:00');x.setDate(x.getDate()+(+t.dataset.vdday));if(x.getDay()===0)x.setDate(x.getDate()+(+t.dataset.vdday));$('date').value=ymd(x);$('date').dispatchEvent(new Event('change',{bubbles:true}));return}
  if(t.id==='vwCopy'){const txt=vehWiseText();try{await navigator.clipboard.writeText(txt);toast('Copied')}catch(err){showText(txt)}return}
  if(t.id==='lateCopy'){const txt=lateMonthlyText();try{await navigator.clipboard.writeText(txt);toast('Copied')}catch(err){showText(txt)}return}
  if(t.id==='recCopy'){const txt=recText();try{await navigator.clipboard.writeText(txt);toast('Copied')}catch(err){showText(txt)}return}
  if(t.dataset.mchk){const [k,v]=t.dataset.mchk.split(':');mDraft[k]=mDraft[k]===v?null:v;renderDutyVeh();return}
  if(t.dataset.chip){const c=t.dataset.chip;const s=new Set(selClasses());s.has(c)?s.delete(c):s.add(c);setClasses(CLASSES.filter(x=>s.has(x)));return}
  if(t.dataset.chipgrade){const g=t.dataset.chipgrade;const secs=CLASSES.filter(c=>c.split(' - ')[0]===g);const s=new Set(selClasses());const all=secs.every(c=>s.has(c));secs.forEach(c=>all?s.delete(c):s.add(c));setClasses(CLASSES.filter(x=>s.has(x)));return}
  if(t.dataset.chipall!==undefined){setClasses(t.dataset.chipall==='1'?CLASSES.slice():[]);return}
  if(t.dataset.seg){S.sbSeg=t.dataset.seg;LS.set('sbSeg',S.sbSeg);render();return}
  if(t.dataset.depopen){S.depVeh=t.dataset.depopen;depDraft=null;render();window.scrollTo(0,0);return}
  if(t.id==='depBack'){S.depVeh=null;depDraft=null;render();return}
  if(t.dataset.dtg){const n=t.dataset.dtg;if(depDraft[n])delete depDraft[n];else depDraft[n]=true;renderDep();return}
  if(t.id==='depAll'){depRows(VBY[S.depVeh]).forEach(r=>{if(r.i.go)depDraft[r.k[0]]=true});renderDep();return}
  if(t.id==='depClr'){depDraft={};renderDep();return}
  if(t.id==='depSave'){const v=VBY[S.depVeh];const go=v.kids.filter(k=>depInfo(v.k+'-'+k[0]).go).length;
    await store.set('att/'+S.date+'/out/'+v.k,{marks:sortObj(depDraft),going:go,by:markBy('depStaff',v.k),time:nowT(),submitted:true,ts:Date.now()});toast(v.l+' departure saved');S.depVeh=null;depDraft=null;render();return}
  if(t.dataset.open){S.openVeh=t.dataset.open;draft=null;mDraft=null;render();window.scrollTo(0,0);return}
  if(t.id==='backV'){S.openVeh=null;draft=null;mDraft=null;render();return}
  if(t.dataset.fu){HG.key='';fuPick=t.dataset.fu.split('|');fuDraft=null;$('modalRoot').innerHTML='';renderFuPop();return}
  if(t.dataset.fucall){const dr=fuDraft||{};dr.rem=$('fuRem').value;dr.parent=$('fuPar').value;dr.call=dr.call===t.dataset.fucall?'':t.dataset.fucall;fuDraft=dr;renderFuPop();return}
  if(t.id==='fuSave'){await saveFu();return}
  if(t.id==='fuClose'){fuPick=null;fuDraft=null;$('modalRoot').innerHTML='';return}
  if(t.dataset.vfu){vfuPick=t.dataset.vfu.split('|');$('modalRoot').innerHTML='';renderVfuPop();return}
  if(t.dataset.vact!==undefined){const r0=$('vfuRem').value;const cur=vfuPick[3]!==undefined?vfuPick[3]:'';vfuPick[3]=cur===t.dataset.vact?'':t.dataset.vact;$('modalRoot').innerHTML='';renderVfuPop();$('vfuRem').value=r0;return}
  if(t.id==='vfuSave'){await saveVfu();return}
  if(t.id==='vfuClose'){vfuPick=null;$('modalRoot').innerHTML='';return}
  if(t.dataset.recpre){recPreset(t.dataset.recpre);renderDash();return}
  if(t.dataset.remmode){LS.set('remMode',t.dataset.remmode);render();return}
  if(t.dataset.tcseg){LS.set('tcSeg',t.dataset.tcseg);render();return}
  if(t.dataset.tclist){LS.set('tcList_'+tcSegNow(),t.dataset.tclist);render();return}
  if(t.dataset.tccall){LS.set('tcCall',t.dataset.tccall);render();return}
  if(t.dataset.remf){const [k,v]=t.dataset.remf.split('|');LS.set(k,v);render();return}
  if(t.id==='remCopy'){waSend(LS.get('remMode','TC')==='TC'?tcText():remText());return}
  if(t.dataset.unif){if(needBy('unifBy'))return;unifPick=t.dataset.unif;unifDraft=null;renderUnifPop();return}
  if(t.dataset.uitem){unifDraft.has(t.dataset.uitem)?unifDraft.delete(t.dataset.uitem):unifDraft.add(t.dataset.uitem);const r=$('unifRem').value;renderUnifPop();$('unifRem').value=r;return}
  if(t.id==='unifClose'){unifPick=null;unifDraft=null;$('modalRoot').innerHTML='';return}
  if(t.id==='unifSave'){if(!unifDraft.size){toast('Tick at least one defect');return}await saveUnif(UNIF.map(x=>x[0]).filter(i=>unifDraft.has(i)));return}
  if(t.id==='unifClear'){await saveUnif([]);return}
  if(t.dataset.leftdel){const id=t.dataset.leftdel;await settingsSave(x=>{x.left=Object.assign({},x.left||{});delete x.left[id];return x});return}
  if(t.dataset.tg){const n=t.dataset.tg;const auto=VBY[S.openVeh].t==='Auto'&&!/^x/.test(n);draft[n]=draft[n]==='P'?'A':(draft[n]==='A'&&auto)?'PD':'P';if(draft[n]!=='PD'&&mDraft.depBy)delete mDraft.depBy[n];renderDutyVeh();return}
  if(t.dataset.depby){const [n,w]=t.dataset.depby.split(':');mDraft.depBy=mDraft.depBy||{};if(w==='PARENT')mDraft.depBy[n]='PARENT';else delete mDraft.depBy[n];renderDutyVeh();return}
  if(t.dataset.exdel){delete mDraft.extra[t.dataset.exdel];delete draft[t.dataset.exdel];renderDutyVeh();return}
  if(t.id==='exAdd'){const nm=$('exName').value.trim();if(!nm){toast('Type the student name');return}const x='x'+Date.now().toString(36);mDraft.extra[x]={name:nm,cls:$('exCls').value||''};{const kid=exKidId(mDraft.extra[x]);if(kid&&KID[kid].v!==S.openVeh)Object.assign(mDraft.extra[x],{id:kid,from:VBY[KID[kid].v].l})}draft[x]='P';renderDutyVeh();return}
  if(t.id==='allP'){VBY[S.openVeh].kids.forEach(k=>{if(!draft[k[0]])draft[k[0]]='P'});Object.keys(mDraft.extra||{}).forEach(x=>{if(!draft[x])draft[x]='P'});renderDutyVeh();return}
  if(t.id==='clrV'){draft={};if(mDraft)mDraft.depBy={};renderDutyVeh();return}
  if(t.id==='saveV'){const v=VBY[S.openVeh];const un=v.kids.filter(k=>!draft[k[0]]).length;
    if(un&&!t.dataset.confirm){t.dataset.confirm=1;t.textContent=un+' not marked – tap again to save';return}
    await store.set('att/'+S.date+'/veh/'+v.k,{marks:sortObj(draft),by:markBy('dutyStaff',v.k),time:nowT(),arr:$('arrT').value||'',driverU:(mDraft||{}).driverU||null,condU:(mDraft||{}).condU||null,depBy:(mDraft||{}).depBy||{},extra:(mDraft||{}).extra||{},submitted:true,ts:Date.now()});
    toast(v.l+' saved');S.openVeh=null;draft=null;mDraft=null;render();return}
  if(t.dataset.pick){const fb=t.dataset.foby;if(needBy(fb==='late'?'lateBy':fb==='early'?'earlyBy':'gateBy'))return;gatePick=t.dataset.pick;gDraft=null;foBy=fb==='late'?$('lateBy').value:fb==='early'?$('earlyBy').value:null;
    if(fb==='early'){const g=S.gate[gatePick]||{};gDraft={in:g.in&&g.in.type||null,out:'EARLY'}}
    if(t.dataset.foby==='late'){const g=S.gate[gatePick]||{};gDraft={in:g.in&&g.in.type?g.in.type:(nowHM()>kidCut(gatePick)?'LATE':'PRES'),out:g.out&&g.out.type||null}}
    renderFO();return}
  if(t.id==='gx'||(t.id==='fobg'&&e.target.id==='fobg')){gatePick=null;gDraft=null;$('modalRoot').innerHTML='';return}
  if(t.dataset.gopt){const [side,type]=t.dataset.gopt.split(':');const g=S.gate[gatePick]||{};
    if(!gDraft)gDraft={in:g.in&&g.in.type||null,out:g.out&&g.out.type||null};
    gDraft.rem=$('gRem').value;gDraft.inT=$('gInT').value;gDraft.outT=$('gOutT').value;gDraft[side]=gDraft[side]===type?null:type;renderFO();return}
  if(t.id==='gErrAdd'){const by=foBy||$('gateBy').value;if(by===ALLBY){toast('Choose your name in "Marked by" first');return}const rem=$('gErrRem').value.trim();if($('gErrT').value==='Other'&&!rem){toast('Write what happened');return}
    const g=S.gate[gatePick]||{};const errs=(g.errs||[]).concat([{ph:$('gErrPh').value,type:$('gErrT').value,rem,by,time:nowT(),ts:Date.now()}]);
    await store.set('att/'+S.date+'/gate/'+gatePick,Object.assign({},g,{errs,ts:Date.now()}));toast('Error recorded');renderFO();return}
  if(t.dataset.gerrdel!==undefined){const g=S.gate[gatePick]||{};const errs=(g.errs||[]).slice();errs.splice(+t.dataset.gerrdel,1);await store.set('att/'+S.date+'/gate/'+gatePick,Object.assign({},g,{errs,ts:Date.now()}));toast('Error removed');renderFO();return}
  if(t.id==='gSave'){const g=S.gate[gatePick]||{};const d=gDraft||{in:g.in&&g.in.type||null,out:g.out&&g.out.type||null};
    const path='att/'+S.date+'/gate/'+gatePick;
    const keep={};Object.keys(g).forEach(k=>{if(!['in','out','by','rem','ts'].includes(k))keep[k]=g[k]});
    if(!d.in&&!d.out){if(Object.keys(keep).length)await store.set(path,Object.assign(keep,{ts:Date.now()}));else await store.del(path)}
    else{const body=Object.assign(keep,{by:foBy||$('gateBy').value,rem:$('gRem').value.trim(),ts:Date.now()});
      if(d.in)body.in={type:d.in,time:hm12($('gInT').value||nowHM())};
      if(d.out)body.out={type:d.out,time:hm12($('gOutT').value||nowHM())};
      await store.set(path,body)}
    toast(KID[gatePick].name+' saved');gatePick=null;gDraft=null;foBy=null;$('modalRoot').innerHTML='';render();return}
  if(t.dataset.sb){const id=t.dataset.sb,sg=seg(KID[id].cls);S.sbDraft=S.sbDraft||{};const d=S.sbDraft[sg]=S.sbDraft[sg]||{};const cur=sbState(id);const v=id in d?d[id]:cur;const nx=v===true?false:v===false?'D':true;
    if(nx===cur)delete d[id];else d[id]=nx;if(!Object.keys(d).length)delete S.sbDraft[sg];render();return}
  if(t.dataset.cpall!==undefined){cpSet(t.dataset.cpall,[]);return}
  if(t.dataset.cpg){const [key,g]=t.dataset.cpg.split('|');const secs=CLASSES.filter(c=>c.split(' - ')[0]===g);const a=new Set(cpGet(key));const all=secs.every(c=>a.has(c));secs.forEach(c=>all?a.delete(c):a.add(c));cpSet(key,[...a]);return}
  if(t.dataset.cps){const [key,c]=t.dataset.cps.split('|');const a=new Set(cpGet(key));a.has(c)?a.delete(c):a.add(c);cpSet(key,[...a]);return}
  if(t.dataset.lappr){LS.set('lunchTyp',t.dataset.lappr);render();return}
  if(t.dataset.dlvt){LS.set('dlvTab',t.dataset.dlvt);render();return}
  if(t.dataset.lds!==undefined){LS.set('ldS',t.dataset.lds);render();return}
  if(t.dataset.lrf){const [k,v]=t.dataset.lrf.split('|');LS.set(k,v);render();return}
  if(t.dataset.ldf!==undefined){LS.set('ldF',t.dataset.ldf);render();return}
  if(t.dataset.lddir){if(!canDel()){toast('Only Floor / Primary Managers and Admin mark Delivered');return}const k='D|'+t.dataset.lddir,[l,key]=t.dataset.lddir.split('|');
    if(!(LD_ARM.k===k&&Date.now()-LD_ARM.t<3000)){LD_ARM={k,t:Date.now()};t.classList.add('armed');t.textContent='Tap again to confirm';clearTimeout(window._ldarm);window._ldarm=setTimeout(()=>{if(LD_ARM.k===k){LD_ARM={k:'',t:0};renderDlv()}},3000);return}
    LD_ARM={k:'',t:0};clearTimeout(window._ldarm);const ok=await ldDirect(l,key);toast(ok?ldName(key)+' – delivered '+nowT()+' (not marked at gate)':'Already marked');render();return}
  if(t.dataset.ldrecv){if(!canRecv()){toast('Only security guards and Admin mark Received');return}const k=t.dataset.ldrecv,[l,key]=k.split('|');
    if(!(LD_ARM.k===k&&Date.now()-LD_ARM.t<3000)){LD_ARM={k,t:Date.now()};t.classList.add('armed');t.textContent='Tap again to confirm';clearTimeout(window._ldarm);window._ldarm=setTimeout(()=>{if(LD_ARM.k===k){LD_ARM={k:'',t:0};renderDlv()}},3000);return}
    LD_ARM={k:'',t:0};clearTimeout(window._ldarm);if(ldItems(l).some(x=>x.key===key)){toast('Already received – locked');render();return}
    const ok=await ldRecv(l,key);toast(ok?ldName(key)+' – lunch received '+nowT()+' 🔒':'Already received – locked');render();return}
  if(t.dataset.ldur){const id=t.dataset.ldur,x=S.ss[id];if(!x||x.off)return;if(Date.now()-(LD_DELAT[id]||0)<4000)return;if(x.del){toast('Already delivered – undo Delivered first');return}
    if(!(canSt()||(canRecv()&&x.recv.by===meBy()))){toast('Only the guard who received it, or Admin, can undo');return}
    if(!confirm('Undo “Received” for '+ldName(x.key)+' (received '+x.recv.time+')?'))return;await ldSet(id,v=>Object.assign(v,{off:true,offBy:meBy(),offAt:nowT()}));toast('Received undone');render();return}
  if(t.dataset.ldundo){if(!canDel()){toast('Only Floor / Primary Managers and Admin can undo Delivered');return}const id=t.dataset.ldundo,x=S.ss[id];if(!x||!x.del)return;
    /* 18 Dec: a second (double) tap on Delivered landed on 'undo' and silently removed the delivery – ignore taps right after marking, and always ask */
    if(Date.now()-(LD_DELAT[id]||0)<4000)return;if(!confirm('Undo Delivered for '+ldName(x.key)+'?\n\nOnly do this if it was marked by mistake.'))return;
    if(x.recv&&x.recv.direct){await ldSet(id,v=>Object.assign(v,{off:true,offBy:meBy(),offAt:nowT()}));LD_DELAT[id]=Date.now();toast('Delivered undone');render();return}
    await ldSet(id,v=>Object.assign(v,{del:null,delUndo:(v.delUndo||[]).concat([{del:v.del,by:meBy(),at:nowT()}]).slice(-10)}));toast('Delivered undone');render();return}
  if(t.dataset.lddel){LD_DELAT[t.dataset.lddel]=Date.now();if(!canDel()){toast('Only Floor / Primary Managers and Admin mark Delivered');return}const id=t.dataset.lddel;if((S.ss[id]||{}).del){toast('Already delivered – locked');return}await ldSet(id,x=>Object.assign(x,{del:{time:nowT(),by:meBy()}}));toast(ldName(S.ss[id].key)+' – delivered '+nowT());render();return}
  if(t.dataset.secp){const q=t.dataset.secp;const x=q.indexOf('|');secPick(q.slice(0,x),q.slice(x+1));return}
  if(t.dataset.hatab){LS.set('haTab',t.dataset.hatab);render();return}
  if(t.dataset.hahouse||t.dataset.hacat||t.dataset.haclub!==undefined){const k=t.dataset.hahouse?'haHouse':t.dataset.hacat?'haCatSel':'haClub';const v=t.dataset.hahouse||t.dataset.hacat||t.dataset.haclub;
    let a=String(LS.get(k,'')||'').split('~').filter(Boolean);if(!v||v==='ALL')a=[];else a=a.includes(v)?a.filter(x=>x!==v):a.concat(v);LS.set(k,a.join('~'));if(k==='haCatSel')LS.set('haOpen','');render();return}
  if(t.dataset.haact){LS.set('haOpen',LS.get('haOpen','')===t.dataset.haact?'':t.dataset.haact);render();return}
  if(t.dataset.daytab){LS.set('dayTab',t.dataset.daytab);render();return}
  if(t.dataset.crr){LS.set('crRange',t.dataset.crr);CRS.open='';CRS.cell='';render();return}
  if(t.dataset.crk){CRS.open=CRS.open===t.dataset.crk?'':t.dataset.crk;render();return}
  if(t.dataset.crc){CRS.cell=CRS.cell===t.dataset.crc?'':t.dataset.crc;render();return}
  if(t.dataset.crz){CRS.zero=!CRS.zero;render();return}
  if(t.dataset.sbview){LS.set('sbView',t.dataset.sbview);render();return}
  if(t.dataset.sbper){LS.set('sbRegPer',t.dataset.sbper);render();return}
  if(t.dataset.rpday){$('date').value=t.dataset.rpday;$('date').dispatchEvent(new Event('change',{bubbles:true}));return}
  if(t.dataset.rpwk){const x=new Date(S.date+'T00:00');x.setDate(x.getDate()+(+t.dataset.rpwk));$('date').value=ymd(x);$('date').dispatchEvent(new Event('change',{bubbles:true}));return}
  if(t.dataset.rpord){LS.set('rpOrd',t.dataset.rpord);render();return}
  if(t.dataset.rpf!==undefined){RPLS.f=RPLS.f===t.dataset.rpf?'':t.dataset.rpf;RPLS.v='';render();return}
  if(t.dataset.rpv){RPLS.v=RPLS.v===t.dataset.rpv?'':t.dataset.rpv;render();return}
  if(t.dataset.smttab){LS.set('smtTab',t.dataset.smttab);render();return}
  if(t.dataset.smtper){LS.set('smtPer',t.dataset.smtper);render();return}
  if(t.dataset.smtcls){cpSet('smt',[t.dataset.smtcls]);return}
  if(t.dataset.smtopen){S.smtOpen=S.smtOpen===t.dataset.smtopen?null:t.dataset.smtopen;render();return}
  if(t.dataset.smtmk){S.smtMk=S.smtMk===t.dataset.smtmk?null:t.dataset.smtmk;render();return}
  if(t.dataset.smtadd){if(!canSmt()){toast('Only Admin, Divyanshi, Sanjana, Sarita and Anita add students');return}const [id,f,to]=t.dataset.smtadd.split('|');const k=KID[id];if(!k)return;
    await smtSaveDoc(k.cls,d=>{d.kids[id]=Object.assign({},d.kids[id]&&!d.kids[id].rm?d.kids[id]:{},{by:meBy(),at:fmtD(S.date)+' '+nowT(),since:S.date},f?{from:f,to}:{});return d});$('smtQ').value='';toast(k.name+' added to Smart Study');render();return}
  if(t.dataset.smtrm){if(!canSmt())return;const id=t.dataset.smtrm;const k=KID[id];if(!confirm('Remove '+k.name+' from Smart Study? Past records stay.'))return;
    await smtSaveDoc(k.cls,d=>{if(d.kids[id])d.kids[id].rm={by:meBy(),at:fmtD(S.date)+' '+nowT()};return d});S.smtOpen=null;toast('Removed');render();return}
  if(t.dataset.smtset){if(!canSmt()){toast('View only');return}const [id,k,v]=t.dataset.smtset.split('|');await smtSetDay(id,d=>{if(d[k]===v)delete d[k];else d[k]=v;return d});render();return}
  if(t.dataset.smtslot){if(!canSmt())return;const a=t.dataset.smtslot.split('|');const id=a[0];let f=a[1],to=a[2];if(f==='custom'){f=$('smtF').value;to=$('smtT').value;if(!f||!to||smtMin(f,to)<=0){toast('Choose a From and a To time (To after From)');return}}
    const reg=$('smtReg')&&$('smtReg').checked;await smtSetDay(id,d=>Object.assign(d,{from:f,to}));if(reg)await smtSaveDoc(KID[id].cls,d=>{if(d.kids[id])Object.assign(d.kids[id],{from:f,to});return d});toast('Timing saved');render();return}
  if(t.dataset.smksave){if(!canSmt())return;const id=t.dataset.smksave;const mk=parseFloat($('smkM').value),mx=parseFloat($('smkX').value);if(isNaN(mk)||isNaN(mx)||mx<=0){toast('Enter marks and maximum marks');return}if(mk>mx){toast('Marks are more than the maximum');return}
    const rec={d:$('smkD').value||S.date,subj:$('smkS').value,les:$('smkL').value.trim(),test:$('smkT').value.trim(),max:mx,mk,by:meBy(),at:Date.now()};
    await smtSaveDoc(KID[id].cls,d=>{d.tests[id]=(d.tests[id]||[]).concat([rec]).slice(-60);return d});S.smtMk=null;toast('Marks saved');render();return}
  if(t.id==='smtCopy'){const tx=smtText();try{await navigator.clipboard.writeText(tx);toast('Copied – paste in WhatsApp')}catch(e){prompt('Copy this',tx)}return}
  if(t.dataset.ldst){if(!canLst()){toast('Only management sets Approved / Unapproved / NA');return}const [no,k]=t.dataset.ldst.split('|');const cur=ldStatus(no);
    await store.set('config/ss-lst_R'+no,Object.assign({},ldStDoc(no),{st:cur===k?'':k,by:meBy(),at:fmtD(S.date)+' '+nowT(),ts:Date.now()}));render();return}
  if(t.dataset.aprem){if(!canLst())return;const no=t.dataset.aprem;const el=$('apr_'+no);const v=el?el.value.trim():'';await store.set('config/ss-lst_R'+no,Object.assign({},ldStDoc(no),{rem:v,remBy:meBy(),remAt:fmtD(S.date)+' '+nowT(),ts:Date.now()}));toast('Remark saved');render();return}
  if(t.dataset.apf!==undefined){LS.set('apF',t.dataset.apf);render();return}
  if(t.dataset.ldadd){if(!(canRecv()||canDel())){toast('Your login cannot add lunch entries');return}const [l,kid]=t.dataset.ldadd.split('|');
    await store.set('att/'+S.date+'/ss/lt_'+l+'_'+kid,{by:meBy(),at:Date.now(),ts:Date.now()});toast(KID[kid].name+' added for today');if(l==='SCH'){$('ldQ').value=KID[kid].name.split(' ')[0]}else $('lsQ').value='';render();return}
  if(t.dataset.lregadd){if(!canSt())return;const k=KID[t.dataset.lregadd];if(!k)return;const rows=JSON.parse(JSON.stringify(lregRows()));const no=rows.reduce((m,r)=>Math.max(m,r[0]),0)+1;
    if(!confirm('Add '+k.name+' ('+shortCls(k.cls)+') to the fixed School Lunch list as line '+no+'? It will show every day.'))return;rows.push([no,[[k.name,shortCls(k.cls)]]]);
    await store.set('config/ss-lreg',{rows,by:meBy(),at:fmtD(S.date)+' '+nowT(),ts:Date.now()});toast(k.name+' added to the fixed list');render();return}
  if(t.dataset.lregdel){if(!canSt())return;const no=+t.dataset.lregdel;const row=lregRows().find(r=>r[0]===no);if(!row||!confirm('Remove line '+no+' ('+lregLabel(row)+') from the fixed School Lunch list? Past records stay.'))return;
    await store.set('config/ss-lreg',{rows:lregRows().filter(r=>r[0]!==no),by:meBy(),at:fmtD(S.date)+' '+nowT(),ts:Date.now()});toast('Line removed from the fixed list');render();return}
  if(t.dataset.lsbreg){if(!(canDel()||canSt())){toast('Only Floor / Primary Managers and Admin change the regular list');return}const [kid,on]=t.dataset.lsbreg.split('|');const k=KID[kid];if(!k)return;
    if(on==='1'){await lsbSave(c=>{c.kids[kid]={by:meBy(),at:fmtD(S.date)+' '+nowT()};delete c.off[kid];return c});toast(k.name+' added to the regular Stayback Lunch list');$('lsQ').value=''}
    else{if(!confirm('Remove '+k.name+' from the regular Stayback Lunch list? Today\'s and past entries stay.'))return;await lsbSave(c=>{delete c.kids[kid];c.off[kid]={by:meBy(),at:fmtD(S.date)+' '+nowT(),d:S.date};return c});toast(k.name+' removed from the regular list')}
    render();return}
  if(t.dataset.ldtx){const id=t.dataset.ldtx;await store.set('att/'+S.date+'/ss/'+id,Object.assign({},S.ss[id]||{},{off:true,offBy:meBy(),ts:Date.now()}));toast('Removed from today');render();return}
  if(t.dataset.dlvsel!==undefined){S.dlvSel=t.dataset.dlvsel;if(!S.dlvSel){$('dlvName').value='';setTimeout(()=>$('dlvName').focus(),0)}else $('dlvName').value=S.dlvSel;renderDlv();return}
  if(t.dataset.dlvtype){if(needBy('dlvBy'))return;const n=(S.dlvSel||$('dlvName').value||'').trim().replace(/\s+/g,' ');if(n.length<2){toast('Write the staff name first');$('dlvName').focus();return}
    await dlvStaffAdd(n,t.dataset.dlvtype);$('dlvName').value='';S.dlvSel='';toast(n+' – '+t.dataset.dlvtype+' added '+nowT());render();return}
  if(t.dataset.dlvfx){if(needBy('dlvBy'))return;if(!confirm('Remove this delivery entry?'))return;await dlvStaffDel(t.dataset.dlvfx);toast('Removed');render();return}
  if(t.id==='dlvCopy'){navigator.clipboard.writeText(dlvText()).then(()=>toast('Copied – paste in WhatsApp'),()=>toast('Copy failed'));return}
  if(t.dataset.wbt){LS.set('wbTab',t.dataset.wbt);LS.set('wbBox','');S.wbOpen=null;render();return}
  if(t.dataset.wbres){if(needBy('lunchBy'))return;const [id,c]=t.dataset.wbres.split('|');const T=wbTab();await wbSet(id,T,w=>{if(w.res===c)delete w.res;else w.res=c;return w});render();return}
  if(t.dataset.wbadd){if(needBy('lunchBy'))return;S.wbAdd=S.wbAdd||{};S.wbPCOpen=false;render();return}
  if(t.dataset.wbaddx){S.wbAdd=null;render();return}
  if(t.dataset.wbaddk){if(needBy('lunchBy'))return;const T=wbTab(),id=t.dataset.wbaddk;const why=($('wbAddWhy').value||'').trim();
    S.wbAdd.why=why;await wbSave(T+'|'+id,{why,src:'ADD',by:$('lunchBy').value,at:fmtD(S.date)+' '+nowT()});toast(KID[id].name+' added to '+WBN[T]);render();return}
  if(t.dataset.wbpc){if(needBy('lunchBy'))return;S.wbPCOpen=true;S.wbAdd=null;wbPCLoad();render();return}
  if(t.dataset.wbpcr){wbPCLoad(true);return}
  if(t.dataset.wbpcx){S.wbPCOpen=false;render();return}
  if(t.dataset.wbpck){if(needBy('lunchBy'))return;const T=wbTab();const [id,ref,dt]=t.dataset.wbpck.split('|');const row=WB_PC.rows.find(x=>String(x[0])===ref);
    await wbSave(T+'|'+id,{why:'Parent: '+String(row?row[8]:'').slice(0,160),src:'PC',ref,srcDate:dt,by:$('lunchBy').value,at:fmtD(S.date)+' '+nowT()});toast(KID[id].name+' added from Parent Connect');render();return}
  if(t.dataset.wbm){if(needBy('lunchBy'))return;const [id,m]=t.dataset.wbm.split('|');const T=wbTab(),by=$('lunchBy').value;
    await wbSet(id,T,w=>{if(w.met===+m){delete w.met;delete w.time;delete w.by;delete w.res;return w.rem?w:null}if(+m!==1)delete w.res;return Object.assign(w,{met:+m,time:nowT(),by})});render();return}
  if(t.dataset.wbcyc){if(needBy('lunchBy'))return;const id=t.dataset.wbcyc,T=wbTab(),by=$('lunchBy').value;const cur=wbDay(S.gate[id],T);const c=cur&&typeof cur.met==='number'?cur.met:null;const nx=WBCYC[(WBCYC.indexOf(c)+1)%WBCYC.length];
    await wbSet(id,T,w=>{if(nx===null){delete w.met;delete w.time;delete w.by;delete w.res;return w.rem?w:null}if(nx!==1)delete w.res;return Object.assign(w,{met:nx,time:nowT(),by})});render();return}
  if(t.dataset.wbdot){toast(t.dataset.wbdot);return}
  if(t.dataset.wbo){S.wbOpen=S.wbOpen===t.dataset.wbo?null:t.dataset.wbo;render();return}
  if(t.dataset.wbsv){if(needBy('lunchBy'))return;const key=t.dataset.wbsv,[T,id]=key.split('|'),by=$('lunchBy').value;const rem=($('wbRem').value||'').trim(),why=($('wbWhy').value||'').trim();
    const e=wbAll()[key]||{};if(why&&why!==e.why)await wbSave(key,Object.assign({},e,{why,editBy:by,editAt:nowT()}));
    await wbSet(id,T,w=>{if(rem)return Object.assign(w,{rem,remBy:by,remAt:nowT()});delete w.rem;return (w.met===1||w.met===0||w.met===2||w.met===3)?w:null});S.wbOpen=null;toast('Saved');render();return}
  if(t.dataset.wbdel){if(needBy('lunchBy'))return;const key=t.dataset.wbdel;const crem=(($('wbCloseRem')||{}).value||'').trim();if(!confirm('Close the '+WBN[key.split('|')[0]]+' case of '+KID[key.split('|')[1]].name+'?'+(crem?'\n\nRemark: '+crem:'')))return;
    await wbSave(key,Object.assign({},wbAll()[key]||{},{off:true,offBy:$('lunchBy').value,offAt:fmtD(S.date)+' '+nowT(),offDate:S.date},crem?{closeRem:crem}:{}));S.wbOpen=null;toast('Case closed');render();return}
  if(t.dataset.wbopen){if(needBy('lunchBy'))return;const key=t.dataset.wbopen;const e=wbAll()[key]||{};if(!confirm('Reopen the case of '+KID[key.split('|')[1]].name+'?'))return;
    const n=Object.assign({},e,{reopenBy:$('lunchBy').value,reopenAt:fmtD(S.date)+' '+nowT()});delete n.off;await wbSave(key,n);toast('Case reopened');render();return}
  if(t.dataset.wbshowc){S.wbShowClosed=!S.wbShowClosed;render();return}
  if(t.id==='wbCopy'){navigator.clipboard.writeText(wbText()).then(()=>toast('Copied – paste in WhatsApp'),()=>toast('Copy failed'));return}
  if(t.dataset.laladd){if(needBy('lunchBy'))return;S.lAddOpen=true;await lunchListSet(t.dataset.laladd,true);toast(KID[t.dataset.laladd].name+' added to the approved list');render();return}
  if(t.dataset.lalrm){if(needBy('lunchBy'))return;const id=t.dataset.lalrm;if(!confirm('Remove '+KID[id].name+' from the approved lunch list?'))return;await lunchListSet(id,false);toast('Removed from the approved list');render();return}
  if(t.dataset.ltyp){if(needBy('lunchBy'))return;const id=t.dataset.ltyp;await lunchSet(id,L=>{const o=['A','N','C'];const n=o[(o.indexOf(lunchTyp(L))+1)%3];return Object.assign(L,{typ:n,appr:n==='A',apprBy:$('lunchBy').value})});render();return}
  if(t.dataset.lfilt!==undefined){LS.set('lunchF',t.dataset.lfilt);render();return}
  if(t.id==='lunchCopy'){await copyTxt(lunchText());return}
  if(t.dataset.lrecv){if(needBy('lunchBy'))return;const id=t.dataset.lrecv,by=$('lunchBy').value;const ty=lunchList()[id]?'A':(lunchApprCur()==='A'?'N':lunchApprCur());await lunchSet(id,L=>({recv:{time:nowT(),by},del:null,typ:ty,appr:ty==='A',rem:L.rem||'',remBy:L.remBy||''}));toast(KID[id].name+' – lunch received');render();return}
  if(t.dataset.ldel){if(needBy('lunchBy'))return;const id=t.dataset.ldel,by=$('lunchBy').value;const ty=lunchList()[id]?'A':(lunchApprCur()==='A'?'N':lunchApprCur());await lunchSet(id,L=>L.recv?Object.assign(L,{del:L.del?null:{time:nowT(),by}}):{recv:{time:nowT(),by},del:{time:nowT(),by},typ:ty,appr:ty==='A',rem:'',remBy:''});toast(KID[id].name+(lunchOf(id).del?' – lunch delivered':' – delivery undone'));render();return}
  if(t.dataset.lap){if(needBy('lunchBy'))return;const id=t.dataset.lap,by=$('lunchBy').value;await lunchSet(id,L=>Object.assign(L,{appr:!L.appr,apprBy:by}));render();return}
  if(t.dataset.lrem){if(needBy('lunchBy'))return;const id=t.dataset.lrem;const L0=lunchOf(id)||{};const txt=prompt('Remark for '+KID[id].name+' (leave empty to remove)',L0.rem||'');if(txt===null)return;await lunchSet(id,L=>Object.assign(L,{rem:txt.trim(),remBy:$('lunchBy').value}));render();return}
  if(t.dataset.lundo){if(needBy('lunchBy'))return;const id=t.dataset.lundo;if(!confirm('Remove the lunch entry of '+KID[id].name+'?'))return;await lunchSet(id,()=>null);toast('Lunch entry removed');render();return}
  if(t.dataset.sbrem){if(needBy('sbBy'))return;const id=t.dataset.sbrem;const r=sbRem(id);const txt=prompt('Remark for '+KID[id].name+' (leave empty to remove)',r?r.t:'');if(txt===null)return;
    const c=KID[id].cls,sg=seg(c),cur=S.sb[sg]||{cls:c,kids:{}};const rems=Object.assign({},cur.rems||{});if(txt.trim())rems[id]={t:txt.trim(),by:$('sbBy').value,time:nowT()};else delete rems[id];
    await store.set('att/'+S.date+'/sb/'+sg,Object.assign({},cur,{cls:c,rems,ts:Date.now()}));toast(txt.trim()?'Remark saved':'Remark removed');render();return}
  if(t.dataset.sbv){if(needBy('sbBy'))return;const [id,code]=t.dataset.sbv.split('|');const v=code==='S'?true:code==='N'?false:code==='D'?'D':'A';const sg=seg(KID[id].cls);S.sbDraft=S.sbDraft||{};const d=S.sbDraft[sg]=S.sbDraft[sg]||{};
    if(d[id]===v||(!(id in d)&&sbDay(id)===v))delete d[id];else if(sbDay(id)===v)delete d[id];else d[id]=v;if(!Object.keys(d).length)delete S.sbDraft[sg];render();return}
  if(t.dataset.sball){if(needBy('sbBy'))return;const c=t.dataset.sball,sg=seg(c);S.sbDraft=S.sbDraft||{};const d=S.sbDraft[sg]=S.sbDraft[sg]||{};sbCands(c).forEach(k=>{if(sbVal(k.id)===undefined)d[k.id]=true});if(!Object.keys(d).length)delete S.sbDraft[sg];render();return}
  if(t.id==='ssPullBtn'){await ssPull();return}
  if(t.id==='ssConnect'){const pw=(($('ssPw')||{}).value||'').trim();if(!pw){toast('Enter the FIS Reports password');return}SSR.st='';await ssLoadTests(pw);if(SSR.st==='ok')toast('FIS Reports connected');return}
  if(t.id==='ssRefresh'){SSR.st='';S.ssSynced='';await ssLoadTests();toast('Updated from FIS Reports');return}
  if(t.dataset.ssdate){const d=t.dataset.ssdate;$('date').value=d;$('date').dispatchEvent(new Event('change',{bubbles:true}));window.scrollTo({top:0,behavior:'smooth'});return}
  if(t.dataset.ssv){if(needBy('ssBy'))return;const [id,v]=t.dataset.ssv.split('|');const sg=seg(KID[id].cls);S.ssDraft=S.ssDraft||{};const d=S.ssDraft[sg]=S.ssDraft[sg]||{};
    if(d[id]===v||ssDayVal(id)===v)delete d[id];else d[id]=v;if(!Object.keys(d).length)delete S.ssDraft[sg];render();return}
  if(t.dataset.ssall){if(needBy('ssBy'))return;const c=t.dataset.ssall,sg=seg(c);S.ssDraft=S.ssDraft||{};const d=S.ssDraft[sg]=S.ssDraft[sg]||{};ssMembers(c).filter(m=>!m.frz&&ssVal(m.k.id)===undefined).forEach(m=>d[m.k.id]='P');if(!Object.keys(d).length)delete S.ssDraft[sg];render();return}
  if(t.dataset.sssave){if(needBy('ssBy'))return;await ssSave(t.dataset.sssave);return}
  if(t.dataset.sscancel){delete S.ssDraft[t.dataset.sscancel];render();return}
  if(t.dataset.ssfrz){if(needBy('ssBy'))return;const id=t.dataset.ssfrz;const e=ssEntry(id)||{};let why='';
    if(!e.frz){why=prompt('Reason for freezing '+KID[id].name+' (optional)','Parents not allowing');if(why===null)return}
    await ssWriteList(KID[id].cls,kids=>{const x=kids[id]=kids[id]||{src:'add'};if(x.frz){delete x.frz;delete x.why}else{x.frz=true;x.why=why||'Parents not allowing'}});toast(KID[id].name+(e.frz?' unfrozen':' frozen – not staying'));return}
  if(t.dataset.ssrm){if(needBy('ssBy'))return;const id=t.dataset.ssrm;await ssWriteList(KID[id].cls,kids=>{kids[id]=Object.assign(kids[id]||{src:'add'},{rm:true})});toast(KID[id].name+' removed from Smart Study');return}
  if(t.dataset.ssback){if(needBy('ssBy'))return;const id=t.dataset.ssback;await ssWriteList(KID[id].cls,kids=>{if(kids[id])delete kids[id].rm});toast(KID[id].name+' added back');return}
  if(t.id==='dayCopy'){await copyTxt(dayText());return}
  if(t.dataset.sbsave){if(needBy('sbBy'))return;await saveSBClass(t.dataset.sbsave);render();return}
  if(t.dataset.sbcancel){delete (S.sbDraft||{})[t.dataset.sbcancel];render();return}
  if(t.dataset.dclr){if(needBy('gateBy'))return;const [id,v]=t.dataset.dclr.split('|');await setDaySB(id,v==='1',$('gateBy').value);toast(KID[id].name+(v==='1'?' – staying (confirmed)':' – not staying (confirmed)'));return}
  if(t.dataset.sbreg){if(needBy('sbBy'))return;if(DB&&DB.configRead&&!DB.configRead()){toast('The regular list is still loading – try again in a few seconds');return}const id=t.dataset.sbreg;const kids=Object.assign({},S.sbReg);if(kids[id])delete kids[id];else kids[id]=true;await store.set('config/sbRegular',{kids,by:$('sbBy').value,ts:Date.now()});return}
  if(t.dataset.wreg){const id=t.dataset.wreg;const kids=Object.assign({},S.walkReg);if(kids[id])delete kids[id];else kids[id]=true;await store.set('config/walkRegular',{kids,ts:Date.now()});toast(KID[id].name+(kids[id]?' added to':' removed from')+' special list');renderFO();return}
  if(t.dataset.veh){modalVeh=t.dataset.veh;renderModal();return}
  if(t.id==='mx'||t.id==='mbg'&&e.target.id==='mbg'){modalVeh=null;$('modalRoot').innerHTML='';return}
  if(t.id==='copySch'){const txt=schoolText();try{await navigator.clipboard.writeText(txt);toast('Summary copied')}catch(err){showText(txt)}return}
  if(t.id==='copyRep'){const txt=reportText();try{await navigator.clipboard.writeText(txt);toast('Report copied')}catch(err){showText(txt)}return}
});
function showText(txt){$('modalRoot').innerHTML='<div class="modal" id="mbg"><div class="card"><button class="x" id="mx">×</button><h2>Report – select &amp; copy</h2><textarea readonly>'+esc(txt)+'</textarea></div></div>'}
document.addEventListener('change',async e=>{
  if(e.target.dataset&&e.target.dataset.busrem){const id=e.target.dataset.busrem,g=S.gate[id]||{},v=e.target.value.trim();if(v===(g.rem||''))return;
    await store.set('att/'+S.date+'/gate/'+id,Object.assign({},g,{rem:v,ts:Date.now()}));toast('Remark saved');return}
  const t=e.target;
  if(t.id==='gInT'&&gatePick){const g=S.gate[gatePick]||{};if(!gDraft)gDraft={in:g.in&&g.in.type||null,out:g.out&&g.out.type||null};gDraft.rem=$('gRem').value;gDraft.inT=t.value;gDraft.outT=$('gOutT').value;if(gDraft.in!=='ABS')gDraft.in=t.value>kidCut(gatePick)?'LATE':'PRES';renderFO();return}
  if(t.id==='gOutT'&&gatePick){const g=S.gate[gatePick]||{};if(!gDraft)gDraft={in:g.in&&g.in.type||null,out:g.out&&g.out.type||null};gDraft.rem=$('gRem').value;gDraft.inT=$('gInT').value;gDraft.outT=t.value;gDraft.out='EARLY';renderFO();return}
  if(t.id==='lateAfterPP'){const v=t.value||'09:00';await settingsSave(x=>{x.lateAfterPP=v;return x});toast('Pre-Primary late after '+hm12(t.value));return}
  if(t.id==='signOut'){const n=DB&&DB.pendingCount?DB.pendingCount():0;if(confirm(n?n+' change(s) are not sent yet. They stay on this phone and are sent after the next login. Sign out?':'Sign out of this phone?'))window.FIS_LOGOUT();return}
  if(t.id==='lateAfter'){const v=t.value||'08:00';await settingsSave(x=>{x.lateAfter=v;return x});toast('Late after '+hm12(t.value));return}
  if(t.id==='leftAdd'&&t.value){const id=t.value,a=ALLKIDS[id];const nl=Object.assign({},LEFT);nl[id]={name:a.kid[1],cls:a.kid[2],v:a.k,note:'TC',on:S.date};
    await settingsSave(x=>{x.left=Object.assign({},x.left||{},{[id]:nl[id]});return x});toast(a.kid[1]+' removed (left school)');return}
  if(t.id==='depStaff'){LS.set('depStaff',t.value);S.depVeh=null;render()}
  if(['schCls','schMode','schSt'].includes(t.id))render();
  if(t.id==='dutyStaff'){LS.set('staff',t.value);S.openVeh=null;draft=null;render()}
  if(t.id==='vdDate'){$('date').value=t.value;$('date').dispatchEvent(new Event('change',{bubbles:true}));return}
  if(t.id==='vdVeh'){LS.set('vdVeh',t.value);render();return}
  if(t.id==='vdOnly'){LS.set('vdOnly',t.checked);render();return}
  if(t.id==='date'){mDraft=null;WK.key='';RG.key='';S.date=t.value||todayStr();S.openVeh=null;draft=null;S.sbDraft={};subscribeDate()}
  if(t.id==='sbMode'){render()}
  if(t.id==='exPick'&&t.value){const k=KID[t.value];const x='x'+Date.now().toString(36);mDraft.extra[x]={name:k.name,cls:k.cls,from:VBY[k.v].l,id:k.id};draft[x]='P';renderDutyVeh();return}
  if(t.id==='sbAdd'&&t.value){if(needBy('sbBy')){t.value='';return}const id=t.value,sg=seg(KID[id].cls);S.sbDraft=S.sbDraft||{};(S.sbDraft[sg]=S.sbDraft[sg]||{})[id]=true;toast(KID[id].name+' added – press Save for the class');render()}
  if(t.id==='sbAddReg'&&t.value&&DB&&DB.configRead&&!DB.configRead()){toast('The regular list is still loading – try again in a few seconds');t.value='';return}
  if(t.id==='sbAddReg'&&t.value){const id=t.value;const kids=Object.assign({},S.sbReg);kids[id]=true;await store.set('config/sbRegular',{kids,by:$('sbBy').value,ts:Date.now()});toast(KID[id].name+' added to the regular stayback list')}
  if(t.id==='sbBy'){LS.set('sbBy',t.value);render()}
  if(t.id==='lateBy'){LS.set('lateBy',t.value)}
  if(t.id==='earlyBy'){LS.set('earlyBy',t.value)}
  if(t.id==='lunchBy'){LS.set('lunchBy',t.value);render()}
  if(t.id==='ssBy'){LS.set('ssBy',t.value);render()}
  if(t.id==='ssMode'){render()}
  if(t.id==='ssRun'){const run=+t.value||2;await store.set('config/ss-_meta',Object.assign({},S.ssList._meta||{},{run,by:$('ssBy').value,ts:Date.now()}));SSR.runUsed=null;S.ssSynced='';render();ssAutoSync();return}
  if(t.id==='ssFromIn'){LS.set('ssFrom',t.value||'');SSH.key='';render()}
  if(t.dataset&&t.dataset.ssadd&&t.value){if(needBy('ssBy')){t.value='';return}const id=t.value;await ssWriteList(t.dataset.ssadd,kids=>{kids[id]={src:'add',by:$('ssBy').value,since:S.date}});toast(KID[id].name+' added to Smart Study');return}
  if(t.id==='unifBy'){LS.set('unifBy',t.value)}
  if(t.id==='unifItem'){S.unifItem=t.value;renderDash();return}
  if(t.id==='berrType'){S.berrType=t.value;renderDash();return}
  if(t.id==='unifMin'){S.unifMin=+t.value;renderDash();return}
  if(t.id==='lateMin'){S.lateMin=+t.value;renderDash();return}
  if(t.dataset.addfo&&t.value){const g=S.gate[t.value]||{};gatePick=t.value;foBy=$('sbBy').value;gDraft={in:g.in&&g.in.type||null,out:g.out&&g.out.type||null};if(t.dataset.addfo==='LATE')gDraft.in='LATE';else gDraft.out='EARLY';t.value='';renderFO();return}
  if(t.id==='sbGrade'){setGrade(t.value);return}
  if(t.dataset.sec){const s=new Set(selClasses());t.checked?s.add(t.dataset.sec):s.delete(t.dataset.sec);setClasses(CLASSES.filter(x=>s.has(x)));return}
  if(t.id==='gateBy'){LS.set('gateBy',t.value);render()}
  if(t.id==='dashF'||t.id==='dashS'||t.id==='dashV')render();
  if(t.id==='recCls'){S.recCls=t.value;renderDash();return}
  if(t.id==='recRep'){S.recRep=t.checked;renderDash();return}
  if(t.id==='recFrom'||t.id==='recTo'){if(t.value){if(t.id==='recFrom')S.recFrom=t.value;else S.recTo=t.value;S.recPre='';renderDash()}return}
  if(t.dataset.alloc){const map=Object.assign({},S.alloc);const v=VBY[t.dataset.alloc];if(t.value===defaultStaff(v))delete map[v.k];else map[v.k]=t.value;await store.set('config/alloc',{map,ts:Date.now()});toast(v.l+' → '+t.value)}
});
$('unifQ').addEventListener('input',()=>{clearTimeout(window._uq);window._uq=setTimeout(renderUnif,200)});
$('ldQ').addEventListener('input',()=>{clearTimeout(window._dq);window._dq=setTimeout(renderDlv,200)});
$('lsQ').addEventListener('input',()=>{clearTimeout(window._dq);window._dq=setTimeout(renderDlv,200)});
$('dlvName').addEventListener('input',()=>{S.dlvSel='';clearTimeout(window._dq);window._dq=setTimeout(renderDlv,150)});
$('dlvBy').addEventListener('change',e=>{LS.set('dlvBy',e.target.value);renderDlv()});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='crFrom'||t.id==='crTo'){const c=LS.get('crCustom',{});c[t.id==='crFrom'?'from':'to']=t.value;LS.set('crCustom',c);CRS.open='';CRS.cell='';render()}});
$('smtQ').addEventListener('input',()=>{clearTimeout(window._sq);window._sq=setTimeout(renderSmt,200)});
$('wbQ').addEventListener('input',()=>{clearTimeout(window._wq);window._wq=setTimeout(renderWell,200)});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='wbAddQ'&&S.wbAdd){S.wbAdd.q=t.value;S.wbAdd.why=($('wbAddWhy').value||'');clearTimeout(window._waq);window._waq=setTimeout(()=>{renderWell();const x=$('wbAddQ');if(x){x.focus();x.setSelectionRange(x.value.length,x.value.length)}},250)}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='wbAddCls'&&S.wbAdd){S.wbAdd.cls=t.value;S.wbAdd.q='';S.wbAdd.why=($('wbAddWhy').value||'');renderWell()}else if(t.id==='wbPCAll'){S.wbPCAll=t.checked;renderWell()}});
$('earlyQ').addEventListener('input',()=>{clearTimeout(window._eq);window._eq=setTimeout(renderEarly,200)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.cpq){S.cpQ=S.cpQ||{};S.cpQ[t.dataset.cpq]=t.value;const b=t.parentElement.querySelector('[data-cpbox]');if(b)b.innerHTML=cpSecs(t.dataset.cpq)}});
document.addEventListener('toggle',e=>{const t=e.target;if(t.dataset&&t.dataset.cpd){S.cpOpen=S.cpOpen||{};S.cpOpen[t.dataset.cpd]=t.open}},true);
$('lateQ').addEventListener('input',()=>{clearTimeout(window._lq);window._lq=setTimeout(renderLate,200)});
$('remQ').addEventListener('input',()=>{clearTimeout(window._rq);window._rq=setTimeout(renderRem,250)});
$('schQ').addEventListener('input',()=>{clearTimeout(window._sq);window._sq=setTimeout(renderSchool,250)});

/* ---------- phone Back button: closes the card, then the vehicle, then the previous tab; never jumps out ---------- */
const NAV={stack:[],lastBack:0,nav:false,ready:false};
function navPush(){if(DL.emb)return;try{history.pushState({fis:1},'',location.href.split('#')[0]+'#/'+S.view)}catch(e){}}
function closeTop(){const m=$('modalRoot');
  if(m&&m.firstElementChild){const b=m.querySelector('#gx,#mx,#unifClose,#fuClose,#vfuClose,.x');if(b)b.click();else{m.innerHTML='';gatePick=null;gDraft=null;modalVeh=null;unifPick=null;unifDraft=null;fuPick=null;fuDraft=null;vfuPick=null;render()}return true}
  if(S.view==='duty'&&S.openVeh&&$('backV')){$('backV').click();return true}
  if(S.view==='dep'&&S.depVeh&&$('depBack')){$('depBack').click();return true}
  if(NAV.stack.length){NAV.nav=true;try{setView(NAV.stack.pop())}finally{NAV.nav=false}window.scrollTo(0,0);return true}
  return false}
addEventListener('popstate',()=>{if(closeTop()){navPush();return}
  if(Date.now()-NAV.lastBack<2500){history.back();return}
  NAV.lastBack=Date.now();toast('Press back again to exit');navPush()});
/* ---------- touch: no pull-to-refresh side effects, no long-press menus, no long-press closing ---------- */
['touchstart','pointerdown','keydown','input'].forEach(ev=>addEventListener(ev,()=>{lastTouch=Date.now()},{passive:true,capture:true}));
addEventListener('scroll',()=>{lastTouch=Date.now()},{passive:true});
addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea,[contenteditable]'))e.preventDefault()});
let pressAt=0;addEventListener('pointerdown',()=>{pressAt=Date.now()},{capture:true,passive:true});
addEventListener('click',e=>{if(e.target.classList&&e.target.classList.contains('modal')&&Date.now()-pressAt>600){e.stopImmediatePropagation();e.preventDefault()}},true);
/* ---------- warn before leaving with unsent changes ---------- */
addEventListener('beforeunload',e=>{const n=(DB&&DB.pendingCount)?DB.pendingCount():0;const d=S.sbDraft&&Object.keys(S.sbDraft).length;if(n||d){e.preventDefault();e.returnValue='';return ''}});

/* ---------- init ---------- */
$('date').value=S.date;
fillStaffSelects();
$('schCls').innerHTML='<option value="">All classes</option>'+GRADES.map(g=>'<optgroup label="'+esc(g)+'"><option value="'+esc(g)+'">'+esc(g)+' – all sections</option>'+CLASSES.filter(c=>c.split(' - ')[0]===g).map(c=>'<option>'+esc(c)+'</option>').join('')+'</optgroup>').join('');
S.sbClasses=LS.get('sbClasses',[]);S.sbGrade=LS.get('sbGrade','');if(S.sbGrade)S.sbClasses=S.sbClasses.filter(c=>c.split(' - ')[0]===S.sbGrade);else S.sbClasses=[];
fillSbBy();
function start(){subscribeConfig();subscribeDate();setView(S.view)}
let started=false;
DB=GAS;$('whoName').textContent=window.FIS_ME||'';start();loadSchoolStaff();
if(!DL.emb){try{history.replaceState({fis:0},'',location.href.split('#')[0]+'#/'+S.view)}catch(e){}navPush()}NAV.ready=true;
setView(S.view);


/* ===== Export / backup: CSV (opens in Excel) ===== */
const CSV_IN={P:'Present',PD:'Present (dropped)',A:'Absent',LATE:'Late',W:'By walk',ABS:'Absent'},CSV_OUT={SB:'Stay back',EARLY:'Left early',HOME:'Went home',VEH:'Vehicle',GOWALK:'By walk'};
function csvCell(v){v=v==null?'':String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function csvDownload(name,rows){const txt='﻿'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);toast('Downloaded '+name)}
  catch(e){showText(txt)}}
function gateCols(g){const lu=g.lunch,fu=g.fu||{};const fl=Object.keys(fu).map(k=>(FUSEG&&FUSEG[k]||k)+': '+[fu[k].call&&FUCL[fu[k].call],fu[k].rem,fu[k].parent&&'Parent: '+fu[k].parent].filter(Boolean).join(' / ')).join(' | ');
  return [g.in&&g.in.type==='LATE'?(g.in.time||'yes'):'',g.out&&g.out.type==='EARLY'?(g.out.time||'yes'):'',g.unif&&(g.unif.items||[]).length?unifTxt(g.unif)+(g.unif.rem?' ('+g.unif.rem+')':''):'',
    lu?(lu.del?'Delivered':lu.recv?'Received':'')+(lu.appr?' · approved':'')+(lu.rem?' · '+lu.rem:''):'',g.rem||'',fl,g.by||''];}
function exportDayCsv(){const H=['Date','Student','Class','Vehicle / mode','Morning','Departure','Came late','Left early','Uniform','Lunch','Remark','Follow-up','Marked by'];
  const rows=[H];Object.keys(KID).map(id=>KID[id]).sort((a,b)=>CLASSES.indexOf(a.cls)-CLASSES.indexOf(b.cls)||a.name.localeCompare(b.name)).forEach(k=>{let st={};try{st=kidStatus(k.id)}catch(e){}
    rows.push([S.date,k.name,k.cls,modeLabel(k),CSV_IN[st.IN]||st.IN||'',CSV_OUT[st.OUT]||st.OUT||''].concat(gateCols(S.gate[k.id]||{})))});
  csvDownload('Student-Entry-Exit_'+S.date+'.csv',rows)}
function exportMonthCsv(){const m=monthGate();const rows=[['Date','Student','Class','Vehicle / mode','Came late','Left early','Uniform','Lunch','Remark','Follow-up','Marked by']];
  Object.keys(m).sort().forEach(d=>Object.keys(m[d]||{}).forEach(id=>{const k=KID[id];if(!k)return;rows.push([d,k.name,k.cls,modeLabel(k)].concat(gateCols(m[d][id]||{})))}));
  csvDownload('Student-Entry-Exit_'+S.date.slice(0,7)+'_records.csv',rows)}
/* ===== Deep link / embed – used by Class Desk:  ../transport/?embed=1&view=day#class=6  (class may be 6, 6B, UKG, UKG-A) ===== */
function dlClasses(cl){const m=String(cl||'').replace(/[\s.\-–]/g,'').match(/^(\d+|PG|Nur|Nursery|LKG|UKG)([A-Za-z]?)$/i);if(!m)return null;
  const code=m[1].toLowerCase()==='nursery'?'nur':m[1].toLowerCase(),sec=m[2].toUpperCase();const g=GRADES.find(x=>String(ORD[x]||x).toLowerCase()===code);if(!g)return null;
  const secs=CLASSES.filter(c=>c.split(' - ')[0]===g&&(!sec||c.split(' - ')[1]===sec));return secs.length?secs:null}
(function(){
  if(DL.emb){document.body.classList.add('embed');window.FIS_EMBED=1}
  const secs=dlClasses(DL.cl);if(secs){S.cp=S.cp||{};S.cp.day=secs}   // only for this screen – the teacher's own saved filter is not changed
  if(DL.v&&$('v-'+DL.v)){const keep=LS.get('view','school');setView(DL.v);if(DL.emb)LS.set('view',keep)}
  if(DL.emb)window.addEventListener('hashchange',()=>{const h=new URLSearchParams(location.hash.replace(/^#\/?/,''));const x=dlClasses(h.get('class'));if(x){S.cp=S.cp||{};S.cp.day=x;render()}});
})();

/* "Copy as text" beside every "Copy … (WhatsApp)" button. The shared shell turns WhatsApp copies into a picture;
   this one copies plain text (its label has no "WhatsApp", so the shell leaves it alone). */
(function(){
  const TXT={recCopy:()=>recText(true),vwCopy:()=>vehWiseText(),lateCopy:()=>lateMonthlyText(),berrDetCopy:()=>busErrDetText(),
    berrCopy:()=>{const f=($('dashF')||{}).value||'';return busErrText(VEH.filter(v=>!f||v.t===f))}};
  const add=()=>{Object.keys(TXT).forEach(id=>{const b=document.getElementById(id);if(!b||b.nextElementSibling&&b.nextElementSibling.dataset&&b.nextElementSibling.dataset.txtcopy)return;
    const n=document.createElement('button');n.className=b.className;n.type='button';n.dataset.txtcopy=id;n.textContent='Copy as text';b.insertAdjacentElement('afterend',n)})};
  let q=0;if(window.MutationObserver)new MutationObserver(()=>{clearTimeout(q);q=setTimeout(add,80)}).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-txtcopy]');if(!t)return;e.stopPropagation();
    let txt='';try{txt=TXT[t.dataset.txtcopy]()}catch(err){toast('Could not make the text');return}
    try{await navigator.clipboard.writeText(txt);toast('Copied as text – paste it in WhatsApp')}catch(err){showText(txt)}},true);
})();
