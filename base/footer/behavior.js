/* FOOTER: the contacts fall as plates when the footer is open. They are plain links; with a mouse they can be picked up and thrown.
   HOW IT WORKS (carried over from the mock as it is, home/blocks/pied/block.js, cd98613): the whole fall is worked out in advance, while the footer
   is still closed, and then played as a ready animation. A phone counts nothing meanwhile, so it does not jerk.
   Everything is in shares of the size of the text (100 = one em), so the pile is the same on every screen. The contacts, their number and colours:
   content/cases-base/footer.json, nothing to change here. «Reduce motion»: the plates simply stand in rows at the bottom.
   The time of the fall comes from the physics, not from a token: the one element.animate() of the base (motion-check, No 149). */
kcPage.block('.kc-footer', (root, T) => {
  const tas = root.querySelector('.kc-contacts'), tags = [...tas.querySelectorAll('.kc-contact')], vitesse = 1.35;
  root.querySelector('.kc-footer-top').addEventListener('click', e => { e.preventDefault(); T.aller(0); });
  if (T.calm) return;
  // THROWS, found by trying many: the mail lands first and flat, the others stand at slight angles, a little in disorder but easy to read.
  // [who, place from left 0 to right 1, height, tilt, spin]. The first one is taken where the mail lies flat, nobody stands steeper than STEEP,
  // at least two are tilted more than FLAT and the pile does not reach the heading
  const FLAT = .09, STEEP = .72, jets = [
    [['mail', 0, 9, .001, 0], ['tel', .997, 13.502, -.164, .025], ['cv', .023, 17.562, -.068, .018], ['in', .782, 21.271, .505, .02]],
    [['mail', .5, 9, .001, 0], ['in', .881, 13.738, .475, .009], ['cv', .562, 16.443, .765, -.027], ['tel', .487, 21.249, .437, -.012]],
    [['mail', 0, 9, .001, 0], ['cv', .342, 13.391, -.35, -.017], ['tel', .809, 17.088, -.371, .007], ['in', .599, 21.461, .453, -.028]],
    [['mail', 0, 9, .001, 0], ['tel', .499, 12.631, -.18, -.032], ['cv', .529, 17.063, -.065, .014], ['in', .521, 19.793, -.5, .032]],
  ];
  let chute = null, joue = false, vif = false, calme = 0, reste = 0, prise = null;
  root.classList.add('kc-footer--waits'); tas.addEventListener('focusin', () => { if (!joue) T.aller(1e7); });      // reached with Tab: the footer opens, the plates fall
  const taille = () => tas.clientWidth + 'x' + tas.clientHeight, pose = (c, x, y, a) => `translate(${(chute.m + x * chute.k - c.w / 2).toFixed(1)}px,${(chute.h + y * chute.k - c.h / 2).toFixed(1)}px) rotate(${a.toFixed(4)}rad)`;

  // work out one throw to its end: the floor at y = 0, the walls at the margins of the page
  // a contact taken out of the list: its throw is simply not there; a new one falls last
  const essai = (jets4, W, box) => {
    const jet = [...jets4.filter(([id]) => box[id]), ...Object.keys(box).filter(id => !jets4.some(j => j[0] === id)).map((id, i) => [id, (.3 + .4 * i) % 1, 24 + 5 * i, i % 2 ? .3 : -.3, 0])];
    const { Engine, Bodies, Composite, Body } = Matter, monde = Engine.create(), mur = { isStatic: true, friction: .9, frictionStatic: 2 }, film = []; monde.gravity.y = 2.6;
    Composite.add(monde.world, [Bodies.rectangle(W / 2, 200, W * 3, 400, mur), Bodies.rectangle(-200, -3000, 400, 9000, mur), Bodies.rectangle(W + 200, -3000, 400, 9000, mur)]);
    const corps = jet.map(([id, u, haut, angle, v]) => { const c = box[id], w = c.w / c.k, h = c.h / c.k, b = Bodies.rectangle(w / 2 + Math.max(0, W - w) * u, -haut * 100, w, h, { restitution: .3, friction: .55, frictionStatic: 1.2, frictionAir: .006, density: .001, chamfer: { radius: h / 2 - 1 } }); Body.setAngle(b, angle); Body.setAngularVelocity(b, v); Composite.add(monde.world, b); return { ...c, id, b }; });
    for (let n = 0, q = 0; n < 420 && q < 14; n++) { film.push(corps.map(({ b }) => [b.position.x, b.position.y, b.angle])); Engine.update(monde, 16); q = corps.every(({ b }) => b.speed < .35 && b.angularSpeed < .004) ? q + 1 : 0; }
    const mail = corps[0].b, pente = corps.slice(1).map(c => Math.abs(c.b.angle)); return { monde, corps, film, bon: Math.abs(mail.angle) < .03 && mail.position.y > -100 && pente.every(a => a < STEEP) && pente.filter(a => a > FLAT).length >= Math.min(2, pente.length), haut: -Math.min(...corps.map(c => c.b.bounds.min.y)) };
  };
  const calculer = () => {
    const m = parseFloat(getComputedStyle(tas).paddingLeft), k = parseFloat(getComputedStyle(tags[0]).fontSize) / 100, W = (tas.clientWidth - 2 * m) / k, h = tas.clientHeight, box = Object.fromEntries(tags.map(e => [e.dataset.id, { e, w: e.offsetWidth, h: e.offsetHeight, k }]));
    let choix = null; for (const j of jets) { const t = essai(j, W, box); if (!choix || (t.bon && t.haut * k <= h)) choix = t; if (t.bon && t.haut * k <= h) break; }
    chute = { ...choix, m, k, h, t: taille() };
  };
  const jouer = () => {
    joue = true; vif = false; root.classList.remove('kc-footer--waits'); root.classList.add('kc-footer--falls');
    chute.corps.forEach((c, i) => { const im = chute.film.filter((_, n) => n % 2 === 0 || n === chute.film.length - 1).map(f => ({ transform: pose(c, ...f[i]) })); c.anim?.cancel();
      c.e.style.transform = im.at(-1).transform; c.anim = c.e.animate(im, { duration: chute.film.length * 16 / vitesse, easing: 'linear' }); });
  };
  let lib = false; const near = new IntersectionObserver(e => {
    if (!e.at(-1).isIntersecting) return; near.disconnect();
    (window.Matter ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = tas.dataset.engine; s.onload = ok; s.onerror = no; document.head.append(s); })).then(() => document.fonts.ready).then(() => { lib = true; calculer(); }, () => root.classList.remove('kc-footer--waits'));
  }, { rootMargin: '100%' }); near.observe(root);

  T.loop(root, dt => {
    if (!lib) return; if (chute.t !== taille()) { prise = null; joue = false; calculer(); }
    const page = root.previousElementSibling; if (!joue && (!page || page.getBoundingClientRect().bottom < innerHeight * .12 || scrollY + innerHeight >= document.documentElement.scrollHeight - 3)) jouer();
    if (!vif) return;      // further only while a plate is held by the mouse or still flies after a throw
    calme = !prise && chute.corps.every(({ b }) => b.speed < .2 && b.angularSpeed < .003) ? calme + dt : 0; if (calme > 1) { vif = false; return; }
    for (reste += dt * 1000 * vitesse; reste >= 16; reste -= 16) Matter.Engine.update(chute.monde, 16);
    chute.corps.forEach(c => c.e.style.transform = pose(c, c.b.position.x, c.b.position.y, c.b.angle));
  });

  // a short press stays a link. A finger only presses: otherwise the plates would get in the way of scrolling
  let bouge = 0, x0 = 0, y0 = 0; const la = v => { const r = tas.getBoundingClientRect(); return { x: (v.clientX - r.left - chute.m) / chute.k, y: (v.clientY - r.top - chute.h) / chute.k }; };
  tas.addEventListener('pointerdown', v => {
    bouge = 0; const c = chute && joue && chute.corps.find(c => c.e === v.target); if (!c || v.pointerType !== 'mouse' || v.button || c.anim.playState !== 'finished') return; const a = la(v);
    x0 = v.clientX; y0 = v.clientY; vif = true; calme = 0; reste = 0; c.e.setPointerCapture(v.pointerId); c.e.style.zIndex = 2;
    prise = { c, lien: Matter.Constraint.create({ pointA: a, bodyB: c.b, pointB: { x: a.x - c.b.position.x, y: a.y - c.b.position.y }, length: 0, stiffness: .12, damping: .08 }) }; Matter.Composite.add(chute.monde.world, prise.lien);
  });
  tas.addEventListener('pointermove', v => { if (!prise) return; bouge = Math.max(bouge, Math.hypot(v.clientX - x0, v.clientY - y0)); prise.lien.pointA = la(v); });
  const poser = () => { if (!prise) return; Matter.Composite.remove(chute.monde.world, prise.lien); calme = 0; prise.c.e.style.zIndex = ''; prise = null; };
  ['pointerup', 'pointercancel'].forEach(n => tas.addEventListener(n, poser)); tas.addEventListener('click', v => { if (bouge > 6) { v.preventDefault(); v.stopPropagation(); } });
});
