/* SustainaKit – partner area: statistics for reporting, CSV / PDF export, module text editor, staff list.
   Access is checked in the database (table staff); this page only shows what the database allows. */
(function () {
  var box = document.getElementById('admin');
  if (!box) return;
  var SK = window.SK, esc = SK.esc, me = null, last = null;
  var TARGET = { learner: 70, teacher: 70 };
  var VISITS = 2000;
  var EVT = { visit: 'Visits (first page)', download: 'Downloads', video_play: 'Video plays', activity_start: 'Activities opened', activity_complete: 'Activities completed', lesson_run: 'Lessons run (teacher mode)', test_start: 'Tests started', test_complete: 'Tests completed' };

  SK.ready.then(function () {
    if (!SK.db) { box.innerHTML = '<p class="skt-msg skt-msg-err">Fill in js/config.js first (see README).</p>'; return; }
    if (!SK.user) { box.innerHTML = '<div class="skt-gate"><h2>Partner area</h2><p>Please log in with your partner account.</p><a class="btn btn-primary" href="account.html?next=admin.html">Log in</a></div>'; return; }
    SK.db.rpc('admin_me').then(function (r) {
      me = r.data;
      if (!me) { box.innerHTML = '<p class="skt-msg skt-msg-info">Your account (' + esc(SK.user.email) + ') is not a partner account. A project manager can add you in the Staff section of this page.</p>'; return; }
      layout();
    });
  });

  function layout() {
    var today = new Date().toISOString().slice(0, 10);
    box.innerHTML =
      '<nav class="ad-tabs" role="tablist">' +
      '<button class="on" data-tab="stats">Statistics</button><button data-tab="content">Toolkit texts</button>' +
      (me.role === 'manager' ? '<button data-tab="staff">Staff</button>' : '') + '</nav>' +
      '<p class="ad-who">Logged in as <b>' + esc(SK.user.email) + '</b> · ' + (me.role === 'manager' ? 'project manager (all languages)' : 'language editor (' + esc((me.lang || '').toUpperCase()) + ')') + '</p>' +
      '<div id="tab-stats" class="ad-tab">' +
      '<form class="ad-filters" id="ad-f">' +
      '<label>From<input type="date" name="from" value="2025-09-01"></label><label>To<input type="date" name="to" value="' + today + '"></label>' +
      '<label>Language<select name="lang"><option value="">All</option>' + Object.keys(SK.langs).map(function (k) { return '<option value="' + k + '">' + k.toUpperCase() + '</option>'; }).join('') + '</select></label>' +
      '<label>Country<select name="country"><option value="">All</option>' + ['SK', 'ES', 'IT', 'GR', 'CY'].map(function (c) { return '<option>' + c + '</option>'; }).join('') + '<option value="XX">Other</option></select></label>' +
      '<label>Role<select name="role"><option value="">All</option><option value="learner">Learners</option><option value="teacher">Teachers</option></select></label>' +
      '<button class="btn btn-primary" type="submit">Update</button></form>' +
      '<div id="ad-stats"><p>…</p></div>' +
      '<div class="ad-export"><h3>Export</h3><p>CSV files open in Excel, LibreOffice or Google Sheets. “Print / PDF” saves this report as a PDF.</p>' +
      (me.role === 'manager' ? '<button class="btn btn-ghost" data-exp="participants">Participants (CSV)</button>' : '') +
      '<button class="btn btn-ghost" data-exp="results">Test results (CSV)</button><button class="btn btn-ghost" data-exp="events">Usage events (CSV)</button>' +
      '<button class="btn btn-primary" id="ad-print">Print / PDF</button></div></div>' +
      '<div id="tab-content" class="ad-tab" hidden></div>' +
      '<div id="tab-staff" class="ad-tab" hidden></div>';
    box.querySelector('.ad-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      box.querySelectorAll('.ad-tabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
      box.querySelectorAll('.ad-tab').forEach(function (s) { s.hidden = s.id !== 'tab-' + b.dataset.tab; });
      if (b.dataset.tab === 'content') content(); if (b.dataset.tab === 'staff') staff();
    });
    document.getElementById('ad-f').addEventListener('submit', function (e) { e.preventDefault(); stats(); });
    box.querySelectorAll('[data-exp]').forEach(function (b) { b.onclick = function () { exportCsv(b.dataset.exp); }; });
    document.getElementById('ad-print').onclick = function () { window.print(); };
    stats();
  }

  function filters() {
    var d = new FormData(document.getElementById('ad-f'));
    return { p_from: d.get('from') || null, p_to: d.get('to') || null, p_lang: d.get('lang') || null, p_country: d.get('country') || null, p_role: d.get('role') || null };
  }

  /* ---------- statistics ---------- */
  function tile(label, value, sub) { return '<div class="ad-tile"><span>' + esc(label) + '</span><b>' + esc(value) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>'; }
  function meter(label, n, target) {
    var p = Math.min(100, Math.round(n / target * 100));
    return '<div class="ad-meter"><div class="ad-meter-h"><span>' + esc(label) + '</span><b>' + n + ' / ' + target + '</b></div>' +
      '<div class="ad-bar" role="img" aria-label="' + esc(label + ': ' + n + ' of ' + target) + '"><i style="width:' + p + '%"></i></div><small>' + p + '% of the target</small></div>';
  }
  function stats() {
    var out = document.getElementById('ad-stats');
    out.innerHTML = '<p>…</p>';
    SK.db.rpc('admin_stats', filters()).then(function (r) {
      if (r.error) { out.innerHTML = '<p class="skt-msg skt-msg-err">' + esc(r.error.message) + '</p>'; return; }
      var s = last = r.data, p = s.participants;
      var evRows = s.events.filter(function (e) { return e.event !== 'test_complete'; });
      var sum = function (ev, k) { return s.events.filter(function (e) { return e.event === ev; }).reduce(function (a, e) { return a + e[k]; }, 0); };
      var html = '<h3>Website visits</h3><div class="ad-meters">' + meter('Visits', sum('visit', 'total'), VISITS) + '</div>' +
        '<p class="ad-note">A visit is counted when someone arrives on the site from elsewhere. Moving between pages and reloading do not count. Counting has no data from before it was switched on.</p>' +
        '<h3>Participants</h3><div class="ad-tiles">' +
        tile('Registered', p.total, p.confirmed + ' confirmed e-mail') + tile('Learners', p.learners, p.active_learners + ' took a test') + tile('Teachers', p.teachers, p.active_teachers + ' took a test') +
        tile('Downloads', sum('download', 'total'), sum('download', 'anonymous') + ' anonymous · ' + sum('download', 'logged_in') + ' logged in') +
        tile('Tests completed', sum('test_complete', 'total'), 'all modules, all attempts') + '</div>' +
        '<div class="ad-meters">' + meter('Learners registered', p.learners, TARGET.learner) + meter('Teachers registered', p.teachers, TARGET.teacher) + '</div>' +
        '<div class="ad-cols"><div><h4>By country</h4>' + kv(p.by_country, 'Country') + '</div><div><h4>By language</h4>' + kv(p.by_lang, 'Language') + '</div></div>' +
        '<h3>Self-assessment tests</h3><div class="sk-scroll"><table class="skt-table"><thead><tr><th>Module</th><th>Started</th><th>Attempts</th><th>Without an account</th><th>Passed (≥ pass mark)</th><th>Average score</th></tr></thead><tbody>' +
        s.tests.map(function (t) { return '<tr><td>Module ' + t.module + '</td><td>' + t.starts + '</td><td>' + t.attempts + '</td><td>' + t.anonymous + '</td><td>' + t.passed + '</td><td>' + (t.avg_pct == null ? '–' : t.avg_pct + '%') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<h3>Downloads, videos and activities</h3>' + (evRows.length ? '<div class="sk-scroll"><table class="skt-table"><thead><tr><th>What</th><th>Item</th><th>Module</th><th>Total</th><th>Anonymous</th><th>Logged in</th><th>Unique visitors</th></tr></thead><tbody>' +
        evRows.map(function (e) { return '<tr><td>' + esc(EVT[e.event] || e.event) + '</td><td>' + esc(e.activity) + '</td><td>' + (e.module || '–') + '</td><td>' + e.total + '</td><td>' + e.anonymous + '</td><td>' + e.logged_in + '</td><td>' + e.visitors + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p>No usage recorded in this period.</p>') +
        '<h3>By day</h3>' + (s.daily.length ? '<div class="sk-scroll"><table class="skt-table"><thead><tr><th>Day</th><th>Visits</th><th>Downloads</th><th>Activity events</th><th>Tests completed</th><th>Unique visitors</th></tr></thead><tbody>' +
        s.daily.slice().reverse().map(function (d) { return '<tr><td>' + esc(d.day) + '</td><td>' + (d.visits || 0) + '</td><td>' + d.downloads + '</td><td>' + d.activities + '</td><td>' + d.tests + '</td><td>' + d.visitors + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p>–</p>') +
        '<p class="ad-note">Downloads, videos and activities are counted once per visitor, item and 30 minutes. Visitors are counted with a daily anonymous code (no cookies, no IP addresses stored), so “unique visitors” is per day.</p>';
      out.innerHTML = html;
    });
  }
  function kv(o, h) {
    var k = Object.keys(o || {}).sort(function (a, b) { return o[b] - o[a]; });
    if (!k.length) return '<p>–</p>';
    return '<table class="skt-table"><thead><tr><th>' + h + '</th><th>Participants</th></tr></thead><tbody>' + k.map(function (x) { return '<tr><td>' + esc(x.toUpperCase()) + '</td><td>' + o[x] + '</td></tr>'; }).join('') + '</tbody></table>';
  }

  function exportCsv(kind) {
    var f = filters();
    SK.db.rpc('admin_export', { p_kind: kind, p_from: f.p_from, p_to: f.p_to }).then(function (r) {
      if (r.error) { alert(r.error.message); return; }
      var rows = r.data || [];
      if (!rows.length) { alert('No data in this period.'); return; }
      var cols = Object.keys(rows[0]);
      var cell = function (v) { v = v == null ? '' : String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
      var csv = '\ufeff' + [cols.join(',')].concat(rows.map(function (o) { return cols.map(function (c) { return cell(o[c]); }).join(','); })).join('\r\n');
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      a.download = 'sustainakit-' + kind + '-' + new Date().toISOString().slice(0, 10) + '.csv';
      document.body.appendChild(a); a.click(); a.remove();
    });
  }

  /* ---------- Toolkit texts per language ---------- */
  function content() {
    var el = document.getElementById('tab-content');
    if (el.dataset.ready) return;
    el.dataset.ready = '1';
    var langs = me.role === 'manager' ? Object.keys(SK.langs) : [me.lang];
    el.innerHTML = '<p>Each module can be translated: the module card on the Toolkit page (HTML), the self-assessment test (JSON) and, for Module 1, the interactive activity texts (JSON). Anything left empty is shown in English. ' +
      'Use “Start from English” to copy the English version and translate it.</p><div id="ad-overview"></div>' +
      '<form class="ad-edit" id="ad-e"><div class="ad-filters"><label>Module<select name="module">' + [1, 2, 3, 4].map(function (m) { return '<option>' + m + '</option>'; }).join('') + '</select></label>' +
      '<label>Language<select name="lang">' + langs.map(function (k) { return '<option value="' + k + '">' + esc(SK.langs[k]) + '</option>'; }).join('') + '</select></label>' +
      '<button type="button" class="btn btn-ghost" id="ad-load">Open</button></div><div id="ad-fields"></div></form>';
    overview();
    document.getElementById('ad-load').onclick = load;
    load();
  }
  function overview() {
    SK.db.rpc('admin_modules').then(function (r) {
      var rows = r.data || [], by = {};
      rows.forEach(function (x) { by[x.module + x.lang] = x; });
      var yes = function (v) { return v ? '✓' : '–'; };
      document.getElementById('ad-overview').innerHTML = '<div class="sk-scroll"><table class="skt-table ad-ov"><thead><tr><th>Module</th>' + Object.keys(SK.langs).map(function (k) { return '<th>' + k.toUpperCase() + '</th>'; }).join('') + '</tr></thead><tbody>' +
        [1, 2, 3, 4].map(function (m) {
          return '<tr><td>Module ' + m + '</td>' + Object.keys(SK.langs).map(function (k) {
            var x = by[m + k];
            return '<td title="card / test / activities">' + (x ? yes(x.has_html || k === 'en') + ' ' + yes(x.has_quiz) + (m === 1 ? ' ' + yes(x.has_activities || k === 'en') : '') : (k === 'en' ? '✓ – ' + (m === 1 ? '✓' : '') : '– –' + (m === 1 ? ' –' : ''))) + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table></div><p class="ad-note">✓ = translated: module card · test' + ' · activities (Module 1). English card and activities are built into the website.</p>';
    });
  }
  function staticCard(m) {
    return fetch('toolkit.html').then(function (r) { return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html'), a = d.getElementById('module-' + m);
      return a ? a.innerHTML.trim() : '';
    });
  }
  function load() {
    var f = new FormData(document.getElementById('ad-e')), m = +f.get('module'), lang = f.get('lang');
    var out = document.getElementById('ad-fields');
    out.innerHTML = '<p>…</p>';
    SK.db.rpc('admin_get_module', { p_module: m, p_lang: lang }).then(function (r) {
      if (r.error) { out.innerHTML = '<p class="skt-msg skt-msg-err">' + esc(r.error.message) + '</p>'; return; }
      var x = r.data || {};
      var j = function (v) { return v ? JSON.stringify(v, null, 2) : ''; };
      out.innerHTML =
        '<label>Title<input type="text" name="title" value="' + esc(x.title || '') + '"></label>' +
        '<label>Module card on the Toolkit page (HTML)<textarea name="html" rows="12" spellcheck="false">' + esc(x.html || '') + '</textarea></label>' +
        '<div class="ad-row"><button type="button" class="btn btn-ghost" data-en="html">Start from English</button><button type="button" class="btn btn-ghost" id="ad-prev">Preview</button></div><div id="ad-preview" class="mc-wrap" hidden></div>' +
        '<label>Self-assessment test (JSON: title, intro, about, questions – keep the "a" answer keys)<textarea name="quiz" rows="14" spellcheck="false">' + esc(j(x.quiz)) + '</textarea></label>' +
        '<div class="ad-row"><button type="button" class="btn btn-ghost" data-en="quiz">Start from English</button></div>' +
        (m === 1 ? '<label>Interactive activity texts (JSON)<textarea name="activities" rows="12" spellcheck="false">' + esc(j(x.activities)) + '</textarea></label><div class="ad-row"><button type="button" class="btn btn-ghost" data-en="activities">Start from English</button></div>' : '') +
        '<div class="ad-row"><button type="submit" class="btn btn-primary">Save ' + esc(SK.langs[lang]) + ' · Module ' + m + '</button><span id="ad-saved" aria-live="polite"></span></div>' +
        (x.updated_at ? '<p class="ad-note">Last saved ' + esc(new Date(x.updated_at).toLocaleString('en-GB')) + '</p>' : '');
      out.querySelectorAll('[data-en]').forEach(function (b) {
        b.onclick = function () {
          var k = b.dataset.en, ta = out.querySelector('[name="' + k + '"]');
          if (ta.value.trim() && !confirm('Replace the text in this box with the English version?')) return;
          var p = k === 'html' ? SK.db.rpc('admin_get_module', { p_module: m, p_lang: 'en' }).then(function (e) { return (e.data && e.data.html) || staticCard(m); }) :
            k === 'quiz' ? SK.db.rpc('admin_get_module', { p_module: m, p_lang: 'en' }).then(function (e) { return j(e.data && e.data.quiz); }) :
            SK.db.rpc('admin_get_module', { p_module: m, p_lang: 'en' }).then(function (e) { return (e.data && e.data.activities) ? j(e.data.activities) : fetch('data/activities-1-en.json').then(function (r) { return r.text(); }); });
          p.then(function (v) { ta.value = v || ''; });
        };
      });
      document.getElementById('ad-prev').onclick = function () {
        var pv = document.getElementById('ad-preview');
        pv.hidden = false; pv.innerHTML = '<article class="mc in">' + out.querySelector('[name="html"]').value + '</article>';
      };
    });
    document.getElementById('ad-e').onsubmit = function (e) {
      e.preventDefault();
      var d = new FormData(e.target), saved = document.getElementById('ad-saved'), parsed = {};
      try {
        ['quiz', 'activities'].forEach(function (k) { var v = String(d.get(k) || '').trim(); parsed[k] = v ? JSON.parse(v) : null; });
      } catch (er) { saved.innerHTML = '<span class="ad-err">The JSON is not valid: ' + esc(er.message) + '</span>'; return; }
      if (parsed.quiz && !Array.isArray(parsed.quiz.questions)) { saved.innerHTML = '<span class="ad-err">The test JSON needs a "questions" list.</span>'; return; }
      SK.db.rpc('admin_save_module', { p_module: +d.get('module'), p_lang: d.get('lang'), p_title: d.get('title') || '', p_html: d.get('html') || '', p_quiz: parsed.quiz, p_activities: parsed.activities }).then(function (r) {
        saved.innerHTML = r.error ? '<span class="ad-err">' + esc(r.error.message) + '</span>' : '✓ Saved – visible on the site now.';
        if (!r.error) overview();
      });
    };
  }

  /* ---------- staff (managers) ---------- */
  function staff() {
    var el = document.getElementById('tab-staff');
    el.innerHTML = '<p>There is no public registration. First invite the partner in Supabase (Authentication → Users → Add user → Send invitation), then give their e-mail a role here.</p><div id="ad-st">…</div>' +
      '<form class="ad-filters" id="ad-sf"><label>E-mail<input type="email" name="email" required></label><label>Role<select name="role"><option value="editor">Language editor</option><option value="manager">Project manager</option><option value="">Remove access</option></select></label>' +
      '<label>Language (editors)<select name="lang"><option value="">–</option>' + Object.keys(SK.langs).map(function (k) { return '<option value="' + k + '">' + k.toUpperCase() + '</option>'; }).join('') + '</select></label>' +
      '<button class="btn btn-primary" type="submit">Save</button><span id="ad-sm"></span></form>';
    var list = function () {
      SK.db.rpc('admin_staff').then(function (r) {
        document.getElementById('ad-st').innerHTML = r.error ? esc(r.error.message) : '<table class="skt-table"><thead><tr><th>E-mail</th><th>Role</th><th>Language</th></tr></thead><tbody>' +
          r.data.map(function (s) { return '<tr><td>' + esc(s.email) + '</td><td>' + esc(s.role) + '</td><td>' + esc((s.lang || 'all').toUpperCase()) + '</td></tr>'; }).join('') + '</tbody></table>';
      });
    };
    list();
    document.getElementById('ad-sf').onsubmit = function (e) {
      e.preventDefault();
      var d = new FormData(e.target);
      SK.db.rpc('admin_set_staff', { p_email: d.get('email'), p_role: d.get('role'), p_lang: d.get('lang') }).then(function (r) {
        document.getElementById('ad-sm').textContent = r.error ? r.error.message : '✓ Saved';
        if (!r.error) { e.target.reset(); list(); }
      });
    };
  }
})();
