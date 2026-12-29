/* SustainaKit flipbook: page-turning reader for the Toolkit and the Handbook.
   Markup: <div class="fb" data-title="..." data-pages="103" data-img="docs/toolkit-pages/p-{n}.jpg"
           data-links="docs/toolkit-pages/links.json" data-text="docs/toolkit-pages/text.json" data-pdf="docs/X.pdf" data-toc='[{"t":"Intro","p":4}]'></div>
   With data-img the pages are pre-rendered images; without it the PDF is drawn in the browser with pdf.js.
   data-text is the text of the pages for screen readers: {"5": "plain text"} or {"5": [["h4","Heading"],["p","..."],["li","..."],
   ["img","description of a picture"],["table",[["cell","cell"],...],1]]}; the 1 means that the first row is a header.
   Open a page from anywhere on the site with a link to #page-N. */
(function () {
  'use strict';
  var root = document.querySelector('.fb');
  if (!root) return;

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ds = root.dataset;
  var title = ds.title || 'Document';
  var imgPattern = ds.img || '';
  var pdfUrl = ds.pdf || '';
  var toc = [];
  try { toc = JSON.parse(ds.toc || '[]'); } catch (e) { toc = []; }
  var total = parseInt(ds.pages || '0', 10);
  var ratio = parseFloat(ds.ratio || '1.4143'); // height / width
  var cur = 1;          // first visible page
  var spread = false;   // two pages side by side
  var busy = false;
  var pdfDoc = null, pdfLoading = null;
  var linkMap = {};
  var cache = {};       // page -> Promise<url>
  var order = [];

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return ('00' + n).slice(-3); }

  /* ---------- build the reader ---------- */
  root.innerHTML =
    '<div class="fb-toc scroll" role="toolbar" aria-label="Sections">' +
      toc.map(function (x) { return '<button type="button" data-p="' + (x.p | 0) + '">' + esc(x.t) + ' <i>p. ' + (x.p | 0) + '</i></button>'; }).join('') +
    '</div>' +
    '<p class="fb-status sr-only" role="status" lang="en"></p>' +
    '<div class="fb-stage">' +
      '<button type="button" class="fb-nav fb-prev" aria-label="Previous page"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>' +
      '<div class="fb-book" lang="en"><div class="fb-slot fb-l"></div><div class="fb-slot fb-r"></div><div class="fb-spine"></div></div>' +
      '<button type="button" class="fb-nav fb-next" aria-label="Next page"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg></button>' +
      '<div class="fb-load" hidden><span></span></div>' +
    '</div>' +
    '<div class="fb-bar">' +
      '<input class="fb-range" type="range" min="1" max="' + Math.max(total, 1) + '" value="1" aria-label="Go to page">' +
      '<div class="fb-ctl">' +
        '<button type="button" class="fb-btn fb-first" aria-label="First page">«</button>' +
        '<label class="fb-pg">Page <input class="fb-in" type="number" min="1" inputmode="numeric" value="1" aria-label="Page number"><span class="fb-of"> / ' + (total || '…') + '</span></label>' +
        '<button type="button" class="fb-btn fb-last" aria-label="Last page">»</button>' +
        '<span class="fb-sp"></span>' +
        (imgPattern ? '<a class="fb-btn fb-zoom" target="_blank" rel="noopener" aria-label="Zoom: open this page full size">Zoom</a>' : '') +
        '<button type="button" class="fb-btn fb-full" aria-label="Full screen">Full screen</button>' +
        (pdfUrl ? '<a class="fb-btn fb-dl" href="' + esc(pdfUrl) + '" target="_blank" rel="noopener">PDF ↓</a>' : '') +
      '</div>' +
    '</div>';

  var $ = function (s) { return root.querySelector(s); };
  var stage = $('.fb-stage'), book = $('.fb-book'), L = $('.fb-l'), R = $('.fb-r');
  var range = $('.fb-range'), inp = $('.fb-in'), of = $('.fb-of'), load = $('.fb-load');

  /* ---------- page sources ---------- */
  function loadPdf() {
    if (pdfLoading) return pdfLoading;
    load.hidden = false;
    pdfLoading = new Promise(function (res, rej) {
      if (window.pdfjsLib) return res();
      var s = document.createElement('script');
      s.src = 'vendor/pdf.min.js';
      s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    }).then(function () {
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
      var task = pdfjsLib.getDocument({ url: pdfUrl, disableAutoFetch: true, disableStream: false });
      task.onProgress = function (p) {
        if (p.total) load.firstChild.textContent = 'Loading ' + Math.round(p.loaded / p.total * 100) + '%';
        else load.firstChild.textContent = 'Loading ' + (p.loaded / 1048576).toFixed(1) + ' MB';
      };
      return task.promise;
    }).then(function (doc) {
      pdfDoc = doc;
      total = doc.numPages;
      range.max = total;
      return doc.getPage(1).then(function (pg) {
        var v = pg.getViewport({ scale: 1 });
        ratio = v.height / v.width;
        spread = null; layout();
        load.hidden = true;
      });
    }).catch(function () {
      load.hidden = false; load.firstChild.textContent = 'The reader could not open the document. Use the PDF button to read it.';
    });
    return pdfLoading;
  }

  function src(n) {
    if (cache[n]) return cache[n];
    var p;
    if (imgPattern) {
      p = Promise.resolve(imgPattern.replace('{n}', pad(n)));
    } else {
      p = loadPdf().then(function () {
        if (!pdfDoc) throw new Error('no document');
        return pdfDoc.getPage(n);
      }).then(function (pg) {
        var base = pg.getViewport({ scale: 1 });
        var want = Math.min(1500, Math.max(700, (book.clientWidth / (spread ? 2 : 1)) * (window.devicePixelRatio || 1) * 1.15));
        var vp = pg.getViewport({ scale: want / base.width });
        var c = document.createElement('canvas');
        c.width = Math.round(vp.width); c.height = Math.round(vp.height);
        var ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
        return pg.render({ canvasContext: ctx, viewport: vp }).promise.then(function () {
          return pdfLinks(pg, base, n);
        }).then(function () {
          return new Promise(function (r) { c.toBlob(function (b) { r(URL.createObjectURL(b)); }, 'image/jpeg', 0.85); });
        });
      });
      order.push(n);
      if (order.length > 24) { // keep memory in check
        var old = order.shift(); var o = cache[old]; delete cache[old];
        if (o) o.then(function (u) { if (!isShown(old)) URL.revokeObjectURL(u); });
      }
    }
    cache[n] = p;
    return p;
  }
  function isShown(n) { return n === +L.dataset.p || n === +R.dataset.p; }

  function pdfLinks(pg, vp, n) {
    if (linkMap[n]) return Promise.resolve();
    return pg.getAnnotations().then(function (anns) {
      var list = [];
      var jobs = anns.filter(function (a) { return a.subtype === 'Link'; }).map(function (a) {
        var r = a.rect, box = [r[0] / vp.width * 100, (vp.height - r[3]) / vp.height * 100, (r[2] - r[0]) / vp.width * 100, (r[3] - r[1]) / vp.height * 100];
        if (a.url) { list.push({ r: box, url: a.url }); return null; }
        if (!a.dest) return null;
        var d = typeof a.dest === 'string' ? pdfDoc.getDestination(a.dest) : Promise.resolve(a.dest);
        return d.then(function (dest) { return dest && pdfDoc.getPageIndex(dest[0]); }).then(function (i) { if (i != null) list.push({ r: box, page: i + 1 }); }).catch(function () {});
      });
      return Promise.all(jobs).then(function () { linkMap[n] = list; });
    }).catch(function () { linkMap[n] = []; });
  }

  if (ds.links) {
    fetch(ds.links).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { linkMap = j || {}; paintLinks(L); paintLinks(R); }).catch(function () {});
  }

  /* ---------- page text for screen readers ---------- */
  var pageText = {};
  if (ds.text) {
    fetch(ds.text).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { pageText = j || {}; paintText(L); paintText(R); }).catch(function () {});
  }
  function paintText(el) {
    var n = +el.dataset.p, old = el.querySelector('.fb-text');
    if (old) old.remove();
    if (!n || !pageText[n]) return;
    var d = document.createElement('div');
    d.className = 'fb-text sr-only';
    d.innerHTML = '<h3>Page ' + n + '</h3>' + textHtml(pageText[n]);
    el.appendChild(d);
  }
  function textHtml(t) {
    if (typeof t === 'string') return '<p>' + esc(t) + '</p>';
    var out = '', list = false;
    t.forEach(function (b) {
      var k = b[0];
      if (list !== (k === 'li')) { list = !list; out += list ? '<ul>' : '</ul>'; }
      if (k === 'table') {
        out += '<table>' + b[1].map(function (row, i) {
          var c = b[2] && !i ? 'th' : 'td';
          return '<tr>' + row.map(function (x) { return '<' + c + '>' + esc(x) + '</' + c + '>'; }).join('') + '</tr>';
        }).join('') + '</table>';
      } else if (k === 'img') out += '<div role="img" aria-label="' + esc(b[1]) + '"></div>';
      else if (/^(h[4-6]|p|li)$/.test(k)) out += '<' + k + '>' + esc(b[1]) + '</' + k + '>';
    });
    return out + (list ? '</ul>' : '');
  }

  /* ---------- drawing ---------- */
  function fill(el, n) {
    el.dataset.p = n || '';
    el.innerHTML = '';
    el.classList.toggle('fb-blank', !n);
    if (!n) return Promise.resolve();
    var img = new Image();
    img.alt = title + ', page ' + n;
    img.decoding = 'async';
    img.draggable = false;
    el.appendChild(img);
    paintText(el);
    return src(n).then(function (u) {
      if (+el.dataset.p !== n) return;
      img.src = u;
      paintLinks(el);
      return img.decode ? img.decode().catch(function () {}) : null;
    }).catch(function () { delete cache[n]; });
  }
  function paintLinks(el) {
    var n = +el.dataset.p;
    if (!n || !linkMap[n]) return;
    el.querySelectorAll('.fb-a').forEach(function (a) { a.remove(); });
    linkMap[n].forEach(function (k) {
      var a = document.createElement('a');
      a.className = 'fb-a';
      a.style.cssText = 'left:' + k.r[0] + '%;top:' + k.r[1] + '%;width:' + k.r[2] + '%;height:' + k.r[3] + '%';
      if (k.url) { a.href = k.url; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'Open ' + k.url.replace(/^https?:\/\/(www\.)?/, '').split(/[/?#]/)[0] + ' in a new window'); }
      else { a.href = '#page-' + k.page; a.setAttribute('aria-label', 'Go to page ' + k.page); }
      el.appendChild(a);
    });
  }

  // pages visible for a given page in the current mode
  function view(p) {
    if (!spread) return [p];
    if (p <= 1) return [0, 1];
    var l = p % 2 === 0 ? p : p - 1;
    return [l, l + 1 <= total ? l + 1 : 0];
  }
  function first(v) { return v[0] || v[1]; }
  function last(v) { return v[v.length - 1] || v[0]; }

  function show(p) {
    p = Math.max(1, Math.min(total || 1, p));
    var v = view(p);
    cur = first(v);
    if (spread) { fill(L, v[0]); fill(R, v[1]); }
    else { fill(R, v[0]); L.dataset.p = ''; L.innerHTML = ''; }
    book.classList.toggle('fb-cover', spread && !v[0]);
    book.classList.toggle('fb-back', spread && !v[1]);
    status();
    preload();
  }

  var said = '';
  function status() {
    var v = view(cur), a = first(v), b = last(v);
    // announce only the page numbers; the text itself is read from the page, under the heading "Page N"
    var say = (b !== a ? 'Pages ' + a + ' and ' + b : 'Page ' + a) + ' of ' + total;
    if (said && say !== said) $('.fb-status').textContent = say;
    said = say;
    inp.value = a;
    range.value = a;
    of.textContent = (b !== a ? ' – ' + b : '') + ' of ' + (total || '…');
    $('.fb-prev').disabled = a <= 1;
    $('.fb-next').disabled = b >= total;
    var z = $('.fb-zoom'); if (z) z.href = imgPattern.replace('{n}', pad(a));
    root.querySelectorAll('.fb-toc button').forEach(function (btn, i) {
      var s = +btn.dataset.p, e = toc[i + 1] ? toc[i + 1].p - 1 : total;
      btn.classList.toggle('on', a >= s && a <= e || (b >= s && b <= e && a < s));
    });
  }

  function preload() {
    var v = view(cur), b = last(v), a = first(v);
    [b + 1, b + 2, a - 1, a - 2].forEach(function (n) {
      if (n >= 1 && n <= total) src(n).then(function (u) { if (imgPattern) { var i = new Image(); i.src = u; } }, function () { delete cache[n]; });
    });
  }

  /* ---------- turning ---------- */
  function leaf(front, back, side) {
    var lf = document.createElement('div');
    lf.className = 'fb-leaf fb-leaf-' + side;
    lf.setAttribute('aria-hidden', 'true');
    lf.innerHTML = '<div class="fb-face fb-front"></div><div class="fb-face fb-backface"></div><div class="fb-shade"></div>';
    book.appendChild(lf);
    return Promise.all([fill(lf.children[0], front), fill(lf.children[1], back)]).then(function () { return lf; });
  }
  function animate(lf, from, to) {
    return new Promise(function (res) {
      if (reduce) return res();
      lf.style.transform = 'rotateY(' + from + 'deg)';
      lf.getBoundingClientRect();
      lf.classList.add('go');
      lf.style.transform = 'rotateY(' + to + 'deg)';
      var done = false;
      var end = function () { if (!done) { done = true; res(); } };
      lf.addEventListener('transitionend', end, { once: true });
      setTimeout(end, 900);
    });
  }

  function go(dir) {
    if (busy || !total) return;
    var v = view(cur), a = first(v), b = last(v);
    var target = dir > 0 ? b + 1 : a - 1;
    if (target < 1 || target > total) return;
    if (reduce) { show(target); return; }
    busy = true;
    var nv = view(target);
    var p;
    if (spread) {
      if (dir > 0) {
        // right page turns over to the left
        p = leaf(v[1], nv[0], 'r').then(function (lf) {
          fill(R, nv[1]); book.classList.toggle('fb-back', !nv[1]);
          return animate(lf, 0, -180).then(function () { return fill(L, nv[0]).then(function () { book.classList.remove('fb-cover'); lf.remove(); }); });
        });
      } else {
        p = leaf(v[0], nv[1], 'l').then(function (lf) {
          fill(L, nv[0]); book.classList.toggle('fb-cover', !nv[0]);
          return animate(lf, 0, 180).then(function () { return fill(R, nv[1]).then(function () { book.classList.remove('fb-back'); lf.remove(); }); });
        });
      }
    } else {
      if (dir > 0) {
        p = leaf(v[0], 0, 's').then(function (lf) {
          fill(R, nv[0]);
          return animate(lf, 0, -180).then(function () { lf.remove(); });
        });
      } else {
        p = leaf(nv[0], 0, 's').then(function (lf) {
          return animate(lf, -180, 0).then(function () { return fill(R, nv[0]).then(function () { lf.remove(); }); });
        });
      }
    }
    cur = first(nv);
    status();
    p.then(function () { busy = false; preload(); }, function () { busy = false; show(cur); });
  }

  function jump(n, scroll) {
    n = Math.max(1, Math.min(total || n, n | 0));
    if (!total && pdfUrl && !imgPattern) { loadPdf().then(function () { jump(n, scroll); }); return; }
    show(n);
    if (scroll) root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------- layout ---------- */
  function layout() {
    var w = stage.clientWidth;
    var fs = document.fullscreenElement === root || root.classList.contains('fb-fs');
    var navW = w < 560 ? 0 : 112;
    var maxH = Math.max(320, (fs ? window.innerHeight - 150 : Math.min(window.innerHeight * 0.82, 900)));
    var two = w >= 760 || (fs && window.innerWidth > window.innerHeight);
    var avail = w - navW;
    var pw = two ? avail / 2 : avail;
    var ph = pw * ratio;
    if (ph > maxH) { ph = maxH; pw = ph / ratio; }
    book.style.width = Math.floor(two ? pw * 2 : pw) + 'px';
    book.style.height = Math.floor(ph) + 'px';
    if (two !== spread) { spread = two; book.classList.toggle('fb-two', two); cache = {}; order = []; show(cur); }
  }

  /* ---------- events ---------- */
  $('.fb-prev').addEventListener('click', function () { go(-1); });
  $('.fb-next').addEventListener('click', function () { go(1); });
  $('.fb-first').addEventListener('click', function () { jump(1); });
  $('.fb-last').addEventListener('click', function () { jump(total); });
  range.addEventListener('input', function () { inp.value = range.value; });
  range.addEventListener('change', function () { jump(+range.value); });
  inp.addEventListener('change', function () { jump(+inp.value); });
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); jump(+inp.value); } });
  root.querySelector('.fb-toc').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (b) jump(+b.dataset.p);
  });
  $('.fb-full').addEventListener('click', function () {
    var on = document.fullscreenElement === root || root.classList.contains('fb-fs');
    if (on) {
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
      root.classList.remove('fb-fs'); document.documentElement.classList.remove('fb-lock');
    } else {
      var req = root.requestFullscreen || root.webkitRequestFullscreen;
      var fallback = function () { root.classList.add('fb-fs'); document.documentElement.classList.add('fb-lock'); layout(); };
      if (req) { try { var r = req.call(root); if (r && r.catch) r.catch(fallback); } catch (e) { fallback(); } }
      else fallback();
    }
    setTimeout(layout, 60);
  });
  document.addEventListener('fullscreenchange', function () {
    $('.fb-full').textContent = document.fullscreenElement === root ? 'Close' : 'Full screen';
    layout();
  });

  // click on a page half (links on the page take priority)
  book.addEventListener('click', function (e) {
    if (e.target.closest('a')) return;
    var r = book.getBoundingClientRect();
    go(e.clientX - r.left > r.width / 2 ? 1 : -1);
  });
  // swipe
  var sx = null, sy = 0;
  book.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
  book.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) { e.preventDefault(); go(dx < 0 ? 1 : -1); }
  });
  // arrow keys while the reader is on screen
  var onScreen = false;
  if ('IntersectionObserver' in window) {
    var vis = new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; if (onScreen && pdfUrl && !imgPattern) loadPdf(); }, { threshold: 0.3 });
    vis.observe(root);
  }
  document.addEventListener('keydown', function (e) {
    if (!(onScreen || root.classList.contains('fb-fs') || document.fullscreenElement === root)) return;
    if (/input|textarea|select/i.test((e.target.tagName || ''))) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'Escape' && root.classList.contains('fb-fs')) $('.fb-full').click();
  });

  // #page-N anywhere on the site opens that page here
  function fromHash() {
    var m = /^#page-(\d+)$/.exec(location.hash);
    if (m) jump(+m[1], true);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#page-"]');
    if (!a) return;
    e.preventDefault();
    var n = +a.getAttribute('href').slice(6);
    try { history.replaceState(null, '', '#page-' + n); } catch (x) {}
    jump(n, !root.contains(a));
  });
  window.addEventListener('hashchange', fromHash);

  var ro = new ResizeObserver(function () { layout(); });
  ro.observe(stage);
  layout();
  show(1);
  fromHash();
})();
