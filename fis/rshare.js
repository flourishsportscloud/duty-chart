/* FIS report share — turns a report that is on the screen into a phone PDF and pictures that look exactly like the screen.
   Used by Transport Operations (Director's report) and Transport Helpdesk.
   An app marks each page of its report with data-pg and puts FISR.bar(id) above it; anything with class "noshot" is left out
   of the PDF / pictures (buttons). iPhone only lets a page open the share sheet straight after a tap, so a PDF is made on the
   first tap and sent on the second ("PDF ready – tap to send"). Copy puts one picture of the whole report on the clipboard. */
(function (w, d) {
  'use strict';
  if (w.FISR) return;
  var LIB = {
    h2c: 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
    pdf: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
  };
  var ST = {}; /* per report id: {busy, pdf, imgs, sig, msg} */
  function js(u, have) {
    if (have()) return Promise.resolve();
    return new Promise(function (res, rej) {
      var s = d.createElement('script'); s.src = u; s.async = true;
      s.onload = function () { res(); }; s.onerror = function () { rej(new Error('could not load ' + u.split('/').pop() + ' – check the internet')); };
      d.head.appendChild(s);
    });
  }
  function load() { return Promise.all([js(LIB.h2c, function () { return !!w.html2canvas; }), js(LIB.pdf, function () { return !!w.jspdf; })]); }
  function st(id) { return ST[id] || (ST[id] = {}); }
  function pages(id) { var r = d.getElementById(id); return r ? [].slice.call(r.querySelectorAll('[data-pg]')) : []; }
  function sig(id) { return pages(id).map(function (p) { var c = p.cloneNode(true); [].slice.call(c.querySelectorAll('.noshot')).forEach(function (n) { n.remove(); }); return c.innerHTML; }).join('|'); }
  function shoot(el) {
    var bg = getComputedStyle(d.body).backgroundColor || '#F6F3EC';
    return w.html2canvas(el, { scale: 2, backgroundColor: bg === 'rgba(0, 0, 0, 0)' ? '#F6F3EC' : bg, useCORS: true, logging: false,
      ignoreElements: function (n) { return n.classList && n.classList.contains('noshot'); } });
  }
  function blob(cv, type, q) { return new Promise(function (res) { cv.toBlob(function (b) { res(b); }, type || 'image/png', q); }); }
  function stamp() { var t = new Date(); return t.toISOString().slice(0, 10); }
  function canvases(id) {
    var P = pages(id), out = [];
    return P.reduce(function (pr, el) { return pr.then(function () { return shoot(el).then(function (c) { out.push(c); }); }); }, load()).then(function () { return out; });
  }
  function build(id, name) {
    var s = st(id);
    return canvases(id).then(function (C) {
      var pdf = null, jobs = [];
      C.forEach(function (cv) {
        var W = cv.width / 2, H = cv.height / 2, u = cv.toDataURL('image/jpeg', 0.92);
        if (!pdf) pdf = new w.jspdf.jsPDF({ unit: 'px', format: [W, H], orientation: 'portrait', hotfixes: ['px_scaling'] });
        else pdf.addPage([W, H], 'portrait');
        pdf.addImage(u, 'JPEG', 0, 0, W, H);
      });
      C.forEach(function (cv, i) { jobs.push(blob(cv).then(function (b) { return new File([b], name + '-' + (i + 1) + '.png', { type: 'image/png' }); })); });
      return Promise.all(jobs).then(function (imgs) {
        s.pdf = new File([pdf.output('blob')], name + '.pdf', { type: 'application/pdf' });
        s.imgs = imgs; s.sig = sig(id);
      });
    });
  }
  function canShare(files) { try { return !!(navigator.canShare && navigator.canShare({ files: files })); } catch (e) { return false; } }
  function download(files) {
    files.forEach(function (f, i) { setTimeout(function () { var a = d.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; d.body.appendChild(a); a.click(); a.remove(); }, i * 400); });
  }
  function send(files, title) {
    if (canShare(files)) return navigator.share({ files: files, title: title }).catch(function () {});
    download(files); return Promise.resolve();
  }
  /* one tall picture of the whole report, for Copy */
  function joined(id) {
    return canvases(id).then(function (C) {
      var W = Math.max.apply(null, C.map(function (c) { return c.width; })), H = C.reduce(function (n, c) { return n + c.height + 16; }, 0);
      var o = d.createElement('canvas'); o.width = W; o.height = H; var x = o.getContext('2d'); x.fillStyle = '#F6F3EC'; x.fillRect(0, 0, W, H);
      var y = 0; C.forEach(function (c) { x.drawImage(c, 0, y); y += c.height + 16; });
      return blob(o);
    });
  }
  var R = {};
  /* the buttons; label shows the state */
  R.bar = function (id) {
    var s = st(id), fresh = s.sig && s.sig === sig(id);
    var pl = s.busy === 'pdf' ? '⏳ Making PDF…' : (fresh && s.pdf && s.want === 'pdf') ? '✅ PDF ready – tap to send' : '📄 PDF to WhatsApp';
    var il = s.busy === 'img' ? '⏳ Making pictures…' : (fresh && s.imgs && s.want === 'img') ? '✅ Pictures ready – tap to send' : '🖼 Pictures';
    var cl = s.busy === 'copy' ? '⏳ Copying…' : s.msg === 'copied' ? '✓ Copied – paste in WhatsApp' : '📋 Copy';
    return '<div class="fisr noshot" data-fisr-id="' + id + '"><button class="btn fisr-p" data-fisr="pdf">' + pl + '</button><button class="btn" data-fisr="img">' + il +
      '</button><button class="btn" data-fisr="copy">' + cl + '</button>' + (s.err ? '<small>' + s.err + '</small>' : '') + '</div>';
  };
  R.preload = function () { load().catch(function () {}); };
  /* call from the app's click handler; refresh() redraws the bar */
  R.click = function (e, name, title, refresh) {
    var b = e.target.closest && e.target.closest('[data-fisr]'); if (!b) return false;
    var box = b.closest('[data-fisr-id]'), id = box && box.getAttribute('data-fisr-id'); if (!id) return false;
    e.preventDefault(); e.stopPropagation();
    var s = st(id), k = b.getAttribute('data-fisr'); if (s.busy) return true;
    s.err = ''; s.msg = '';
    var fresh = s.sig && s.sig === sig(id);
    if (k === 'copy') {
      if (!w.ClipboardItem || !navigator.clipboard || !navigator.clipboard.write) { s.err = 'Copy is not supported on this phone – use PDF or Pictures.'; refresh(); return true; }
      s.busy = 'copy'; refresh();
      var p = load().then(function () { return joined(id); });
      navigator.clipboard.write([new w.ClipboardItem({ 'image/png': p })]).then(function () { s.busy = ''; s.msg = 'copied'; refresh(); setTimeout(function () { s.msg = ''; refresh(); }, 4000); },
        function (er) { s.busy = ''; s.err = 'Could not copy (' + (er && er.message || er) + ')'; refresh(); });
      return true;
    }
    if (fresh && s.want === k && (k === 'pdf' ? s.pdf : s.imgs)) { /* second tap: send now, straight from the tap */
      send(k === 'pdf' ? [s.pdf] : s.imgs, title); s.want = ''; refresh(); return true;
    }
    s.busy = k; s.want = k; refresh();
    build(id, name || ('FIS-report-' + stamp())).then(function () {
      s.busy = ''; refresh();
    }, function (er) { s.busy = ''; s.want = ''; s.err = 'Could not make it (' + (er && er.message || er) + ')'; refresh(); });
    return true;
  };
  var css = d.createElement('style');
  css.textContent = '.fisr{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.fisr .btn{flex:1 1 30%;min-width:96px;white-space:normal}.fisr .fisr-p{background:#1F7A4D!important;color:#fff!important;border-color:#1F7A4D!important}' +
    '.fisr small{flex-basis:100%;color:#B3263A;font-weight:600}';
  d.head.appendChild(css);
  w.FISR = R;
})(window, document);
