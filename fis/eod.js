/* FIS End of Day Report — one person's day (Today) + month so far (Till date), as a picture for WhatsApp.
   Shared by PL Reports and PM Reports. Loaded after the app's own script; uses the app's data helpers
   (PLS, DEFS, ROWS, TC_SECS, stOf, rowLabel, remLines, dueOf, getDoc/docId, S, api, WHO).
   Read-only: it never writes data. Drawn on a canvas (like the DMR Day Summary) so Copy/Share/Save work on Android and iPhone. */
(function(){
'use strict';
const E=window.EOD={pl:null,docs:{},weeks:{},loading:false,err:'',out:null,key:'',logo:null};
const SFN=(typeof WHO!=='undefined'&&WHO==='PM')?'pmState':'state';
const WHOS=(typeof WHO!=='undefined'?WHO:'PL');
const p2=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const pd=s=>{const a=s.split('-').map(Number);return new Date(a[0],a[1]-1,a[2])};
const monday=s=>{const d=pd(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return dstr(d)};
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return dstr(d)};
const hm=ms=>{const d=new Date(ms);let h=d.getHours();const ap=h>=12?'PM':'AM';h=h%12||12;return h+':'+p2(d.getMinutes())+' '+ap};
const hm12=t=>{if(!t)return 'Any time';const a=t.split(':').map(Number);return (a[0]%12||12)+':'+p2(a[1])+' '+(a[0]>=12?'PM':'AM')};
const MODES=Object.keys(DEFS);
const MODE_N={dp:'Day Plan',de:'Day End',wk:'Weekly'};
const esc_=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function docOf(pl,mode,d){const id=docId(pl.id,mode,d);return S.docs[id]||E.docs[id]}
function workDays(from,to){const out=[];let d=from;while(d<=to){if(pd(d).getDay()!==0)out.push(d);d=addD(d,1)}return out}

/* ---------- data ---------- */
async function loadMonth(date){
  const from=date.slice(0,8)+'01';let w=monday(from);const need=[];
  while(w<=date){if(w!==S.wk&&!E.weeks[w])need.push(w);w=addD(w,7)}
  for(const wk of need){
    try{const v=await api(SFN,[wk]);Object.keys((v&&v.docs)||{}).forEach(id=>{E.docs[id]=v.docs[id]});E.weeks[wk]=1}
    catch(e){E.err=(e&&e.message)||'offline';throw e}
  }
}
function dayStat(pl,d){
  const R={D:0,N:0,A:0,P:0,any:false,blocks:[],nd:[],obs:[],rem:[],sec:{},late:0,onT:0,dueB:0,rowMiss:{}};
  pl.sections.forEach(s=>R.sec[s]={D:0,N:0,T:0});
  MODES.forEach(mode=>{
    const dc=docOf(pl,mode,d);
    if(dc&&dc.cells&&Object.keys(dc.cells).some(k=>dc.cells[k]&&dc.cells[k].s))R.any=true;
    (DEFS[mode]||[]).forEach(b=>{
      const due=dueOf(b);let bD=0,bN=0,bP=0,bT=0,last=0,late=0;
      ROWS[mode].filter(r=>r.block===b).forEach(r=>{
        const badS=[];
        TC_SECS(pl,mode,r).forEach(sec=>{
          const st=stOf(dc,r,sec,d);const c=dc&&dc.cells&&dc.cells[r.key+'__'+sec];
          if(r.item.multi&&c&&c.obs&&c.obs.length)c.obs.forEach(t=>R.obs.push({row:rowLabel(r),sec:sec,t:t}));
          if(st==='P'){R.P++;bP++;return}
          bT++;
          if(st==='D'||st==='A'){st==='D'?R.D++:R.A++;bD++;if(c&&c.at){last=Math.max(last,c.at);if(c.l)late=1}}
          else{R.N++;bN++;badS.push(sec)}
          if(sec!=='x'&&R.sec[sec]){R.sec[sec].T++;if(st==='D'||st==='A')R.sec[sec].D++;else R.sec[sec].N++}
        });
        if(badS.length){
          let rmk='';badS.forEach(sec=>{const e=dc&&dc.rem&&dc.rem[r.key+'__'+sec];if(!rmk&&e&&String(e.x||'').trim())rmk=String(e.x).trim()});
          R.nd.push({label:rowLabel(r),mode:mode,secs:badS.filter(x=>x!=='x'),rmk:rmk,key:mode+'|'+r.key});
          R.rowMiss[mode+'|'+r.key]={label:rowLabel(r),secs:badS.filter(x=>x!=='x')};
        }
        try{remLines(pl,dc,r,mode).forEach(l=>R.rem.push({label:rowLabel(r),sec:l.sec,n:l.n,x:l.x,ac:l.ac}))}catch(e){}
      });
      let st,tone;const dueMs=due?pd(d).getTime()+(+due.slice(0,2))*3600000+(+due.slice(3,5))*60000:0;
      if(!bT&&bP){st='Not yet due';tone='n'}
      else if(!bT&&!bP){return}
      else if(bN){st=bN+' not done';tone=bN>=bT?'r':'y'}
      else if(due&&(late||last>dueMs)){const m=Math.max(1,Math.round((last-dueMs)/60000));st=last>dueMs?'Late · '+(m>=60?Math.floor(m/60)+' h '+(m%60)+' min':m+' min'):'Late';tone='r'}
      else{st=due?'On time':'Done';tone='g'}
      if(due&&bT){R.dueB++;if(tone==='g')R.onT++;if(tone==='r'&&!bN)R.late++}
      R.blocks.push({name:b.name,mode:mode,due:due,at:last,st:st,tone:tone,pct:bT?Math.round(bD/bT*100):null});
    });
  });
  R.T=R.D+R.A+R.N;R.pct=R.T?Math.round((R.D+R.A)/R.T*100):0;
  return R;
}
function compute(pl,date){
  const today=dayStat(pl,date);
  const from=date.slice(0,8)+'01';const days=workDays(from,date);
  const per=days.map(d=>({d:d,s:d===date?today:dayStat(pl,d)}));
  const filled=per.filter(x=>x.s.any);
  const sum=k=>filled.reduce((a,x)=>a+x.s[k],0);
  const secT={};pl.sections.forEach(s=>secT[s]={D:0,T:0,N:0,miss:{}});
  const rowM={};
  filled.forEach(x=>{
    pl.sections.forEach(s=>{const v=x.s.sec[s];secT[s].D+=v.D;secT[s].T+=v.T;secT[s].N+=v.N});
    Object.keys(x.s.rowMiss).forEach(k=>{const m=rowM[k]=rowM[k]||{label:x.s.rowMiss[k].label,days:0,secs:{}};m.days++;x.s.rowMiss[k].secs.forEach(s=>{m.secs[s]=1;secT[s].miss[m.label]=(secT[s].miss[m.label]||0)+1})});
  });
  const avg=filled.length?Math.round(filled.reduce((a,x)=>a+x.s.pct,0)/filled.length):0;
  const dueB=sum('dueB'),onT=sum('onT');
  const rep=Object.values(rowM).filter(m=>m.days>=2).sort((a,b)=>b.days-a.days).slice(0,6)
    .map(m=>({label:m.label,txt:'missed '+m.days+' of '+filled.length+' days'+(Object.keys(m.secs).length?' · '+Object.keys(m.secs).join(', '):'')}));
  const lateRows=filled.filter(x=>x.s.late).length;
  if(lateRows>=2)rep.push({label:'Late blocks',txt:'on '+lateRows+' of '+filled.length+' days'});
  const noRep=per.filter(x=>!x.s.any&&x.d<date).map(x=>x.d);
  if(noRep.length)rep.push({label:'Report not filled',txt:noRep.map(d=>pd(d).getDate()+' '+pd(d).toLocaleString('en',{month:'short'})).join(', ')});
  const secs=pl.sections.map(s=>{const t=secT[s],m=Object.keys(t.miss).sort((a,b)=>t.miss[b]-t.miss[a])[0];
    const td=today.sec[s];return {s:s,today:td.T?Math.round(td.D/td.T*100):null,till:t.T?Math.round(t.D/t.T*100):null,nd:t.N,most:m||'—'}});
  return {pl:pl,date:date,today:today,days:days.length,filled:filled.length,avg:avg,
    tillN:sum('N'),tillLate:sum('late'),tillObs:filled.reduce((a,x)=>a+x.s.obs.length,0),onTime:dueB?Math.round(onT/dueB*100):null,
    secs:secs,rep:rep,trend:per.slice(-9).map(x=>({d:x.d,p:x.s.any?x.s.pct:null}))};
}

/* ---------- drawing (canvas, 2x) ---------- */
const C={navy:'#14254F',navy2:'#1F3A75',gold:'#C9A24A',ink:'#172033',sub:'#5D6880',mute:'#9AA3B5',line:'#E3E8F0',soft:'#F7F9FC',
  g:'#15803D',gS:'#E6F6EC',y:'#A35C00',yS:'#FFF4DD',r:'#C0362C',rS:'#FDECEB',n:'#5D6880',nS:'#EEF1F6',blue:'#1F3A75',blueS:'#EAF0FB'};
const tone=p=>p==null?'n':p>=90?'g':p>=75?'y':'r';
function draw(D,cv){
  const W=540,F='Inter, Arial, Helvetica, sans-serif',SF='Georgia, "Times New Roman", serif';
  const ctx=cv?cv.getContext('2d'):null;let y=0;
  const M=document.createElement('canvas').getContext('2d');
  const R=(x,yy,w,h,c)=>{if(ctx){ctx.fillStyle=c;ctx.fillRect(x,yy,w,h)}};
  const RR=(x,yy,w,h,r,c,stroke)=>{if(!ctx)return;ctx.beginPath();ctx.moveTo(x+r,yy);ctx.arcTo(x+w,yy,x+w,yy+h,r);ctx.arcTo(x+w,yy+h,x,yy+h,r);ctx.arcTo(x,yy+h,x,yy,r);ctx.arcTo(x,yy,x+w,yy,r);ctx.closePath();if(c){ctx.fillStyle=c;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}};
  const T=(s,x,yy,font,col,al)=>{if(!ctx)return;ctx.font=font;ctx.fillStyle=col;ctx.textAlign=al||'left';ctx.textBaseline='middle';ctx.fillText(s,x,yy)};
  const wid=(s,font)=>{M.font=font;return M.measureText(s).width};
  const fit=(s,w,font)=>{s=String(s);if(wid(s,font)<=w)return s;while(s.length>1&&wid(s+'…',font)>w)s=s.slice(0,-1);return s+'…'};
  const wrap=(s,w,font)=>{const ws=String(s).split(' '),L=[];let cur='';ws.forEach(x=>{const t=cur?cur+' '+x:x;if(cur&&wid(t,font)>w){L.push(cur);cur=x}else cur=t});if(cur)L.push(cur);return L};
  const pill=(s,x,yy,t,al)=>{const f='700 11px '+F,w=wid(s,f)+18;const x0=al==='c'?x-w/2:al==='r'?x-w:x;RR(x0,yy-10,w,20,10,C[t+'S']);T(s,x0+w/2,yy+.5,f,C[t],'center');return w};
  const H2=s=>{y+=20;T(s.toUpperCase(),18,y+6,'800 11px '+F,C.blue);const w=wid(s.toUpperCase(),'800 11px '+F);if(ctx){ctx.save();ctx.fillStyle=C.line;ctx.fillRect(26+w,y+6,W-44-w,1);ctx.restore()}y+=20};
  const mo=pd(D.date).toLocaleString('en',{month:'short'});
  /* header */
  if(ctx){const g=ctx.createLinearGradient(0,0,W,0);g.addColorStop(0,'#14254F');g.addColorStop(1,'#1F3A75');ctx.fillStyle=g;ctx.fillRect(0,0,W,104)}
  R(0,104,W,4,C.gold);
  RR(18,18,68,68,13,'#FFFFFF');if(ctx&&E.logo)ctx.drawImage(E.logo,22,22,60,60);else T('FIS',52,52,'800 20px '+F,C.navy,'center');
  T('FLOURISH INTERNATIONAL SCHOOL',100,34,'600 10.5px '+F,'#E3C879');
  T('End of Day Report',99,62,'700 27px '+SF,'#FFFFFF');
  T(pd(D.date).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),100,88,'13px '+F,'#C8D2EA');
  T(WHOS+' Reports',W-18,34,'700 12px '+F,'#E3C879','right');
  T('Till date = 1st of the month to this day',W-18,88,'10.5px '+F,'#9FB0D6','right');
  y=108;
  /* person strip */
  R(0,y,W,70,C.soft);R(0,y+70,W,1,C.line);
  if(ctx){ctx.beginPath();ctx.arc(46,y+35,24,0,Math.PI*2);ctx.fillStyle=C.navy;ctx.fill()}
  T((D.pl.name||'?').trim().charAt(0).toUpperCase(),46,y+36,'700 22px '+SF,'#E3C879','center');
  T(fit(D.pl.name,260,'800 19px '+F),82,y+26,'800 19px '+F,C.ink);
  T(fit(WHOS+' · '+D.pl.cls+' · '+D.pl.sections.join(', '),300,'12.5px '+F),82,y+48,'12.5px '+F,C.sub);
  const td=D.today;
  const tag=!td.any?['No report today','r']:td.nd.length?[td.nd.length+' item'+(td.nd.length>1?'s':'')+' not done today','y']:td.late?[td.late+' late block'+(td.late>1?'s':'')+' today','y']:['All done today','g'];
  pill(tag[0],W-18,y+35,tag[1],'r');
  y+=71;
  /* glance */
  H2('At a glance');
  const pw=(W-36-10)/2;
  const panel=(x,title,sub,dark,p,line1,line2,mets)=>{
    RR(x,y,pw,170,12,'#FFFFFF',C.line);
    if(ctx){ctx.save();ctx.beginPath();ctx.moveTo(x+12,y);ctx.arcTo(x+pw,y,x+pw,y+30,12);ctx.lineTo(x+pw,y+30);ctx.lineTo(x,y+30);ctx.arcTo(x,y,x+12,y,12);ctx.closePath();ctx.fillStyle=dark?C.navy:C.gold;ctx.fill();ctx.restore()}
    T(title,x+12,y+15.5,'800 11.5px '+F,dark?'#FFFFFF':C.navy);T(sub,x+pw-12,y+15.5,'600 10.5px '+F,dark?'#C8D2EA':'#3D3216','right');
    const cx=x+44,cy=y+72,tc=C[tone(p)];
    if(ctx){ctx.lineWidth=9;ctx.strokeStyle='#E9EDF3';ctx.beginPath();ctx.arc(cx,cy,28,0,Math.PI*2);ctx.stroke();
      if(p>0){ctx.strokeStyle=tc;ctx.beginPath();ctx.arc(cx,cy,28,-Math.PI/2,-Math.PI/2+Math.PI*2*p/100);ctx.stroke()}}
    T(p+'%',cx,cy+1,'800 15px '+F,C.ink,'center');
    T(fit(line1,pw-96,'700 12.5px '+F),x+84,y+64,'700 12.5px '+F,C.ink);T(fit(line2,pw-96,'11.5px '+F),x+84,y+82,'11.5px '+F,C.sub);
    const mw=pw/4;R(x+1,y+112,pw-2,1,C.line);
    mets.forEach((m,i)=>{const mx=x+mw*i+mw/2;if(i)R(x+mw*i,y+118,1,44,C.line);
      T(String(m[1]),mx,y+132,'800 16px '+F,m[2]?C[m[2]]:C.ink,'center');T(fit(m[0],mw-4,'700 9px '+F),mx,y+152,'700 9px '+F,C.sub,'center')});
  };
  const obsW=WHOS==='PM'?'CHECKS':'OBSERVED';
  panel(18,'TODAY',pd(D.date).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}),true,td.pct,
    td.any?(td.D+td.A)+' of '+td.T+' items done':'No entries yet',MODES.filter(m=>m!=='wk').map(m=>MODE_N[m]).join(' + '),
    [['DONE',td.D,'g'],['NOT DONE',td.N,td.N?'r':null],['LATE',td.late,td.late?'y':null],[obsW,td.obs.length]]);
  panel(18+pw+10,'TILL DATE','1 – '+pd(D.date).getDate()+' '+mo+' · '+D.days+' working days',false,D.avg,
    'Avg '+D.avg+'% per day','Reports filled '+D.filled+' / '+D.days+' days',
    [['ON TIME',D.onTime==null?'–':D.onTime+'%',D.onTime==null?null:tone(D.onTime)],['NOT DONE',D.tillN,D.tillN?'r':null],['LATE',D.tillLate,D.tillLate?'y':null],[obsW,D.tillObs]]);
  y+=170;
  /* table helper */
  const table=(heads,cols,rows)=>{
    const x0=18,tw=W-36,tot=cols.reduce((a,c)=>a+c.w,0);let x=x0;const xs=cols.map(c=>{const r=x;c.px=c.w/tot*tw;x+=c.px;return r});
    const th=28+rows.reduce((a,r)=>a+(r.h||30),0);RR(x0,y,tw,th,10,'#FFFFFF',C.line);
    if(ctx){ctx.save();ctx.beginPath();ctx.moveTo(x0+10,y);ctx.arcTo(x0+tw,y,x0+tw,y+28,10);ctx.lineTo(x0+tw,y+28);ctx.lineTo(x0,y+28);ctx.arcTo(x0,y,x0+10,y,10);ctx.closePath();ctx.fillStyle=C.navy;ctx.fill();ctx.restore()}
    heads.forEach((h,i)=>{const c=cols[i];T(h.toUpperCase(),c.al==='c'?xs[i]+c.px/2:xs[i]+10,y+14.5,'700 9.5px '+F,'#FFFFFF',c.al==='c'?'center':'left')});
    y+=28;
    rows.forEach((r,ri)=>{const h=r.h||30;if(ri%2)R(x0+1,y,tw-2,h,'#FAFBFD');R(x0+1,y,tw-2,1,C.line);
      r.c.forEach((v,i)=>{const c=cols[i],cx=c.al==='c'?xs[i]+c.px/2:xs[i]+10;
        if(v&&v.pill){pill(v.pill,cx,y+h/2,v.t,c.al==='c'?'c':'l');return}
        if(v&&v.pct!==undefined){if(v.pct==null){T('–',cx,y+h/2,'600 12px '+F,C.mute,'center');return}const s=v.pct+'%',f='800 12px '+F,w=Math.max(44,wid(s,f)+14),t=tone(v.pct);RR(cx-w/2,y+h/2-10,w,20,6,C[t+'S']);T(s,cx,y+h/2+.5,f,C[t],'center');return}
        const o=v&&typeof v==='object'?v:{s:v};const f=o.f||(o.b?'700 12.5px ':'600 12px ')+F;
        T(fit(o.s,c.px-14,f),cx,y+h/2+.5,f,o.c||C.ink,c.al==='c'?'center':'left')});
      y+=h});
  };
  /* blocks */
  H2('Today · block by block');
  const bl=td.blocks.filter(b=>b.tone!=='n'||b.due);
  if(bl.length)table(['Block','Due','Completed at','Status','Done'],[{w:3.1},{w:1.35,al:'c'},{w:1.6,al:'c'},{w:1.9,al:'c'},{w:1.15,al:'c'}],
    bl.map(b=>({c:[{s:b.name,b:1},{s:hm12(b.due),c:C.sub,f:'12px '+F},{s:b.at?hm(b.at):'—'},{pill:b.st,t:b.tone},{pct:b.pct}]})));
  else{RR(18,y,W-36,34,10,C.soft,C.line);T('No blocks marked yet today.',30,y+17,'12.5px '+F,C.sub);y+=34}
  /* sections */
  if(D.pl.sections.length){H2('Section-wise · today vs till date');
    table(['Section','Today','Till date','Not done','Most missed (month)'],[{w:1.1},{w:1.2,al:'c'},{w:1.3,al:'c'},{w:1.2,al:'c'},{w:3.6,al:'c'}],
      D.secs.map(s=>({c:[{s:s.s,b:1},{pct:s.today},{pct:s.till},{s:String(s.nd),c:s.nd?C.ink:C.mute},{s:s.most,c:C.sub,f:'12px '+F}]})));}
  /* list boxes */
  const box=(title,count,t,items,empty)=>{
    const x0=18,tw=W-36,lines=[];
    items.forEach(it=>{const head=it.label+(it.sub?'  ·  '+it.sub:'');lines.push({s:head,b:1,sub:it.sub});
      if(it.rmk)wrap('Remark: '+it.rmk,tw-28,'12px '+F).forEach(l=>lines.push({s:l,rm:1}))});
    if(!items.length)lines.push({s:empty,ok:1});
    const h=30+lines.length*20+10;RR(x0,y,tw,h,10,'#FFFFFF',C.line);
    if(ctx){ctx.save();ctx.beginPath();ctx.moveTo(x0+10,y);ctx.arcTo(x0+tw,y,x0+tw,y+30,10);ctx.lineTo(x0+tw,y+30);ctx.lineTo(x0,y+30);ctx.arcTo(x0,y,x0+10,y,10);ctx.closePath();ctx.fillStyle=C[t+'S'];ctx.fill();ctx.restore()}
    T(title,x0+12,y+15.5,'800 12.5px '+F,t==='r'?'#9E2A22':t==='y'?'#8A4B00':C.blue);T(count,x0+tw-12,y+15.5,'800 12px '+F,t==='r'?'#9E2A22':t==='y'?'#8A4B00':C.blue,'right');
    let yy=y+30+15;
    lines.forEach(l=>{
      if(l.ok){T(l.s,x0+14,yy,'600 12.5px '+F,C.g)}
      else if(l.rm){T(l.s,x0+14,yy,'12px '+F,'#9E2A22')}
      else{const main=l.sub?l.s.slice(0,l.s.length-l.sub.length-5):l.s;const f='700 12.5px '+F;const m=fit(main,tw-28,f);T(m,x0+14,yy,f,C.ink);
        if(l.sub){const w=wid(m,f);T(fit('  ·  '+l.sub,tw-40-w,'12px '+F),x0+14+w,yy,'12px '+F,C.sub)}}
      yy+=20});
    y+=h;
  };
  H2('Needs attention');
  box('Not done today',td.nd.length+' item'+(td.nd.length===1?'':'s'),'r',td.nd.slice(0,10).map(n=>({label:n.label,sub:(n.secs.length?n.secs.join(', '):'')+(n.mode!=='dp'?(n.secs.length?' · ':'')+MODE_N[n.mode]:''),rmk:n.rmk})),'Nothing missed today ✓');
  if(td.nd.length>10){T('+ '+(td.nd.length-10)+' more in the app',24,y+12,'12px '+F,C.sub);y+=18}
  y+=10;
  box('Repeated misses · till date',D.rep.length+' item'+(D.rep.length===1?'':'s'),'y',D.rep.map(r=>({label:r.label,sub:r.txt})),'No repeated misses this month ✓');
  /* trend */
  H2('Trend · last '+D.trend.length+' working days');
  { const x0=18,tw=W-36,h=150;RR(x0,y,tw,h,10,'#FFFFFF',C.line);const n=D.trend.length,gap=8,bw=(tw-24-gap*(n-1))/n;
    D.trend.forEach((t,i)=>{const bx=x0+12+i*(bw+gap),top=y+30,bh=90;RR(bx,top,bw,bh,6,'#EEF1F5');
      if(t.p==null){T('No',bx+bw/2,top+bh/2-7,'700 10px '+F,C.mute,'center');T('report',bx+bw/2,top+bh/2+7,'700 10px '+F,C.mute,'center')}
      else{const hh=Math.max(4,bh*t.p/100);if(ctx){ctx.save();ctx.beginPath();ctx.rect(bx,top+bh-hh,bw,hh);ctx.clip();RR(bx,top,bw,bh,6,C[tone(t.p)]);ctx.restore()}
        T(t.p+'%',bx+bw/2,y+18,'800 11px '+F,i===n-1?C.blue:C.ink,'center')}
      const dd=pd(t.d);T(dd.getDate()+' '+dd.toLocaleString('en',{month:'short'}),bx+bw/2,y+h-14,(i===n-1?'800':'600')+' 10px '+F,i===n-1?C.blue:C.sub,'center')});
    y+=h;}
  /* observations / checks */
  const obsT=WHOS==='PM'?'Checks · today':'Class observation · today';
  H2(obsT);
  { const g={};td.obs.slice().sort((a,b)=>a.t-b.t).forEach(o=>{(g[o.row]=g[o.row]||[]).push((o.sec!=='x'?o.sec+' ':'')+hm(o.t))});
    const items=Object.keys(g).map(k=>({label:k,sub:g[k].join(' · ')}));
    box((WHOS==='PM'?'Checks':'Observations')+' recorded',td.obs.length+' today · '+D.tillObs+' till date','b',items,'None recorded today');}
  /* remarks */
  H2('Remarks & numbers · today');
  { const items=td.rem.slice(0,12).map(l=>({label:l.label,sub:(l.sec!=='x'?l.sec+' · ':'')+(l.n!==''?'#'+l.n+' ':'')+(l.x||'')+(l.ac?' → '+l.ac:'')}));
    box('Remarks',td.rem.length+'','b',items,'No remarks today');
    if(td.rem.length>12){T('+ '+(td.rem.length-12)+' more in the app',24,y+12,'12px '+F,C.sub);y+=18}}
  /* footer */
  y+=22;R(0,y,W,3,C.gold);R(0,y+3,W,52,C.soft);
  T('Issued by the Dean of Academics',18,y+29,'700 15px '+SF,C.navy);
  T(WHOS+' Reports · '+D.pl.name,W-18,y+29,'11px '+F,C.sub,'right');
  y+=55;
  return y;
}
C.bS=C.blueS;C.b=C.blue;

