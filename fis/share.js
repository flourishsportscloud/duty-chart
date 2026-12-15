/* FIS share: keeps report pictures sharp on WhatsApp (ES5, no dependencies).
   WhatsApp shrinks every picture to about 1600 px on its longest side, so one tall report strip
   becomes unreadable. When an app shares or copies one tall picture, this file cuts it into
   phone-shaped pages (cut in the blank gap between rows, never through text) and offers:
   "Send as pictures" (all pages together) or "Send as PDF (sharpest)" (WhatsApp never compresses a PDF).
   Short pictures pass through unchanged. Apps need no change. */
(function (w, d) {
  'use strict';
  if (w.FISShare) return;
  var nav = w.navigator, origShare = nav.share ? nav.share.bind(nav) : null;
  var origCanShare = nav.canShare ? nav.canShare.bind(nav) : null;
  var origWrite = nav.clipboard && nav.clipboard.write ? nav.clipboard.write.bind(nav.clipboard) : null;
  var PAGE_RATIO = 1.5, MIN_SPLIT_RATIO = 1.9, MAX_H = 2600;

  function isImg(f) { return f && /^image\/(png|jpe?g|webp)$/i.test(f.type || ''); }
  function load(blob) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(blob), im = new Image();
      im.onload = function () { res(im); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); };
      im.onerror = function () { URL.revokeObjectURL(u); rej(new Error('decode')); };
      im.src = u;
    });
  }
  function tall(im) { return im.naturalHeight > MAX_H || im.naturalHeight > im.naturalWidth * MIN_SPLIT_RATIO; }

  /* how "busy" each pixel row is: colour changes along the row (text has many, gaps between rows have few) */
  function busyRows(cv) {
    var W = cv.width, H = cv.height, g = cv.getContext('2d'), out = new Float32Array(H), step = Math.max(1, Math.round(W / 300));
    var CH = 1024;
    for (var y0 = 0; y0 < H; y0 += CH) {
      var hh = Math.min(CH, H - y0), data = g.getImageData(0, y0, W, hh).data;
      for (var y = 0; y < hh; y++) {
        var n = 0, base = y * W * 4, pr = data[base], pg = data[base + 1], pb = data[base + 2];
        for (var x = step; x < W; x += step) {
          var i = base + x * 4, r = data[i], gg = data[i + 1], b = data[i + 2];
          if (Math.abs(r - pr) + Math.abs(gg - pg) + Math.abs(b - pb) > 40) n++;
          pr = r; pg = gg; pb = b;
        }
        out[y0 + y] = n;
      }
    }
    return out;
  }
  function cutPoints(cv) {
    var W = cv.width, H = cv.height, ph = Math.round(W * PAGE_RATIO), busy = busyRows(cv), cuts = [0], y = 0;
    while (H - y > ph * 1.12) {
      var lo = y + Math.round(ph * 0.72), hi = y + ph, best = hi, bv = 1e9;
      for (var k = hi; k >= lo; k--) {
        var v = busy[k] + (busy[k - 1] || 0) + (busy[k + 1] || 0);
        if (v < bv - 0.5) { bv = v; best = k; if (v === 0) break; }
      }
      cuts.push(best); y = best;
    }
    cuts.push(H); return cuts;
  }
  function pagesOf(im) {
    var src = d.createElement('canvas'); src.width = im.naturalWidth; src.height = im.naturalHeight;
    var sg = src.getContext('2d'); sg.fillStyle = '#fff'; sg.fillRect(0, 0, src.width, src.height); sg.drawImage(im, 0, 0);
    var cuts = cutPoints(src), n = cuts.length - 1, W = src.width, band = Math.max(26, Math.round(W / 34)), pages = [];
    for (var i = 0; i < n; i++) {
      var h = cuts[i + 1] - cuts[i], c = d.createElement('canvas'), g;
      c.width = W; c.height = h + (n > 1 ? band : 0); g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(src, 0, cuts[i], W, h, 0, 0, W, h);
      if (n > 1) {
        g.fillStyle = '#F3F5FA'; g.fillRect(0, h, W, band);
        g.fillStyle = '#5B6474'; g.font = '600 ' + Math.round(band * 0.5) + 'px system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Page ' + (i + 1) + ' of ' + n, W / 2, h + band / 2);
      }
      pages.push(c);
    }
    return pages;
  }
  function toBlob(c, type, q) {
    return new Promise(function (res) {
      if (c.toBlob) c.toBlob(function (b) { res(b); }, type, q);
      else { var u = c.toDataURL(type, q), bin = atob(u.split(',')[1]), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); res(new Blob([a], { type: type })); }
    });
  }

  /* minimal PDF: one page per picture, JPEG embedded as-is */
  function pdfOf(pages) {
    return Promise.all(pages.map(function (c) { return toBlob(c, 'image/jpeg', 0.92).then(function (b) { return b.arrayBuffer(); }); })).then(function (jpgs) {
      var parts = [], off = 0, xref = [], enc = function (s) { return new TextEncoder().encode(s); };
      function add(x) { var u = typeof x === 'string' ? enc(x) : new Uint8Array(x); parts.push(u); off += u.length; }
      var n = pages.length, objs = 2 + n * 3, kids = [];
      add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
      for (var i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
      xref[1] = off; add('1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n');
      xref[2] = off; add('2 0 obj<</Type/Pages/Count ' + n + '/Kids[' + kids.join(' ') + ']>>endobj\n');
      for (var j = 0; j < n; j++) {
        var c = pages[j], pw = 595, ph = Math.round(595 * c.height / c.width), pid = 3 + j * 3, iid = pid + 1, cid = pid + 2;
        var cs = 'q ' + pw + ' 0 0 ' + ph + ' 0 0 cm /Im0 Do Q';
        xref[pid] = off; add(pid + ' 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + pw + ' ' + ph + ']/Resources<</XObject<</Im0 ' + iid + ' 0 R>>>>/Contents ' + cid + ' 0 R>>endobj\n');
        xref[iid] = off; add(iid + ' 0 obj<</Type/XObject/Subtype/Image/Width ' + c.width + '/Height ' + c.height + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + jpgs[j].byteLength + '>>stream\n'); add(jpgs[j]); add('\nendstream endobj\n');
        xref[cid] = off; add(cid + ' 0 obj<</Length ' + cs.length + '>>stream\n' + cs + '\nendstream endobj\n');
      }
      var xo = off, t = 'xref\n0 ' + (objs + 1) + '\n0000000000 65535 f \n';
      for (var k = 1; k <= objs; k++) t += ('0000000000' + xref[k]).slice(-10) + ' 00000 n \n';
      add(t + 'trailer<</Size ' + (objs + 1) + '/Root 1 0 R>>\nstartxref\n' + xo + '\n%%EOF');
      return new Blob(parts, { type: 'application/pdf' });
    });
  }

  function download(blob, name) {
    var a = d.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; d.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 4000);
  }
  function canShareFiles(files) { try { return !!(origShare && (!origCanShare || origCanShare({ files: files }))); } catch (e) { return false; } }

  /* the choice sheet; a tap on it gives the browser a fresh user gesture for sharing */
  var cssDone = false;
  function sheet(n, onPick) {
    if (!cssDone) {
      cssDone = true; var st = d.createElement('style');
      st.textContent = '.fsh-bg{position:fixed;inset:0;background:rgba(10,20,40,.45);z-index:99999;display:flex;align-items:flex-end;justify-content:center}' +
        '.fsh{background:#fff;color:#16213D;width:100%;max-width:480px;border-radius:16px 16px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));font:15px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 -6px 24px rgba(0,0,0,.2)}' +
        '.fsh h3{margin:0 0 4px;font-size:17px;color:#0F1F3D}.fsh p{margin:0 0 12px;color:#5B6474;font-size:13px}' +
        '.fsh button{display:block;width:100%;text-align:left;border:1px solid #D3DAE9;background:#fff;border-radius:12px;padding:12px 14px;margin:0 0 8px;font:600 15px system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0F1F3D}' +
        '.fsh button small{display:block;font-weight:400;color:#5B6474;font-size:12.5px;margin-top:2px}.fsh .fsh-p{border-color:#C9A227;background:#FFF9E8}.fsh .fsh-x{text-align:center;border:0;color:#5B6474}';
      d.head.appendChild(st);
    }
    var bg = d.createElement('div'); bg.className = 'fsh-bg';
    bg.innerHTML = '<div class="fsh" role="dialog" aria-label="Send report"><h3>Send the report sharply</h3><p>This report is long, so it is split into ' + n + ' pages. WhatsApp keeps each page sharp.</p>' +
      '<button type="button" data-k="img" class="fsh-p">Send as ' + n + ' pictures<small>All pages go together, in order</small></button>' +
      '<button type="button" data-k="pdf">Send as PDF (sharpest)<small>One file, never compressed, prints cleanly</small></button>' +
      '<button type="button" data-k="x" class="fsh-x">Cancel</button></div>';
    bg.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null;
      if (e.target === bg) { bg.remove(); onPick('x'); return; }
      if (!b) return; bg.remove(); onPick(b.getAttribute('data-k'));
    });
    d.body.appendChild(bg);
  }

  function base(name) { return String(name || 'FIS report').replace(/\.(png|jpe?g|webp)$/i, ''); }
  function deliver(pages, name, extra) {
    return new Promise(function (resolve, reject) {
      sheet(pages.length, function (k) {
        if (k === 'x') { var e = new Error('Share canceled'); e.name = 'AbortError'; reject(e); return; }
        var job = k === 'pdf'
          ? pdfOf(pages).then(function (b) { return [new File([b], base(name) + '.pdf', { type: 'application/pdf' })]; })
          : Promise.all(pages.map(function (c, i) { return toBlob(c, 'image/png').then(function (b) { return new File([b], base(name) + ' - page ' + (i + 1) + '.png', { type: 'image/png' }); }); }));
        job.then(function (files) {
          if (canShareFiles(files)) {
            var data = { files: files }; if (extra && extra.title) data.title = extra.title;
            return origShare(data).then(resolve, function (err) {
              if (err && err.name === 'AbortError') reject(err);
              else { files.forEach(function (f) { download(f, f.name); }); resolve(); }
            });
          }
          files.forEach(function (f) { download(f, f.name); }); resolve();
        }).catch(reject);
      });
    });
  }

  function splitOrNull(blob) {
    return load(blob).then(function (im) { return tall(im) ? pagesOf(im) : null; }, function () { return null; });
  }

  if (origShare) {
    nav.share = function (data) {
      var fs = data && data.files;
      if (data && data.fisWhole) { var d2 = {}; Object.keys(data).forEach(function (k) { if (k !== 'fisWhole') d2[k] = data[k]; }); return origShare(d2); }
      if (!fs || fs.length !== 1 || !isImg(fs[0])) return origShare(data);
      return splitOrNull(fs[0]).then(function (pages) {
        if (!pages || pages.length < 2) return origShare(data);
        return deliver(pages, fs[0].name, data);
      });
    };
  }
  if (origWrite) {
    nav.clipboard.write = function (items) {
      try {
        if (w.__fisWhole) return origWrite(items);
        if (items && items.length === 1 && items[0].types && items[0].types.some(function (t) { return /^image\//.test(t); })) {
          var t = items[0].types.filter(function (x) { return /^image\//.test(x); })[0];
          return Promise.resolve(items[0].getType(t)).then(function (blob) {
            return splitOrNull(blob).then(function (pages) {
              if (!pages || pages.length < 2) return origWrite(items);
              return deliver(pages, 'FIS report', null);
            });
          });
        }
      } catch (e) {}
      return origWrite(items);
    };
  }
  w.FISShare = { pagesOf: pagesOf, pdfOf: pdfOf, _v: 2 };
})(window, document);
