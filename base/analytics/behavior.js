/* Google Analytics of every case page (Kamila 22-12, No 139): one place for the three cases, FR and EN, set as on the home page
   (scripts/analytics/consent-defaults.js and init.js): the same ID, consent «granted» from the start, no cookie banner on the page.
   It never delays the first screen: gtag.js is asked only after the picture of the cover is painted (window.kcFirstScreen, base/load/),
   the page is loaded and the browser is idle.
   Only on the real site: a local server, a check or a preview sends nothing, so the figures stay those of visitors. */
(function () {
  'use strict';
  var ID = 'G-NEB5X3SCNX', SITE = 'kamilacomme.github.io';
  if (location.hostname !== SITE) return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'granted' });
  gtag('js', new Date());
  gtag('config', ID);
  var loaded = new Promise(function (done) {
    if (document.readyState === 'complete') done(); else window.addEventListener('load', done, { once: true });
  });
  Promise.all([window.kcFirstScreen, loaded]).then(function () {
    (window.requestIdleCallback || setTimeout)(function () {
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
      document.head.appendChild(s);
    });
  });
})();
