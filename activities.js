/* SustainaKit Toolkit – interactive activities for Modules 2 to 4 (Module 1 has its own interactive.js).
   Texts and answer keys are in activities-data.js. Loaded by js/sk.js. Answers stay in the visitor's browser. */
(function () {
  var app = document.getElementById('ix');
  if (!app) return;
  var M = +app.dataset.module, IXD = window.SK_IXD || {};
  var ACTS = IXD.acts || window.SK_ACTS[M], BLOCKS = IXD.blocks || window.SK_BLOCKS;
  var SKT = window.SKT || {}, T = SKT.t || function (s) { return s; }, track = SKT.track || function () {};
  var KEY = 'sk-m' + M + '-interactive-v1', S = {};
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function plain(s) { return String(s).replace(/<[^>]*>/g, ''); }
  function arr(v) { return Array.isArray(v) ? v : [v]; }
  function def(a) { return BLOCKS[M + '-' + a.id]; }
  function st(a, b) { var x = S[a.id] || (S[a.id] = {}); return x[b.k] || (x[b.k] = {}); }
  function clock(s) { return (s < 0 ? '+' : '') + Math.floor(Math.abs(s) / 60) + ':' + String(Math.abs(s) % 60).padStart(2, '0'); }
  function press(b, on) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }
  function options(list, v, first) { return '<option value="">' + first + '</option>' + list.map(function (o, i) { return '<option value="' + i + '"' + (String(v) === String(i) ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join(''); }

  /* ---------- pages ---------- */
  var stop = [];
  function route() {
    stop.forEach(function (f) { f(); }); stop = [];
    var h = location.hash.slice(1), v = /^learner/.test(h) ? 'learner' : /^teacher/.test(h) ? 'teacher' : 'home';
    var a = ACTS.filter(function (x) { return x.id === h.split('-')[1]; })[0] || ACTS[0];
    document.querySelectorAll('.ix-mode a').forEach(function (x) { x.classList.toggle('on', x.dataset.v === v); if (x.dataset.v === v) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    app.innerHTML = '';
    ({ home: home, learner: learner, teacher: teacher })[v](a);
    if (h) window.scrollTo({ top: document.querySelector('.ix-mode').getBoundingClientRect().top + scrollY - 120 });
  }
  function home() {
    app.innerHTML = '<div class="ix-choose">' +
      '<a class="ix-pick" href="#learner-a1"><span class="ix-ic" aria-hidden="true">🧑‍🍳</span><h2>I’m a Learner</h2><p>Do the ' + ACTS.length + ' activities online, check your answers and print a summary.</p><span class="btn btn-primary" style="color:#fff">Start →</span></a>' +
      '<a class="ix-pick" href="#teacher-a1"><span class="ix-ic" aria-hidden="true">👩‍🏫</span><h2>I’m a Teacher</h2><p>Activity cards, a step-by-step lesson runner with a timer, notes and answer keys.</p><span class="btn btn-ghost">Open teacher mode →</span></a></div>';
  }
  function tabs(mode, cur, extra) {
    return '<nav class="ix-tabs" aria-label="Activities">' + ACTS.map(function (a) { return '<a href="#' + mode + '-' + a.id + '"' + (a === cur ? ' class="on" aria-current="page"' : '') + '><small>' + a.n + '</small>' + a.t + '</a>'; }).join('') + (extra || '') + '</nav>';
  }

  /* ---------- learner ---------- */
  function learner(a) {
    var d = def(a);
    app.innerHTML = tabs('learner', a, '<a href="' + app.dataset.test + '" class="ix-test"><small>' + T('Check yourself') + '</small>' + T('Self-assessment test') + ' →</a>') +
      '<div class="ix-intro"><h2>' + a.t + '</h2><p>' + d.intro + '</p></div><div id="ixb"></div>' +
      '<div class="ix-box ix-refl"><h3>Reflection</h3><details><summary>Reflection questions</summary><ul>' + a.refl.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul></details>' +
      '<label>My reflection<textarea rows="3" data-refl placeholder="Pick one of the questions above and answer it in a few sentences."></textarea></label><p class="ix-small">Your answers are saved only in this browser on this device.</p></div>' +
      '<div class="ix-actions ix-bar2"><button type="button" class="btn btn-primary" data-print>🖨 Print / save as PDF</button><button type="button" class="btn btn-ghost" data-done></button><button type="button" class="btn btn-ghost" data-reset>↺ Try again</button><span class="ix-small">Printing creates a summary of your answers.</span></div>';
    var host = app.querySelector('#ixb');
    d.blocks.forEach(function (b) {
      var folded = b.open === false, el = document.createElement(folded ? 'details' : 'section');
      el.className = 'ix-b ix-b-' + b.type + (b.type === 'form' || b.type === 'compare' || folded ? ' ix-box' : '') + (folded ? ' ix-ext' : '');
      el.innerHTML = folded ? '<summary><h3>' + b.title + '</h3><span class="pill">optional</span></summary><div class="ix-bb"></div>' : '<h3 class="ix-h">' + b.title + '</h3><div class="ix-bb"></div>';
      host.appendChild(el);
      R[b.type](el.querySelector('.ix-bb'), b, st(a, b), a);
    });
    var rf = app.querySelector('[data-refl]'), X = S[a.id];
    rf.value = X.refl || ''; rf.oninput = function () { X.refl = rf.value; save(); };
    var db = app.querySelector('[data-done]');
    function label() { db.textContent = '✓ ' + T(X.done ? 'Completed' : 'I have finished this activity'); db.classList.toggle('is-done', !!X.done); }
    function done() { if (!X.done) { X.done = 1; save(); } track('activity_complete', a.id, M); label(); }
    label(); db.onclick = done;
    app.querySelector('[data-print]').onclick = function () { done(); print(a, d); };
    app.querySelector('[data-reset]').onclick = function () {
      if (!confirm('Clear all your answers in this activity and start again?')) return;
      delete S[a.id]; save(); route();
    };
    track('activity_start', a.id, M);
  }

  /* ---------- blocks: R draws, P prints ---------- */
  var R = {}, P = {};
  function timer(el, min) {
    var left = Math.round(min * 60), run = null;
    var w = document.createElement('div'); w.className = 'ix-timer';
    w.innerHTML = '<b role="timer">' + clock(left) + '</b><button type="button" class="chip" data-g>▶ Start timer</button><button type="button" class="chip" data-r>Reset</button>';
    el.appendChild(w);
    var t = w.querySelector('b'), g = w.querySelector('[data-g]');
    function show() { t.textContent = clock(left); w.classList.toggle('over', left < 0); g.textContent = run ? '❚❚ Pause' : '▶ Start timer'; }
    function halt() { clearInterval(run); run = null; }
    g.onclick = function () { if (run) halt(); else run = setInterval(function () { left--; show(); }, 1000); show(); };
    w.querySelector('[data-r]').onclick = function () { halt(); left = Math.round(min * 60); show(); };
    stop.push(halt);
  }

  // cards: one or two choices per card, checked against the key
  function good(f, it, v) { var k = it[1] && it[1][f.id]; return k === undefined ? null : arr(k).indexOf(+v) >= 0; }
  function keyed(b) { return b.items.some(function (it) { return it[1]; }); }
  R.cards = function (el, b, s) {
    s.v = s.v || {};
    if (b.timer) timer(el, b.timer);
    var box = document.createElement('div'); box.className = 'ix-pol'; el.appendChild(box);
    box.innerHTML = b.items.map(function (it, i) {
      return '<article class="ix-p" data-i="' + i + '"><span class="ix-num">' + (i + 1) + '</span><p>' + it[0] + '</p>' + b.fields.map(function (f) {
        var name = f.label + ', card ' + (i + 1);
        return f.select ? '<label class="ix-sel">' + f.label + '<select data-f="' + f.id + '" aria-label="' + name + '">' + options(f.opts, (s.v[i] || {})[f.id], 'Choose…') + '</select></label>' :
          '<div class="ix-c-row ix-full" role="group" aria-label="' + name + '">' + (b.fields.length > 1 ? '<span class="ix-lbl">' + f.label + '</span>' : '') + f.opts.map(function (o, j) { return '<button type="button" class="chip ' + (f.tone ? f.tone[j] : 'gen') + '" data-f="' + f.id + '" data-v="' + j + '" aria-pressed="false">' + o + '</button>'; }).join('') + '</div>';
      }).join('') + (b.why ? '<input class="ix-why ix-full" aria-label="' + (b.whyLabel || 'Why?') + ' Card ' + (i + 1) + '" placeholder="' + (b.whyLabel || 'Why? (optional)') + '" value="' + esc((s.v[i] || {}).why) + '">' : '') + '<div class="ix-pfb"></div></article>';
    }).join('');
    var bar = document.createElement('div'); bar.className = 'ix-actions ix-chk';
    bar.innerHTML = (keyed(b) ? '<button type="button" class="btn btn-primary">Check my answers</button>' : '') + '<span aria-live="polite"></span>'; el.appendChild(bar);
    function cell(e) { var i = e.closest('.ix-p').dataset.i; return s.v[i] || (s.v[i] = {}); }
    function paint() {
      var n = 0, pts = 0, max = 0, right = 0;
      box.querySelectorAll('.ix-p').forEach(function (c, i) {
        var v = s.v[i] || {}, it = b.items[i], ks = b.fields.filter(function (f) { return !f.free && it[1]; });
        c.querySelectorAll('button').forEach(function (x) { press(x, String(v[x.dataset.f]) === x.dataset.v); });
        var full = b.fields.every(function (f) { return v[f.id] !== undefined && v[f.id] !== ''; }); if (full) n++;
        var ok = ks.filter(function (f) { return v[f.id] !== undefined && v[f.id] !== '' && good(f, it, v[f.id]); }).length;
        pts += ok; max += ks.length; if (ks.length && ok === ks.length) right++;
        var any = ks.some(function (f) { return v[f.id] !== undefined && v[f.id] !== ''; }), fb = c.querySelector('.ix-pfb');
        c.classList.remove('ok', 'bad'); fb.innerHTML = '';
        if (s.chk && any) {
          c.classList.add(ok === ks.length ? 'ok' : 'bad');
          fb.innerHTML = (ok === ks.length ? '✓ Matches the answer key. ' : 'Answer key: ' + ks.map(function (f) { return '<b>' + arr(it[1][f.id]).map(function (k) { return f.opts[k]; }).join(' or ') + '</b>'; }).join(' · ') + '. ') + (it[2] || '');
        }
      });
      bar.lastChild.innerHTML = s.chk ? (b.points ? '<b>' + pts + ' of ' + max + '</b> points' : '<b>' + right + ' of ' + b.items.length + '</b> match the answer key') + (n < b.items.length ? ' · ' + (b.items.length - n) + ' cards not finished' : '') : n + ' of ' + b.items.length + ' cards done';
    }
    box.addEventListener('click', function (e) { var x = e.target.closest('button'); if (!x) return; var v = cell(x); if (String(v[x.dataset.f]) === x.dataset.v) delete v[x.dataset.f]; else v[x.dataset.f] = +x.dataset.v; s.chk = 0; save(); paint(); });
    box.addEventListener('change', function (e) { if (e.target.tagName !== 'SELECT') return; cell(e.target)[e.target.dataset.f] = e.target.value === '' ? '' : +e.target.value; s.chk = 0; save(); paint(); });
    box.addEventListener('input', function (e) { if (e.target.classList.contains('ix-why')) { cell(e.target).why = e.target.value; save(); } });
    if (keyed(b)) bar.firstChild.onclick = function () { s.chk = 1; save(); paint(); };
    paint();
  };
  P.cards = function (b, s) {
    return tbl(['#', 'Card'].concat(b.fields.map(function (f) { return f.label; }), b.why ? ['Notes'] : []), b.items.map(function (it, i) {
      var v = (s.v || {})[i] || {};
      return [i + 1, plain(it[0])].concat(b.fields.map(function (f) { return f.opts[v[f.id]] || ''; }), b.why ? [v.why] : []);
    }));
  };

  // score 1-5
  R.score = function (el, b, s) {
    s.s = s.s || {}; s.e = s.e || {};
    el.innerHTML = '<div class="ix-dims">' + b.items.map(function (d, i) {
      return '<div class="ix-dim" data-i="' + i + '"><div class="ix-dim-h"><b>' + (i + 1) + '. ' + d[0] + '</b><small>' + d[1] + '</small></div><div class="ix-score" role="group" aria-label="My score for ' + d[0] + ', 1 ' + b.low + ' to 5 ' + b.high + '">' +
        [1, 2, 3, 4, 5].map(function (v) { return '<button type="button" data-v="' + v + '" aria-pressed="false">' + v + '</button>'; }).join('') + '</div><textarea rows="2" aria-label="' + b.ph + ': ' + d[0] + '" placeholder="' + b.ph + '">' + esc(s.e[i]) + '</textarea></div>';
    }).join('') + '</div><p class="ix-sum" aria-live="polite"></p>';
    function paint() {
      el.querySelectorAll('.ix-dim').forEach(function (d) { d.querySelectorAll('button').forEach(function (x) { press(x, +x.dataset.v === s.s[d.dataset.i]); }); });
      var v = b.items.map(function (_, i) { return s.s[i] || 0; }), n = v.filter(Boolean).length, out = n + ' of ' + b.items.length + ' scored';
      if (n === b.items.length) {
        var pick = function (x) { return b.items.filter(function (_, i) { return v[i] === x; }).map(function (d) { return d[0]; }).join(', '); }, hi = Math.max.apply(0, v), lo = Math.min.apply(0, v);
        out = hi === lo ? 'You gave every principle the same score. Look again at your evidence.' : 'Highest (' + hi + '): <b>' + pick(hi) + '</b><br>Lowest (' + lo + '): <b>' + pick(lo) + '</b>';
      }
      el.querySelector('.ix-sum').innerHTML = out;
    }
    el.addEventListener('click', function (e) { var x = e.target.closest('button'); if (!x) return; var i = x.closest('.ix-dim').dataset.i; s.s[i] = s.s[i] === +x.dataset.v ? 0 : +x.dataset.v; save(); paint(); });
    el.addEventListener('input', function (e) { s.e[e.target.closest('.ix-dim').dataset.i] = e.target.value; save(); });
    paint();
  };
  P.score = function (b, s) { return tbl(['Principle', '1–5', b.ph], b.items.map(function (d, i) { return [(i + 1) + '. ' + d[0], (s.s || {})[i] || '', (s.e || {})[i]]; })); };

  // matrix: + / – for every criterion
  R.matrix = function (el, b, s) {
    s.v = s.v || {};
    el.innerHTML = '<dl class="ix-crit">' + b.cols.map(function (c) { return '<div><dt>' + c[0] + '</dt><dd>' + c[1] + '</dd></div>'; }).join('') + '</dl><p class="ix-small">Tap a criterion once for + (improves), twice for – (damages), three times to clear it.</p>' +
      '<div class="ix-pol">' + b.items.map(function (it, i) {
        return '<article class="ix-p" data-i="' + i + '"><span class="ix-num">' + (i + 1) + '</span><p>' + it[0] + '</p><div class="ix-c-row ix-full" role="group" aria-label="Criteria, card ' + (i + 1) + '">' + b.cols.map(function (c, j) { return '<button type="button" class="chip" data-j="' + j + '"></button>'; }).join('') + '</div><div class="ix-pfb"></div></article>';
      }).join('') + '</div><div class="ix-actions ix-chk"><button type="button" class="btn btn-primary">Compare with the suggested marks</button><span aria-live="polite"></span></div>';
    var bar = el.querySelector('.ix-chk');
    function paint() {
      var n = 0;
      el.querySelectorAll('.ix-p').forEach(function (c, i) {
        var v = s.v[i] || {}, key = b.items[i][1], any = false;
        c.querySelectorAll('button').forEach(function (x, j) {
          var m = v[j] || '0'; if (m !== '0') any = true;
          x.className = 'chip' + (m === '+' ? ' on sus' : m === '-' ? ' on uns' : '');
          x.textContent = b.cols[j][0] + (m === '+' ? ' +' : m === '-' ? ' –' : '');
          x.setAttribute('aria-label', b.cols[j][0] + ': ' + (m === '+' ? 'improves' : m === '-' ? 'damages' : 'not marked'));
        });
        if (any) n++;
        c.querySelector('.ix-pfb').innerHTML = s.chk && any ? 'Suggested: <b>' + b.cols.map(function (x, j) { return key[j] === '0' ? '' : x[0] + ' ' + (key[j] === '+' ? '+' : '–'); }).filter(Boolean).join(', ') + '</b>. ' + b.items[i][2] : '';
      });
      bar.lastChild.textContent = n + ' of ' + b.items.length + ' cards marked' + (s.chk ? '. Different marks are fine if your group can justify them.' : '');
    }
    el.querySelector('.ix-pol').addEventListener('click', function (e) { var x = e.target.closest('button'); if (!x) return; var i = x.closest('.ix-p').dataset.i, v = s.v[i] || (s.v[i] = {}), m = v[x.dataset.j] || '0'; v[x.dataset.j] = m === '0' ? '+' : m === '+' ? '-' : '0'; save(); paint(); });
    bar.firstChild.onclick = function () { s.chk = 1; save(); paint(); };
    paint();
  };
  P.matrix = function (b, s) {
    return tbl(['#', 'Decision', 'Improves', 'Damages'], b.items.map(function (it, i) {
      var v = (s.v || {})[i] || {}, f = function (m) { return b.cols.filter(function (_, j) { return v[j] === m; }).map(function (c) { return c[0]; }).join(', '); };
      return [i + 1, it[0], f('+'), f('-')];
    }));
  };

  // grid: ✓ / ✗ or named states
  function states(b) { return b.states || ['✓', '✗']; }
  R.grid = function (el, b, s) {
    s.v = s.v || {}; s.n = s.n || {};
    var W = states(b), say = b.states || ['yes', 'no'];
    el.innerHTML = '<p class="ix-small">' + b.help + '</p><div class="ix-tw" tabindex="0" role="region" aria-label="' + b.title + '"><table class="ix-t"><thead><tr><th scope="col">' + (b.cols.length > 1 ? 'Principle' : 'Check') + '</th>' + b.cols.map(function (c) { return '<th scope="col">' + c + '</th>'; }).join('') + (b.notes ? '<th scope="col">Notes</th>' : '') + '</tr></thead><tbody>' +
      b.rows.map(function (r, i) { return '<tr><th scope="row">' + r + '</th>' + b.cols.map(function (c, j) { return '<td><button type="button" class="ix-cell" data-c="' + i + '.' + j + '"></button></td>'; }).join('') + (b.notes ? '<td><input data-n="' + i + '" aria-label="Notes: ' + r + '" value="' + esc(s.n[i]) + '"></td>' : '') + '</tr>'; }).join('') + '</tbody></table></div>';
    function paint() {
      el.querySelectorAll('.ix-cell').forEach(function (x) {
        var v = s.v[x.dataset.c], p = x.dataset.c.split('.');
        x.textContent = v ? W[v - 1] : ''; x.dataset.s = v ? (b.states ? 'gar'[v - 1] : 'gr'[v - 1]) : '';
        x.setAttribute('aria-label', b.rows[p[0]] + ', ' + b.cols[p[1]] + ': ' + (v ? say[v - 1] : 'not marked'));
      });
    }
    el.addEventListener('click', function (e) { var x = e.target.closest('.ix-cell'); if (!x) return; s.v[x.dataset.c] = ((s.v[x.dataset.c] || 0) + 1) % (W.length + 1); save(); paint(); });
    el.addEventListener('input', function (e) { s.n[e.target.dataset.n] = e.target.value; save(); });
    paint();
  };
  P.grid = function (b, s) { return tbl([''].concat(b.cols, b.notes ? ['Notes'] : []), b.rows.map(function (r, i) { return [r].concat(b.cols.map(function (_, j) { var v = (s.v || {})[i + '.' + j]; return v ? states(b)[v - 1] : ''; }), b.notes ? [(s.n || {})[i]] : []); })); };

  // rows of text fields
  R.stock = function (el, b, s) {
    s.r = s.r || [];
    while (s.r.length < b.add) s.r.push([]);
    function draw() {
      el.innerHTML = s.r.map(function (r, i) {
        return '<div class="ix-row" role="group" aria-label="' + b.title + ' ' + (i + 1) + '"><span class="ix-num">' + (i + 1) + '</span>' + b.cols.map(function (c, j) {
          return '<label>' + c[0] + (c[1] ? '<select data-c="' + i + '.' + j + '">' + options(c[1], r[j], 'Choose…') + '</select>' : '<input data-c="' + i + '.' + j + '" value="' + esc(r[j]) + '">') + '</label>';
        }).join('') + '</div>';
      }).join('') + (b.more ? '<button type="button" class="btn btn-ghost ix-add">+ Add a row</button>' : '');
      if (b.more) el.querySelector('.ix-add').onclick = function () { s.r.push([]); save(); draw(); var x = el.querySelectorAll('.ix-row'); x[x.length - 1].querySelector('input').focus(); };
    }
    el.addEventListener('input', function (e) { var p = (e.target.dataset.c || '').split('.'); if (p.length > 1) { s.r[p[0]][p[1]] = e.target.value; save(); } });
    draw();
  };
  P.stock = function (b, s) { return tbl(b.cols.map(function (c) { return c[0]; }), (s.r || []).map(function (r) { return b.cols.map(function (c, j) { return c[1] ? c[1][r[j]] || '' : r[j]; }); })); };

  R.table = function (el, b) {
    el.innerHTML = (b.note ? '<p class="ix-small">' + b.note + '</p>' : '') + '<div class="ix-tw" tabindex="0" role="region" aria-label="' + b.title + '"><table class="ix-t"><thead><tr>' + b.head.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + b.rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i || b.rows.length < 2 ? '<td>' + c + '</td>' : '<th scope="row">' + c + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  };
  P.table = function (b) { return tbl(b.head, b.rows); };

  R.info = function (el, b) { el.innerHTML = '<details class="ix-hint"><summary>Show the examples</summary><ul>' + b.items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul></details><p class="ix-small">' + b.note + '</p>'; };
  P.info = null;

  R.form = function (el, b, s) {
    if (b.timer) { var p = document.createElement('p'); p.className = 'ix-small'; p.textContent = 'Practise your pitch: 60–90 seconds.'; el.appendChild(p); timer(el, b.timer); }
    if (b.stories) el.insertAdjacentHTML('beforeend', '<div class="ix-stories">' + b.stories.map(function (x) { return '<div class="ix-story"><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</div>');
    el.insertAdjacentHTML('beforeend', b.fields.map(function (f, i) {
      return '<label>' + f[0] + (Array.isArray(f[2]) ? '<select data-i="' + i + '">' + options(f[2], s[i], 'Choose…') + '</select>' : '<textarea data-i="' + i + '" rows="2" placeholder="' + esc(f[1]) + '">' + esc(s[i]) + '</textarea>') + '</label>';
    }).join(''));
    el.addEventListener('input', function (e) { if (e.target.dataset.i) { s[e.target.dataset.i] = e.target.value; save(); } });
  };
  P.form = function (b, s) { return b.fields.map(function (f, i) { return '<p><b>' + f[0] + ':</b> ' + esc(Array.isArray(f[2]) ? f[2][s[i]] : s[i]) + '</p>'; }).join(''); };

  // Module 3: replace or keep each ingredient
  R.inventory = function (el, b, s) {
    s.d = s.d || {}; s.t = s.t || {};
    el.innerHTML = '<div class="ix-pol">' + b.items.map(function (it, i) {
      var id = 'data-i="' + i + '"';
      return '<article class="ix-p" ' + id + '><span class="ix-num">' + (i + 1) + '</span><p>' + it[0] + ' <span class="ix-small">· ' + it[1] + ' per week</span></p><p class="ix-full ix-small">' + it[2] + ' · about ' + it[3].toLocaleString('en') + ' km' + (it[4] === '–' ? '' : ' · in season: ' + it[4].toLowerCase()) + '</p>' +
        '<div class="ix-c-row ix-full" role="group" aria-label="Decision for ' + it[0] + '"><button type="button" class="chip sus" data-v="r">Replace</button><button type="button" class="chip gen" data-v="k">Keep</button></div>' +
        '<input class="ix-why ix-full" data-t="s" aria-label="KM0 substitution for ' + it[0] + '" placeholder="KM0 substitution" value="' + esc(s.t[i + 's']) + '"><input class="ix-why ix-full" data-t="j" aria-label="Justification for ' + it[0] + '" placeholder="Why? Economic, environmental or social grounds" value="' + esc(s.t[i + 'j']) + '"></article>';
    }).join('') + '</div><p class="ix-sum" aria-live="polite"></p>';
    function paint() {
      var r = 0, n = 0;
      el.querySelectorAll('.ix-p').forEach(function (c, i) { var v = s.d[i]; if (v) n++; if (v === 'r') r++; c.querySelectorAll('button').forEach(function (x) { press(x, x.dataset.v === v); }); c.querySelector('[data-t=s]').hidden = v === 'k'; });
      el.querySelector('.ix-sum').textContent = n + ' of ' + b.items.length + ' decided · ' + r + ' to replace, ' + (n - r) + ' to keep';
    }
    el.addEventListener('click', function (e) { var x = e.target.closest('button'); if (!x) return; var i = x.closest('.ix-p').dataset.i; s.d[i] = s.d[i] === x.dataset.v ? '' : x.dataset.v; save(); paint(); });
    el.addEventListener('input', function (e) { s.t[e.target.closest('.ix-p').dataset.i + e.target.dataset.t] = e.target.value; save(); });
    paint();
  };
  P.inventory = function (b, s) { return tbl(['Ingredient', 'Origin', 'Decision', 'KM0 substitution', 'Why'], b.items.map(function (it, i) { var v = (s.d || {})[i], t = s.t || {}; return [it[0], it[2], v === 'r' ? 'Replace' : v === 'k' ? 'Keep' : '', v === 'k' ? '' : t[i + 's'], t[i + 'j']]; })); };

  // Module 4: conventional and low-consumption version side by side
  R.compare = function (el, b, s) {
    el.innerHTML = '<label>Dish and technique pair<select data-k="p">' + options(b.pairs, s.p, 'Choose…') + '</select></label><div class="ix-tw" tabindex="0" role="region" aria-label="' + b.title + '"><table class="ix-t"><thead><tr><th scope="col">What we measured</th><th scope="col">A · conventional</th><th scope="col">B · low-consumption</th><th scope="col">B compared with A</th></tr></thead><tbody>' +
      b.rows.map(function (r, i) { return '<tr><th scope="row">' + r[0] + ' <span class="ix-small">(' + r[1] + ')</span></th>' + ['a', 'b'].map(function (v) { return '<td><input type="number" min="0" step="any" inputmode="decimal" data-k="' + v + i + '" aria-label="' + r[0] + ', version ' + v.toUpperCase() + '" value="' + esc(s[v + i]) + '"></td>'; }).join('') + '<td data-o="' + i + '" aria-live="polite"></td></tr>'; }).join('') + '</tbody></table></div><p class="ix-small">No meter? Leave the field empty. Do not estimate afterwards.</p>';
    function paint() { b.rows.forEach(function (_, i) { el.querySelector('[data-o="' + i + '"]').textContent = diff(s, i); }); }
    el.addEventListener('input', function (e) { if (e.target.dataset.k) { s[e.target.dataset.k] = e.target.value; save(); paint(); } });
    paint();
  };
  function diff(s, i) {
    var a = parseFloat(s['a' + i]), b = parseFloat(s['b' + i]);
    if (isNaN(a) || isNaN(b)) return '';
    if (a === b) return 'the same';
    if (i === 3) return (b > a ? '+' : '–') + Math.abs(Math.round((b - a) * 10) / 10) + (Math.abs(b - a) === 1 ? ' point' : ' points');
    return a > 0 ? Math.abs(Math.round((b - a) / a * 100)) + '% ' + (b < a ? 'less' : 'more') : 'more';
  }
  P.compare = function (b, s) { return '<p><b>Pair:</b> ' + esc(b.pairs[s.p]) + '</p>' + tbl(['', 'A · conventional', 'B · low-consumption', 'B compared with A'], b.rows.map(function (r, i) { return [r[0] + ' (' + r[1] + ')', s['a' + i], s['b' + i], diff(s, i)]; })); };

  // Module 4: equipment within a budget
  function eur(n) { return '€' + n.toLocaleString('en'); }
  function spent(b, s) { return b.items.reduce(function (t, it, i) { return t + ((s.v || {})[i] === undefined ? 0 : it[1][s.v[i]][1]); }, 0); }
  R.budget = function (el, b, s) {
    s.v = s.v || {};
    el.innerHTML = '<div class="ix-money" aria-live="polite"><b></b><span></span><div class="ix-mbar"><i></i></div></div>' + b.items.map(function (it, i) {
      return '<fieldset class="ix-opt"><legend>' + it[0] + '</legend>' + it[1].map(function (o, j) { return '<label><input type="radio" name="bud' + i + '" value="' + j + '" data-i="' + i + '"' + (s.v[i] === j ? ' checked' : '') + '><span><b>' + o[0] + '</b> <em>' + eur(o[1]) + '</em><small>' + o[2] + '</small></span></label>'; }).join('') + '</fieldset>';
    }).join('');
    function paint() {
      var t = spent(b, s), n = Object.keys(s.v).length, w = el.querySelector('.ix-money');
      w.classList.toggle('over', t > b.budget);
      w.querySelector('b').textContent = eur(t) + ' of ' + eur(b.budget);
      w.querySelector('span').textContent = t > b.budget ? eur(t - b.budget) + ' over budget. Choose again.' : n < b.items.length ? n + ' of ' + b.items.length + ' stations chosen, ' + eur(b.budget - t) + ' left' : 'On budget, ' + eur(b.budget - t) + ' left' + (b.budget - t > 3000 ? '. Which running cost could this money lower?' : '');
      w.querySelector('i').style.width = Math.min(100, t / b.budget * 100) + '%';
    }
    el.addEventListener('change', function (e) { s.v[e.target.dataset.i] = +e.target.value; save(); paint(); });
    paint();
  };
  P.budget = function (b, s) { return tbl(['Station', 'Option chosen', 'Price'], b.items.map(function (it, i) { var o = it[1][(s.v || {})[i]]; return [it[0], o ? o[0] : '', o ? eur(o[1]) : '']; }).concat([['Total', '', eur(spent(b, s)) + ' of ' + eur(b.budget)]])); };

  // Module 4: floor plan
  function cells(b, i, p) { var out = [], n = b.pieces[i][1]; for (var k = 0; k < n; k++) out.push(p[2] ? [p[0], p[1] + k] : [p[0] + k, p[1]]); return out; }
  function planMap(b, s) { var m = {}; Object.keys(s.at || {}).forEach(function (i) { cells(b, i, s.at[i]).forEach(function (c) { m[c.join()] = +i; }); }); return m; }
  function gap(b, s, i, j) { var d = 99; cells(b, i, s.at[i]).forEach(function (x) { cells(b, j, s.at[j]).forEach(function (y) { d = Math.min(d, Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1])); }); }); return d; }
  function kind(b, s, k) { return Object.keys(s.at || {}).filter(function (i) { return b.pieces[i][2].split(' ').indexOf(k) >= 0; }); }
  function checks(b, s) {
    var out = [], cold = kind(b, s, 'cold'), heat = kind(b, s, 'heat'), wet = kind(b, s, 'water');
    if (cold.length && heat.length) { var bad = heat.filter(function (h) { return gap(b, s, cold[0], h) < 2; }); out.push(bad.length ? [0, 'Refrigeration touches a heat source: ' + bad.map(function (h) { return b.pieces[h][0].toLowerCase(); }).join(', ') + '. It will use more energy every hour.'] : [1, 'Refrigeration is away from the heat sources.']); }
    if (wet.length === 3) { var far = wet.some(function (w) { return !wet.some(function (o) { return o !== w && gap(b, s, w, o) <= 2; }); }); out.push(far ? [0, 'The water-using appliances are not grouped. Where would the plumbing run?'] : [1, 'The water-using appliances are grouped.']); }
    var bio = b.pieces.findIndex(function (p) { return p[0] === 'Bio-waste'; }), tab = b.pieces.map(function (p, i) { return i; }).filter(function (i) { return /^Prep/.test(b.pieces[i][0]) && (s.at || {})[i]; });
    if ((s.at || {})[bio] && tab.length) out.push(tab.some(function (t) { return gap(b, s, bio, t) <= 2; }) ? [1, 'Bio-waste is next to a preparation table, where it is generated.'] : [0, 'Bio-waste is far from the preparation tables. Who will carry the peelings across the kitchen?']);
    return out;
  }
  R.plan = function (el, b, s) {
    s.at = s.at || {}; var cur = null, turn = 0;
    el.innerHTML = '<p class="ix-small">1. Choose a piece. 2. Choose the square where it starts. To move a piece, choose it again. Goods come in on the left, dishes leave on the right.</p><div class="ix-c-row ix-pcs" role="group" aria-label="Pieces">' + b.pieces.map(function (p, i) { return '<button type="button" class="chip gen" data-p="' + i + '">' + p[0] + ' <small>' + p[1] + '×1</small></button>'; }).join('') + '</div><div class="ix-c-row"><button type="button" class="chip" data-turn>⟳ Turn the piece</button><button type="button" class="chip" data-off>Remove the piece</button><span class="ix-small" aria-live="polite" data-msg></span></div>' +
      '<div class="ix-tw" tabindex="0" role="region" aria-label="Kitchen floor plan"><div class="ix-planw"><span class="ix-side-l">Goods in</span><div class="ix-plan" style="grid-template-columns:repeat(' + b.w + ',minmax(26px,1fr))">' + Array.from({ length: b.w * b.h }, function (_, n) { return '<button type="button" data-x="' + n % b.w + '" data-y="' + Math.floor(n / b.w) + '"></button>'; }).join('') + '</div><span class="ix-side-l">Pass</span></div></div><ul class="ix-checks" aria-live="polite"></ul>';
    var msg = el.querySelector('[data-msg]');
    function paint() {
      var m = planMap(b, s), seen = {};
      el.querySelectorAll('.ix-plan button').forEach(function (x) {
        var i = m[x.dataset.x + ',' + x.dataset.y], name = 'Square ' + 'ABCDEFGHIJKL'[x.dataset.x] + (+x.dataset.y + 1);
        x.className = i === undefined ? '' : 'f ' + (b.pieces[i][2].split(' ')[0] || 'tab') + (cur === i ? ' cur' : '');
        x.textContent = i === undefined || seen[i] ? '' : i + 1; if (i !== undefined) seen[i] = 1;
        x.setAttribute('aria-label', (x.textContent ? x.textContent + ' ' : '') + name + (i === undefined ? ', empty' : ', ' + b.pieces[i][0]));
      });
      el.querySelectorAll('[data-p]').forEach(function (x) { press(x, +x.dataset.p === cur); x.firstChild.textContent = (s.at[x.dataset.p] ? '✓ ' : '') + (+x.dataset.p + 1) + ' · ' + b.pieces[x.dataset.p][0] + ' '; });
      el.querySelector('.ix-checks').innerHTML = checks(b, s).map(function (c) { return '<li class="' + (c[0] ? 'y' : 'n') + '">' + (c[0] ? '✓ ' : '! ') + c[1] + '</li>'; }).join('');
    }
    function put(p) {
      var m = planMap(b, s), ok = cells(b, cur, p).every(function (c) { return c[0] < b.w && c[1] < b.h && (m[c.join()] === undefined || m[c.join()] === cur); });
      if (!ok) { msg.textContent = 'It does not fit there. Try another square or turn it.'; return false; }
      s.at[cur] = p; save(); msg.textContent = b.pieces[cur][0] + ' placed.'; return true;
    }
    el.addEventListener('click', function (e) {
      var x = e.target.closest('button'); if (!x) return; var d = x.dataset;
      if (d.p) { cur = +d.p; turn = s.at[cur] ? s.at[cur][2] : 0; msg.textContent = 'Now choose a square.'; }
      else if (d.x) { var on = planMap(b, s)[d.x + ',' + d.y]; if (cur === null) { if (on === undefined) msg.textContent = 'Choose a piece first.'; else { cur = on; turn = s.at[on][2]; } } else put([+d.x, +d.y, turn]); }
      else if (cur === null) msg.textContent = 'Choose a piece first.';
      else if ('turn' in d) { var o = s.at[cur]; if (o) { if (put([o[0], o[1], 1 - o[2]])) turn = 1 - turn; } else { turn = 1 - turn; msg.textContent = turn ? 'The piece will stand upright.' : 'The piece will lie flat.'; } }
      else if ('off' in d) { delete s.at[cur]; save(); msg.textContent = 'Piece removed.'; }
      paint();
    });
    paint();
  };
  P.plan = function (b, s) {
    var m = planMap(b, s), h = '<table class="ps-plan">';
    for (var y = 0; y < b.h; y++) { h += '<tr>'; for (var x = 0; x < b.w; x++) { var i = m[x + ',' + y]; h += '<td' + (i === undefined ? '' : ' style="background:#dcebd9"') + '>' + (i === undefined ? '&nbsp;' : i + 1) + '</td>'; } h += '</tr>'; }
    return h + '</table><p>' + b.pieces.map(function (p, i) { return (i + 1) + ' ' + p[0]; }).join(' · ') + '</p>' + checks(b, s).map(function (c) { return '<p>' + (c[0] ? '✓ ' : '! ') + c[1] + '</p>'; }).join('');
  };

  // Module 4: choose one innovation card
  R.pick = function (el, b, s) {
    el.innerHTML = '<div class="ix-c-row" role="group" aria-label="' + b.title + '">' + b.items.map(function (it, i) { return '<button type="button" class="chip gen" data-i="' + i + '">' + (i + 1) + ' · ' + it[0] + '</button>'; }).join('') + '</div><div class="ix-picked" aria-live="polite"></div>';
    function paint() {
      el.querySelectorAll('button').forEach(function (x) { press(x, +x.dataset.i === s.i); });
      var it = b.items[s.i];
      el.querySelector('.ix-picked').innerHTML = it ? '<h4>' + it[0] + '</h4><p>' + it[1] + '</p><dl>' + b.labels.map(function (l, i) { return '<div><dt>' + l + '</dt><dd>' + it[i + 2] + '</dd></div>'; }).join('') + '</dl>' : '<p class="ix-small">Choose a card to read it.</p>';
    }
    el.addEventListener('click', function (e) { var x = e.target.closest('button'); if (!x) return; s.i = +x.dataset.i; save(); paint(); });
    paint();
  };
  P.pick = function (b, s) { return '<p><b>Our innovation:</b> ' + (b.items[s.i] ? b.items[s.i][0] : '') + '</p>'; };

  /* ---------- teacher ---------- */
  function keyHtml(b) {
    if (b.type === 'matrix') return b.items.map(function (it, i) { return '<p><b>' + (i + 1) + '.</b> ' + b.cols.map(function (c, j) { return it[1][j] === '0' ? '' : c[0] + ' ' + (it[1][j] === '+' ? '+' : '–'); }).filter(Boolean).join(', ') + '</p>'; }).join('');
    return b.items.map(function (it, i) { return '<p><b>' + (i + 1) + '.</b> ' + plain(it[0]).slice(0, 60).replace(/\s\S*$/, function (x) { return plain(it[0]).length > 60 ? '…' : x; }) + ': <b>' + b.fields.filter(function (f) { return !f.free; }).map(function (f) { return arr(it[1][f.id]).map(function (k) { return f.opts[k]; }).join(' or '); }).join(' · ') + '</b></p>'; }).join('');
  }
  function teacher(a) {
    var d = def(a), total = a.steps.reduce(function (s, x) { return s + x[2]; }, 0), keys = d.blocks.filter(function (b) { return b.type === 'matrix' || (b.type === 'cards' && keyed(b)); });
    function list(x) { return '<ul>' + x.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>'; }
    app.innerHTML = tabs('teacher', a) + '<div class="ix-grid"><div><div class="ix-card"><span class="hb-n">' + a.n + ' · ' + a.dur + '</span><h2>' + a.t + '</h2><p class="ix-lead">' + a.obj + '</p><dl class="ix-dl"><dt>Handbook</dt><dd>' + a.ref + '</dd><dt>Where · grouping</dt><dd>' + a.where + '</dd><dt>Materials</dt><dd>' + a.mat + '</dd><dt>Toolkit</dt><dd><a href="toolkit.html#page-' + a.page + '">Open p. ' + a.page + '</a>' + (d.sheet ? ' · <a href="toolkit.html#page-' + d.sheet[1] + '">Teacher sheet ' + d.sheet[0] + ', p. ' + d.sheet[1] + '</a>' : '') + '</dd></dl><button type="button" class="btn btn-primary ix-start">▶ Start the lesson (' + total + ' min)</button></div>' +
      '<h3 class="ix-h">Step by Step</h3><ol class="ix-steps">' + a.steps.map(function (s) { return '<li><div class="ix-st"><b>' + s[0] + '</b><span class="pill">' + s[1] + ' min</span></div>' + s[3].map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</li>'; }).join('') + '</ol></div>' +
      '<aside><div class="ix-side"><h3>What Learners Do</h3><p>' + a.what + '</p></div>' +
      (d.notes ? '<div class="ix-side"><h3>Teacher Notes</h3>' + d.notes.map(function (n) { return '<p style="margin-bottom:8px"><b>' + n[0] + '.</b> ' + n[1] + '</p>'; }).join('') + '</div>' : '') +
      (d.prompts ? '<div class="ix-side"><h3>Facilitation Prompts</h3>' + list(d.prompts) + '</div>' : '') +
      (keys.length ? '<div class="ix-side"><h3>Answer Key</h3><p class="ix-small">Keep hidden while groups are working.</p><button type="button" class="btn btn-ghost ix-key" aria-expanded="false">Show answer key</button><div class="ix-keybox" hidden>' + keys.map(keyHtml).join('') + '</div></div>' : '') +
      '<div class="ix-side"><h3>Reflection Questions</h3>' + list(a.refl) + '</div></aside></div>';
    app.querySelector('.ix-start').onclick = function () { runner(a, this); };
    var k = app.querySelector('.ix-key');
    if (k) k.onclick = function () { var x = app.querySelector('.ix-keybox'); x.hidden = !x.hidden; k.setAttribute('aria-expanded', String(!x.hidden)); k.textContent = x.hidden ? 'Show answer key' : 'Hide answer key'; };
  }
  function runner(a, from) {
    var i = 0, left = a.steps[0][2] * 60, run = null, ov = document.createElement('div');
    ov.className = 'ix-run'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', a.t);
    document.body.appendChild(ov); document.body.style.overflow = 'hidden'; track('lesson_run', a.id, M);
    function look() { var c = ov.querySelector('.ix-clock'); c.textContent = clock(left); c.className = 'ix-clock ' + (left < 0 ? 'over' : left <= 60 ? 'soon' : ''); ov.querySelector('.ix-bar i').style.width = Math.max(0, Math.min(100, 100 - left / (a.steps[i][2] * 60) * 100)) + '%'; }
    function draw(focus) {
      var s = a.steps[i], last = i === a.steps.length - 1;
      ov.innerHTML = '<div class="ix-run-in"><div class="ix-run-top"><span>' + a.n + ' · ' + a.t + '</span><button type="button" class="ix-x" aria-label="Close">✕</button></div><div class="ix-run-steps">' + a.steps.map(function (x, j) { return '<button type="button" data-j="' + j + '" class="' + (j === i ? 'on' : j < i ? 'done' : '') + '">' + (j + 1) + '. ' + x[0] + '</button>'; }).join('') + '</div><div class="ix-run-main"><span class="ix-run-lbl">Step ' + (i + 1) + ' of ' + a.steps.length + ' · planned ' + s[1] + ' min</span><h2>' + s[0] + '</h2><div class="ix-clock" role="timer"></div><div class="ix-bar"><i></i></div><div class="ix-run-ctl"><button type="button" class="btn btn-ghost" data-c="prev"' + (i ? '' : ' disabled') + '>← Back</button><button type="button" class="btn btn-primary" data-c="play">' + (run ? '❚❚ Pause' : '▶ Start timer') + '</button><button type="button" class="btn btn-ghost" data-c="plus">+1 min</button><button type="button" class="btn btn-ghost" data-c="next">' + (last ? 'Finish' : 'Next step →') + '</button></div><div class="ix-run-notes">' + s[3].map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div></div></div>';
      look(); var f = ov.querySelector(focus || '.ix-x'); if (f && !f.disabled) f.focus();
    }
    function go(j, f) { i = j; left = a.steps[i][2] * 60; draw(f); }
    function close() { clearInterval(run); ov.remove(); document.body.style.overflow = ''; removeEventListener('keydown', key); from.focus(); }
    function play() { if (run) { clearInterval(run); run = null; } else run = setInterval(function () { left--; look(); }, 1000); draw('[data-c=play]'); }
    function key(e) {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight' && i < a.steps.length - 1) go(i + 1, '[data-c=next]');
      else if (e.key === 'ArrowLeft' && i) go(i - 1, '[data-c=prev]');
      else if (e.key === 'Tab') { var f = ov.querySelectorAll('button:not([disabled]),a[href]'), l = f[f.length - 1]; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); l.focus(); } else if (!e.shiftKey && document.activeElement === l) { e.preventDefault(); f[0].focus(); } }
    }
    addEventListener('keydown', key);
    ov.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return; var c = t.dataset.c;
      if (t.classList.contains('ix-x')) close();
      else if (t.dataset.j) go(+t.dataset.j, '.ix-run-steps .on');
      else if (c === 'play') play();
      else if (c === 'plus') { left += 60; look(); }
      else if (c === 'prev') go(i - 1, '[data-c=prev]');
      else if (c === 'next') { if (i === a.steps.length - 1) close(); else go(i + 1, '[data-c=next]'); }
    });
    stop.push(function () { if (ov.isConnected) close(); });
    draw();
  }

  /* ---------- print ---------- */
  function tbl(head, rows) { return '<table><thead><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; }
  function print(a, d) {
    var sh = document.createElement('div'); sh.className = 'ix-print';
    sh.innerHTML = '<div class="ps-head"><img src="img/logo-full.png" alt=""><div><b>SustainaKit Toolkit · Module ' + M + ' · ' + a.n + '</b><h2>' + a.t + '</h2><p>Name: ______________________ &nbsp; Group / class: ______________ &nbsp; Date: ' + new Date().toLocaleDateString() + '</p></div></div>' +
      d.blocks.filter(function (b) { return P[b.type] && (b.open !== false || JSON.stringify(st(a, b)).length > 12); }).map(function (b) { return '<h3>' + b.title + '</h3>' + P[b.type](b, st(a, b)); }).join('') +
      '<h3>My Reflection</h3><p>' + esc(S[a.id].refl) + '</p><p class="ps-foot">Co-funded by the European Union · Project 2024-1-SK01-KA220-VET-000243313 · CC BY-NC-SA 4.0</p>';
    document.body.appendChild(sh); document.body.classList.add('printing');
    function end() { sh.remove(); document.body.classList.remove('printing'); removeEventListener('afterprint', end); }
    addEventListener('afterprint', end);
    try { window.print(); } catch (e) {}
    setTimeout(end, 60000);
  }

  addEventListener('hashchange', route);
  route();
})();
