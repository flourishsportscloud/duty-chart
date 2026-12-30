/* Staff Hub connection of the FIS Pre-Primary Desk: staff login, saving to the school sheet, offline queue.
   The app itself (app.js) starts after the login is known. */
(function(w,d){'use strict';
var q=new URLSearchParams(location.search),API=(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&q.get('api'))||'https://script.google.com/macros/s/AKfycbxJyw68rtlx_LuVbfwOqfQmSKyhkEE_o-Bd8PTqhj87ctEleeC99q098BnH4CnbF3M2/exec';
var DIARY=(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&q.get('dapi'))||'https://script.google.com/macros/s/AKfycbyvWTDOKOQ8F0vD-oy9vchmq04GdhfZfgtpomgWg73rIa13gmkrFkpZsvQl9ISZKrSFQw/exec';
var LS={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},del:function(k){try{localStorage.removeItem(k)}catch(e){}}};
var J=function(s,f){try{var v=JSON.parse(s);return v==null?f:v}catch(e){return f}};
var TOKEN=LS.get('diary-token')||'',ME=J(LS.get('ppd_who'),null),REV=0,SRV={},OUT=J(LS.get('ppd_out'),[]),BAD=[],L={},VIEW={},loaded=false,busy=false,pulling=false,started=false,wait=0,tm=0;
var isO=function(x){return x&&typeof x==='object'&&!Array.isArray(x)},mix=function(a,b){var o=Object.assign({},a);Object.keys(b).forEach(function(k){o[k]=isO(b[k])?mix(isO(o[k])?o[k]:{},b[k]):b[k]});return o};
function post(u,fn,args){var ac=w.AbortController?new AbortController():null,t=setTimeout(function(){ac&&ac.abort()},60000);
  return fetch(u,{method:'POST',redirect:'follow',signal:ac?ac.signal:undefined,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({fn:fn,args:args})}).then(function(r){return r.json()}).then(function(j){clearTimeout(t);if(!j||!j.ok){var e=new Error(j&&(j.err||j.error)||'Could not connect.');e.server=1;e.login=j&&j.login;throw e}return j.v},function(){clearTimeout(t);var e=new Error('No connection to the school sheet.');e.net=1;throw e})}
/* saved copy on this phone, so the app opens at once and only changes are downloaded */
var idb=new Promise(function(ok){try{var r=indexedDB.open('ppd',1);r.onupgradeneeded=function(){r.result.createObjectStore('k')};r.onsuccess=function(){ok(r.result)};r.onerror=function(){ok(null)}}catch(e){ok(null)}});
function cget(){return idb.then(function(b){return b?new Promise(function(ok){try{var r=b.transaction('k').objectStore('k').get('srv');r.onsuccess=function(){ok(r.result||null)};r.onerror=function(){ok(null)}}catch(e){ok(null)}}):null})}
var ct=0;function cput(v){clearTimeout(ct);ct=setTimeout(function(){idb.then(function(b){if(b)try{b.transaction('k','readwrite').objectStore('k').put(v===null?null:{rev:REV,docs:SRV},'srv')}catch(e){}})},v===null?0:800)}
/* what the screen shows: the saved record plus this phone's changes that are not sent yet */
function view(){var v=Object.assign({},SRV);OUT.forEach(function(o){if(o.del)delete v[o.p];else v[o.p]=v[o.p]&&o.q?mix(v[o.p],o.q):mix(v[o.p]||{},o.j)});return v}
function redraw(paths){VIEW=view();var c={};paths.forEach(function(p){c[p.split('/')[0]]=1});Object.keys(c).forEach(fire)}
function snap(c){var o=[],n=c.length+1;Object.keys(VIEW).forEach(function(p){if(p.slice(0,n)===c+'/')o.push({id:p.slice(n),data:function(){return VIEW[p]||{}}})});return{docs:o,metadata:{fromCache:false}}}
function fire(c){(L[c]||[]).forEach(function(f){f(snap(c))})}
function fireAll(){VIEW=view();Object.keys(L).forEach(fire)}
function take(v){(v.docs||[]).forEach(function(x){if(x.del)delete SRV[x.p];else SRV[x.p]=x.j});REV=v.rev;cput()}
function pend(){if(!LS.set('ppd_out',JSON.stringify(OUT))&&OUT.length&&w.FIS&&w.FIS.note)w.FIS.note('err','This phone has no free space. Keep the app open until the changes are sent.');if(w.FIS&&w.FIS.setPending)w.FIS.setPending(OUT.length);var f=d.getElementById('ft');if(f&&OUT.length)f.textContent='Saving…';if(!OUT.length&&w.HUB.idle)w.HUB.idle()}
function add(o){OUT.push(o);pend();redraw([o.p]);clearTimeout(tm);tm=setTimeout(flush,700);return Promise.resolve()}
function flush(){if(busy||!OUT.length||!TOKEN)return;busy=true;var n=Math.min(OUT.length,40),ops=OUT.slice(0,n);
  post(API,'put',[ops,TOKEN]).then(function(v){OUT.splice(0,n);wait=0;var gap=v.first>REV,r=REV;take(v);if(gap)REV=r;pend();redraw(ops.map(function(o){return o.p}));busy=false;if(OUT.length)flush();else if(gap)pull()},function(e){busy=false;if(e.login)return gate('Please log in again. Your marks are safe on this phone.');
    if(e.server&&/^(Bad record|Only the Director|This record is too large)/.test(e.message)){if(n>1){one();return}OUT.splice(0,1);pend();redraw([ops[0].p]);note('Not saved: '+e.message);flush();return}
    wait=Math.min(60000,(wait||2000)*2);clearTimeout(tm);tm=setTimeout(flush,wait)})}
/* one refused record must not hold back the others */
function one(){var o=OUT[0];busy=true;post(API,'put',[[o],TOKEN]).then(function(v){OUT.splice(0,1);var r=REV,g=v.first>REV;take(v);if(g)REV=r;pend();busy=false;flush()},function(e){busy=false;if(e.server&&!e.login&&!/busy|again/i.test(e.message)){OUT.splice(0,1);pend();redraw([o.p]);note('Not saved: '+e.message)}clearTimeout(tm);tm=setTimeout(flush,1500)})}
function note(m){if(w.HUB.toast)w.HUB.toast(m)}
function pull(){if(pulling||!TOKEN)return Promise.resolve();pulling=true;return post(API,'pull',[REV,TOKEN]).then(function(v){pulling=false;var ch=(v.docs||[]).map(function(x){return x.p});if(v.rev!==REV||ch.length)take(v);if(v.me)who(v.me);if(!loaded){loaded=true;fireAll()}else if(ch.length)redraw(ch)},function(e){pulling=false;if(e.login)gate('Please log in again. Your marks are safe on this phone.');else if(!loaded)setTimeout(pull,5000)})}
/* who is signed in */
var PLAN=['admin','pl','pm','cmh','coord','manager'];
function who(m){var f=m.name.trim().split(/\s+/)[0].toLowerCase(),role=/^chand[a]?ni$/.test(f)?'aud':PLAN.indexOf(m.role)>=0?'dir':'teacher',ch=!ME||ME.name!==m.name||ME.role!==m.role;ME={name:m.name,role:m.role};LS.set('ppd_who',JSON.stringify(ME));
  if(!ch&&started)return;var s=J(LS.get('ppd_me'),{}),T=w.HUBT||{},own=Object.keys(T).filter(function(k){return T[k].toLowerCase()===f})[0];if(s.name!==m.name)s={sec:own||s.sec||'PG-A'};s.name=m.name;s.role=role;LS.set('ppd_me',JSON.stringify(s));if(started&&w.HUB.who)w.HUB.who(m.name,role)}
function start(){if(started)return;started=true;var s=d.createElement('script');s.src='app.js?v=20261230c';d.body.appendChild(s)}
function gate(msg){var g=d.getElementById('hgate');if(!g){g=d.createElement('div');g.id='hgate';g.innerHTML='<form><img src="logo.png" alt="FIS"><h1>Pre-Primary Desk</h1><p>Sign in with your FIS staff name and password, the same as the Diary app.</p><label>Full name<input id="hn" autocomplete="username" autocapitalize="words"></label><label>Password<input id="hp" type="password" autocomplete="current-password"></label><div id="he" role="alert"></div><button>Sign in</button><a href="../fis/">Back to Staff Hub</a></form>';d.body.appendChild(g);
    g.querySelector('form').addEventListener('submit',function(e){e.preventDefault();var n=d.getElementById('hn').value.trim(),p=d.getElementById('hp').value,b=g.querySelector('button'),er=d.getElementById('he');if(!n||!p){er.textContent='Type your full name and password.';return}b.disabled=true;b.textContent='Signing in…';er.textContent='';
      post(DIARY,'login',[n,p]).then(function(v){b.disabled=false;b.textContent='Sign in';d.getElementById('hp').value='';if(!v||!v.token)throw new Error((v&&v.msg)||'Could not sign in.');TOKEN=v.token;LS.set('diary-token',TOKEN);var m=(v.state&&v.state.me)||{};if(m.name)who({name:m.name,role:m.role||''});return go()}).catch(function(x){b.disabled=false;b.textContent='Sign in';er.textContent=x.message})})}
  g.hidden=false;d.getElementById('he').textContent=msg||'';var i=d.getElementById('hn');if(ME&&!i.value)i.value=ME.name;return Promise.resolve()}
function go(){var g=d.getElementById('hgate');if(g)g.hidden=true;return (ME?Promise.resolve():post(DIARY,'whoami',[TOKEN]).then(who)).then(function(){start();pend();flush();return pull()},function(e){if(e.server){TOKEN='';LS.del('diary-token');return gate('Please log in again.')}return gate('Could not check your login. Check the internet and try again.')})}
function db(){return{doc:function(p){return{get:function(){return Promise.resolve({exists:!!VIEW[p],data:function(){return VIEW[p]}})},set:function(j,q){return add(q?{p:p,j:j,q:q}:{p:p,j:j})},update:function(j){return add({p:p,j:j})},delete:function(){return add({p:p,del:1})}}},
  collection:function(c){return{onSnapshot:function(f){(L[c]=L[c]||[]).push(f);if(loaded)setTimeout(function(){f(snap(c))},0)}}}}}
var IM={};function photos(){Array.prototype.forEach.call(d.querySelectorAll('img[data-bid]:not([src])'),function(i){var id=i.dataset.bid;i.src='data:image/gif;base64,R0lGODlhAQABAAAAACw=';(IM[id]=IM[id]||post(API,'photoGet',[id,TOKEN])).then(function(v){i.src='data:image/jpeg;base64,'+v.b},function(){delete IM[id];i.alt='Photo could not be loaded'})})}
new MutationObserver(photos).observe(d.documentElement,{childList:true,subtree:true});
w.HUB={pending:function(){return OUT.length},admin:function(){return !!ME&&ME.role==='admin'},out:function(){if(OUT.length)return note('Wait, '+OUT.length+' changes are still being saved.');['diary-token','ppd_who','ppd_me'].forEach(LS.del);cput(null);setTimeout(function(){location.href='../fis/'},250)}};
w.claude={use:function(n){return Promise.resolve(n==='db'?db():n==='assets'?{upload:function(b){return new Promise(function(ok,no){var r=new FileReader;r.onload=function(){post(API,'photoPut',[String(r.result).split(',')[1],TOKEN]).then(ok,no)};r.onerror=no;r.readAsDataURL(b)})}}:null)}};
setInterval(function(){if(!d.hidden){flush();pull()}},20000);d.addEventListener('visibilitychange',function(){if(!d.hidden){flush();pull()}else if(OUT.length)flush()});w.addEventListener('online',function(){wait=0;flush();pull()});
d.addEventListener('DOMContentLoaded',function(){cget().then(function(c){if(c&&c.docs&&ME&&TOKEN){SRV=c.docs;REV=c.rev;loaded=true;VIEW=view()}if(TOKEN)go();else gate()})});
})(window,document);
