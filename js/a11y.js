/* Accessibility helpers on every page: high contrast mode and the "Skip to content" link.
   Loaded in <head>, so a saved high contrast choice applies before the page is drawn. The colours are in css/a11y.css. */
(function () {
  var root = document.documentElement, KEY = 'sk-contrast', saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  // without a saved choice, follow the visitor's system setting
  var on = saved ? saved === 'high' : !!(window.matchMedia && matchMedia('(prefers-contrast: more)').matches);
  function apply() {
    if (on) root.setAttribute('data-contrast', 'high'); else root.removeAttribute('data-contrast');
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

    var strip = document.querySelector('.eu-strip .wrap'), btn = null;
    if (strip) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'contrast-btn';
      btn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M12 2a10 10 0 0 1 0 20z" fill="currentColor"/></svg><span>High contrast</span>';
      btn.setAttribute('aria-pressed', String(on));
      btn.addEventListener('click', function () {
        on = !on;
        apply();
        btn.setAttribute('aria-pressed', String(on));
        try { localStorage.setItem(KEY, on ? 'high' : 'normal'); } catch (e) {}
      });
      strip.appendChild(btn);
    }

    var SK = window.SK;
    if (SK && SK.ready) SK.ready.then(function () {
      if (skip) skip.textContent = SK.t('Skip to content');
      if (btn) { btn.lang = SK.lang; btn.querySelector('span').textContent = SK.t('High contrast'); }
    });
  });
})();
