/* FIS report share — draws a formal report (same pages on screen, in the PDF and in the WhatsApp pictures).
   An app gives the report as data: FISR.set(id, {brand, title, date, short, school, file, summary:[…], sections:[…]}),
   shows it with FISR.view(id) and the buttons with FISR.bar(id), and passes clicks to FISR.click(e, refresh).
   Pages are drawn on a canvas (1080 × 1528, A4 shape), so every phone gets the same clean look.
   iPhone opens the share sheet only straight after a tap, so PDF / Pictures are made on the first tap and
   sent on the second ("ready – tap to send"). Copy puts page 1 (the summary) on the clipboard as a picture. */
(function (w, d) {
  'use strict';
  if (w.FISR && w.FISR.v >= 2) return;
  var PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
  var W = 1080, H = 1528, M = 64;
  var C = { navy: '#14233F', navy2: '#1F3A68', gold: '#C9A24B', goldL: '#E8D7AE', ink: '#1B2233', sub: '#5E6675', mute: '#8A909C', line: '#E4E0D6',
    zebra: '#F8F6F1', red: '#B3263A', redL: '#FBE9EC', grn: '#1F7A4D', grnL: '#E6F4EC', amb: '#9A6B00', ambL: '#FCF3DC', blu: '#1F5FD6', bluL: '#E8EFFC' };
  var SANS = 'system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Sans Devanagari",sans-serif', SERIF = 'Georgia,"Times New Roman",serif';
  var DATA = {}, ST = {};
  function f(sz, wt, serif) { return (wt || 400) + ' ' + sz + 'px ' + (serif ? SERIF : SANS); }
  function tone(t) { return t === 'red' ? [C.red, C.redL] : t === 'grn' ? [C.grn, C.grnL] : t === 'amb' || t === 'yel' || t === 'gold' ? [C.amb, C.ambL] : t === 'blu' ? [C.blu, C.bluL] : [C.navy2, '#EEF1F7']; }
  function wrap(x, text, max) {
    var out = [], words = String(text == null ? '' : text).split(/\s+/), line = '';
    words.forEach(function (wd) {
      var t = line ? line + ' ' + wd : wd;
      if (x.measureText(t).width <= max || !line) { line = t; } else { out.push(line); line = wd; }
      while (x.measureText(line).width > max && line.length > 1) { var k = line.length - 1; while (k > 1 && x.measureText(line.slice(0, k)).width > max) k--; out.push(line.slice(0, k)); line = line.slice(k); }
    });
    if (line) out.push(line);
    return out.length ? out : [''];
  }
  function rr(x, X, Y, w_, h_, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w_, Y, X + w_, Y + h_, r); x.arcTo(X + w_, Y + h_, X, Y + h_, r); x.arcTo(X, Y + h_, X, Y, r); x.arcTo(X, Y, X + w_, Y, r); x.closePath(); }
  function pill(x, text, X, Y, t, alignRight) {
    x.font = f(22, 700); var tw = x.measureText(text).width, pw = tw + 28, px = alignRight ? X - pw : X, c = tone(t);
    x.fillStyle = c[1]; rr(x, px, Y - 22, pw, 36, 18); x.fill(); x.fillStyle = c[0]; x.textBaseline = 'middle'; x.fillText(text, px + 14, Y - 4); x.textBaseline = 'alphabetic';
    return pw;
  }

  /* ---------- layout: the report becomes a list of blocks, then is cut into pages ---------- */
  function measureCtx() { var c = d.createElement('canvas'); c.width = 10; c.height = 10; return c.getContext('2d'); }
  function blocks(R) {
    var x = measureCtx(), B = [], inner = W - 2 * M;
    if (R.summary && R.summary.length) {
      B.push({ t: 'h2', text: R.summaryTitle || 'At a glance', h: 78 });
      B.push({ t: 'thead', h: 52 });
      R.summary.forEach(function (s, i) {
        x.font = f(27, 600); var L = wrap(x, s.label, inner - 420); x.font = f(20, 400); var S = s.note ? wrap(x, s.note, inner - 420) : [];
        B.push({ t: 'srow', s: s, i: i, L: L, S: S, h: Math.max(70, 22 + L.length * 34 + S.length * 26 + 14) });
      });
      B.push({ t: 'gap', h: 30 });
    }
    (R.sections || []).forEach(function (sec) {
      B.push({ t: 'sec', sec: sec, h: 104, keep: 1 });
      if (!sec.rows.length) { B.push({ t: 'none', h: 64 }); }
      sec.rows.forEach(function (r, i) {
        var rw = r.right ? 220 : 0; x.font = f(28, 700); var N = wrap(x, r.name, inner - 90 - rw);
        x.font = f(22, 400); var D = []; (r.lines || []).forEach(function (l) { if (l) D = D.concat(wrap(x, l, inner - 90)); });
        x.font = f(22, 600); var K = []; (r.notes || []).forEach(function (l) { if (l && l.text) K = K.concat(wrap(x, l.text, inner - 90).map(function (q) { return { text: q, tone: l.tone }; })); });
        B.push({ t: 'row', r: r, i: i, N: N, D: D, K: K, sec: sec, h: 26 + N.length * 36 + D.length * 30 + K.length * 30 + 22 });
      });
      B.push({ t: 'gap', h: 34 });
    });
    return B;
  }
  function paginate(R) {
    var B = blocks(R), pages = [], cur = [], top0 = 300, top1 = 150, foot = 96, y = top0, lastSec = null;
    function newPage(contd) { pages.push(cur); cur = []; y = top1; if (contd) { cur.push({ t: 'sec', sec: contd, h: 104, contd: 1, y: y }); y += 104; } }
    B.forEach(function (b, k) {
      var need = b.h + (b.keep && B[k + 1] ? B[k + 1].h : 0);
      if (y + need > H - foot && cur.length) {
        if (b.t === 'gap') return;
        newPage(b.t === 'row' ? b.sec : null);
      }
      if (b.t === 'gap' && y === top1) return;
      b.y = y; cur.push(b); y += b.h;
    });
    if (cur.length) pages.push(cur);
    return pages;
  }

  /* ---------- drawing ---------- */
  function drawPage(R, P, n, N) {
    var cv = d.createElement('canvas'); cv.width = W; cv.height = H; var x = cv.getContext('2d');
    x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W, H);
    if (n === 0) {
      x.fillStyle = C.navy; x.fillRect(0, 0, W, 250); x.fillStyle = C.gold; x.fillRect(0, 250, W, 6);
      x.fillStyle = C.goldL; x.font = f(22, 800); x.fillText((R.brand || 'FIS').toUpperCase(), M, 74);
      x.fillStyle = '#FFFFFF'; x.font = f(58, 700, 1); x.fillText(R.title || 'Report', M, 150);
      x.fillStyle = '#C9D2E3'; x.font = f(26, 500); x.fillText(R.date || '', M, 200);
      if (R.badge) { x.font = f(22, 700); var bw = x.measureText(R.badge).width + 36; x.strokeStyle = C.gold; x.lineWidth = 2; rr(x, W - M - bw, 50, bw, 44, 22); x.stroke(); x.fillStyle = C.goldL; x.fillText(R.badge, W - M - bw + 18, 80); }
    } else {
      x.fillStyle = C.navy; x.fillRect(0, 0, W, 110); x.fillStyle = C.gold; x.fillRect(0, 110, W, 4);
      x.fillStyle = C.goldL; x.font = f(20, 800); x.fillText((R.brand || 'FIS').toUpperCase(), M, 50);
      x.fillStyle = '#FFFFFF'; x.font = f(28, 700, 1); x.fillText((R.title || '') + '  ·  ' + (R.short || R.date || ''), M, 88);
    }
    P.forEach(function (b) {
      var y = b.y;
      if (b.t === 'h2') { x.fillStyle = C.navy; x.font = f(34, 700, 1); x.fillText(b.text, M, y + 46); x.fillStyle = C.gold; x.fillRect(M, y + 60, 70, 4); }
      else if (b.t === 'thead') {
        x.fillStyle = C.navy; rr(x, M, y, W - 2 * M, 46, 10); x.fill(); x.fillStyle = '#FFFFFF'; x.font = f(19, 800);
        x.fillText('#', M + 18, y + 30); x.fillText('SECTION', M + 70, y + 30); x.textAlign = 'right'; x.fillText('COUNT', W - M - 260, y + 30); x.fillText('STATUS', W - M - 18, y + 30); x.textAlign = 'left';
      } else if (b.t === 'srow') {
        var s = b.s; if (b.i % 2) { x.fillStyle = C.zebra; x.fillRect(M, y, W - 2 * M, b.h); }
        x.strokeStyle = C.line; x.lineWidth = 1; x.beginPath(); x.moveTo(M, y + b.h); x.lineTo(W - M, y + b.h); x.stroke();
        x.fillStyle = C.mute; x.font = f(22, 700); x.fillText(String(b.i + 1), M + 18, y + 44);
        x.fillStyle = s.zero ? C.mute : C.ink; x.font = f(27, 600); b.L.forEach(function (l, j) { x.fillText(l, M + 70, y + 44 + j * 34); });
        x.fillStyle = C.mute; x.font = f(20, 400); b.S.forEach(function (l, j) { x.fillText(l, M + 70, y + 44 + b.L.length * 34 - 6 + j * 26); });
        x.textAlign = 'right'; x.fillStyle = s.zero ? C.mute : C.navy; x.font = f(34, 700, 1); x.fillText(String(s.count), W - M - 260, y + 46); x.textAlign = 'left';
        pill(x, s.status, W - M - 12, y + 44, s.tone, true);
      } else if (b.t === 'sec') {
        var sec = b.sec, c = tone(sec.tone);
        x.fillStyle = '#F4F1EA'; rr(x, M, y + 10, W - 2 * M, 78, 12); x.fill(); x.fillStyle = c[0]; x.fillRect(M, y + 10, 8, 78);
        x.fillStyle = C.navy; x.font = f(32, 700, 1); x.fillText(sec.title + (b.contd ? '  (contd.)' : ''), M + 28, y + (sec.sub ? 50 : 60));
        if (sec.sub) { x.fillStyle = C.sub; x.font = f(19, 500); x.fillText(sec.sub, M + 28, y + 78); }
        if (sec.count != null) pill(x, String(sec.count), W - M - 18, y + 52, sec.tone, true);
      } else if (b.t === 'none') { x.fillStyle = C.grn; x.font = f(26, 700); x.fillText('✓  None', M + 28, y + 42); }
      else if (b.t === 'row') {
        var r = b.r, yy = y + 26;
        x.fillStyle = '#EEF1F7'; x.beginPath(); x.arc(M + 30, yy + 14, 20, 0, Math.PI * 2); x.fill();
        x.fillStyle = C.navy2; x.font = f(20, 800); x.textAlign = 'center'; x.fillText(String(b.i + 1), M + 30, yy + 21); x.textAlign = 'left';
        x.fillStyle = C.ink; x.font = f(28, 700); b.N.forEach(function (l, j) { x.fillText(l, M + 76, yy + 24 + j * 36); });
        if (r.right) { x.textAlign = 'right'; x.fillStyle = tone(r.tone)[0]; x.font = f(24, 800); x.fillText(r.right, W - M - 6, yy + 24); x.textAlign = 'left'; }
        var y2 = yy + 24 + b.N.length * 36 - 4;
        x.fillStyle = C.sub; x.font = f(22, 400); b.D.forEach(function (l) { x.fillText(l, M + 76, y2 + 2); y2 += 30; });
        b.K.forEach(function (k) { x.fillStyle = tone(k.tone)[0]; x.font = f(22, 600); x.fillText(k.text, M + 76, y2 + 2); y2 += 30; });
        x.strokeStyle = C.line; x.lineWidth = 1; x.beginPath(); x.moveTo(M + 76, y + b.h); x.lineTo(W - M, y + b.h); x.stroke();
      }
    });
    x.strokeStyle = C.line; x.lineWidth = 1; x.beginPath(); x.moveTo(M, H - 70); x.lineTo(W - M, H - 70); x.stroke();
    x.fillStyle = C.mute; x.font = f(19, 500); x.fillText(R.school || 'Flourish International School', M, H - 34);
    x.textAlign = 'right'; x.fillText('Page ' + (n + 1) + ' of ' + N, W - M, H - 34); x.textAlign = 'left';
    return cv;
  }
  function render(id) {
    var R = DATA[id], s = ST[id]; if (!R) return [];
    var key = JSON.stringify(R);
    if (s.key !== key) { var P = paginate(R); s.canvases = P.map(function (p, i) { return drawPage(R, p, i, P.length); }); s.urls = null; s.key = key; s.pdf = s.imgs = null; s.want = ''; }
    return s.canvases;
  }
  function blob(cv) { return new Promise(function (res) { cv.toBlob(function (b) { res(b); }, 'image/png'); }); }
  function loadPdf() { return w.jspdf ? Promise.resolve() : new Promise(function (res, rej) { var sc = d.createElement('script'); sc.src = PDFJS; sc.onload = function () { res(); }; sc.onerror = function () { rej(new Error('PDF maker did not load – check the internet')); }; d.head.appendChild(sc); }); }
  function canShare(files) { try { return !!(navigator.canShare && navigator.canShare({ files: files })); } catch (e) { return false; } }
  function send(files, title) {
    if (canShare(files)) return navigator.share({ files: files, title: title }).catch(function () {});
    if (w.FISDL) return files.reduce(function (p, fl) { return p.then(function () { return w.FISDL.save({ filename: fl.name, data: fl }); }); }, Promise.resolve()).catch(function () {});
    files.forEach(function (fl, i) { setTimeout(function () { var a = d.createElement('a'); a.href = URL.createObjectURL(fl); a.download = fl.name; d.body.appendChild(a); a.click(); a.remove(); }, i * 400); });
    return Promise.resolve();
  }
  function build(id, k) {
    var R = DATA[id], s = ST[id], cs = render(id), name = R.file || 'FIS-report';
    if (k === 'img') return Promise.all(cs.map(function (cv, i) { return blob(cv).then(function (b) { return new File([b], name + '-' + (i + 1) + '.png', { type: 'image/png' }); }); })).then(function (F) { s.imgs = F; });
    return loadPdf().then(function () {
      var pw = W * 0.5, ph = H * 0.5, pdf = new w.jspdf.jsPDF({ unit: 'pt', format: [pw, ph], orientation: 'portrait' });
      cs.forEach(function (cv, i) { if (i) pdf.addPage([pw, ph], 'portrait'); pdf.addImage(cv.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, pw, ph); });
      s.pdf = new File([pdf.output('blob')], name + '.pdf', { type: 'application/pdf' });
    });
  }
  var R_ = { v: 2 };
  R_.prep = render;
  R_.set = function (id, data) { DATA[id] = data; ST[id] = ST[id] || {}; };
  /* standard PDF / picture name: FIS-<App>-<Report>-<yyyy-mm-dd>, e.g. FIS-Lost-and-Found-Daily-Report-2026-12-19 */
  R_.fileName = function (app, report, date) { var c = function (t) { return String(t || '').replace(/&/g, 'and').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
    return ['FIS', c(app), c(report), date || new Date().toISOString().slice(0, 10)].filter(Boolean).join('-'); };
  /* one call for an app: draws the buttons + pages into a box (element or id) and wires the buttons */
  R_.mount = function (box, id, data) {
    var el = typeof box === 'string' ? d.getElementById(box) : box; if (!el) return;
    R_.set(id, data);
    var draw = function () { el.innerHTML = '<div id="' + id + '">' + R_.bar(id) + R_.view(id) + '</div>'; };
    if (!el.__fisr) { el.__fisr = 1; el.addEventListener('click', function (e) { R_.click(e, draw); }, true); }
    draw();
  };
  R_.view = function (id) {
    var cs = render(id), s = ST[id]; if (!cs.length) return '';
    if (!s.urls) s.urls = cs.map(function (cv) { return cv.toDataURL('image/jpeg', 0.9); });
    return '<div class="fisr-pages">' + s.urls.map(function (u, i) { return '<img src="' + u + '" alt="Report page ' + (i + 1) + '">'; }).join('') + '</div>';
  };
  R_.bar = function (id) {
    var s = ST[id] || {};
    var pl = s.busy === 'pdf' ? '⏳ Making PDF…' : (s.want === 'pdf' && s.pdf) ? '✅ PDF ready – tap to send' : '📄 Send PDF';
    var il = s.busy === 'img' ? '⏳ Making pictures…' : (s.want === 'img' && s.imgs) ? '✅ Pictures ready – tap to send' : '🖼 Send pictures';
    var cl = s.msg === 'copied' ? '✓ Copied – paste in WhatsApp' : '📋 Copy summary';
    return '<div class="fisr" data-fisr-id="' + id + '"><button class="btn fisr-p" data-fisr="pdf">' + pl + '</button><button class="btn" data-fisr="img">' + il +
      '</button><button class="btn" data-fisr="copy">' + cl + '</button>' + (s.err ? '<small>' + s.err + '</small>' : '') + '</div>';
  };
  R_.preload = function () { loadPdf().catch(function () {}); };
  R_.click = function (e, refresh) {
    var b = e.target.closest && e.target.closest('[data-fisr]'); if (!b) return false;
    var box = b.closest('[data-fisr-id]'), id = box && box.getAttribute('data-fisr-id'); if (!id || !DATA[id]) return false;
    e.preventDefault(); e.stopPropagation();
    var s = ST[id], k = b.getAttribute('data-fisr'), R = DATA[id]; if (s.busy) return true;
    s.err = ''; s.msg = '';
    if (k === 'copy') {
      var cv = render(id)[0];
      if (!w.ClipboardItem || !navigator.clipboard || !navigator.clipboard.write) { s.err = 'This browser cannot copy pictures – use Send pictures.'; refresh(); return true; }
      navigator.clipboard.write([new w.ClipboardItem({ 'image/png': blob(cv) })]).then(function () { s.msg = 'copied'; refresh(); setTimeout(function () { s.msg = ''; refresh(); }, 4000); },
        function () { s.err = 'Copy was blocked by the phone – use Send pictures (it opens WhatsApp directly).'; refresh(); });
      return true;
    }
    if (s.want === k && (k === 'pdf' ? s.pdf : s.imgs)) { send(k === 'pdf' ? [s.pdf] : s.imgs, (R.title || '') + ' ' + (R.short || '')); s.want = ''; refresh(); return true; }
    s.busy = k; s.want = k; refresh();
    build(id, k).then(function () { s.busy = ''; refresh(); }, function (er) { s.busy = ''; s.want = ''; s.err = 'Could not make it (' + (er && er.message || er) + ')'; refresh(); });
    return true;
  };
  var css = d.createElement('style');
  css.textContent = '.fisr{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px;max-width:640px}.fisr .btn{flex:1 1 30%;min-width:100px;white-space:normal;font-weight:700}' +
    '.fisr .fisr-p{background:#14233F!important;color:#fff!important;border-color:#14233F!important}.fisr small{flex-basis:100%;color:#B3263A;font-weight:600}' +
    '.fisr-pages{display:flex;flex-direction:column;gap:14px;max-width:640px;margin-bottom:12px}.fisr-pages img{width:100%;height:auto;display:block;border-radius:8px;box-shadow:0 2px 14px rgba(20,35,63,.14);background:#fff}';
  d.head.appendChild(css);
  w.FISR = R_;
})(window, document);
