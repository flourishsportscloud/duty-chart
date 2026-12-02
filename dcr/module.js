/* FIS DCR module — lets Class Desk (or any FIS page on the same site) open the DCR Desk as a segment.
   Usage in Class Desk:
     <script src="../dcr/module.js"></script>
     FISDCR.signIn(name, password)            // once, at Class Desk login (same Diary password); no second login for the teacher
     FISDCR.mount(document.getElementById('box'), { cls: 6 })   // opens the DCR for Class 6 inside the box
   The teacher's marks, rounds and edits are saved by the DCR app itself (shared sheet), exactly as in the full DCR page. */
(function (w) {
  var API = 'https://script.google.com/macros/s/AKfycbws-Cjw6IkVAhqWJQbpYr77R8_Ni2rTf0VzUFOIomnXFywwKAH-2Zjz2kx6bE82nDOU/exec';
  var BASE = (function () { try { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/module\.js.*$/, '') : '../dcr/'; } catch (e) { return '../dcr/'; } })();
  function signIn(name, password) {
    return fetch(API, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'login', code: '', args: [name, password] }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || j.ok === false) throw new Error((j && j.error) || 'Login failed'); try { localStorage.setItem('dcr_tok', j.data.token); } catch (e) {} return j.data; });
  }
  function signOut() { try { localStorage.removeItem('dcr_tok'); localStorage.removeItem('dcr_dirty_v1'); } catch (e) {} }
  function url(opts) { opts = opts || {}; return BASE + '?embed=1' + (opts.cls ? '#class=' + encodeURIComponent(opts.cls) : ''); }
  function mount(el, opts) {
    var f = document.createElement('iframe');
    f.src = url(opts); f.title = 'DCR Desk'; f.setAttribute('allow', 'clipboard-write');
    f.style.cssText = 'width:100%;height:' + ((opts && opts.height) || 'calc(100vh - 130px)') + ';border:1px solid #e2e5ef;border-radius:12px;background:#fff';
    el.innerHTML = ''; el.appendChild(f); return f;
  }
  w.FISDCR = { signIn: signIn, signOut: signOut, url: url, mount: mount, api: API };
})(window);
