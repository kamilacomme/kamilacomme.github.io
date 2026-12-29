/* Navbar: hides on the way down, comes back on the way up; over the footer it is gone, the contacts are already seen. Every distance is a token.
   The link of the language leads to the same place of the other page: the section and the place inside it as a share of its height. */
kcPage.block('.kc-nav', (root, T) => {
  const page = document.querySelector('main'), lang = root.querySelector('[data-lang]'), PLACE = 'kc-place';
  const here = [...root.querySelectorAll('a[href^="#"]')], bloc = (a) => document.getElementById(a.hash.slice(1));
  const middle = (s) => { const r = s?.getBoundingClientRect(); return !!r && r.top < innerHeight / 2 && r.bottom > innerHeight / 2; };
  const plate = T.px('--motion-nav-plate'), step = T.px('--motion-scroll-step');
  // the way back from the language link, once. The address then has no section: with one, the browser goes to its start by itself, sometimes after us
  try {
    const p = JSON.parse(sessionStorage.getItem(PLACE)); sessionStorage.removeItem(PLACE);
    const r = p?.page === location.pathname && document.getElementById(p.id).getBoundingClientRect();
    if (r) scrollTo({ top: r.top + scrollY + p.share * r.height - innerHeight / 2, behavior: 'instant' });
  } catch { /* no storage: the section alone */ }
  lang.addEventListener('click', () => {
    const s = [...page.children].find(middle), id = s && s !== page.firstElementChild ? s.id : ''; lang.hash = '';
    if (id) try { const r = s.getBoundingClientRect(); sessionStorage.setItem(PLACE, JSON.stringify({ page: lang.pathname, id, share: (innerHeight / 2 - r.top) / r.height })); } catch { lang.hash = id; }
  });
  let before = scrollY;
  const f = () => {
    const y = scrollY, top = y <= plate;
    if (top || Math.abs(y - before) > step) { const down = !top && y > before; root.classList.toggle('kc-nav--away', down); if (!down) root.classList.toggle('kc-nav--plate', !top); before = y; }
    here.forEach((a) => root.querySelector('nav').contains(a) && (middle(bloc(a)) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  };
  addEventListener('scroll', f, { passive: true }); f();
  here.forEach((a) => a.onclick = (e) => { e.preventDefault(); T.aller(a.hash === '#contact' ? 1e7 : a.hash === '#top' ? 0 : bloc(a).offsetTop); });
});
