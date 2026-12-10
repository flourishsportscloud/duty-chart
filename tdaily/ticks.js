/* Phone Back closes the list (through the page's own closeOverlay). */
/* Transport Operations – dashboard tiles open a list of just those names; each can be ticked "Checked".
   Loaded by ../fis/shell.js on the Transport Operations page. Ticks are kept in that day's report (eod.chk). */
(function(){
if(typeof renderDash!=="function"||typeof dayFacts!=="function")return;
var SHT={noin:"No check-in",abs:"Absent",late:"Late arrivals",uni:"Without uniform",male:"Male conductor",bus:"Bus late comers"};
var LBL={"no check-in":"noin","absent":"abs","late arrivals":"late","without uniform":"uni","male conductor":"male","bus late comers":"bus"};
var shOpen="";
function E(s){return esc(s==null?"":s)}
function shRows(k){var F=dayFacts(date),cov=coverMap(),N=function(id){return personName(id,id)},ph=function(id){return (roster.phone||{})[id]||""};
  if(k==="noin")return noCheckIn(date).map(function(x){return{k:x.id+"|"+x.k,n:N(x.id),s:(x.k==="m"?"Morning check-in":x.k==="o"?"No check-out":"Afternoon check-in")+" · "+roleOf(x.id),v:"due "+h12(x.due),c:"red",ph:ph(x.id)}});
  if(k==="abs")return F.abs.map(function(id){return{k:id,n:N(id),s:roleOf(id),v:slotOf(id)?(cov[id]?"Covered: "+N(cov[id]):"NOT COVERED"):"",c:slotOf(id)&&!cov[id]?"red":"grn",ph:ph(id)}});
  if(k==="late")return F.late.slice().sort(function(a,b){return b.min-a.min}).map(function(x){return{k:x.id+"|"+x.k,n:N(x.id),s:(x.k==="m"?"Morning":"Afternoon")+" · ideal "+h12(rtOf(x.id,x.k))+" · in "+h12(x.t)+" · "+roleOf(x.id),v:"+"+x.min+" min",c:"red",ph:ph(x.id)}});
  if(k==="uni")return F.uni.map(function(id){var p=puOf(date,id);return{k:id,n:N(id),s:roleOf(id),v:[p.um?"morning":"",p.ua?"afternoon":""].filter(Boolean).join(" + "),c:"blu",ph:ph(id)}});
  if(k==="male")return F.male.map(function(m){return{k:m.id,n:N(m.id),s:m.v.label+" conductor seat",v:"Male",c:"red",ph:ph(m.id)}});
  if(k==="bus")return LC.ros?lcDayRows().map(function(r){return{k:r.id,n:r.k[1]+" · "+r.k[2],s:r.v.l+(r.g.rem?" · "+r.g.rem:"")+" · late "+r.n+"× this month",v:r.st==="abs"?"Absent – no info":(r.g.in.min?r.g.in.min+" min late":"Late"),c:r.st==="abs"?"red":"amb",ph:""}}):[];
  return[]}
function allChk(){var e=state.eod||{};return e.chk&&typeof e.chk==="object"?e.chk:{}}
function shChk(k,rk){var c=(allChk()[k]||{})[rk];return c&&c.at?c:null}
function shSet(k,rks,on){var by=((window.FISDB&&FISDB.name&&FISDB.name())||"").trim()||"Staff",v=on?{by:by,at:Date.now()}:null,p={};
  state.eod=state.eod||{};if(!state.eod.chk||typeof state.eod.chk!=="object")state.eod.chk={};state.eod.chk[k]=state.eod.chk[k]||{};
  rks.forEach(function(rk){state.eod.chk[k][rk]=v;p[rk]=v});var q={};q[k]=p;queue({eod:{chk:q}});render()}
function tm(t){return new Date(t).toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit"})}
function shHTML(){var k=shOpen,R=shRows(k),open=R.filter(function(r){return !shChk(k,r.k)}),done=R.filter(function(r){return shChk(k,r.k)});
  var row=function(r){var c=shChk(k,r.k);return '<div class="shr '+(c?"ok":"")+'"><div class="shw"><b>'+E(r.n)+'</b><small>'+E(r.s)+'</small>'+(c?'<small class="shc">✓ Checked by '+E(c.by)+' · '+tm(c.at)+'</small>':'')+'</div>'+
    '<div class="shv">'+(r.v?'<span class="v '+r.c+'">'+E(r.v)+'</span>':'')+(r.ph&&!c?'<a class="btn sm" href="tel:'+E(r.ph)+'">📞</a>':'')+
    '<button class="btn sm '+(c?"":"shgo")+'" data-shc="'+E(r.k)+'|'+(c?0:1)+'">'+(c?"Undo":"✓ Checked")+'</button></div></div>'};
  return '<div id="shBg" class="shbg" role="dialog" aria-modal="true" aria-label="'+E(SHT[k])+'"><div class="shbox">'+
    '<div class="shh"><div><b>'+E(SHT[k])+'</b><small>'+dS(date)+' · '+open.length+' to check · '+done.length+' checked</small></div><button class="btn sm" data-shx="1" aria-label="Close">✕</button></div>'+
    '<div class="shl">'+(R.length?open.map(row).join("")+(done.length?'<div class="shd">Checked</div>'+done.map(row).join(""):""):'<div class="empty2">✓ Nobody on this list</div>')+'</div>'+
    '<div class="shf">'+(open.length>1?'<button class="btn shgo" data-sha="1">✓ Mark all '+open.length+' checked</button>':'')+(k==="bus"?'<button class="btn" data-go="late" data-shx="1">Open Late comers</button>':'')+'<button class="btn" data-shx="1">Close</button></div></div></div>'}
function shRender(){var el=document.getElementById("shRoot");if(!shOpen){if(el)el.innerHTML="";return}
  if(!el){el=document.createElement("div");el.id="shRoot";document.body.appendChild(el)}
  var sc=el.querySelector(".shl"),top=sc?sc.scrollTop:0;el.innerHTML=shHTML();var n=el.querySelector(".shl");if(n)n.scrollTop=top}
function shClose(){if(!shOpen)return;shOpen="";shRender()}
function tag(){var b=document.getElementById("dashBody");if(!b)return;
  [].forEach.call(b.querySelectorAll(".kp > button[data-go]"),function(t){var sp=t.querySelector("span"),k=sp&&LBL[sp.textContent.trim().toLowerCase()];if(!k)return;
    t.setAttribute("data-go","__s:"+k);var R=shRows(k);if(!R.length)return;var ck=R.filter(function(r){return shChk(k,r.k)}).length,sm=t.querySelector("small");
    if(ck===R.length){t.classList.remove("red");t.classList.remove("gold");t.classList.add("grn")}
    if(sm)sm.insertAdjacentHTML("beforeend",'<em class="tck">'+(ck===R.length?"✓ all checked":ck+" of "+R.length+" checked")+'</em>')})}
if(typeof closeOverlay==="function"){var oco=closeOverlay;closeOverlay=function(){if(shOpen){shClose();return true}return oco.apply(this,arguments)}}
var orig=renderDash;
renderDash=function(){shRender();var r=orig.apply(this,arguments);try{if(tab==="dash")tag()}catch(e){}return r};
document.addEventListener("click",function(e){var g=e.target.closest('[data-go^="__s:"]');if(g){e.stopPropagation();e.preventDefault();shOpen=g.getAttribute("data-go").slice(4);shRender();return}
  if(!shOpen)return;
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
'.kp small .tck{display:block;font-style:normal;font-weight:700;color:var(--done);margin-top:3px}';
document.head.appendChild(st);
try{render()}catch(e){}
})();