function build(D,done){
  const go=()=>{const W=540,H=draw(D,null),cv=document.createElement('canvas');cv.width=W*2;cv.height=Math.ceil(H*2);
    const ctx=cv.getContext('2d');ctx.scale(2,2);ctx.fillStyle='#FFFFFF';ctx.fillRect(0,0,W,H);draw(D,cv);
    let url;try{url=cv.toDataURL('image/png')}catch(e){if(E.logo){E.logo=null;E.noLogo=1;return go()}throw e}   // never fail just because of the logo
    const o={url:url,blob:null};if(cv.toBlob)cv.toBlob(b=>{o.blob=b;done(o)},'image/png');else done(o)};
  if(E.logo||E.noLogo)return go();
  const im=new Image();im.onload=()=>{E.logo=im;go()};im.onerror=()=>go();im.src='../fis/fis-logo-192.png';
}
function blobOf(){if(!E.out)return null;if(E.out.blob)return E.out.blob;const p=E.out.url.split(','),b=atob(p[1]);let n=b.length;const a=new Uint8Array(n);while(n--)a[n]=b.charCodeAt(n);return new Blob([a],{type:'image/png'})}
function fname(){return 'EOD-'+(E.cur&&E.cur.pl.name||'report').replace(/\W+/g,'-')+'-'+(E.cur&&E.cur.date||'')+'.png'}
function say(t){if(typeof toast==='function')toast(t);else if(typeof showOk==='function')showOk(t);else alert(t)}
E.copy=function(){const b=blobOf();if(!b){say('The picture is still being made. Try again in a second.');return}
  try{if(navigator.clipboard&&window.ClipboardItem){navigator.clipboard.write([new ClipboardItem({'image/png':b})]).then(()=>say('Copied. Open WhatsApp and paste it.'),()=>say('Copy is blocked on this phone. Use Share or Save.'));return}}catch(e){}
  say('Copy is not supported on this phone. Use Share or Save.')};
