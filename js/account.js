/* SustainaKit – account page: log in, register (with e-mail confirmation), reset password,
   my modules and results, certificates, profile, password change and account deletion. */
(function () {
  var box = document.getElementById('account');
  if (!box) return;
  var SK = window.SK, T = SK.t, esc = SK.esc;
  var COUNTRIES = [['SK', 'Slovakia'], ['ES', 'Spain'], ['IT', 'Italy'], ['GR', 'Greece'], ['CY', 'Cyprus'], ['AT', 'Austria'], ['BE', 'Belgium'], ['BG', 'Bulgaria'], ['HR', 'Croatia'], ['CZ', 'Czechia'], ['DK', 'Denmark'], ['EE', 'Estonia'], ['FI', 'Finland'], ['FR', 'France'], ['DE', 'Germany'], ['HU', 'Hungary'], ['IE', 'Ireland'], ['LV', 'Latvia'], ['LT', 'Lithuania'], ['LU', 'Luxembourg'], ['MT', 'Malta'], ['NL', 'Netherlands'], ['PL', 'Poland'], ['PT', 'Portugal'], ['RO', 'Romania'], ['SI', 'Slovenia'], ['SE', 'Sweden'], ['XX', 'Other country']];
  var MODULES = { 1: 'The Importance of Sustainability in Culinary VET Centres', 2: 'Responsible Consumption', 3: 'Food Waste and Use of KM0 Products', 4: 'Implementation of Less-Consuming Culinary Techniques' };
  var PRIVACY = 'https://trite-split-e4b.notion.site/Privacy-Policy-SustainaKit-2b69cffa2cd58091a92af22b4c854daf';
  var next = (SK.param('next') || '').replace(/[^a-z0-9\-.#]/gi, '');      // only a page of this site
  var here = location.pathname.split('/').pop() || 'account.html';
  var base = location.origin + location.pathname.replace(/[^/]*$/, '');
  var flash = null, recovering = /type=recovery/.test(SK.initialHash);

  function msg(text, kind) { return text ? '<p class="skt-msg skt-msg-' + (kind || 'info') + '" role="status">' + esc(text) + '</p>' : ''; }
  function heroTitle(t, p) {
    var h = document.querySelector('.page-hero h1'), q = document.querySelector('.page-hero p'), e = document.querySelector('.page-hero .eyebrow');
    if (h) h.textContent = t; if (q) q.textContent = p || ''; if (e) e.textContent = T('SustainaKit Toolkit');
    document.title = t + ' – SustainaKit';
  }
  function countryOpts(sel) {
    return '<option value="">' + esc(T('Choose…')) + '</option>' + COUNTRIES.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === sel ? ' selected' : '') + '>' + esc(T(c[1])) + '</option>'; }).join('');
  }
  function langOpts(sel) { return Object.keys(SK.langs).map(function (k) { return '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + esc(SK.langs[k]) + '</option>'; }).join(''); }
  function busy(form, on) { form.querySelectorAll('button,input,select').forEach(function (x) { x.disabled = on; }); }
  function nextLink() { return next ? '<p><a class="btn btn-primary" href="' + esc(next) + '">' + esc(T('Continue to the test')) + ' →</a></p>' : ''; }

  SK.ready.then(function () {
    if (!SK.db) { box.innerHTML = msg('The site is not connected to its database yet. Fill in js/config.js (see README).', 'err'); return; }
    if (/error_description=/.test(SK.initialHash)) {
      var p = new URLSearchParams(SK.initialHash.slice(1));
      flash = [p.get('error_code') === 'otp_expired' ? T('This confirmation link is not valid or has already been used. Log in and request a new one.') : p.get('error_description'), 'err'];
      history.replaceState(null, '', location.pathname + location.search);
    } else if (SK.user && /type=signup|type=email/.test(SK.initialHash)) {
      flash = [T('Your e-mail address is confirmed. You can now take the tests.'), 'ok'];
    }
    route();
  });
  document.addEventListener('sk-auth', function (e) {
    if (e.detail === 'PASSWORD_RECOVERY') { recovering = true; return route(); }
    if (e.detail === 'SIGNED_OUT') { SK.profile = null; SK.staff = null; SK.refreshHeader(); route(); }
  });

  function route() {
    if (recovering && SK.user) return newPassword();
    if (!SK.user) {
      var v = SK.param('view');
      return v === 'register' ? register() : v === 'reset' ? reset() : login();
    }
    dashboard();
  }
  function go(view) {
    var u = new URL(location.href); if (view) u.searchParams.set('view', view); else u.searchParams.delete('view');
    history.pushState(null, '', u); route();
  }
  addEventListener('popstate', route);
  box.addEventListener('click', function (e) { var a = e.target.closest('[data-view]'); if (a) { e.preventDefault(); flash = null; go(a.dataset.view); } });

  /* ---------- log in ---------- */
  function login() {
    heroTitle(T('Log in'), T('You need an account only for the self-assessment tests. Your results from all four modules are saved to it, even if you take the tests on different days or devices.'));
    box.innerHTML = '<div class="skt-form-wrap">' + (flash ? msg(flash[0], flash[1]) : '') +
      '<form class="skt-form" id="f-login" novalidate>' +
      '<label>' + esc(T('E-mail')) + '<input type="email" name="email" autocomplete="email" required></label>' +
      '<label>' + esc(T('Password')) + '<input type="password" name="password" autocomplete="current-password" required></label>' +
      '<label class="skt-chk"><input type="checkbox" name="remember" checked> ' + esc(T('Keep me logged in')) + '</label>' +
      '<button class="btn btn-primary" type="submit">' + esc(T('Log in')) + '</button><div class="f-out"></div></form>' +
      '<p><a href="#" data-view="reset">' + esc(T('Forgot your password?')) + '</a></p>' +
      '<p>' + esc(T('No account yet?')) + ' <a href="#" data-view="register">' + esc(T('Create a free account')) + '</a></p></div>';
    flash = null;
    var f = document.getElementById('f-login');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(f), out = f.querySelector('.f-out');
      SK.setRemember(!!d.get('remember'));
      busy(f, true);
      SK.db.auth.signInWithPassword({ email: String(d.get('email')).trim(), password: String(d.get('password')) }).then(function (r) {
        if (r.error) throw r.error;
        return Promise.all([
          SK.db.from('profiles').select('*').eq('id', r.data.user.id).maybeSingle().then(function (x) { SK.profile = x.data; }),
          SK.db.rpc('admin_me').then(function (x) { SK.staff = x.data || null; })
        ]).then(function () {
          SK.user = r.data.user; SK.session = r.data.session; SK.refreshHeader();
          if (next) { location.href = next; return; }
          route();
        });
      }).catch(function (err) {
        out.innerHTML = msg(SK.errText(err), 'err');
        if (/not confirmed/i.test(err.message || '')) out.innerHTML += '<p><button type="button" class="btn btn-ghost" id="resend">' + esc(T('Send the e-mail again')) + '</button></p>';
        var rs = document.getElementById('resend');
        if (rs) rs.onclick = function () { resend(String(d.get('email')).trim(), out); };
      }).then(function () { busy(f, false); });
    });
  }
  function resend(email, out) {
    SK.db.auth.resend({ type: 'signup', email: email, options: { emailRedirectTo: base + here + (next ? '?next=' + encodeURIComponent(next) : '') } }).then(function (r) {
      out.innerHTML = r.error ? msg(SK.errText(r.error), 'err') : msg(T('We have sent you a new confirmation e-mail.'), 'ok');
    });
  }

  /* ---------- register ---------- */
  function register() {
    heroTitle(T('Create a free account'), T('You need an account only for the self-assessment tests. Your results from all four modules are saved to it, even if you take the tests on different days or devices.'));
    box.innerHTML = '<div class="skt-form-wrap"><form class="skt-form" id="f-reg" novalidate>' +
      '<label>' + esc(T('E-mail')) + '<input type="email" name="email" autocomplete="email" required></label>' +
      '<label>' + esc(T('Password')) + ' <small>' + esc(T('at least 8 characters')) + '</small><input type="password" name="password" autocomplete="new-password" minlength="8" required></label>' +
      '<fieldset class="skt-roles"><legend>' + esc(T('I am')) + '</legend>' +
      '<label class="skt-chk"><input type="radio" name="role" value="learner"> ' + esc(T('Student / learner')) + '</label>' +
      '<label class="skt-chk"><input type="radio" name="role" value="teacher"> ' + esc(T('Teacher / trainer')) + '</label></fieldset>' +
      '<label>' + esc(T('Country')) + '<select name="country" required>' + countryOpts('') + '</select></label>' +
      '<label>' + esc(T('School or organisation')) + ' <small>' + esc(T('optional')) + '</small><input type="text" name="school" maxlength="200" autocomplete="organization"></label>' +
      '<label class="skt-chk"><input type="checkbox" name="consent" required> <span>' + esc(T('I agree that my e-mail, role, country, school and test results are stored for the SustainaKit project reporting.')) + ' <a href="' + PRIVACY + '" target="_blank" rel="noopener">' + esc(T('Privacy policy')) + '</a></span></label>' +
      '<button class="btn btn-primary" type="submit">' + esc(T('Create account')) + '</button><div class="f-out"></div></form>' +
      '<p>' + esc(T('Already registered?')) + ' <a href="#" data-view="">' + esc(T('Log in')) + '</a></p></div>';
    var f = document.getElementById('f-reg');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(f), out = f.querySelector('.f-out'), email = String(d.get('email') || '').trim(), pw = String(d.get('password') || '');
      var err = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? T('Please enter a valid e-mail address.') :
        pw.length < 8 ? T('The password must have at least 8 characters.') :
        (!d.get('role') || !d.get('country')) ? T('Please choose your role and country.') :
        !d.get('consent') ? T('Please agree to the privacy policy.') : '';
      if (err) { out.innerHTML = msg(err, 'err'); return; }
      busy(f, true);
      SK.db.auth.signUp({ email: email, password: pw, options: {
        emailRedirectTo: base + here + (next ? '?next=' + encodeURIComponent(next) : ''),
        data: { role: d.get('role'), country: d.get('country'), school: String(d.get('school') || '').trim(), lang: SK.lang, consent: true }
      } }).then(function (r) {
        if (r.error) throw r.error;
        if (r.data.session) { SK.user = r.data.user; SK.session = r.data.session; SK.refreshHeader(); flash = [T('Your account has been created. You can now take the tests.'), 'ok']; return route(); }
        if (r.data.user && r.data.user.identities && r.data.user.identities.length === 0) throw new Error('already registered');
        box.innerHTML = '<div class="skt-form-wrap">' + msg(T('Your account has been created. We have sent you an e-mail – please open the link in it to confirm your address.'), 'ok') +
          '<h2>' + esc(T('Please confirm your e-mail address')) + '</h2><p>' + esc(T('We have sent you an e-mail with a confirmation link. Open it, then come back to this page.')) + '</p>' +
          '<p><button type="button" class="btn btn-ghost" id="resend">' + esc(T('Send the e-mail again')) + '</button></p><div class="f-out"></div></div>';
        document.getElementById('resend').onclick = function () { resend(email, box.querySelector('.f-out')); };
      }).catch(function (er) { out.innerHTML = msg(SK.errText(er), 'err'); busy(f, false); });
    });
  }

  /* ---------- forgotten password ---------- */
  function reset() {
    heroTitle(T('Forgot your password?'), T('Enter your e-mail address and we will send you a link to choose a new password.'));
    box.innerHTML = '<div class="skt-form-wrap"><form class="skt-form" id="f-reset" novalidate>' +
      '<label>' + esc(T('E-mail')) + '<input type="email" name="email" autocomplete="email" required></label>' +
      '<button class="btn btn-primary" type="submit">' + esc(T('Send the link')) + '</button><div class="f-out"></div></form>' +
      '<p><a href="#" data-view="">← ' + esc(T('Log in')) + '</a></p></div>';
    var f = document.getElementById('f-reset');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = String(new FormData(f).get('email') || '').trim(), out = f.querySelector('.f-out');
      busy(f, true);
      SK.db.auth.resetPasswordForEmail(email, { redirectTo: base + here }).then(function (r) {
        out.innerHTML = r.error ? msg(SK.errText(r.error), 'err') : msg(T('If an account exists for this address, we have sent it a link to choose a new password.'), 'ok');
        busy(f, false);
      });
    });
  }
  function newPassword() {
    heroTitle(T('Choose a new password'), '');
    box.innerHTML = '<div class="skt-form-wrap"><form class="skt-form" id="f-np" novalidate>' +
      '<label>' + esc(T('New password')) + ' <small>' + esc(T('at least 8 characters')) + '</small><input type="password" name="password" autocomplete="new-password" minlength="8" required></label>' +
      '<button class="btn btn-primary" type="submit">' + esc(T('Save')) + '</button><div class="f-out"></div></form></div>';
    var f = document.getElementById('f-np');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var pw = String(new FormData(f).get('password') || ''), out = f.querySelector('.f-out');
      if (pw.length < 8) { out.innerHTML = msg(T('The password must have at least 8 characters.'), 'err'); return; }
      SK.db.auth.updateUser({ password: pw }).then(function (r) {
        if (r.error) { out.innerHTML = msg(SK.errText(r.error), 'err'); return; }
        recovering = false; history.replaceState(null, '', location.pathname);
        flash = [T('Your new password is saved.'), 'ok']; route();
      });
    });
  }

  /* ---------- logged in: my modules, attempts, profile ---------- */
  function dashboard() {
    heroTitle(T('My account'), SK.user.email);
    box.innerHTML = '<p class="qz-loading">…</p>';
    Promise.all([
      SK.db.rpc('my_results'),
      SK.profile ? { data: SK.profile } : SK.db.from('profiles').select('*').eq('id', SK.user.id).maybeSingle()
    ]).then(function (rs) {
      var res = rs[0].data || [], prof = SK.profile = rs[1].data || { role: 'learner', country: '', school: '', lang: SK.lang };
      var best = {};
      res.forEach(function (r) { if (!best[r.module] || r.pct > best[r.module].pct || (r.pct === best[r.module].pct && r.passed)) best[r.module] = r; });
      var mods = [1, 2, 3, 4].map(function (m) {
        var b = best[m], st = b ? (b.passed ? T('Passed') : T('Completed')) : T('Not started');
        return '<div class="skt-mod' + (b && b.passed ? ' is-passed' : '') + '"><small>' + esc(T('Module {0}', m)) + '</small><b>' + esc(MODULES[m]) + '</b>' +
          '<span class="pill">' + esc(st) + (b ? ' · ' + esc(T('best score')) + ' ' + b.pct + '%' : '') + '</span>' +
          (b && b.passed ? '<button type="button" class="btn btn-ghost sk-cert" data-module="' + m + '" data-title="' + esc(MODULES[m]) + '" data-score="' + esc(b.score + ' / ' + b.max + ' (' + b.pct + '%)') + '" data-date="' + esc(b.created_at) + '" data-code="' + esc(b.code) + '">' + esc(T('Download certificate')) + '</button>' : '') +
          '<a href="test-module-' + m + '.html">' + esc(b ? T('Take the test again') : T('Take the test')) + ' →</a></div>';
      }).join('');
      var rows = res.map(function (r) {
        return '<tr><td>' + esc(new Date(r.created_at).toLocaleString(SK.lang === 'en' ? 'en-GB' : SK.lang, { dateStyle: 'medium', timeStyle: 'short' })) + '</td><td>' + r.module + '</td><td>' + esc(r.score + ' / ' + r.max) + ' (' + r.pct + '%)</td><td>' + esc(r.passed ? T('Passed') : T('Completed')) + '</td></tr>';
      }).join('');
      box.innerHTML = '<div class="skt-account">' + (flash ? msg(flash[0], flash[1]) : '') + nextLink() +
        '<h2>' + esc(T('My modules')) + '</h2><div class="skt-mods">' + mods + '</div>' +
        (rows ? '<h2>' + esc(T('All my attempts')) + '</h2><div class="sk-scroll"><table class="skt-table"><thead><tr><th>' + esc(T('Date')) + '</th><th>' + esc(T('Module')) + '</th><th>' + esc(T('Score')) + '</th><th>' + esc(T('Result')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '') +
        '<h2>' + esc(T('My profile')) + '</h2><div class="skt-form-wrap"><form class="skt-form" id="f-prof">' +
        '<label>' + esc(T('E-mail')) + '<input type="email" value="' + esc(SK.user.email) + '" disabled></label>' +
        '<fieldset class="skt-roles"><legend>' + esc(T('I am')) + '</legend>' +
        '<label class="skt-chk"><input type="radio" name="role" value="learner"' + (prof.role === 'learner' ? ' checked' : '') + '> ' + esc(T('Student / learner')) + '</label>' +
        '<label class="skt-chk"><input type="radio" name="role" value="teacher"' + (prof.role === 'teacher' ? ' checked' : '') + '> ' + esc(T('Teacher / trainer')) + '</label></fieldset>' +
        '<label>' + esc(T('Country')) + '<select name="country">' + countryOpts(prof.country) + '</select></label>' +
        '<label>' + esc(T('School or organisation')) + ' <small>' + esc(T('optional')) + '</small><input type="text" name="school" maxlength="200" value="' + esc(prof.school) + '"></label>' +
        '<label>' + esc(T('Language')) + '<select name="lang">' + langOpts(prof.lang) + '</select></label>' +
        '<button class="btn btn-primary" type="submit">' + esc(T('Save')) + '</button><div class="f-out"></div></form>' +
        '<form class="skt-form" id="f-pw"><label>' + esc(T('Change my password')) + ' <small>' + esc(T('at least 8 characters')) + '</small><input type="password" name="password" autocomplete="new-password" minlength="8"></label>' +
        '<button class="btn btn-ghost" type="submit">' + esc(T('Save')) + '</button><div class="f-out"></div></form>' +
        '<p><button type="button" class="btn btn-ghost" id="logout">' + esc(T('Log out')) + '</button></p>' +
        '<details class="skt-del"><summary>' + esc(T('Delete my account')) + '</summary><form id="f-del">' +
        '<label class="skt-chk"><input type="checkbox" name="sure"> ' + esc(T('Yes, delete my account and all my test results. This cannot be undone.')) + '</label>' +
        '<button class="btn btn-ghost" type="submit">' + esc(T('Delete my account')) + '</button><div class="f-out"></div></form></details></div></div>';
      flash = null;
      bindDashboard();
    });
  }

  function bindDashboard() {
    var fp = document.getElementById('f-prof');
    fp.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(fp), out = fp.querySelector('.f-out'), lang = String(d.get('lang'));
      var row = { role: d.get('role') || 'learner', country: d.get('country') || '', school: String(d.get('school') || '').trim(), lang: lang };
      busy(fp, true);
      SK.db.from('profiles').update(row).eq('id', SK.user.id).then(function (r) {
        busy(fp, false);
        if (r.error) { out.innerHTML = msg(SK.errText(r.error), 'err'); return; }
        Object.assign(SK.profile, row);
        if (lang !== SK.lang) return SK.setLang(lang);
        out.innerHTML = msg(T('Your profile has been saved.'), 'ok');
      });
    });
    var fw = document.getElementById('f-pw');
    fw.addEventListener('submit', function (e) {
      e.preventDefault();
      var pw = String(new FormData(fw).get('password') || ''), out = fw.querySelector('.f-out');
      if (pw.length < 8) { out.innerHTML = msg(T('The password must have at least 8 characters.'), 'err'); return; }
      SK.db.auth.updateUser({ password: pw }).then(function (r) { out.innerHTML = r.error ? msg(SK.errText(r.error), 'err') : msg(T('Your new password is saved.'), 'ok'); fw.reset(); });
    });
    document.getElementById('logout').onclick = function () { SK.db.auth.signOut().then(function () { location.href = here; }); };
    var fd = document.getElementById('f-del');
    fd.addEventListener('submit', function (e) {
      e.preventDefault();
      var out = fd.querySelector('.f-out');
      if (!new FormData(fd).get('sure')) { out.innerHTML = msg(T('Please tick the box to confirm that you want to delete your account.'), 'err'); return; }
      busy(fd, true);
      SK.db.rpc('delete_my_account').then(function (r) {
        if (r.error) { busy(fd, false); out.innerHTML = msg(SK.errText(r.error), 'err'); return; }
        return SK.db.auth.signOut({ scope: 'local' }).then(function () {
          flash = [T('Your account and your results have been deleted.'), 'ok'];
          SK.user = null; SK.session = null; SK.profile = null; SK.staff = null; SK.refreshHeader(); go('');
        });
      });
    });
  }
})();
