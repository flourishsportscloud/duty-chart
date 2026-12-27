/* Phone Back closes the list (through the page's own closeOverlay). */
/* Transport Operations – dashboard tiles open a list of just those names; each can be ticked "Checked".
   Loaded by ../fis/shell.js on the Transport Operations page. Ticks are kept in that day's report (eod.chk). */
(function(){
if(typeof renderDash!=="function"||typeof dayFacts!=="function")return;
var SHT={noin:"No check-in",abs:"Absent",late:"Staff late arrivals",uni:"Without uniform",male:"Male conductor",bus:"Delayed the bus at the stop",comp:"Complaints",req:"Transport requests",barr:"Bus late arrival",veh:"Vehicles needing attention",day:"Daily tasks done",sup:"Supervisor tasks done",vno:"Vans not started",vrun:"Vans on route now",vdone:"Vans morning over",vlate:"Van late start"};
var VIEW={day:1,sup:1,vrun:1,vdone:1};
var BORDER=4; /* border-line (yellow) = after 7:56 up to 8:00, i.e. from 7:57 */
var LBL={"no check-in":"noin","absent":"abs","late arrivals":"late","without uniform":"uni","male conductor":"male","bus late comers":"bus","delayed the bus at the stop":"bus","staff late arrivals":"late","complaints":"comp","transport requests":"req","bus late arrival":"barr"};
var shOpen="";
function E(s){return esc(s==null?"":s)}
function shRows(k){var F=dayFacts(date),cov=coverMap(),N=function(id){return personName(id,id)},ph=function(id){return (roster.phone||{})[id]||""};
  if(k==="noin")return noCheckIn(date).map(function(x){return{k:x.id+"|"+x.k,n:N(x.id),s:(x.k==="m"?"Morning check-in":x.k==="o"?"No check-out":"Afternoon check-in")+" · "+roleOf(x.id),v:"due "+h12(x.due),c:"red",ph:ph(x.id)}});
  if(k==="abs")return F.abs.map(function(id){return{k:id,n:N(id),s:roleOf(id),v:slotOf(id)?(cov[id]?"Covered: "+N(cov[id]):"NOT COVERED"):"",c:slotOf(id)&&!cov[id]?"red":"grn",ph:ph(id)}});
  if(k==="late")return F.late.slice().sort(function(a,b){return b.min-a.min}).map(function(x){return{k:x.id+"|"+x.k,n:N(x.id),s:(x.k==="m"?"Morning":"Afternoon")+" · ideal "+h12(rtOf(x.id,x.k))+" · in "+h12(x.t)+" · "+roleOf(x.id),v:"+"+x.min+" min",c:"red",ph:ph(x.id)}});
  if(k==="uni")return F.uni.map(function(id){var p=puOf(date,id);return{k:id,n:N(id),s:roleOf(id),v:[p.um?"morning":"",p.ua?"afternoon":""].filter(Boolean).join(" + "),c:"blu",ph:ph(id)}});
  if(k==="male")return F.male.map(function(m){return{k:m.id,n:N(m.id),s:m.v.label+" conductor seat",v:"Male",c:"red",ph:ph(m.id)}});
  if(k==="bus")return LC.ros?lcDayRows().map(function(r){return{k:r.id,n:r.k[1]+" · "+r.k[2],s:r.v.l+(r.g.rem?" · "+r.g.rem:"")+" · late "+r.n+"× this month",v:r.st==="abs"?"Absent – no info":(r.g.in.min?r.g.in.min+" min late":"Late"),c:r.st==="abs"?"red":"amb",ph:""}}):[];
  if(k==="comp"||k==="req"){var X=typeof crDay==="function"?crDay(date):null;if(!X)return[];
    return (k==="comp"?X.c:X.r).map(function(e){var o=X.ov(e.id)||{},rq=o.rq||{},vh=X.veh(e).join(", ");
      return{k:String(e.id),n:e.name+" · "+e.cls,s:(vh?vh+" — ":"")+String(e.text||"").slice(0,140),v:k==="req"?(rq.dec||(rq.ack?"Acknowledged":"New")):(vh?"":"vehicle ?"),c:k==="req"?(rq.dec==="Denied"?"red":rq.dec==="Approved"?"grn":"amb"):"red",ph:""}})}
  if(k==="barr")return barrRows().map(function(r){return{k:r.vk,n:r.l,s:"Arrived "+h12(r.arr)+(drvDrop(r.l)?" ("+drvDrop(r.l)+")":"")+(r.by?" · marked by "+r.by:"")+" · should reach by "+h12(r.reach)+(r.bl?"":" · late after "+h12(r.cut)),v:r.bl?"Border-line":"+"+r.min+" min",c:r.bl?"yel":"red",ph:"",bl:r.bl}});
  if(k==="vno"||k==="vrun"||k==="vdone"||k==="vlate"){if(typeof vanList!=="function")return[];return vanList().map(function(v){var x=vanOf(v.id),st=vanStatus(v,x),lt=vanLate(v,x);
      var ok=k==="vno"?st[0]==="red":k==="vrun"?st[0]==="blu":k==="vdone"?!!x.me:!!lt;if(!ok)return null;
      return{k:v.id,n:v.label+" · "+(v.driver||""),s:k==="vlate"?"Started "+h12(x.ms)+" · due "+h12(v.start||"07:30"):st[1],v:k==="vlate"?"+"+lt+" min":k==="vdone"?h12(x.me):k==="vno"?"not started":(x.ms?"since "+h12(x.ms):""),c:k==="vno"||k==="vlate"?"red":k==="vdone"?"grn":"blu",ph:v.phone||"",x:vanTimes(x)}}).filter(Boolean)}
  if(k==="veh")return (typeof issNeed==="function"?issNeed():[]).map(function(n){return{k:n.vid,n:issVL(n.vid),s:n.iss.map(function(x){return typL(x.type)+": "+(x.desc||"")+" · "+daysOpen(x)+"d"}).concat(n.auto.map(function(a){return a.t})).slice(0,3).join(" · "),v:n.off?"Off road":(n.iss.length?n.iss.length+" open":"flag"),c:n.off?"red":"amb",ph:""}});
  if(k==="day"){var D=[];W.forEach(function(w){w.g.forEach(function(g){g[1].forEach(function(t){if(state.s[t[0]]==="done"){var tm2=(state.tt||{})[t[0]]||"";D.push({k:t[0],n:t[1],s:w.t+" · "+w.n+((state.n||{})[t[0]]?" · "+state.n[t[0]]:""),v:tm2?h12(tm2):"✓",c:"grn",ph:"",o:tm2?hmM(tm2):9999})}})})});return D.sort(function(a,b){return a.o-b.o})}
  if(k==="sup"){var S2=[];SUPS.forEach(function(x){var d=supDay(x[0]);d.list.forEach(function(sl){sl.items.forEach(function(it){if(d.st[it.id]!=="done")return;var t1=d.ts[it.id]||d.at[it.id]||"",t2=d.te[it.id]||"";
      var NT=typeof supNotes==="function"?supNotes(d,it.id):(d.n[it.id]?["रिमार्क: "+d.n[it.id]]:[]),CK=d.ck&&d.ck[it.id]||{};S2.push({g:x[1],gi:SUPS.indexOf(x),k:x[0]+"|"+it.id,n:hiT(it.name),s:sl.t,x:NT.join("  |  "),v:t1?h12(t1)+(t2?" – "+h12(t2):""):"✓",c:"grn",ph:"",o:t1?hmM(t1):9999})})})});return S2.sort(function(a,b){return a.gi-b.gi||a.o-b.o})}
  return[]}
/* the driver app's "all children dropped" time (morning) for the same vehicle — vans mark it on the Van Duty page */
/* the four van times: morning pickup start, morning drop at school, afternoon pickup from school, afternoon all dropped */
function vanTimes(x){var t=function(v){return v?h12(v):"—"};return "Morning: pickup "+t(x.ms)+" · drop "+t(x.me)+"  |  Afternoon: pickup "+t(x.as)+" · drop "+t(x.ae)}
function drvDrop(label){try{if(typeof vanList!=="function")return "";var v=vanList().filter(function(z){return String(z.label).toLowerCase()===String(label).toLowerCase()})[0];
  if(!v)return "";var x=vanOf(v.id);return x.me?"driver app: all dropped "+h12(x.me):"driver app: not marked"}catch(e){return "driver app: —"}}
/* ---- bus late arrival: vehicle arrival times from Arrivals & Departures (att/<date>/veh/<vehicle>.arr) ---- */
var BA={d:"",at:0,loading:false,err:"",veh:{},cfg:{}};
function hmM(t){var m=/^(\d{1,2}):(\d{2})/.exec(String(t||""));return m?(+m[1])*60+(+m[2]):null}
function barrLoad(force){if(BA.loading)return;if(!force&&BA.d===date&&Date.now()-BA.at<120000)return;if(typeof lcCall!=="function")return;
  BA.loading=true;var d=date;lcCall("days",[[d]]).then(function(v){var D=lcDocs(v),V={};Object.keys(D).forEach(function(p){var m=/^att\/(\d{4}-\d\d-\d\d)\/veh\/(.+)$/.exec(p);if(m&&m[1]===d&&D[p])V[m[2]]=D[p]});
    BA.veh=V;BA.cfg=D["config/settings"]||BA.cfg||{};BA.d=d;BA.at=Date.now();BA.err=""}).catch(function(e){BA.err=e.login?"Log in again":"Could not load";BA.d=d;BA.at=Date.now()-90000}).then(function(){BA.loading=false;try{render()}catch(e){}})}
function barrRows(){if(BA.d!==date)return[];var cf=BA.cfg||{},cut=cf.lateAfter||"08:00",ppc=cf.lateAfterPP||"09:00",L={};(LC.ros||[]).forEach(function(v){L[v.k]=v.l});
  var R=[];Object.keys(BA.veh).forEach(function(vk){var x=BA.veh[vk]||{},a=hmM(x.arr);if(a===null)return;var c=/^(B[A-H]|VI)$/.test(vk)?ppc:cut,cm=hmM(c);if(cm===null||a<=cm-BORDER)return;
    var rm=cm-5;R.push({vk:vk,l:L[vk]||vk,arr:x.arr,cut:c,reach:String(Math.floor(rm/60)).padStart(2,"0")+":"+String(rm%60).padStart(2,"0"),min:a-cm,bl:a<=cm,by:x.by||""})});return R.sort(function(a,b){return (a.bl?1:0)-(b.bl?1:0)||b.min-a.min})}
function allChk(){var e=state.eod||{};return e.chk&&typeof e.chk==="object"?e.chk:{}}
function shChk(k,rk){var c=(allChk()[k]||{})[rk];return c&&c.at?c:null}
function shSet(k,rks,on){var by=((window.FISDB&&FISDB.name&&FISDB.name())||"").trim()||"Staff",v=on?{by:by,at:Date.now()}:null,p={};
  state.eod=state.eod||{};if(!state.eod.chk||typeof state.eod.chk!=="object")state.eod.chk={};state.eod.chk[k]=state.eod.chk[k]||{};
  rks.forEach(function(rk){state.eod.chk[k][rk]=v;p[rk]=v});var q={};q[k]=p;queue({eod:{chk:q}});render()}
/* remarks: state.eod.rem[tile][row] = {t,by,at}; "Ignored" puts the word Ignored as the remark and ticks the row */
var shEdit="",shDraft="";
function allRem(){var e=state.eod||{};return e.rem&&typeof e.rem==="object"?e.rem:{}}
function shRem(k,rk){var c=(allRem()[k]||{})[rk];return c&&c.t?c:null}
function shRemSet(k,rk,t){var by=((window.FISDB&&FISDB.name&&FISDB.name())||"").trim()||"Staff",v=t?{t:t,by:by,at:Date.now()}:null,p={};
  state.eod=state.eod||{};if(!state.eod.rem||typeof state.eod.rem!=="object")state.eod.rem={};state.eod.rem[k]=state.eod.rem[k]||{};
  state.eod.rem[k][rk]=v;p[rk]=v;var q={};q[k]=p;queue({eod:{rem:q}})}
function shReport(k,g){var R=shRows(k).filter(function(r){return g==null||r.g===g}),L=["*"+SHT[k]+(g!=null?" – "+g:"")+" – "+dS(date)+"*",""];
  R.forEach(function(r,i){var c=shChk(k,r.k),m=shRem(k,r.k);L.push((i+1)+". *"+r.n+"*"+(r.v?" – "+r.v:""));if(r.s)L.push("   "+r.s);if(r.x)r.x.split("  |  ").forEach(function(z){L.push("   "+z)});
    if(!VIEW[k]||c||m)L.push("   "+(c?"✓ Checked by "+c.by+" · "+tm(c.at):VIEW[k]?"":"Not checked yet")+(m?(c?" · ":"")+"Remark: *"+m.t+"*":""))});
  L.push("");L.push("*Total: "+R.length+(k==="day"&&typeof ALL!=="undefined"?" of "+ALL.length:"")+"*"+(VIEW[k]?"":" · Checked: "+R.filter(function(r){return shChk(k,r.k)}).length));return L.join("\n")}
function R0(k){var G=[];shRows(k).forEach(function(r){if(r.g!=null&&G.indexOf(r.g)<0)G.push(r.g)});return G}
function shShare(k,g){var txt=shReport(k,g),nm="FIS-"+String(SHT[k]||k)+(g!=null?"-"+(R0(k).indexOf(g)+1):"").replace(/[^A-Za-z0-9]+/g,"-")+"-"+date;
  if(!window.FIS||!FIS.waCanvas){try{navigator.clipboard.writeText(txt)}catch(e){}return}
  FIS.waCanvas(txt,{}).toBlob(function(b){if(!b)return;var f=new File([b],nm+".png",{type:"image/png"});
    if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(function(){});return}
    FIS.waImage(txt,{file:nm})},"image/png")}
function tm(t){return new Date(t).toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit"})}
function shHTML(){var k=shOpen,R=shRows(k),open=R.filter(function(r){return !shChk(k,r.k)}),done=R.filter(function(r){return shChk(k,r.k)});
  var row=function(r){var c=shChk(k,r.k),m=shRem(k,r.k),ed=shEdit===r.k;return '<div class="shr '+(c?"ok":"")+(r.bl?" bl":"")+'"><div class="shw"><b>'+(r.sn?r.sn+'. ':'')+E(r.n)+'</b><small>'+E(r.s)+'</small>'+(r.x?'<small class="sht">'+E(r.x).split("  |  ").join("<br>")+'</small>':'')+(c?'<small class="shc">✓ Checked by '+E(c.by)+' · '+tm(c.at)+'</small>':'')+(m?'<small class="shm">📝 '+E(m.t)+' <i>– '+E(m.by)+' · '+tm(m.at)+'</i></small>':'')+'</div>'+
    '<div class="shv">'+(r.v?'<span class="v '+r.c+'">'+E(r.v)+'</span>':'')+(r.ph&&!c?'<a class="btn sm" href="tel:'+E(r.ph)+'">📞</a>':'')+
    (VIEW[k]?'':'<button class="btn sm '+(c?"":"shgo")+'" data-shc="'+E(r.k)+'|'+(c?0:1)+'">'+(c?"Undo":"✓ Checked")+'</button>'+
    '<button class="btn sm" data-shr="'+E(r.k)+'">📝 Remark</button>'+(m&&m.t==="Ignored"?'':'<button class="btn sm shig" data-shi="'+E(r.k)+'">Ignored</button>'))+'</div>'+
    (ed?'<div class="shed"><textarea id="shTa" rows="2" placeholder="Write remark…">'+E(shDraft)+'</textarea><div><button class="btn sm shgo" data-shs="'+E(r.k)+'">Save</button><button class="btn sm" data-shn="1">Cancel</button>'+(m?'<button class="btn sm" data-shdel="'+E(r.k)+'">Remove remark</button>':'')+'</div></div>':'')+'</div>'};
  return '<div id="shBg" class="shbg" role="dialog" aria-modal="true" aria-label="'+E(SHT[k])+'"><div class="shbox">'+
    '<div class="shh"><div><b>'+E(SHT[k])+'</b><small>'+dS(date)+' · '+(VIEW[k]?R.length+" done"+(k==="day"?" of "+ALL.length:""):open.length+' to check · '+done.length+' checked')+'</small></div><button class="btn sm" data-shx="1" aria-label="Close">✕</button></div>'+
    '<div class="shl">'+(R.length?open.map(function(r,i){var sn=r.g!=null?open.filter(function(z,j){return j<=i&&z.g===r.g}).length:0;if(sn)r.sn=sn;return (r.g&&(i===0||open[i-1].g!==r.g)?'<div class="shd">'+E(r.g)+' · '+open.filter(function(z){return z.g===r.g}).length+'</div>':'')+row(r)}).join("")+(done.length?'<div class="shd">Checked</div>'+done.map(row).join(""):""):'<div class="empty2">✓ Nobody on this list</div>')+'</div>'+
    '<div class="shf">'+(open.length>1&&!VIEW[k]?'<button class="btn shgo" data-sha="1">✓ Mark all '+open.length+' checked</button>':'')+(k==="bus"?'<button class="btn" data-go="late" data-shx="1">Open Late comers</button>':'')+(k==="comp"||k==="req"?'<a class="btn" href="../complaints/" style="text-align:center;text-decoration:none">Open Helpdesk</a>':'')+(k==="veh"?'<button class="btn" data-go="issues" data-shx="1">Open Vehicle issues</button>':'')+(/^v(no|run|done|late)$/.test(k)?'<button class="btn" data-go="vans" data-shx="1">Open Vans</button>':'')+(k==="day"?'<button class="btn" data-go="tasks" data-shx="1">Open Daily checklist</button>':'')+(k==="sup"?'<button class="btn" data-go="sup" data-shx="1">Open Supervisor duties</button>':'')+(k==="barr"?'<a class="btn" href="../transport/" style="text-align:center;text-decoration:none">Open Arrivals &amp; Departures</a>':'')+(R0(k).length>1?R0(k).map(function(g){return '<button class="btn shwa" data-shw="1" data-shg="'+E(g)+'">📷 '+E(g)+' – Share photo</button>'}).join(""):R.length?'<button class="btn shwa" data-shw="1">📷 Share photo to WhatsApp</button>':'')+'<button class="btn" data-shx="1">Close</button></div></div></div>'}
function shRender(force){var el=document.getElementById("shRoot");if(!shOpen){if(el)el.innerHTML="";return}
  if(!force&&shEdit&&document.activeElement&&document.activeElement.id==="shTa")return;
  if(!el){el=document.createElement("div");el.id="shRoot";document.body.appendChild(el)}
  var sc=el.querySelector(".shl"),top=sc?sc.scrollTop:0;el.innerHTML=shHTML();var n=el.querySelector(".shl");if(n)n.scrollTop=top}
function shClose(){if(!shOpen)return;shOpen="";shEdit="";shDraft="";shRender(1)}
function tag(){var b=document.getElementById("dashBody");if(!b)return;
  [].forEach.call(b.querySelectorAll(".kp > button[data-go]"),function(t){var sp=t.querySelector("span"),k=sp&&LBL[sp.textContent.trim().toLowerCase()];if(!k)return;
    t.setAttribute("data-go","__s:"+k);var R=shRows(k);if(!R.length)return;var ck=R.filter(function(r){return shChk(k,r.k)}).length,sm=t.querySelector("small");
    if(ck===R.length){t.classList.remove("red");t.classList.remove("gold");t.classList.add("grn")}
    if(sm)sm.insertAdjacentHTML("beforeend",'<em class="tck">'+(ck===R.length?"✓ all checked":ck+" of "+R.length+" checked")+'</em>')});
  var lt=b.querySelector('.kp > button[data-go="__s:late"] > span');if(lt)lt.textContent="Staff late arrivals";var lh=document.querySelector("#dLate .sh b");if(lh)lh.textContent="Staff late arrivals";
  if(!b.querySelector('.kp > button[data-go="__s:barr"]')){barrLoad();var bl=b.querySelector('.kp > button[data-go="__s:bus"]'),kp=b.querySelector(".kp");if(!kp)return;
    var R2=barrRows(),ready=BA.d===date&&!BA.err,ck2=R2.filter(function(r){return shChk("barr",r.vk)}).length,nl=R2.filter(function(r){return !r.bl}).length,nb=R2.length-nl,cls=!ready?"grn":R2.length&&ck2<R2.length?(nl?"red":"gold"):"grn";
    var sub=!ready?(BA.err||"loading from Arrivals & Departures…"):R2.length?'<span class="bt">'+nl+' late</span>'+(nb?' · <span class="by">'+nb+' border-line</span>':'')+'<br>'+R2.slice(0,3).map(function(r){return E(r.l)+(r.bl?" "+h12(r.arr):" +"+r.min+"m")}).join(", ")+(R2.length?'<em class="tck">'+(ck2===R2.length?"✓ all checked":ck2+" of "+R2.length+" checked")+'</em>':""):"all buses on time · from Arrivals &amp; Departures";
    var h='<button class="'+cls+'" data-go="__s:barr"><span>Bus late arrival</span><b>'+(ready?R2.length:"…")+'</b><small>'+sub+'</small></button>';
    if(bl)bl.insertAdjacentHTML("afterend",h);else kp.insertAdjacentHTML("beforeend",h)}
  [].forEach.call(b.querySelectorAll(".kp > button"),function(t){var sp=t.querySelector("span");if(sp&&sp.textContent.trim().toLowerCase()==="parent information")t.parentNode.removeChild(t)});
  var kp2=b.querySelector(".kp");if(kp2&&!b.querySelector('.kp > button[data-go="__s:veh"]')){var h2="";
    try{var V=shRows("veh"),vc=V.filter(function(r){return shChk("veh",r.k)}).length;h2+='<button class="'+(V.length&&vc<V.length?"red":"grn")+'" data-go="__s:veh"><span>Vehicles needing attention</span><b>'+V.length+'</b><small>'+(V.length?V.slice(0,3).map(function(r){return E(r.n)}).join(", ")+'<em class="tck">'+(vc===V.length?"✓ all checked":vc+" of "+V.length+" checked")+'</em>':"no vehicle problem")+'</small></button>'}catch(e){}
    try{var Dd=shRows("day"),tot=ALL.length,miss=ALL.filter(function(t){return state.s[t.id]==="miss"}).length;h2+='<button class="'+(miss?"gold":"grn")+'" data-go="__s:day"><span>Daily tasks done</span><b>'+Dd.length+'/'+tot+'</b><small>'+(miss?miss+" not done · ":"")+'tap for the list</small></button>'}catch(e){}
    try{var Sd=shRows("sup"),per=SUPS.map(function(x){return x[1]+" "+Sd.filter(function(r){return r.k.indexOf(x[0]+"|")===0}).length}).join(" · ");h2+='<button class="grn" data-go="__s:sup"><span>Supervisor tasks done</span><b>'+Sd.length+'</b><small>'+E(per)+' · in time order</small></button>'}catch(e){}
    try{if(typeof vanList==="function"&&!isSun(date)){var vt=[["vno","Vans not started"],["vrun","Vans on route now"],["vdone","Vans morning over"],["vlate","Van late start"]],tot2=vanList().length;
      vt.forEach(function(q){var R3=shRows(q[0]),c3=R3.filter(function(r){return shChk(q[0],r.k)}).length,bad=(q[0]==="vno"||q[0]==="vlate")&&R3.length&&c3<R3.length;
        h2+='<button class="'+(bad?"red":"grn")+'" data-go="__s:'+q[0]+'"><span>'+q[1]+'</span><b>'+(q[0]==="vdone"?R3.length+'/'+tot2:R3.length)+'</b><small>'+(R3.length?R3.slice(0,3).map(function(r){return E(r.n.split(" · ")[0])}).join(", "):(q[0]==="vrun"?"no van on route":q[0]==="vdone"?"none yet":"none"))+(R3.length&&!VIEW[q[0]]?'<em class="tck">'+(c3===R3.length?"✓ all checked":c3+" of "+R3.length+" checked")+'</em>':'')+'</small></button>'})}}catch(e){}
    kp2.insertAdjacentHTML("beforeend",h2)}}
/* ===== One Director's report: all tiles in one mobile page — view, share as PDF, share as images ===== */
var FR_ORD=["noin","abs","late","uni","male","bus","barr","comp","req","veh","vno","vlate","vrun","vdone","day","sup"],frOpen=false,frBusy="";
function frSecs(){var out=[];FR_ORD.forEach(function(k){var R;try{R=shRows(k)}catch(e){return}
  if(/^v/.test(k)&&k!=="veh"&&(typeof vanList!=="function"||isSun(date)))return;
  var G=R0(k);if(G.length>1)G.forEach(function(g){out.push({k:k,g:g,t:SHT[k]+" – "+g,R:R.filter(function(r){return r.g===g})})});
  else out.push({k:k,g:null,t:SHT[k],R:R})});return out}
function frSummary(S){var L=["*Director's report – "+dS(date)+"*",""];S.forEach(function(x,i){var c=VIEW[x.k]?"":" ("+x.R.filter(function(r){return shChk(x.k,r.k)}).length+" checked)";
  L.push((i+1)+". *"+x.t+"*: "+(x.R.length?x.R.length+c:"none ✓"))});L.push("");L.push("_Each section follows on the next pages._");return L.join("\n")}
function frSecHTML(x){var rows=x.R.map(function(r,i){var c=shChk(x.k,r.k),m=shRem(x.k,r.k);
  return '<div class="frr"><span class="frn">'+(i+1)+'</span><div class="frw"><b>'+E(r.n)+'</b>'+(r.s?'<small>'+E(r.s)+'</small>':'')+(r.x?'<small class="sht">'+E(r.x).split("  |  ").join("<br>")+'</small>':'')+
   (c?'<small class="shc">✓ Checked by '+E(c.by)+' · '+tm(c.at)+'</small>':'')+(m?'<small class="shm">📝 '+E(m.t)+'</small>':'')+'</div>'+(r.v?'<span class="v '+(r.c||"")+'">'+E(r.v)+'</span>':'')+'</div>'}).join("");
  var ck=VIEW[x.k]?"":' · '+x.R.filter(function(r){return shChk(x.k,r.k)}).length+' checked';
  return '<section class="frs"><h3>'+E(x.t)+'<span>'+x.R.length+ck+'</span></h3>'+(rows||'<p class="fre">None ✓</p>')+'</section>'}
function frRender(){var el=document.getElementById("frRoot");if(!el){el=document.createElement("div");el.id="frRoot";document.body.appendChild(el)}
  if(!frOpen){el.innerHTML="";document.body.style.overflow="";return}document.body.style.overflow="hidden";var S=frSecs();
  el.innerHTML='<div class="frbg"><div class="frbox"><div class="frhd"><div><b>Director\'s report</b><small>'+new Date(date+"T00:00:00Z").toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"})+'</small></div><button class="btn sm" data-frx="1">✕</button></div>'+
  '<div class="frtb"><button class="btn shwa" data-frp="1">'+(frBusy==="pdf"?"Making PDF…":"📄 Share PDF")+'</button><button class="btn" data-fri="1">'+(frBusy==="img"?"Making images…":"🖼 Share images")+'</button></div>'+
  '<div class="frbd"><div class="frsum">'+S.map(function(x){var bad=x.R.length&&!VIEW[x.k]&&x.R.some(function(r){return !shChk(x.k,r.k)});return '<a href="#fr-'+x.k+(x.g?"-"+S.indexOf(x):"")+'" class="'+(x.R.length?(bad?"b":"o"):"z")+'"><span>'+E(x.t)+'</span><b>'+x.R.length+'</b></a>'}).join("")+'</div>'+
  S.map(function(x,i){return '<div id="fr-'+x.k+(x.g?"-"+i:"")+'">'+frSecHTML(x)+'</div>'}).join("")+'</div></div></div>'}
function frImages(){var S=frSecs(),T=[frSummary(S)].concat(S.filter(function(x){return x.R.length}).map(function(x){return shReport(x.k,x.g)}));
  return T.map(function(t){return FIS.waCanvas(t,{})})}
function frBlob(cv,type,q){return new Promise(function(res){cv.toBlob(function(b){res(b)},type||"image/png",q)})}
function frShareFiles(files,fallback){if(navigator.canShare&&navigator.canShare({files:files}))return navigator.share({files:files}).catch(function(){});
  files.forEach(function(f,i){setTimeout(function(){var a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove()},i*400)});if(fallback)fallback()}
function frLoadPdf(){return window.jspdf?Promise.resolve():new Promise(function(res,rej){var sc=document.createElement("script");sc.src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";sc.onload=res;sc.onerror=rej;document.head.appendChild(sc)})}
function frName(){return "FIS-Directors-report-"+date}
async function frPdf(){frBusy="pdf";frRender();try{await frLoadPdf();var C=frImages(),pdf=null;
  for(var i=0;i<C.length;i++){var cv=C[i],w=cv.width,h=cv.height,u=cv.toDataURL("image/jpeg",.9);
    if(!pdf)pdf=new window.jspdf.jsPDF({unit:"px",format:[w,h],orientation:"portrait",hotfixes:["px_scaling"]});else pdf.addPage([w,h],"portrait");pdf.addImage(u,"JPEG",0,0,w,h)}
  var f=new File([pdf.output("blob")],frName()+".pdf",{type:"application/pdf"});frBusy="";frRender();await frShareFiles([f])}catch(e){frBusy="";frRender();alertMsg("Could not make the PDF ("+(e&&e.message||e)+")")}}
async function frImgs(){frBusy="img";frRender();try{var C=frImages(),F=[];for(var i=0;i<C.length;i++){var b=await frBlob(C[i]);F.push(new File([b],frName()+"-"+(i+1)+".png",{type:"image/png"}))}
  frBusy="";frRender();await frShareFiles(F)}catch(e){frBusy="";frRender();alertMsg("Could not make the images ("+(e&&e.message||e)+")")}}
/* the Director's report shown on the dashboard itself, in place of the tiles; each page (data-pg) goes into the PDF / pictures as seen */
function frRows(x){return x.R.map(function(r,i){var c=shChk(x.k,r.k),m=shRem(x.k,r.k);
  return '<div class="frr"><span class="frn">'+(i+1)+'</span><div class="frw"><b>'+E(r.n)+'</b>'+(r.s?'<small>'+E(r.s)+'</small>':'')+(r.x?'<small class="sht">'+E(r.x).split("  |  ").join("<br>")+'</small>':'')+
   (c?'<small class="shc">✓ Checked by '+E(c.by)+' · '+tm(c.at)+'</small>':'')+(m?'<small class="shm">📝 '+E(m.t)+'</small>':'')+'</div>'+(r.v?'<span class="v '+(r.c||"")+'">'+E(r.v)+'</span>':'')+'</div>'}).join("")}
function frData(){var S=frSecs(),dl=new Date(date+"T00:00:00Z").toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
  var toneOf=function(c){return c==="red"?"red":c==="grn"?"grn":c==="yel"||c==="amb"?"amb":c==="blu"?"blu":""};
  var sum=S.map(function(x){var ck=x.R.filter(function(r){return shChk(x.k,r.k)}).length,n=x.R.length;
    return {label:x.t,count:n||"–",zero:!n,status:!n?"✓ None":VIEW[x.k]?"Done":ck+" / "+n+" checked",tone:!n?"grn":VIEW[x.k]?"blu":ck===n?"grn":"red"}});
  var secs=S.filter(function(x){return x.R.length}).map(function(x){var ck=x.R.filter(function(r){return shChk(x.k,r.k)}).length;
    return {title:x.t,sub:VIEW[x.k]?"":ck+" of "+x.R.length+" checked",count:x.R.length,tone:VIEW[x.k]?"blu":ck===x.R.length?"grn":"red",
      rows:x.R.map(function(r){var c=shChk(x.k,r.k),m=shRem(x.k,r.k),L=[r.s].concat(r.x?r.x.split("  |  "):[]);
        return {name:r.n,right:r.v||"",tone:toneOf(r.c),lines:L,notes:[c?{text:"✓ Checked by "+c.by+" · "+tm(c.at),tone:"grn"}:null,m?{text:"Remark: "+m.t,tone:"blu"}:null].filter(Boolean)}})}});
  return {brand:"FIS · Transport Operations",title:"Director's Report",date:dl,short:dS(date),badge:"Daily",school:"Flourish International School · Transport",file:FISR.fileName("Transport","Director Report",date),summary:sum,sections:secs}}
function frInline(){var S=frSecs();
  var btns=S.filter(function(x){return x.R.length}).map(function(x){return '<button class="btn sm" data-go="__s:'+x.k+'">'+E(x.t.replace("Supervisor tasks done","Supervisor"))+' <b>'+x.R.length+'</b></button>'}).join("");
  if(!window.FISR||!FISR.set)return '<div class="frx" id="frRep"><div class="fisr"><small style="color:var(--muted)">Preparing the report…</small></div></div>';
  FISR.set("frRep",frData());
  return '<div class="frx" id="frRep">'+FISR.bar("frRep")+FISR.view("frRep")+(btns?'<div class="frtk"><b>Tick ✓ or add a remark:</b>'+btns+'</div>':'')+'</div>'}
function frPlace(){return;var b=document.getElementById("dashBody");if(!b||tab!=="dash")return;var kp=b.querySelector(":scope > .kp");if(!kp)return;
  var h=document.createElement("div");h.innerHTML=frInline();kp.replaceWith(h.firstChild)}
function frBar(){var r=document.getElementById("frRep");if(!r||!window.FISR)return;var x=r.querySelector('.fisr');if(x&&FISR.set&&r.querySelector('.fisr-pages'))x.outerHTML=FISR.bar("frRep");else{var h=document.createElement("div");h.innerHTML=frInline();r.replaceWith(h.firstChild)}}
(function(){if(window.FISR)return;var sc=document.createElement("script");sc.src="../fis/rshare.js?v=202612191600";sc.onload=function(){try{FISR.preload();frBar()}catch(e){}};document.head.appendChild(sc)})();
document.addEventListener("click",function(e){if(window.FISR&&e.target.closest&&e.target.closest("#frRep [data-fisr]")){FISR.click(e,frBar)}},true);
/* Director's report as a book: one page at a time, swipe (or ‹ ›) to turn */
var bkOpen=false;
function bkBar(){var b=document.querySelector("#bkView .fisr");if(b&&window.FISR)b.outerHTML=FISR.bar("frRep")}
function bkRender(){var o=document.getElementById("bkView");if(!bkOpen){if(o)o.remove();document.body.style.overflow="";return}
  if(!window.FISR||!FISR.set){alertMsg("The report is still loading — try again in a moment.");bkOpen=false;return}
  FISR.set("frRep",frData());var v=FISR.view("frRep"),n=(v.match(/<img/g)||[]).length,S=frSecs();
  var btns=S.filter(function(x){return x.R.length}).map(function(x){return '<button class="btn sm" data-go="__s:'+x.k+'">'+E(x.t.replace("Supervisor tasks done","Supervisor"))+' <b>'+x.R.length+'</b></button>'}).join("");
  if(!o){o=document.createElement("div");o.id="bkView";o.className="bkbg";document.body.appendChild(o)}
  document.body.style.overflow="hidden";
  o.innerHTML='<div class="bkbox"><div class="bkhd"><div><b>Director\'s Report</b><small>'+E(dS(date))+' · '+n+' page'+(n===1?'':'s')+' · swipe to turn the page</small></div><button class="btn sm" data-bkx>✕ Close</button></div>'+
    '<div class="bkbar">'+FISR.bar("frRep")+'</div><div class="bkpg">'+v+'</div>'+
    '<div class="bknav"><button class="btn" data-bkp="-1">‹ Previous</button><span id="bkN">Page 1 of '+n+'</span><button class="btn" data-bkp="1">Next ›</button></div>'+
    (btns?'<div class="bktk"><b>Tick ✓ or add a remark:</b>'+btns+'</div>':'')+'</div>';
  var sc=o.querySelector(".fisr-pages");if(sc)sc.addEventListener("scroll",function(){var i=Math.round(sc.scrollLeft/Math.max(1,sc.clientWidth)),el=document.getElementById("bkN");if(el)el.textContent="Page "+(i+1)+" of "+n},{passive:true})}
document.addEventListener("click",function(e){
  if(e.target.closest&&e.target.closest("[data-frbook]")){e.stopPropagation();e.preventDefault();bkOpen=true;bkRender();return}
  if(!bkOpen)return;
  if(window.FISR&&e.target.closest("#bkView [data-fisr]")){FISR.click(e,bkBar);return}
  if(e.target.closest("[data-bkx]")||e.target.id==="bkView"){e.stopPropagation();bkOpen=false;bkRender();return}
  var p=e.target.closest("[data-bkp]");if(p){e.stopPropagation();var sc=document.querySelector("#bkView .fisr-pages");if(sc)sc.scrollBy({left:+p.getAttribute("data-bkp")*sc.clientWidth,behavior:"smooth"});return}},true);
function alertMsg(m){try{setStatus(m)}catch(e){}}
function frBtn(){var h=document.querySelector(".pg-h");if(!h||h.querySelector("[data-fro]"))return;h.insertAdjacentHTML("beforeend",'<button class="btn sm shwa" data-fro="1" style="margin-left:auto">📄 Full report · PDF / images</button>')}
document.addEventListener("click",function(e){if(e.target.closest("[data-fro]")){e.stopPropagation();e.preventDefault();frOpen=true;frRender();return}
  if(!frOpen)return;if(e.target.closest("[data-frx]")||e.target.classList.contains("frbg")){e.stopPropagation();frOpen=false;frRender();return}
  if(e.target.closest("[data-frp]")){e.stopPropagation();if(!frBusy)frPdf();return}
  if(e.target.closest("[data-fri]")){e.stopPropagation();if(!frBusy)frImgs();return}
  var a=e.target.closest('.frsum a');if(a){e.preventDefault();var t=document.getElementById(a.getAttribute("href").slice(1));if(t)t.scrollIntoView({behavior:"smooth",block:"start"})}},true);
if(typeof closeOverlay==="function"){var oco=closeOverlay;closeOverlay=function(){if(shOpen){shClose();return true}if(bkOpen){bkOpen=false;bkRender();return true}if(frOpen){frOpen=false;frRender();return true}return oco.apply(this,arguments)}}
var orig=renderDash;
renderDash=function(){shRender();var r=orig.apply(this,arguments);if(tab==="dash"){try{tag()}catch(e){}try{frPlace()}catch(e){}}if(frOpen&&!frBusy){var sc=document.querySelector(".frbd"),y=sc?sc.scrollTop:0;frRender();sc=document.querySelector(".frbd");if(sc)sc.scrollTop=y}return r};
document.addEventListener("input",function(e){if(e.target&&e.target.id==="shTa")shDraft=e.target.value},true);
document.addEventListener("click",function(e){var g=e.target.closest('[data-go^="__s:"]');if(g){e.stopPropagation();e.preventDefault();shOpen=g.getAttribute("data-go").slice(4);shRender();return}
  if(!shOpen)return;
  var a;if((a=e.target.closest("[data-shr]"))){e.stopPropagation();var rk=a.getAttribute("data-shr"),m0=shRem(shOpen,rk);shEdit=shEdit===rk?"":rk;shDraft=m0&&m0.t!=="Ignored"?m0.t:"";shRender(1);var ta=document.getElementById("shTa");if(ta){ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length)}return}
  if((a=e.target.closest("[data-shs]"))){e.stopPropagation();var ta2=document.getElementById("shTa"),t=(ta2?ta2.value:shDraft).trim();if(!t){if(ta2)ta2.focus();return}shRemSet(shOpen,a.getAttribute("data-shs"),t);shEdit="";shDraft="";render();shRender(1);return}
  if((a=e.target.closest("[data-shdel]"))){e.stopPropagation();shRemSet(shOpen,a.getAttribute("data-shdel"),"");shEdit="";shDraft="";render();shRender(1);return}
  if(e.target.closest("[data-shn]")){e.stopPropagation();shEdit="";shDraft="";shRender(1);return}
  if((a=e.target.closest("[data-shi]"))){e.stopPropagation();var rk2=a.getAttribute("data-shi");shRemSet(shOpen,rk2,"Ignored");if(!shChk(shOpen,rk2))shSet(shOpen,[rk2],true);else render();shEdit="";shRender(1);return}
  if((a=e.target.closest("[data-shw]"))){e.stopPropagation();shShare(shOpen,a.hasAttribute("data-shg")?a.getAttribute("data-shg"):null);return}
  var c=e.target.closest("[data-shc]");if(c){e.stopPropagation();var v=c.getAttribute("data-shc"),i=v.lastIndexOf("|");shSet(shOpen,[v.slice(0,i)],v.slice(i+1)==="1");return}
  if(e.target.closest("[data-sha]")){e.stopPropagation();shSet(shOpen,shRows(shOpen).filter(function(r){return !shChk(shOpen,r.k)}).map(function(r){return r.k}),true);return}
  var x=e.target.closest("[data-shx]");if(x||e.target.id==="shBg"){var go=x&&x.getAttribute("data-go");shClose();if(!go)e.stopPropagation();return}},true);
var st=document.createElement("style");st.textContent=
'.shbg{position:fixed;inset:0;z-index:70;background:rgba(20,35,63,.55);display:flex;align-items:flex-end;justify-content:center}'+
'.shbox{background:var(--bg,#F6F3EC);width:100%;max-width:640px;max-height:86vh;border-radius:18px 18px 0 0;display:flex;flex-direction:column;padding-bottom:env(safe-area-inset-bottom,0px);box-shadow:0 -8px 30px rgba(0,0,0,.25)}'+
'.shh{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:16px 16px 10px;border-bottom:1px solid var(--line,#E5DFD0)}.shh b{font-family:Lora,Georgia,serif;font-size:20px;color:var(--navy);display:block}.shh small{color:var(--muted);font-size:13px}'+
'.shl{overflow-y:auto;padding:8px 12px;flex:1}.shf{display:flex;gap:8px;flex-wrap:wrap;padding:10px 12px;border-top:1px solid var(--line,#E5DFD0)}.shf .btn{flex:1}'+
'.shr{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#fff;border:1px solid var(--line,#E5DFD0);border-radius:12px;padding:10px 12px;margin:6px 0}'+
'.shr.ok{opacity:.6;background:transparent}.shw{min-width:0}.shw b{display:block;font-size:15px}.shw small{display:block;font-size:12px;color:var(--muted)}.shw .shc{color:var(--done)}'+
'.shv{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end}.shv .v{font-weight:700;font-size:13px}.shv .v.red{color:var(--miss)}.shv .v.amb{color:#B45309}.shv .v.blu{color:#1F5FD6}.shv .v.grn{color:var(--done)}'+
'.shgo{background:var(--done)!important;color:#fff!important;border-color:var(--done)!important}.shd{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:14px 2px 2px}'+
'.shr.bl{border-left:5px solid #E3B341;background:#FFF8E1}.shv .v.yel{color:#9A6B00}.kp small .bt{color:var(--miss);font-weight:700}.kp small .by{color:#9A6B00;font-weight:700}'+
'.sht{color:#1F3A68!important;font-weight:600;margin-top:2px}.shm{color:#1F3A68!important;font-weight:600}.shm i{font-weight:400;color:var(--muted)}.shed{flex-basis:100%;margin-top:8px}.shed textarea{width:100%;box-sizing:border-box;border:1px solid var(--line,#E5DFD0);border-radius:10px;padding:8px;font:inherit;font-size:15px}.shed div{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}.shr{flex-wrap:wrap}.shig{color:#9A6B00!important}.shwa{background:#1F7A4D!important;color:#fff!important;border-color:#1F7A4D!important}'+
'.frbg{position:fixed;inset:0;z-index:75;background:rgba(20,35,63,.55);display:flex;justify-content:center}.frbox{background:var(--bg,#F6F3EC);width:100%;max-width:680px;height:100%;display:flex;flex-direction:column}'+
'.frhd{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 14px) 16px 8px;background:var(--navy,#14233F);color:#fff}.frhd b{font-family:Lora,Georgia,serif;font-size:22px;display:block}.frhd small{opacity:.8;font-size:13px}'+
'.frtb{display:flex;gap:8px;padding:10px 12px;background:var(--navy,#14233F)}.frtb .btn{flex:1}.frbd{flex:1;overflow-y:auto;padding:12px 12px calc(env(safe-area-inset-bottom,0px) + 24px);-webkit-overflow-scrolling:touch}'+
'.frsum{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px}.frsum a{display:flex;justify-content:space-between;align-items:center;gap:6px;text-decoration:none;background:#fff;border:1px solid var(--line,#E5DFD0);border-left:4px solid #1F7A4D;border-radius:10px;padding:8px 10px;color:var(--navy);font-size:12.5px;line-height:1.2}.frsum a b{font-size:17px}.frsum a.b{border-left-color:#B3263A}.frsum a.o{border-left-color:#C08A1E}.frsum a.z{opacity:.65}'+
'.frs{background:#fff;border:1px solid var(--line,#E5DFD0);border-radius:14px;padding:12px;margin:0 0 12px;scroll-margin-top:8px}.frs h3{display:flex;justify-content:space-between;gap:8px;margin:0 0 6px;font:700 17px Lora,Georgia,serif;color:var(--navy)}.frs h3 span{font:600 12px system-ui,sans-serif;color:var(--muted)}'+
'.frr{display:flex;gap:8px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--line,#E5DFD0)}.frn{min-width:20px;font-weight:700;color:var(--muted);font-size:13px}.frw{flex:1;min-width:0}.frw b{display:block;font-size:14.5px}.frw small{display:block;font-size:12px;color:var(--muted)}.frw .shc{color:var(--done)}.frr .v{font-weight:700;font-size:13px;white-space:nowrap}.frr .v.red{color:var(--miss)}.frr .v.yel{color:#9A6B00}.frr .v.grn{color:var(--done)}.frr .v.blu{color:#1F5FD6}.fre{color:var(--done);font-weight:600;margin:4px 0}'+
'.frx{max-width:640px}.frtk{display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#fff;border:1px solid var(--line,#E5DFD0);border-radius:12px;padding:10px;margin:0 0 12px}.frtk>b{flex-basis:100%;font-size:13px;color:var(--navy)}.frtk .btn b{color:var(--miss);margin-left:4px}.frpg{background:#fff;border:1px solid var(--line,#E5DFD0);border-radius:14px;padding:14px;margin:0 0 12px}.frhead{border-top:4px solid var(--navy,#14233F)}.frbrand{font:800 11px system-ui,sans-serif;letter-spacing:.22em;color:#B8892E}.frhead h2{font:700 24px Lora,Georgia,serif;color:var(--navy);margin:4px 0 2px}.frdate{color:var(--muted);font-size:13px;margin-bottom:10px}'+
'.frst{width:100%;border-collapse:collapse;font-size:13.5px}.frst th{font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);text-align:left;padding:6px 4px;border-bottom:1px solid var(--line,#E5DFD0)}.frst td{padding:7px 4px;border-bottom:1px solid var(--line,#E5DFD0);vertical-align:top}.frst td:first-child{color:var(--muted);width:20px}.frst .n{text-align:right;font-weight:800;color:var(--navy)}.frst .c{text-align:right;font-size:12px;white-space:nowrap}.frst tr.b .c{color:#B3263A;font-weight:700}.frst tr.o .c{color:#9A6B00;font-weight:700}.frst tr.z td{color:#8c8f98}.frst tr.z .c{color:#1F7A4D}'+
'.frsub{font-size:11px;color:var(--muted);margin:-2px 0 4px}.frop{margin-top:8px;width:100%}'+
'.kp small .tck{display:block;font-style:normal;font-weight:700;color:var(--done);margin-top:3px}'+
'.bkbg{position:fixed;inset:0;z-index:65;background:#0E1A30;display:flex;justify-content:center}.bkbox{width:100%;max-width:760px;height:100%;display:flex;flex-direction:column;background:#1B2A47}'+
'.bkhd{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 12px) 14px 8px;color:#fff}.bkhd b{font:700 21px Lora,Georgia,serif;display:block}.bkhd small{opacity:.75;font-size:12.5px}'+
'.bkbar{padding:0 12px}.bkbar .fisr{margin:4px 0 8px}.bkbar .fisr .btn{background:#fff}.bkpg{flex:1;min-height:0;display:flex}'+
'.bkpg .fisr-pages{flex:1;display:flex;flex-direction:row;gap:0;max-width:none;margin:0;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none}.bkpg .fisr-pages::-webkit-scrollbar{display:none}'+
'.bkpg .fisr-pages img{flex:0 0 100%;width:100%;height:100%;object-fit:contain;scroll-snap-align:center;border-radius:0;box-shadow:none;background:#1B2A47}'+
'.bknav{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;color:#fff;font-weight:700;font-size:14px}.bknav .btn{background:#fff}'+
'.bktk{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px calc(env(safe-area-inset-bottom,0px) + 10px);border-top:1px solid rgba(255,255,255,.15)}.bktk>b{flex-basis:100%;color:#fff;font-size:12.5px}.bktk .btn{background:#fff}.bktk .btn b{color:var(--miss);margin-left:4px}';
document.head.appendChild(st);
try{render()}catch(e){}
})();