E.share=function(){const b=blobOf();if(!b)return;try{const f=[new File([b],fname(),{type:'image/png'})];if(navigator.canShare&&navigator.canShare({files:f})){navigator.share({files:f,title:'End of Day Report'}).catch(()=>{});return}}catch(e){}
  say('Sharing is not supported here. Use Copy or Save.')};
E.save=function(){const b=blobOf();if(!b)return;const a=document.createElement('a');a.download=fname();a.href=URL.createObjectURL(b);document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},800)};

/* ---------- screen ---------- */
function sigOf(pl){return pl.id+'|'+S.date+'|'+MODES.map(m=>{const d=docOf(pl,m,S.date);return d?JSON.stringify(d).length:0}).join('.')}
E.html=function(){
  const me=S.me;const pl=plOf(E.pl)||(me&&!me.senior?plOf(me.id):PLS[0]);E.pl=pl.id;
  let h=`<div class="repbar noprint">`+(me&&me.senior?PLS.map(p=>`<button data-eod="pl" data-v="${p.id}" class="${p.id===pl.id?'on':''}">${esc_(p.name)}</button>`).join(''):'')+
    `<span style="flex:1"></span><button class="go" data-eod="copy">📋 Copy image</button><button data-eod="share">↗ Share</button><button data-eod="save">⬇ Save</button><button data-act="closeview">✕ Close</button></div>`;
  h+=`<div class="card" style="text-align:center;padding:10px"><div id="eodmsg" class="muted" style="margin:6px 0 10px">${E.loading?'Making the picture…':E.err?'Could not load the month — showing what is on this phone. '+esc_(E.err):'Pick another day in the strip above to see that day.'}</div>`+
    `<img id="eodimg" alt="End of Day Report" style="width:100%;max-width:540px;border-radius:10px;box-shadow:0 2px 12px rgba(15,23,42,.12);${E.out&&E.key===sigOf(pl)?'':'display:none'}" src="${E.out&&E.key===sigOf(pl)?E.out.url:''}"></div>`;
  return h;
};
E.after=function(){
  const pl=plOf(E.pl);if(!pl)return;const key=sigOf(pl);
  if(E.out&&E.key===key&&!E.dirty)return;
  if(E.busyKey===key)return;E.busyKey=key;E.loading=true;E.err='';
  const msg=()=>{const el=document.getElementById('eodmsg');if(el)el.textContent=E.loading?'Making the picture…':E.err?'Could not load the whole month ('+E.err+') — showing what is on this phone.':'Pick another day in the strip above to see that day.'};
  msg();
  loadMonth(S.date).catch(()=>{}).then(()=>{
    const D=compute(pl,S.date);E.cur=D;
    build(D,o=>{E.out=o;E.key=key;E.loading=false;E.busyKey=null;E.dirty=false;msg();
      const im=document.getElementById('eodimg');if(im){im.src=o.url;im.style.display=''}});
  });
};
E.compute=compute;E.draw=draw;
document.addEventListener('click',ev=>{const t=ev.target.closest&&ev.target.closest('[data-eod]');if(!t)return;const a=t.dataset.eod;
  if(a==='pl'){E.pl=t.dataset.v;E.out=null;render(true);return}
  if(a==='copy')E.copy();else if(a==='share')E.share();else if(a==='save')E.save()});
})();
