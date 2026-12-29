/* SustainaKit self-assessment test. The questions come from Supabase without the answer key; answers are
   checked on the server (submit_test). Open to everyone, no account needed. */
(function () {
  var root = document.getElementById('quiz');
  if (!root) return;
  var SK = window.SK, T = SK.t, esc = SK.esc;
  var M = +root.dataset.module, L = 'ABCDEFG', data = [], TITLE = root.dataset.title || '', started = false;
  var here = location.pathname.split('/').pop() || ('test-module-' + M + '.html');

  root.innerHTML = '<p class="qz-loading">…</p>';
  SK.ready.then(function () {
    if (!SK.db) { root.innerHTML = '<p class="skt-msg skt-msg-err">The site is not connected to its database yet (js/config.js).</p>'; return; }
    return SK.db.rpc('get_quiz', { p_module: M, p_lang: SK.lang }).then(function (r) {
      if (r.error || !r.data) { root.innerHTML = '<p class="skt-msg skt-msg-info">' + esc(T('The test for this module is not available yet.')) + '</p>'; return; }
      var qz = r.data;
      SK.pass = qz.pass || SK.pass;
      TITLE = qz.title || TITLE;
      if (qz.lang === SK.lang && SK.lang !== 'en') localiseHero(qz);
      if (SK.lang !== 'en' && qz.lang !== SK.lang) root.insertAdjacentHTML('beforebegin', '<p class="skt-msg skt-msg-info sk-fallback">' + esc(T('This part is not yet available in your language. It is shown in English.')) + '</p>');
      data = qz.questions || [];
      render();
    });
  });

  function localiseHero(qz) {
    var h = document.querySelector('.page-hero');
    if (h) {
      var e = h.querySelector('.eyebrow'), t = h.querySelector('h1'), p = h.querySelector('p'), c = h.querySelector('.crumbs');
      if (e) e.textContent = T('Toolkit · Module {0}', M);
      if (t) t.textContent = T('Self-Assessment Test');
      if (p && qz.intro) p.textContent = qz.intro;
      if (c) c.innerHTML = '<a href="toolkit.html">' + esc(T('Toolkit')) + '</a> / ' + esc(T('Module {0}', M));
    }
    var a = document.querySelector('.tkm-src');
    if (a && qz.about) a.innerHTML = qz.about;
    var back = document.querySelector('.article-nav a');
    if (back) back.textContent = '← ' + T('Back to Toolkit Module {0}', M);
  }

  function render() {
    var TYPES = { mc: T('Multiple choice'), tf: T('True / false'), cat: T('Categorising'), order: T('Ordering'), match: T('Matching'), card: T('Card task') };
    var html = '', topic = null;
    data.forEach(function (q, i) {
      if (q.topic && q.topic !== topic) { topic = q.topic; html += '<h2 class="qz-topic">' + esc(T('Topic {0}', topic)) + '</h2>'; }
      var b = '', by = 'aria-labelledby="qz-h' + i + '"';
      if (q.type === 'mc') b = '<div class="qz-opts" role="radiogroup" ' + by + '>' + q.opts.map(function (o, j) { return '<label class="qz-opt"><input type="radio" name="q' + i + '" value="' + j + '"><span class="qz-l">' + L[j] + '</span><span>' + esc(o) + '</span></label>'; }).join('') + '</div>';
      if (q.type === 'tf') b = '<div class="qz-opts qz-tf" role="radiogroup" ' + by + '>' + [['true', T('True')], ['false', T('False')]].map(function (v) { return '<label class="qz-opt"><input type="radio" name="q' + i + '" value="' + v[0] + '"><span>' + esc(v[1]) + '</span></label>'; }).join('') + '</div>';
      if (q.type === 'cat' || q.type === 'order') b = '<div class="qz-rows" role="group" ' + by + '>' + q.items.map(function (it, j) { return '<div class="qz-row"><span>' + esc(it) + '</span><select data-j="' + j + '" data-label="' + esc(it) + '" aria-label="' + esc(it) + '"><option value="">' + esc(T('Choose…')) + '</option>' + q.cats.map(function (c) { return '<option value="' + esc(c) + '">' + esc((q.catnames || {})[c] || c) + '</option>'; }).join('') + '</select></div>'; }).join('') + '</div>';
      if (q.type === 'match') b = '<ol class="qz-key">' + q.right.map(function (r, j) { return '<li><b>' + esc(q.rkeys[j]) + '</b> ' + esc(r) + '</li>'; }).join('') + '</ol><div class="qz-rows" role="group" ' + by + '>' + q.left.map(function (it, j) { return '<div class="qz-row"><span>' + esc(it) + '</span><select data-j="' + j + '" data-label="' + esc(it) + '" aria-label="' + esc(it) + '"><option value="">' + esc(T('Choose…')) + '</option>' + q.rkeys.map(function (k) { return '<option>' + esc(k) + '</option>'; }).join('') + '</select></div>'; }).join('') + '</div>';
      if (q.type === 'card') b = '<p class="qz-note">' + esc(T('This task uses the printed card set from the Toolkit and is checked in class. Compare your result with the answer key.')) + '</p><p class="qz-ans" hidden></p>';
      html += '<article class="qz-q" data-i="' + i + '"><div class="qz-head"><span class="qz-num">' + esc(q.num || i + 1) + '</span><span class="pill">' + esc(q.label || TYPES[q.type]) + '</span></div><h3 id="qz-h' + i + '">' + esc(q.q) + '</h3>' + b + '<div class="qz-fb" hidden></div></article>';
    });
    html += '<div class="qz-bar"><button type="button" class="btn btn-primary" id="qz-check">' + esc(T('Check my answers')) + '</button><button type="button" class="btn btn-ghost" id="qz-reset" hidden>' + esc(T('Try again')) + '</button><p id="qz-score" aria-live="polite"></p></div>';
    root.innerHTML = html;
    root.addEventListener('change', function () { if (!started) { started = true; SK.track('test_start', 'm' + M + '-test', M); } });
    document.getElementById('qz-check').addEventListener('click', check);
    document.getElementById('qz-reset').addEventListener('click', reset);
  }

  function collect() {
    return data.map(function (q, i) {
      var el = root.querySelector('.qz-q[data-i="' + i + '"]');
      if (q.type === 'card') return null;
      if (q.type === 'mc' || q.type === 'tf') { var c = el.querySelector('input:checked'); return c ? (q.type === 'mc' ? +c.value : c.value === 'true') : null; }
      return [].map.call(el.querySelectorAll('select'), function (s) { return s.value; });
    });
  }

  function correctText(q, c) {
    if (!c) return '';
    if (c.opt != null) return T('Correct answer:') + ' ' + L[c.opt] + '. ' + q.opts[c.opt];
    if (c.tf != null) return T('Correct answer:') + ' ' + (c.tf ? T('True') : T('False'));
    return (c.count > 6 ? T('{0} of {1} placed correctly.', c.good, c.count) + ' ' : '') + T('Corrections:') + ' ' +
      (c.wrong || []).map(function (w) { return w.label + ' → ' + w.exp.join(' ' + T('or') + ' '); }).join('; ');
  }

  /* right and wrong are shown by colour: say them as text for screen readers too */
  function mark(el, text) { el.insertAdjacentHTML('beforeend', '<span class="sr-only qz-mark"> (' + esc(text) + ')</span>'); }
  function unmark() {
    root.querySelectorAll('.qz-mark').forEach(function (x) { x.remove(); });
    root.querySelectorAll('.qz-row select').forEach(function (s) { s.setAttribute('aria-label', s.dataset.label); });
  }

  function paint(res) {
    unmark();
    res.items.forEach(function (it, i) {
      var q = data[i], el = root.querySelector('.qz-q[data-i="' + i + '"]'), fb = el.querySelector('.qz-fb');
      if (it.card) {
        var a = el.querySelector('.qz-ans'); a.hidden = false;
        a.innerHTML = '<b>' + esc(T('Answer key')) + ':</b> ' + esc(it.key);
        return;
      }
      if (q.type === 'mc' || q.type === 'tf') {
        el.querySelectorAll('.qz-opt').forEach(function (o) {
          var inp = o.querySelector('input'), v = q.type === 'mc' ? +inp.value : inp.value === 'true';
          var isA = v === it.marks.answer;
          o.classList.toggle('is-right', isA); o.classList.toggle('is-wrong', !isA && inp.checked);
          if (isA) mark(o.lastElementChild, T('Correct.')); else if (inp.checked) mark(o.lastElementChild, T('Not quite.'));
        });
      } else {
        el.querySelectorAll('select').forEach(function (s, j) {
          var g = it.marks.rows[j]; s.classList.toggle('is-right', g); s.classList.toggle('is-wrong', !!s.value && !g);
          if (g || s.value) s.setAttribute('aria-label', s.dataset.label + ' (' + (g ? T('Correct.') : T('Not quite.')) + ')');
        });
      }
      el.classList.toggle('ok', it.right); el.classList.toggle('bad', !it.right);
      fb.hidden = false;
      fb.innerHTML = '<b>' + esc(it.right ? T('Correct.') : (it.part ? T('Partly correct.') : T('Not quite.'))) + '</b> ' +
        (it.right ? '' : esc(correctText(q, it.correct)) + '. ') + esc(it.fb);
    });
  }

  function check() {
    var btn = document.getElementById('qz-check'), msg = document.getElementById('qz-score');
    if (btn.getAttribute('aria-disabled')) return;
    btn.setAttribute('aria-disabled', 'true');  // not "disabled": that would throw the keyboard focus to the top of the page
    msg.textContent = T('Checking…');
    SK.db.rpc('submit_test', { p_module: M, p_lang: SK.lang, p_answers: collect() }).then(function (r) {
      if (r.error) throw r.error;
      var res = r.data;
      paint(res);
      msg.innerHTML = esc(T('Your score:')) + ' <b>' + res.score + ' / ' + res.max + '</b>' + (res.missing ? ' · ' + esc(res.missing > 1 ? T('{0} questions left unanswered', res.missing) : T('1 question left unanswered')) :
        '<span class="sr-only">. ' + esc(res.passed ? T('Test passed') : T('Test completed')) + '</span>');
      document.getElementById('qz-reset').hidden = false;
      done(res);
      msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }).catch(function (e) {
      msg.textContent = (e && (e.code === '28000' || e.code === 'PGRST301' || /JWT/i.test(e.message || ''))) ?
        T('Your session has expired. Please reload the page and log in again.') :
        T('The answers could not be checked. Please check your connection and try again.');
    }).then(function () { btn.removeAttribute('aria-disabled'); });
  }

  function done(res) {
    var d = document.getElementById('qz-done'); if (d) d.remove();
    if (res.missing) return;
    d = document.createElement('div'); d.id = 'qz-done'; d.className = 'qz-done';
    var score = res.score + ' / ' + res.max + ' (' + res.pct + '%)';
    d.innerHTML = '<div class="qz-done-h"><span class="pill">' + esc(res.passed ? T('Test passed') : T('Test completed')) + '</span>' +
      '<h3>' + esc(res.saved ? T('Your result is saved to your account') : T('Test completed')) + '</h3>' +
      '<p>' + esc(res.passed ? (res.saved ? T('Well done! You can download your certificate now or later from your account.') : T('Well done! Download your certificate now. It is not kept after you leave this page.')) : T('Score at least {0}% to get a certificate. You can take the test again at any time.', res.pass || SK.pass)) + '</p></div>' +
      '<div class="qz-done-a">' + (res.passed ? '<button type="button" class="btn btn-primary sk-cert" data-module="' + M + '" data-title="' + esc(TITLE) + '" data-score="' + esc(score) + '" data-code="' + esc(res.code) + '">' + esc(T('Download certificate')) + '</button>' : '') +
      (res.saved ? '<a class="btn btn-ghost" href="account.html">' + esc(T('My results')) + '</a>' : '') +
      '<p class="qz-code">' + esc(T('Score')) + ' ' + esc(score) + (res.attempt ? ' · ' + esc(T('attempt {0}', res.attempt)) : '') + (res.code ? ' · ' + esc(T('Completion code')) + ' <b>' + esc(res.code) + '</b>' : '') + '</p></div>';
    document.querySelector('.qz-bar').after(d);
  }

  function reset() {
    unmark();
    root.querySelectorAll('input').forEach(function (x) { x.checked = false; });
    root.querySelectorAll('select').forEach(function (x) { x.value = ''; });
    root.querySelectorAll('.is-right,.is-wrong').forEach(function (x) { x.classList.remove('is-right', 'is-wrong'); });
    root.querySelectorAll('.qz-q').forEach(function (x) { x.classList.remove('ok', 'bad'); });
    root.querySelectorAll('.qz-fb,.qz-ans').forEach(function (x) { x.hidden = true; });
    document.getElementById('qz-score').textContent = ''; document.getElementById('qz-reset').hidden = true;
    var d = document.getElementById('qz-done'); if (d) d.remove();
    window.scrollTo({ top: root.getBoundingClientRect().top + scrollY - 120, behavior: 'smooth' });
    var h = document.getElementById('qz-h0'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
})();
