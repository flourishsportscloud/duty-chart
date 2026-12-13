/* FIS Segment Report — one picture per segment (Attendance, Morning Round, …) for the chosen day, all PLs / PMs side by side,
   ✓ / ✗ / NA / – for every task and every class. Day Plan and Day End. Shared by PL Reports and PM Reports.
   Read-only: never writes data. Drawn on a canvas so Share / Save work on Android and iPhone. Uses the app's helpers:
   PLS, ROWS, S, stOf, docId, esc. Opened from the dashboard: "🧩 Segment pictures". */
(function(){
'use strict';
const G=window.SEG={mode:'dp',imgs:[],key:'',busy:false};
const WHOS=(typeof WHO!=='undefined'?WHO:'PL');
const esc_=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SECS=(pl,mode,r)=>typeof secsFor==='function'?secsFor(pl,mode,r):secsOf(pl,r);
const LAB=r=>r.sub?r.item.name+' › '+r.label:r.label;
const NAME={dp:'Day Plan',de:'Day End'};
const C={navy:'#1F2D5A',navy2:'#16214A',navy3:'#2B3C74',gold:'#E3A94F',goldlt:'#F4D9A6',ink:'#1F2D5A',sub:'#6B7280',line:'#E6E2D8',
  D:['#DDF1E6','#1F7A52','✓'],N:['#F8DADF','#B83247','✗'],A:['#ECEAE3','#777777','NA'],M:['#FBEFD6','#B08020','–'],P:['#EEF1F7','#8A94A8','·']};
const F='Inter, Arial, sans-serif',SF='Georgia, serif';
function segments(mode){const out=[];(ROWS[mode]||[]).forEach(r=>{const l=out[out.length-1];if(l&&l.b===r.block)l.rows.push(r);else out.push({b:r.block,rows:[r]})});return out}
function docOf(pl,mode,d){return S.docs[docId(pl.id,mode,d)]}
function longDate(d){const a=d.split('-').map(Number);return new Date(a[0],a[1]-1,a[2]).toLocaleDateString('en',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}
function draw(seg,mode,date,cv){
  const ctx=cv?cv.getContext('2d'):document.createElement('canvas').getContext('2d');
  const CW=34,LW=208,PAD=14,RH=28,HH=44,SH=24,TH=70;
  const people=PLS.map(pl=>({pl,doc:docOf(pl,mode,date),secs:SECS(pl,mode,seg.rows[0])}));
  /* a person's columns = the class sections; day-level rows use one merged cell */
  people.forEach(p=>{p.secs=seg.rows.some(r=>SECS(p.pl,mode,r).length>1)?p.pl.sections:['x']});
  people.forEach(p=>{p.w=p.secs.length>1?p.secs.length*CW:110});
  const W=Math.max(540,PAD*2+LW+people.reduce((a,p)=>a+p.w,0)),H=PAD*2+TH+HH+SH+seg.rows.length*RH+44;
  const LWX=W-PAD*2-people.reduce((a,p)=>a+p.w,0);
  if(!cv)return {W,H};
  const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const T=(s,x,y,f,c,al)=>{ctx.font=f;ctx.fillStyle=c;ctx.textAlign=al||'left';ctx.textBaseline='middle';ctx.fillText(s,x,y)};
  R(0,0,W,H,'#F5F3EE');
  R(PAD,PAD,W-PAD*2,TH,C.navy);R(PAD,PAD+TH,W-PAD*2,4,C.gold);
  if(G.logo)ctx.drawImage(G.logo,PAD+12,PAD+14,42,42);
  T(WHOS+' '+NAME[mode]+' · '+seg.b.name,PAD+(G.logo?64:14),PAD+27,'600 19px '+SF,'#FFFFFF');
  T('Flourish International School · '+longDate(date),PAD+(G.logo?64:14),PAD+51,'12px '+F,C.goldlt);
  let y=PAD+TH+8;
  R(PAD,y,LWX,HH+SH,C.navy2);T('Task',PAD+10,y+(HH+SH)/2,'700 12px '+F,'#FFFFFF');
  let x=PAD+LWX;
  people.forEach(p=>{const w=p.w;R(x,y,w,HH,C.navy2);R(x,y,2,HH+SH,C.gold);
    T(p.pl.name.split(' ')[0].slice(0,w<120?8:16),x+w/2,y+15,'700 12px '+F,'#FFFFFF','center');
    T(p.pl.cls||'',x+w/2,y+32,'10px '+F,C.goldlt,'center');
    p.secs.forEach((s,i)=>{R(x+i*CW,y+HH,w/p.secs.length,SH,C.navy3);if(p.secs.length>1)T(s,x+i*CW+CW/2,y+HH+SH/2,'700 10px '+F,C.goldlt,'center')});
    if(p.secs.length===1)T('whole class set',x+w/2,y+HH+SH/2,'10px '+F,C.goldlt,'center');
    x+=w});
  y+=HH+SH;
  seg.rows.forEach((r,i)=>{
    R(PAD,y,LWX,RH,'#FFFFFF');ctx.save();ctx.beginPath();ctx.rect(PAD,y,LWX-4,RH);ctx.clip();T(LAB(r),PAD+10,y+RH/2,'600 12px '+F,C.ink);ctx.restore();
    let x=PAD+LWX;
    people.forEach(p=>{const rs=SECS(p.pl,mode,r);
      if(rs.length===1){const st=p.doc?stOf(p.doc,r,rs[0],date):'P',k=C[st]||C.M;R(x+1,y+1,p.w-2,RH-2,k[0]);
        T({D:'Done',N:'Not done',A:'NA',M:'Not marked',P:'Still due'}[st]||'',x+p.w/2,y+RH/2,'600 11px '+F,k[1],'center')}
      else p.secs.forEach((s,j)=>{const st=p.doc?stOf(p.doc,r,s,date):'P',k=C[st]||C.M;R(x+j*CW+1,y+1,CW-2,RH-2,k[0]);T(k[2],x+j*CW+CW/2,y+RH/2,'700 '+(k[2]==='NA'?10:13)+'px '+F,k[1],'center')});
      x+=p.w});
    y+=RH});
  y+=10;T('✓ Done · ✗ Not done · NA not applicable · – Not marked (due, no tick) · · still due',PAD,y+8,'10.5px '+F,C.sub);
  T(WHOS+' Reports',PAD,y+24,'10.5px '+F,C.sub);
  return {W,H};
}
function render1(seg,mode,date,done){
  const d=draw(seg,mode,date,null),cv=document.createElement('canvas');cv.width=d.W*2;cv.height=d.H*2;
  const ctx=cv.getContext('2d');ctx.scale(2,2);draw(seg,mode,date,cv);
  const url=cv.toDataURL('image/png');
  if(cv.toBlob)cv.toBlob(b=>done({url,blob:b,name:seg.b.name}),'image/png');else done({url,blob:null,name:seg.b.name});
}
function sig(){return G.mode+'|'+S.date+'|'+PLS.map(pl=>{const d=docOf(pl,G.mode,S.date);return d?JSON.stringify(d.cells||{}).length:0}).join('.')}
function make(){
  const key=sig();if(G.key===key||G.busy)return;G.busy=true;
  const go=()=>{const segs=segments(G.mode),out=[];let n=0;
    segs.forEach((s,i)=>render1(s,G.mode,S.date,o=>{out[i]=o;if(++n===segs.length){G.imgs=out;G.key=key;G.busy=false;show()}}))};
  if(G.logo||G.noLogo)return go();
  const im=new Image();im.onload=()=>{G.logo=im;go()};im.onerror=()=>{G.noLogo=1;go()};im.src='../fis/fis-logo-192.png';
}
function fname(o){return WHOS+'-'+NAME[G.mode].replace(' ','')+'-'+o.name.replace(/\W+/g,'-')+'-'+S.date+'.png'}
function blobOf(o){if(o.blob)return o.blob;const p=o.url.split(','),b=atob(p[1]);let n=b.length;const a=new Uint8Array(n);while(n--)a[n]=b.charCodeAt(n);return new Blob([a],{type:'image/png'})}
function say(t){if(typeof toast==='function')toast(t);else if(typeof showOk==='function')showOk(t)}
function save(i){const o=G.imgs[i];if(!o)return;const a=document.createElement('a');a.download=fname(o);a.href=URL.createObjectURL(blobOf(o));document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},800)}
function share(list){const files=list.map(o=>new File([blobOf(o)],fname(o),{type:'image/png'}));
  try{if(navigator.canShare&&navigator.canShare({files})){navigator.share({files,title:WHOS+' '+NAME[G.mode]}).catch(()=>{});return}}catch(e){}
  say('Sharing is not supported here. Use Save.')}
function show(){const el=document.getElementById('segbody');if(!el)return;
  el.innerHTML=G.imgs.map((o,i)=>`<div class="card" style="padding:8px;margin-top:10px"><div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><b style="flex:1">${esc_(o.name)}</b><button data-seg="share1" data-i="${i}">↗ Share</button><button data-seg="save1" data-i="${i}">⬇ Save</button></div><div style="overflow-x:auto"><img src="${o.url}" alt="${esc_(o.name)}" style="width:100%;min-width:560px;border-radius:8px"></div></div>`).join('')}
G.html=function(){
  const mb=['dp','de'].map(m=>`<button data-seg="mode" data-v="${m}" class="${G.mode===m?'on go':''}">${NAME[m]}</button>`).join('');
  return `<div class="repbar noprint">${mb}<span style="flex:1"></span><button data-seg="shareall">↗ Share all</button><button data-act="closeview">✕ Close</button></div>`+
    `<div class="card" style="padding:10px"><div class="muted">One picture per segment for the day chosen in the strip above — every ${WHOS==='PM'?'PM':'PL'} and class side by side. Pick another day to see that day.</div></div><div id="segbody"></div>`};
G.after=function(){G.key!==sig()?(G.imgs=[],make()):show()};
document.addEventListener('click',ev=>{const t=ev.target.closest&&ev.target.closest('[data-seg]');if(!t)return;const a=t.dataset.seg;
  if(a==='mode'){G.mode=t.dataset.v;G.key='';render(true);return}
  if(a==='save1')save(+t.dataset.i);else if(a==='share1')share([G.imgs[+t.dataset.i]].filter(Boolean));else if(a==='shareall')share(G.imgs)});
})();
