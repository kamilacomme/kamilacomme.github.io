/* Navbar: hides on the way down, comes back on the way up; over the footer it is gone, the contacts are already seen. Every distance is a token.
   The link of the language leads to the same place of the other page: the section by its address. */
kcPage.block('.kc-nav', (root, T) => {
  const page = document.querySelector('main'), lang = root.querySelector('[data-lang]');
  const here = [...root.querySelectorAll('a[href^="#"]')], bloc = (a) => document.getElementById(a.hash.slice(1));
  const middle = (s) => { const r = s?.getBoundingClientRect(); return !!r && r.top < innerHeight / 2 && r.bottom > innerHeight / 2; };
  const plate = T.px('--motion-nav-plate'), step = T.px('--motion-scroll-step'), start = T.px('--motion-nav-hide'), end = T.px('--motion-nav-end'), white = 'plate' in root.dataset;
  lang.addEventListener('click', () => {
    const s = [...page.children].find(middle); lang.hash = s && s !== page.firstElementChild ? s.id : '';
  });
  let before = scrollY;
  const f = () => {
    const y = scrollY, over = y > end && page.getBoundingClientRect().bottom < innerHeight / 2;
    root.classList.toggle('kc-nav--plate', white || y > plate); if (over || Math.abs(y - before) > step) { root.classList.toggle('kc-nav--away', over || y > before && y > start); before = y; }
    here.forEach((a) => root.querySelector('nav').contains(a) && (middle(bloc(a)) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  };
  addEventListener('scroll', f, { passive: true }); f();
  here.forEach((a) => a.onclick = (e) => { e.preventDefault(); T.aller(a.hash === '#contact' ? 1e7 : a.hash === '#top' ? 0 : bloc(a).offsetTop); });
});
