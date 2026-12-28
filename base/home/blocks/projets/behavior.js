/* PROJECTS. The mask opens a row from left to right, after the scroll, both ways.
   Videos: one plays at a time, in a relay through the cards that are seen. The card under the mouse comes first; with one card in a row
   the one nearest to the middle of the screen plays. */
kcPage.block('.b-projets', (root, T) => {
  const cards = [...root.querySelectorAll('.card')], pics = cards.map((c) => c.querySelector('.pic')), shots = cards.map((c) => c.querySelector('.shot')), bouton = root.querySelector('.pause'); let rangs = [];
  const tour = shots.map((s) => Number(s.querySelector('video').dataset.turn || 4) * 1000);      // the turn of one video
  const mesure = () => { rangs = []; const o = root.getBoundingClientRect().top; pics.forEach((p, i) => { const y = p.getBoundingClientRect().top - o, r = rangs.at(-1); if (r && Math.abs(r.y - y) < 4) r.c.push(i); else rangs.push({ y, c: [i], h: p.offsetHeight }); }); };
  mesure(); addEventListener('resize', mesure);
  // a row starts when its top comes into the screen from below and is ready when the frame is seen whole
  T.suivre(root, () => { const haut = root.getBoundingClientRect().top, vh = innerHeight; return rangs.map((r) => { const fin = Math.max(vh * .2, Math.min(vh * .55, vh - r.h)); return T.clamp((vh * .9 - haut - r.y) / (vh * .9 - fin)); }); },
    (ps) => rangs.forEach((r, k) => r.c.forEach((i, n) => { const v = T.clamp(T.ease(ps[k] ?? 0) * r.c.length - n); if (cards[i]._p !== v) cards[i].style.setProperty('--home-reveal', (cards[i]._p = v).toFixed(4)); })));

  let sous = -1, joue = -1, depuis = 0;
  const pas = () => {
    const boites = pics.map((p) => p.getBoundingClientRect()), loin = (i) => Math.abs((boites[i].top + boites[i].bottom) / 2 - innerHeight / 2), un = rangs.every((r) => r.c.length === 1);
    const la = cards.map((_, i) => i).filter((i) => loin(i) < innerHeight * .38 && (un || cards[i]._p > .85)), encore = la.includes(joue) && performance.now() - depuis < tour[joue];
    const veut = sous >= 0 ? sous : !la.length ? -1 : un ? la.reduce((a, b) => loin(b) < loin(a) ? b : a) : encore ? joue : la[(la.indexOf(joue) + 1) % la.length];
    if (veut !== joue) { joue = veut; depuis = performance.now(); }
    bouton.hidden = T.calm || joue < 0; if (joue >= 0) { const o = root.getBoundingClientRect(); bouton.style.left = boites[joue].right - o.left - 48 + 'px'; bouton.style.top = boites[joue].bottom - o.top - 48 + 'px'; }
    shots.forEach((s, i) => T.play(s, i === joue && !T.arret));
  };
  if (T.fine) cards.forEach((c, i) => { c.onpointerenter = () => { sous = i; pas(); }; c.onpointerleave = () => { sous = -1; pas(); }; });
  setInterval(pas, T.ms('--motion-home-relay')); T.surPause(root, pas);
});
