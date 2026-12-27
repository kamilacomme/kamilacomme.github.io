/* Navbar: hides on the way down, comes back on the way up; over the footer it is gone, the contacts are already seen.
   The link of the language leads to the same section of the other page. */
kcHome.block('.b-nav', (root, T) => {
  const page = document.querySelector('main'), bloc = (a) => document.getElementById(a.hash.slice(1)), lang = root.querySelector('[data-lang]');
  const ici = (s) => { const r = s?.getBoundingClientRect(); return !!r && r.top < innerHeight / 2 && r.bottom > innerHeight / 2; };
  let avant = scrollY;
  const f = () => {
    const y = scrollY, fin = y > 200 && page.getBoundingClientRect().bottom < innerHeight / 2;
    root.classList.toggle('down', y > 24); if (fin || Math.abs(y - avant) > 6) { root.classList.toggle('cache', fin || y > avant && y > 120); avant = y; }
    root.querySelectorAll('nav a').forEach((a) => ici(bloc(a)) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  addEventListener('scroll', f, { passive: true }); f();
  root.querySelectorAll('a:not([data-lang])').forEach((a) => a.onclick = (e) => { e.preventDefault(); T.aller(a.hash === '#contact' ? 1e7 : a.classList.contains('me') ? 0 : bloc(a).offsetTop); });
  lang.addEventListener('click', () => { const s = [...page.children].find(ici); lang.hash = s && s !== page.firstElementChild ? s.id : ''; });
});
