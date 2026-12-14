/* Teacher Prep & Checking: one app, three parts – Pre-Primary, Primary 1–5, Secondary 6–11. Each part keeps its own saved data; logins are shared. */
(function(){
  var P=[['pre','../tpc-pre/','Pre-Primary','PG – UKG'],['pri','../tpc-primary/','Primary','Classes 1–5'],['sec','../tpc/','Secondary','Classes 6–11']];
  var here=/\/tpc-pre\//.test(location.pathname)?'pre':/\/tpc-primary\//.test(location.pathname)?'pri':'sec';
  try{ localStorage.setItem('fisTpcPart',here); }catch(e){}
  function put(){
    var top=document.querySelector('header.band .top'); if(!top||document.getElementById('tpcParts')) return;
    var h=top.querySelector('h1'); if(h) h.textContent='Teacher Prep & Checking';
    var bar=document.createElement('div'); bar.id='tpcParts'; bar.setAttribute('role','group'); bar.setAttribute('aria-label','Classes');
    bar.style.cssText='display:flex;gap:6px;margin:10px 0 4px;flex-wrap:wrap';
    P.forEach(function(x){ var a=document.createElement(x[0]===here?'span':'a'); if(x[0]!==here) a.href=x[1]+location.hash.replace(/^#.*$/,'');
      a.setAttribute('aria-current',x[0]===here?'page':'false');
      a.style.cssText='flex:1;min-width:92px;text-align:center;text-decoration:none;border-radius:12px;padding:8px 6px;font:600 .85rem/1.2 inherit;border:1px solid rgba(255,255,255,.35);'+(x[0]===here?'background:#E3A94F;color:#1B2340;border-color:#E3A94F':'color:#fff;background:rgba(255,255,255,.08)');
      a.innerHTML=x[2]+'<small style="display:block;font-weight:400;font-size:.7rem;opacity:.85">'+x[3]+'</small>';
      if(x[0]!==here) a.addEventListener('click',function(){ try{ localStorage.setItem('fisTpcPart',x[0]); }catch(e){} });
      bar.appendChild(a); });
    top.parentNode.insertBefore(bar,top.nextSibling);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',put); else put();
})();
