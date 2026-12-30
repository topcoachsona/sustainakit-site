/* Accessibility helpers on every page: the Accessibility bar (text size, high contrast) and the "Skip to content" link.
   Loaded in <head>, so saved choices apply before the page is drawn. The colours are in css/a11y.css. */
(function () {
  var root = document.documentElement, KEY = 'sk-contrast', saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  // without a saved choice, follow the visitor's system setting
  var on = saved ? saved === 'high' : !!(window.matchMedia && matchMedia('(prefers-contrast: more)').matches);
  var TKEY = 'sk-text', size = '';
  try { size = localStorage.getItem(TKEY) || ''; } catch (e) {}
  if (size !== 'large' && size !== 'xlarge') size = '';
  function apply() {
    if (on) root.setAttribute('data-contrast', 'high'); else root.removeAttribute('data-contrast');
    if (size) root.setAttribute('data-text', size); else root.removeAttribute('data-text');
  }
  apply();

  document.addEventListener('DOMContentLoaded', function () {
    var skip = document.querySelector('.skip-link'), main = document.getElementById('main');
    // move the focus without changing the address: Interactive Module 1 uses the #... part for its own pages
    if (skip && main) skip.addEventListener('click', function (e) {
      e.preventDefault();
      main.focus({ preventScroll: true });
      main.scrollIntoView({ block: 'start', behavior: 'auto' });
    });

    var strip = document.querySelector('.eu-strip .wrap'), bar = null;
    if (strip) {
      var icon = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10.5"/><circle cx="12" cy="6.4" r="1.2" fill="currentColor"/><path d="M6.8 9.6l5.2 1.2 5.2-1.2M12 10.8v3.4l-2.6 4.6M12 14.2l2.6 4.6"/></svg>';
      bar = document.createElement('div');
      bar.className = 'a11y';
      bar.setAttribute('role', 'group');
      bar.innerHTML =
        '<span class="a11y-t" aria-hidden="true">' + icon + '<span data-t="Accessibility"></span></span>' +
        '<button type="button" class="a11y-tog" aria-expanded="false" aria-controls="a11y-panel">' + icon + '<span data-t="Accessibility"></span></button>' +
        '<div class="a11y-p" id="a11y-panel"><div class="a11y-s" role="group" data-l="Text size">' +
        '<button type="button" data-size="" data-l="Normal text">A</button>' +
        '<button type="button" data-size="large" data-l="Larger text">A</button>' +
        '<button type="button" data-size="xlarge" data-l="Largest text">A</button></div>' +
        '<button type="button" class="contrast-btn"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M12 2a10 10 0 0 1 0 20z" fill="currentColor"/></svg><span data-t="High contrast"></span></button></div>';
      var tog = bar.querySelector('.a11y-tog'), con = bar.querySelector('.contrast-btn'), sizes = bar.querySelectorAll('[data-size]');
      var state = function () {
        con.setAttribute('aria-pressed', String(on));
        sizes.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-size') === size)); });
      };
      var open = function (v) { bar.classList.toggle('open', v); tog.setAttribute('aria-expanded', String(v)); };
      con.addEventListener('click', function () {
        on = !on; apply(); state();
        try { localStorage.setItem(KEY, on ? 'high' : 'normal'); } catch (e) {}
      });
      sizes.forEach(function (b) {
        b.addEventListener('click', function () {
          size = b.getAttribute('data-size'); apply(); state();
          try { localStorage.setItem(TKEY, size); } catch (e) {}
          window.dispatchEvent(new Event('resize'));   // the flipbook measures its space again
        });
      });
      tog.addEventListener('click', function () { open(!bar.classList.contains('open')); });
      document.addEventListener('click', function (e) { if (!bar.contains(e.target)) open(false); });
      bar.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar.classList.contains('open')) { open(false); tog.focus(); } });
      state();
      words(function (s) { return s; });
      strip.appendChild(bar);
    }
    function words(t) {
      bar.setAttribute('aria-label', t('Accessibility'));
      bar.querySelectorAll('[data-t]').forEach(function (e) { e.textContent = t(e.getAttribute('data-t')); });
      bar.querySelectorAll('[data-l]').forEach(function (e) { e.setAttribute('aria-label', t(e.getAttribute('data-l'))); e.title = t(e.getAttribute('data-l')); });
    }

    var SK = window.SK;
    if (SK && SK.ready) SK.ready.then(function () {
      if (skip) skip.textContent = SK.t('Skip to content');
      if (bar) { bar.lang = SK.lang; words(SK.t); }
    });
  });
})();
