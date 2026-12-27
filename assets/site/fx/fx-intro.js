// Logo reveal: homepage only, once per visit, never for people who ask for less motion.
(function () {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash || sessionStorage.getItem('lw-intro')) return;
    sessionStorage.setItem('lw-intro', '1');
  } catch (e) { return; }
  var root = document.documentElement;
  root.classList.add('fxIntroOn');
  function done() { root.classList.remove('fxIntroOn'); }
  setTimeout(done, 2500);
  // Any tap, key or scroll skips it.
  ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(function (n) { addEventListener(n, done, { once: true, passive: true }); });
})();
