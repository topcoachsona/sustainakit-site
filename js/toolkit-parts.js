/* Toolkit page: switch between the part for learners and the part for teachers (?part=teacher opens the second one) */
(function () {
  var box = document.querySelector('.part');
  if (!box) return;
  var btns = box.querySelectorAll('button');
  function set(p) {
    document.body.dataset.part = p;
    btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.part === p)); });
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      set(b.dataset.part);
      var u = new URL(location.href); u.searchParams.set('part', b.dataset.part);
      history.replaceState(null, '', u);
    });
  });
  set(new URLSearchParams(location.search).get('part') === 'teacher' ? 'teacher' : 'learner');
  var SK = window.SK;
  if (SK && SK.ready) SK.ready.then(function () {
    box.querySelectorAll('[data-sk]').forEach(function (e) { e.textContent = SK.t(e.dataset.sk); e.lang = SK.lang; });
  });
})();
