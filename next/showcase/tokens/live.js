// Summary page of the tokens: shows the values the browser really uses at this window width.
(() => {
  const root = document.documentElement;
  const css = (name) => getComputedStyle(root).getPropertyValue(name).trim();
  const bps = [...document.querySelectorAll('[data-bp]')].map((li) => ({li, at: Number(li.dataset.bp), name: li.dataset.bpName}));
  const at = (name) => (bps.find((b) => b.name === name) || {}).at;
  const round = (v) => String(Math.round(parseFloat(v) * 10) / 10);
  function update() {
    const w = root.clientWidth;
    const screen = w >= at('desktop') ? 'Д, десктоп' : w >= at('compact') ? 'П, планшет' : w >= at('phone') ? 'МП, малый планшет' : 'Т, телефон';
    document.querySelectorAll('[data-live-width]').forEach((e) => { e.textContent = w; });
    document.querySelectorAll('[data-live-screen]').forEach((e) => { e.textContent = screen; });
    document.querySelectorAll('[data-live]').forEach((e) => { e.textContent = css(e.dataset.live); });
    const main = document.querySelector('main');
    document.querySelectorAll('[data-live-margin]').forEach((e) => { e.textContent = round(main.getBoundingClientRect().left) + 'px'; });
    const lane = document.querySelector('.page-head');
    document.querySelectorAll('[data-live-lane]').forEach((e) => { e.textContent = round(lane.getBoundingClientRect().width); });
    document.querySelectorAll('[data-live-type]').forEach((e) => {
      const sample = e.closest('.row').querySelector(`.t-${e.dataset.liveType}`);
      const s = getComputedStyle(sample);
      e.textContent = `${round(s.fontSize)} / ${round(s.lineHeight)} px, вес ${s.fontWeight}${s.fontStyle === 'italic' ? ', курсив' : ''}, ${s.fontFamily.split(',')[0]}`;
    });
    for (const b of bps) b.li.classList.toggle('bp--on', w >= b.at);
    const cols = Number(css('--grid-columns'));
    document.querySelectorAll('.grid-overlay span').forEach((s, i) => { s.hidden = i >= cols; });
  }
  document.querySelector('[data-toggle-grid]').addEventListener('click', (ev) => {
    const on = root.classList.toggle('show-grid');
    ev.currentTarget.setAttribute('aria-pressed', String(on));
    ev.currentTarget.textContent = on ? 'Скрыть сетку' : 'Показать сетку';
  });
  addEventListener('resize', update);
  document.fonts.ready.then(update);
  update();
})();
