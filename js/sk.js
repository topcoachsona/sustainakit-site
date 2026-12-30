/* SustainaKit – shared site code: Supabase connection, languages, header (language + account),
   usage tracking (downloads, videos, activities), translated module texts and the certificate. */
(function () {
  var C = window.SK_CONFIG || {};
  var HASH = location.hash;   // read before Supabase removes the login tokens from the address
  var LANGS = { en: 'English', sk: 'Slovenčina', es: 'Español', it: 'Italiano', el: 'Ελληνικά' };
  var SK = window.SK = window.SKT = { initialHash: HASH, langs: LANGS, img: 'img/', pass: 70, user: null, profile: null, staff: null, dict: {} };

  /* ---------- helpers ---------- */
  SK.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };
  /* Translate an interface text; {0}, {1} … are replaced with the arguments. */
  SK.t = function (s) {
    var a = arguments, r = (SK.dict[s] != null && SK.dict[s] !== '') ? SK.dict[s] : s;
    return String(r).replace(/\{(\d)\}/g, function (m, i) { return a[+i + 1] != null ? a[+i + 1] : m; });
  };
  SK.param = function (k) { return new URLSearchParams(location.search).get(k); };
  SK.configured = !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY && !/YOUR-/.test(C.SUPABASE_URL + C.SUPABASE_ANON_KEY));

  /* ---------- language ---------- */
  function pickLang() {
    var q = SK.param('lang'), s = null;
    try { s = localStorage.getItem('sk-lang'); } catch (e) {}
    // The browser language is not used while translations are under construction: visitors start in English.
    return [q, s, 'en'].filter(function (x) { return x && LANGS[x]; })[0];
  }
  SK.lang = pickLang();
  if (SK.param('lang') === SK.lang) { try { localStorage.setItem('sk-lang', SK.lang); } catch (e) {} }
  SK.setLang = function (l) {
    if (!LANGS[l]) return;
    try { localStorage.setItem('sk-lang', l); } catch (e) {}
    var u = new URL(location.href); u.searchParams.delete('lang'); location.href = u.toString();
  };
  var dictReady = SK.lang === 'en' ? Promise.resolve() :
    fetch('i18n/' + SK.lang + '.json').then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) { SK.dict = d || {}; }).catch(function () {});

  /* ---------- Supabase ---------- */
  var remember = true;
  try { remember = localStorage.getItem('sk-remember') !== '0'; } catch (e) {}
  var store = {
    getItem: function (k) { try { return (remember ? localStorage : sessionStorage).getItem(k); } catch (e) { return null; } },
    setItem: function (k, v) { try { (remember ? localStorage : sessionStorage).setItem(k, v); } catch (e) {} },
    removeItem: function (k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} }
  };
  SK.setRemember = function (on) {
    remember = !!on;
    try { localStorage.setItem('sk-remember', on ? '1' : '0'); } catch (e) {}
  };
  SK.db = SK.configured && window.supabase ? window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, {
    auth: { storage: store, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' }
  }) : null;

  var authReady = !SK.db ? Promise.resolve() : SK.db.auth.getSession().then(function (r) {
    var s = r.data && r.data.session;
    SK.session = s || null;
    SK.user = s ? s.user : null;
    if (!SK.user) return;
    return Promise.all([
      SK.db.from('profiles').select('*').eq('id', SK.user.id).maybeSingle().then(function (x) { SK.profile = x.data; }),
      SK.db.rpc('admin_me').then(function (x) { SK.staff = x.data || null; })
    ]);
  }).catch(function (e) { console.warn('SustainaKit: could not reach Supabase', e); });

  if (SK.db) SK.db.auth.onAuthStateChange(function (ev, s) {
    SK.session = s || null; SK.user = s ? s.user : null;
    if (ev === 'TOKEN_REFRESHED' || ev === 'INITIAL_SESSION') return;
    document.dispatchEvent(new CustomEvent('sk-auth', { detail: ev }));
  });

  SK.ready = Promise.all([dictReady, authReady]).then(function () { return SK; });

  /* ---------- usage tracking (no cookies; the visitor hash is made on the server and changes daily) ---------- */
  SK.track = function (event, activity, module) {
    if (!SK.configured) return;
    try {
      var tok = (SK.session && SK.session.access_token) || C.SUPABASE_ANON_KEY;
      fetch(C.SUPABASE_URL + '/rest/v1/rpc/track_event', {
        method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json', apikey: C.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + tok },
        body: JSON.stringify({ p_event: event, p_activity: String(activity || ''), p_module: +module || 0, p_lang: SK.lang, p_page: location.pathname.split('/').pop() || 'index.html' })
      }).catch(function () {});
    } catch (e) {}
  };
  /* One visit = arriving on the site from elsewhere (another site, a link, a bookmark). Moving between our pages, reloading
     and going back do not count. Nothing is stored in the browser. Preview copies, partners and robots are left out. */
  function visit() {
    var host = location.hostname, nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}, from = '';
    var page = location.pathname.split('/').pop() || 'index.html';
    try { from = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
    var bare = function (h) { return h.replace(/^www\./, ''); };
    if (/^(localhost|127\.0\.0\.1)$|\.vercel\.app$/.test(host) || SK.staff || /^(admin|account)\.html$/.test(page)) return;
    if (navigator.webdriver || /bot|crawl|spider|preview|lighthouse|headless/i.test(navigator.userAgent)) return;
    if (nav.type === 'reload' || nav.type === 'back_forward' || (from && bare(from) === bare(host))) return;
    SK.track('visit', page, 0);
  }
  SK.ready.then(visit);

  function moduleOf(el) {
    var m = el.closest && el.closest('[id^="module-"]');
    return m ? +m.id.replace('module-', '') || 0 : 0;
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/^(blob|data|mailto|javascript):/i.test(h)) return;
    if (/^docs\/|\.(pdf|png|zip|docx?|pptx?)(\?|$)/i.test(h) || a.hasAttribute('download')) {
      SK.track('download', h.split('/').pop().split('?')[0], moduleOf(a));
    }
  }, true);
  document.addEventListener('play', function (ev) {
    var v = ev.target;
    if (!v || v.tagName !== 'VIDEO') return;
    var s = v.currentSrc || (v.querySelector('source') || {}).src || '';
    SK.track('video_play', s.split('/').pop(), moduleOf(v));
  }, true);

  /* ---------- header: translated menu, language switch, account link ---------- */
  var NAV = { 'index.html': 'Home', 'about.html': 'About', 'partners.html': 'Partners', 'handbook.html': 'Handbook', 'toolkit.html': 'Toolkit', 'news.html': 'News', 'contact.html': 'Contact' };
  function header() {
    var menu = document.getElementById('menu');
    if (!menu || menu.querySelector('.sk-lang')) return;
    menu.querySelectorAll('a[href]').forEach(function (a) { var k = NAV[a.getAttribute('href')]; if (k) a.textContent = SK.t(k); });
    var contact = menu.querySelector('a.btn') ? menu.querySelector('a.btn').parentNode : null;
    var li = document.createElement('li');
    li.className = 'sk-acc-li';
    var here = location.pathname.split('/').pop();
    if (SK.user) {
      li.innerHTML = (SK.staff ? '<a href="admin.html" class="sk-admin' + (here === 'admin.html' ? ' active' : '') + '">' + SK.esc(SK.t('Admin')) + '</a>' : '') +
        '<a href="account.html" class="sk-acc' + (here === 'account.html' ? ' active' : '') + '"><span class="sk-ico" aria-hidden="true">●</span>' + SK.esc(SK.t('My account')) + '</a>';
    }
    var ll = document.createElement('li');
    ll.className = 'sk-lang-li';
    ll.innerHTML = '<label class="sk-lang"><span class="sr-only">' + SK.esc(SK.t('Language')) + '</span><select aria-label="' + SK.esc(SK.t('Language')) + '">' +
      Object.keys(LANGS).map(function (k) { return '<option value="' + k + '"' + (k === SK.lang ? ' selected' : '') + '>' + k.toUpperCase() + '</option>'; }).join('') + '</select></label>';
    ll.querySelector('select').addEventListener('change', function (e) { SK.setLang(e.target.value); });
    if (SK.user) menu.insertBefore(li, contact);   // visitors need no account; partners log in at admin.html
    menu.insertBefore(ll, contact);
  }
  SK.refreshHeader = function () {
    var m = document.getElementById('menu'); if (!m) return;
    m.querySelectorAll('.sk-acc-li,.sk-lang-li').forEach(function (x) { x.remove(); });
    header();
  };
  SK.ready.then(header);

  /* ---------- other languages: "Under construction" notice until the translations are published ---------- */
  var UC = {
    sk: ['Stránka sa pripravuje', 'Slovenská verzia stránky sa pripravuje. Medzitým je celý obsah dostupný v angličtine.', 'Pokračovať v angličtine'],
    es: ['En construcción', 'La versión en español está en preparación. Mientras tanto, todo el contenido está disponible en inglés.', 'Continuar en inglés'],
    it: ['In costruzione', 'La versione italiana è in preparazione. Nel frattempo tutti i contenuti sono disponibili in inglese.', 'Continua in inglese'],
    el: ['Υπό κατασκευή', 'Η ελληνική έκδοση ετοιμάζεται. Στο μεταξύ, όλο το περιεχόμενο είναι διαθέσιμο στα αγγλικά.', 'Συνέχεια στα αγγλικά']
  };
  function underConstruction() {
    var here = location.pathname.split('/').pop();
    if (SK.lang === 'en' || !UC[SK.lang] || here === 'admin.html' || here === 'account.html' || document.getElementById('sk-uc')) return;
    var c = UC[SK.lang], prev = document.activeElement;
    var st = document.createElement('style');
    st.textContent = '#sk-uc{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(20,40,34,.72)}' +
      '#sk-uc .uc-box{background:#fcf8ed;color:#26322d;max-width:440px;width:100%;border-radius:18px;padding:32px 28px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.3)}' +
      '#sk-uc .uc-ico{font-size:40px;line-height:1;margin-bottom:12px}#sk-uc h2{margin:0 0 10px;color:#185c4f;font-size:1.5rem}' +
      '#sk-uc p{margin:0 0 22px;line-height:1.55}#sk-uc .uc-sub{font-size:.85rem;color:#5d6b64;margin:-12px 0 20px}' +
      '#sk-uc button{font:inherit;font-weight:600;border:0;border-radius:999px;padding:12px 22px;background:#1d5c2e;color:#fff;cursor:pointer}' +
      '#sk-uc button:focus-visible{outline:3px solid #f99a00;outline-offset:3px}';
    document.head.appendChild(st);
    var d = document.createElement('div');
    d.id = 'sk-uc';
    d.innerHTML = '<div class="uc-box" role="dialog" aria-modal="true" aria-labelledby="sk-uc-h" aria-describedby="sk-uc-p" lang="' + SK.lang + '">' +
      '<div class="uc-ico" aria-hidden="true">🚧</div><h2 id="sk-uc-h">' + SK.esc(c[0]) + '</h2><p id="sk-uc-p">' + SK.esc(c[1]) + '</p>' +
      '<p class="uc-sub" lang="en">Under construction. The site is available in English.</p>' +
      '<button type="button">' + SK.esc(c[2]) + '</button></div>';
    document.body.appendChild(d);
    var b = d.querySelector('button');
    b.addEventListener('click', function () { SK.setLang('en'); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Tab') { e.preventDefault(); b.focus(); } if (e.key === 'Escape') SK.setLang('en'); });
    b.focus();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', underConstruction); else underConstruction();
  document.documentElement.lang = SK.lang;

  /* ---------- Toolkit page: module texts in the chosen language (edited by partners in admin.html) ---------- */
  function toolkitTexts() {
    var cards = document.querySelectorAll('article.mc[id^="module-"]');
    if (!cards.length || !SK.db || !document.getElementById('toolkit-download')) return;
    SK.db.from('modules').select('module,lang,html').in('lang', SK.lang === 'en' ? ['en'] : ['en', SK.lang]).not('html', 'is', null).then(function (r) {
      var rows = r.data || [], have = {}, missing = 0;
      rows.forEach(function (x) { if (x.lang === SK.lang || !have[x.module]) have[x.module] = x; });
      cards.forEach(function (c) {
        var m = +c.id.replace('module-', ''), row = have[m];
        if (row) { c.innerHTML = row.html; c.lang = row.lang; c.classList.add('in'); }
        if (SK.lang !== 'en' && (!row || row.lang !== SK.lang)) missing++;
      });
      if (missing) {
        var wrap = document.querySelector('.mc-wrap');
        if (wrap) wrap.insertAdjacentHTML('beforebegin', '<p class="skt-msg skt-msg-info sk-fallback" lang="' + SK.lang + '">' + SK.esc(SK.t('This part is not yet available in your language. It is shown in English.')) + '</p>');
      }
    });
  }

  /* ---------- Interactive activities: texts in the chosen language, then start the app ---------- */
  function interactive() {
    var app = document.getElementById('ix');
    if (!app) return;
    app.dataset.module = app.dataset.module || '1';
    app.dataset.test = app.dataset.test || 'test-module-' + app.dataset.module + '.html';
    app.dataset.handbook = app.dataset.handbook || 'handbook.html#module-' + app.dataset.module;
    var start = function (data, lang) {
      window.SK_IXD = data || {};
      document.getElementById('main').lang = lang || 'en';   // language of the content, for screen readers and read-aloud
      var files = app.dataset.module === '1' ? ['interactive.js'] : ['activities-data.js', 'activities.js'];
      files.forEach(function (f) { var s = document.createElement('script'); s.src = f; s.async = false; document.body.appendChild(s); });
    };
    if (!SK.db) return start({});
    SK.db.from('modules').select('lang,activities').eq('module', +app.dataset.module).in('lang', [SK.lang, 'en']).not('activities', 'is', null).then(function (r) {
      var rows = r.data || [], row = rows.filter(function (x) { return x.lang === SK.lang; })[0] || rows[0];
      if (SK.lang !== 'en' && (!row || row.lang !== SK.lang)) app.insertAdjacentHTML('beforebegin', '<p class="skt-msg skt-msg-info sk-fallback">' + SK.esc(SK.t('This part is not yet available in your language. It is shown in English.')) + '</p>');
      start(row ? row.activities : {}, row && row.lang);
    }, function () { start({}); });
  }

  SK.ready.then(function () { toolkitTexts(); interactive(); });

  /* ---------- certificate: a printable A4 page; the browser's "Save as PDF" creates the file ---------- */
  SK.certificate = function (o) {
    var name = (prompt(SK.t('Name to print on your certificate (it is not sent anywhere):'), '') || '').trim();
    var date = new Date(o.date || Date.now()).toLocaleDateString(SK.lang === 'en' ? 'en-GB' : SK.lang, { day: 'numeric', month: 'long', year: 'numeric' });
    var w = window.open('', '_blank');
    if (!w) { alert(SK.t('Please allow pop-ups to download the certificate.')); return; }
    var e = SK.esc, base = location.href.replace(/[^/]*([?#].*)?$/, '') + 'img/';
    w.document.write('<!doctype html><html lang="' + e(SK.lang) + '"><head><meta charset="utf-8"><title>SustainaKit certificate ' + e(o.code) + '</title>' +
      '<style>@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Inter,Arial,sans-serif;color:#1B2A1E;background:#FDF8EE}' +
      '.c{width:297mm;height:210mm;padding:16mm 20mm;position:relative;border:6mm solid #1B5E20;outline:1.2mm solid #F9A825;outline-offset:-9mm;display:flex;flex-direction:column;align-items:center;text-align:center;background:#FDF8EE}' +
      '.c img.l{width:34mm;margin-bottom:6mm}.k{letter-spacing:.3em;text-transform:uppercase;font-size:11pt;color:#EF6C00;font-weight:700}' +
      'h1{font-family:Fraunces,Georgia,serif;font-size:34pt;color:#1B5E20;margin:4mm 0 8mm}.n{font-family:Fraunces,Georgia,serif;font-size:26pt;border-bottom:1px solid #C9D3C2;min-width:150mm;padding-bottom:2mm;margin-bottom:6mm}' +
      'p{font-size:12.5pt;line-height:1.55;margin:0 0 3mm;max-width:210mm}.m{font-weight:700;color:#1B5E20}' +
      '.f{position:absolute;left:22mm;right:22mm;bottom:16mm;display:flex;justify-content:space-between;align-items:flex-end;font-size:9.5pt;text-align:left}' +
      '.eu{display:flex;gap:3mm;align-items:center}.eu small{display:block;color:#5B6B5F;max-width:120mm;font-size:7pt;line-height:1.3}' +
      '@media screen{body{display:grid;place-items:center;padding:20px}}</style></head><body><div class="c">' +
      '<img class="l" src="' + base + 'logo-full.png" alt="SustainaKit">' +
      '<div class="k">' + e(SK.t('Certificate of completion')) + '</div><h1>SustainaKit Toolkit</h1>' +
      '<div class="n">' + (e(name) || '&nbsp;') + '</div>' +
      '<p>' + e(SK.t('has successfully completed the self-assessment test of')) + '</p><p class="m">' + e(SK.t('Module {0}', o.module)) + ': ' + e(o.title) + '</p>' +
      '<p>' + e(SK.t('with a score of {0} on {1}.', o.score, date)) + '</p>' +
      '<div class="f"><div class="eu"><img src="' + base + 'eu-cofunded.png" alt="Co-funded by the European Union" style="height:13mm"><div><small>Erasmus+ project 2024-1-SK01-KA220-VET-000243313. Views and opinions expressed are those of the author(s) only and do not necessarily reflect those of the European Union or SAAIC.</small></div></div>' +
      '<div>' + e(SK.t('Completion code')) + '<br><b>' + e(o.code) + '</b><br>' + e(location.host) + '</div></div></div>' +
      '<script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script></body></html>');
    w.document.close();
  };
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.sk-cert');
    if (b) SK.certificate({ module: b.dataset.module, title: b.dataset.title, score: b.dataset.score, date: b.dataset.date, code: b.dataset.code });
  });

  /* Error text from Supabase → a sentence for people. */
  SK.errText = function (err) {
    var m = (err && (err.message || err.error_description || err.msg)) || '';
    if (/invalid login credentials/i.test(m)) return SK.t('The e-mail address or password is not correct.');
    if (/email not confirmed/i.test(m)) return SK.t('Please confirm your e-mail address first. We have sent you a link.');
    if (/already registered|already exists/i.test(m)) return SK.t('An account with this e-mail address already exists. Please log in.');
    if (/password.*(at least|short|characters)/i.test(m)) return SK.t('The password must have at least 8 characters.');
    if (/rate limit|too many/i.test(m)) return SK.t('Too many attempts. Please wait a few minutes and try again.');
    if (/failed to fetch|network/i.test(m)) return SK.t('No connection to the server. Please check your internet connection and try again.');
    return m || SK.t('Something went wrong. Please try again.');
  };
})();
