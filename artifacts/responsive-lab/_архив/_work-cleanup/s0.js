
(function () {
  'use strict';
  var MIN = 320, MAX = 2560;
  // Real screens (CSS px, portrait phones / tablets and common laptop sizes).
  var DEVICES = [
    { w: 320,  h: 568,  n: 'iPhone SE 1',     s: '320' },
    { w: 360,  h: 800,  n: 'Android',          s: '360' },
    { w: 393,  h: 852,  n: 'iPhone 15/16',     s: '393' },
    { w: 430,  h: 932,  n: 'iPhone Pro Max',   s: '430' },
    { w: 744,  h: 1133, n: 'iPad mini',        s: '744' },
    { w: 768,  h: 1024, n: 'iPad',             s: '768' },
    { w: 820,  h: 1180, n: 'iPad Air',         s: '820' },
    { w: 834,  h: 1194, n: 'iPad Pro 11"',     s: '834' },
    { w: 1024, h: 768,  n: 'iPad гориз.',      s: '1024' },
    { w: 1180, h: 820,  n: 'iPad Air гориз.',  s: '1180' },
    { w: 1280, h: 720,  n: 'Ноутбук малый',    s: '1280' },
    { w: 1366, h: 1024, n: 'iPad Pro 12.9" гор.', s: '1366' },
    { w: 1440, h: 900,  n: 'MacBook 1440',     s: '1440' },
    { w: 1512, h: 982,  n: 'MacBook Pro 14"',  s: '1512' },
    { w: 1728, h: 1117, n: 'MacBook Pro 16"',  s: '1728' },
    { w: 1920, h: 1080, n: 'Full HD',          s: '1920' },
    { w: 2560, h: 1440, n: 'QHD',              s: '2560' }
  ];
  // Width thresholds found in the site's CSS (viewport width = container + 2 page margins of 32px, rem = 16px).
  // Not guaranteed to be complete: derived by reading styles/*.css and docs/PROJECT-STATUS.md.
  var BPS = [
    { w: 500,  n: 'телефон → планшет (профиль сайта)' },
    { w: 544,  n: 'контейнер 30rem' },
    { w: 600,  n: 'dock 8 колонок, hero 6+6, блоки' },
    { w: 704,  n: 'контейнер 40rem: планшет-портрет, лого рядом' },
    { w: 864,  n: 'контейнер 50rem: планшет → шире' },
    { w: 1080, n: 'планшет → десктоп (профиль сайта)' },
    { w: 1100, n: 'split-раскладка, hero 4+8, лимит высоты кадра' },
    { w: 1240, n: 'контейнер 73.5rem: текст в 4 колонки, таблицы' },
    { w: 1280, n: 'dock в 4 колонки' },
    { w: 1600, n: 'крупный вводный текст 24 px, split' },
    { w: 1648, n: 'контент упирается в 1584 px, растут поля' }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var wI = $('w'), hI = $('h'), rng = $('range'), frame = $('fr_'), stage = $('stage'), wrap = $('wrap'),
      ov = $('ov'), badge = $('badge');
  var state = { w: 1440, h: 900, lang: 'fr', grid: false, fit: true, patch: true, case: 'jane', dock: 'w6' };
  var store = { get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
                set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var notes = store.get('jane-lab-notes', []);

  function pct(w) { return (w - MIN) / (MAX - MIN); }
  function pos(w) { var p = pct(w); return 'calc(' + (p * 100) + '% + ' + ((0.5 - p) * 18) + 'px)'; }

  // bands + ticks
  (function build() {
    var b = $('bands'), sl = $('sl');
    var total = MAX - MIN;
    [[MIN, 500, 'm'], [500, 1080, 't'], [1080, MAX, 'd']].forEach(function (z) {
      var i = document.createElement('i'); i.className = z[2]; i.style.flex = (z[1] - z[0]) / total; b.appendChild(i);
    });
    BPS.forEach(function (bp) {
      var e = document.createElement('div'); e.className = 'tick bp'; e.style.left = pos(bp.w); e.dataset.w = bp.w; e.title = bp.w + ' px — ' + bp.n; sl.appendChild(e);
    });
    DEVICES.forEach(function (d, i) {
      var e = document.createElement('button'); e.className = 'tick dev'; e.style.setProperty('--r', i % 4); e.style.left = pos(d.w); e.dataset.w = d.w;
      e.title = d.n + ' ' + d.w + '×' + d.h;
      e.innerHTML = '<span><b>' + d.s + '</b><small>' + d.n + '</small></span>';
      e.addEventListener('click', function () { setSize(d.w, d.h); });
      sl.appendChild(e);
    });
  })();

  function nearestDevice(w) { for (var i = 0; i < DEVICES.length; i++) if (DEVICES[i].w === w) return DEVICES[i]; return null; }
  function describe(w) {
    var d = nearestDevice(w);
    if (d) return { real: true, label: d.n + ' ' + d.w, text: 'реальный экран: ' + d.n + ' (' + d.w + ')' };
    var lo = null, hi = null;
    DEVICES.forEach(function (x) { if (x.w < w) lo = x; if (x.w > w && !hi) hi = x; });
    return { real: false, label: 'между экранами', text: 'между экранами: ' + (lo ? lo.w : '…') + ' и ' + (hi ? hi.w : '…') };
  }
  function zoneOf(w) { return w < 500 ? 'mobile' : w < 1080 ? 'tablet' : 'desktop'; }


  function pageGeometry() {
    // The real gutter and column gap of the page (they are not 32 / 24 at every width), read from the iframe.
    try {
      var d = frame.contentDocument, root = d.documentElement;
      var probe = d.createElement('div');
      probe.style.cssText = 'position:absolute;visibility:hidden;left:0;top:0;padding-left:var(--kc-page-gutter-x,32px);column-gap:var(--kc-case-column-gap,24px)';
      d.body.appendChild(probe);
      var cs = d.defaultView.getComputedStyle(probe);
      var m = parseFloat(cs.paddingLeft), g = parseFloat(cs.columnGap);
      probe.remove();
      var split = root.dataset.kcLayout === 'split' && root.dataset.kcProfile === 'desktop';
      return { cw: root.clientWidth, m: m, g: isNaN(g) ? 24 : g, split: split, profile: root.dataset.kcProfile };
    } catch (e) { return { cw: state.w, m: state.w < 500 ? 16 : 32, g: state.w < 500 ? 16 : 24, split: false }; }
  }

  function drawGrid() {
    var show = state.grid;
    ov.classList.toggle('show', show);
    $('grid').setAttribute('aria-pressed', show);
    if (!show) return;
    var geo = pageGeometry(), cw = geo.cw, m = geo.m, g = geo.g;
    var cols = cw < 500 ? 4 : 12;
    // Content box: the page's own (split layout and the cover follow the window); otherwise at most 1584 + 2 margins, centred.
    var boxW = geo.split ? cw : Math.min(cw, 960 + 2 * m);
    var left = (cw - boxW) / 2;
    ov.style.width = cw + 'px'; ov.style.height = state.h + 'px';
    ov.innerHTML = '';
    var box = document.createElement('div'); box.className = 'box';
    box.style.left = left + 'px'; box.style.width = boxW + 'px'; box.style.padding = '0 ' + m + 'px'; box.style.gap = g + 'px';
    for (var i = 0; i < cols; i++) box.appendChild(document.createElement('i'));
    ov.appendChild(box);
    var colW = (boxW - 2 * m - (cols - 1) * g) / cols;
    badge.textContent = cols + ' кол. · колонка ' + colW.toFixed(1) + ' px · поля ' + m.toFixed(1) + ' · гаттер ' + g;
  }

  // ---- variants (09.12): case, layout, margins, text columns, passport, summary. Everything is applied inside the iframe only. ----
  var DATA = {
    jane: {
      name: 'Jane',
      path: { fr: '/cases/jane/', en: '/en/cases/jane/' }
    },
    greenly: {
      name: 'Workflow Claude',
      path: { fr: '/cases/greenly/', en: '/en/cases/greenly/' },
      passport: {
        fr: [['Type', 'Projet en entreprise, Greenly'], ['Année', '2026, 2 à 3 semaines', 1], ['Rôle', 'Brand Designer'],
             ['Livrables', 'Workflow Claude, règles, blocs de mise en page, mode d’emploi', 1], ['Outils', 'Claude Design, Google Slides, Apps Script, Notion']],
        en: [['Type', 'In-house project, Greenly'], ['Year', '2026, 2 to 3 weeks', 1], ['Role', 'Brand Designer'],
             ['Deliverables', 'Claude workflow, written rules, layout blocks, user guide'], ['Tools', 'Claude Design, Google Slides, Apps Script, Notion']]
      }
    },
    motion: {
      name: 'Motion design',
      path: { fr: '/cases/motion/', en: '/en/cases/motion/' },
      passport: {
        fr: [['Type', 'Sélection d’animations'], ['Année', 'à compléter', 1], ['Rôle', 'Motion designer, direction créative'], ['Outils', 'After Effects, Readymag, Midjourney, Photoshop']],
        en: [['Type', 'Selection of animations'], ['Year', 'to complete', 1], ['Role', 'Motion designer, creative direction'], ['Tools', 'After Effects, Readymag, Midjourney, Photoshop']]
      }
    }
  };
  // Lanes (one axis): T = text lane (6 cols), M = media lane. Every block of a chapter belongs to exactly one lane.
  var LANE_T = ['.kc-case-chapter-title', '.kc-case-block--chapter-intro', '.kc-case-block--text-6', '.kc-case-block--subheading', '.kc-case-block--callout',
    '.kc-case-block--principles-list', '.kc-case-block--numbered-rows', '.kc-case-block--title-table', '.kc-case-block--two-columns', '.kc-case-block--code-box',
    '.kc-case-block--stat-bars', '.kc-case-block--stat-grid'];
  var LANE_M = ['.kc-case-block--image-full', '.kc-case-block--image-pair', '.kc-case-block--image-row-3', '.kc-case-block--sequence', '.kc-case-block--logo-showcase',
    '.kc-case-block--palette-swatches', '.kc-case-block--video', '.kc-case-block--ai-episode', '.kc-case-block--prompt-anatomy', '.kc-case-block--quote', '.kc-case-block--track', '.kc-case-ai', '.kc-case-block--columns-3'];
  var PRE = ':root[data-kc-layout="dock"][data-kc-profile="desktop"] .kc-case-chapter > ';
  var TS = 6;
  function lanes(tCol, mCol, leadCol, max, scope) {
    return (scope || ':root') + ' { --layout-max: ' + (max || 1200) + 'px !important; }' +
      PRE + ':is(' + LANE_T.join(',') + ') { grid-column: ' + tCol + ' !important; }' +
      PRE + ':is(' + LANE_M.join(',') + ') { grid-column: ' + mCol + ' !important; }' +
      PRE + '.kc-case-block--lead { grid-column: ' + leadCol + ' !important; }' +
      ':root[data-kc-layout="dock"][data-kc-profile="desktop"] .kc-case-principle { align-items: first baseline !important; }' +
      ':root[data-kc-layout="dock"][data-kc-profile="desktop"] .kc-case-principle > .kc-case-principle-title { grid-column: 1 / span ' + TS + ' !important; }' +
      ':root[data-kc-layout="dock"][data-kc-profile="desktop"] .kc-case-principle > .kc-case-text { grid-column: ' + (TS + 1) + ' / -1 !important; }' +
      ':root[data-kc-layout="dock"][data-kc-profile="desktop"] .kc-case-full[data-wide][data-side] > .kc-case-cell { grid-column: 1 / -1 !important; }' +
      ':root[data-kc-layout="dock"][data-kc-profile="desktop"] .kc-case-chapter-title:not(.kc-case-visually-hidden) + :is(.kc-case-block--chapter-intro, .kc-case-block--text-6) { margin-top: var(--kc-case-gap-title) !important; align-self: start !important; }' +
      ':root[data-kc-layout="dock"][data-kc-profile="desktop"] .kc-case-chapter-title:not(.kc-case-visually-hidden) { align-self: start !important; }';
  }
  var CENTER = lanes('3 / span 8', '1 / -1', '1 / -1', 960, '.kc-case-chapter, .kc-case-dock, .kc-case-next') + ':root[data-kc-layout="dock"][data-kc-profile="desktop"] .kc-case-chapter :is(p, li, dd, h3, h4) { text-wrap: wrap !important; }';
  var TONE = '.kc-case-chapter .kc-case-intro, .kc-case-chapter .kc-case-text, .kc-case-chapter .kc-case-callout, .kc-case-chapter .kc-case-table-value, .kc-case-chapter .kc-case-figure-label, .kc-case-chapter .kc-case-bar-label, .kc-ai-prompt, .kc-case-anat-value, .kc-case-next-desc, .kc-case-swatch-role, .kc-case-table-name, .kc-case-nrow-num, .kc-case-code-label, .kc-case-code-pre { font-size: 14px !important; line-height: 1.5 !important; }';
  var TYPE = '.kc-case-chapter-title, .kc-case-chapter-num { font-size: 28px !important; line-height: 34px !important; font-weight: 600 !important; }' +
    '.kc-case-subhead, .kc-case-ttable-title, .kc-case-stat-title, .kc-case-group-label, .kc-case-anat-title { font-size: 20px !important; line-height: 26px !important; font-weight: 600 !important; }' +
    '.kc-case-item-title, .kc-case-principle-title { font-size: 16px !important; line-height: 22px !important; font-weight: 600 !important; }' +
    '.kc-case-figure-value { font-size: 28px !important; line-height: 34px !important; }' +
    '.kc-drawer-title, .kc-case-next-name, .kc-case-next-title { font-size: 28px !important; line-height: 34px !important; }' +
    '.kc-ai-title { font-size: 20px !important; line-height: 26px !important; }' +
    '.kc-case-bar-value { font-size: 16px !important; line-height: 22px !important; font-weight: 600 !important; }' +
    '.kc-case-side-name, .kc-case-side-title, .kc-case-side-num, .kc-case-side-link { font-size: 14px !important; line-height: 20px !important; }' +
    '';
  var PANELS = ['.kc-case-block--columns-3', '.kc-case-block--two-columns', '.kc-case-block--numbered-rows', '.kc-case-block--title-table', '.kc-case-block--stat-grid', '.kc-case-block--stat-bars'];
  var PANEL_COLORS = ['var(--neutral-200)', 'var(--pink-200)', 'var(--blue-200)'];
  var D = ':root[data-kc-layout="dock"][data-kc-profile="desktop"] ';
  function panelCss(mCol) {
    return D + '.kc-case-chapter > :is(' + PANELS.join(',') + ') { grid-column: ' + mCol + ' !important; padding: 32px !important; border-radius: var(--radius) !important; }' +
      D + '.kc-case-block--columns-3 > ul { column-gap: 24px !important; }' +
      D + '.kc-case-chapter > :is(' + PANELS.join(',') + ') :is(.kc-case-card, .kc-case-compare-row:first-child, .kc-case-nrow:first-child, .kc-case-table-row:first-child) { border-top: 0 !important; padding-top: 0 !important; }' +
      D + '.kc-case-chapter > .kc-case-block--columns-3 .kc-case-card { border-top: 0 !important; }' +
      D + '.kc-case-chapter > :is(' + PANELS.join(',') + ') * { border-color: var(--neutral-700) !important; }';
  }
  var NARROW = D + '.kc-case-chapter > :is(.kc-case-block--stat-bars, .kc-case-block--numbered-rows, .kc-case-block--title-table, .kc-case-block--stat-grid, .kc-case-block--two-columns, .kc-case-block--columns-3:has(ul > :nth-child(6))) { grid-column: 3 / span 8 !important; padding: 0 !important; background: none !important; border: 0 !important; }' +
    D + '.kc-case-block--columns-3:has(ul > :nth-child(6)) > ul { grid-template-columns: 1fr 1fr !important; row-gap: 32px !important; }' +
    D + '.kc-case-block--columns-3:has(ul > :nth-child(6)) > ul > li { grid-column: auto !important; }' +
    D + '.kc-case-chapter > .kc-case-block--columns-3:has(ul > :nth-child(6)) > ul > li.kc-case-card { border-top: 1px solid var(--border-subtle) !important; padding-top: 24px !important; display: flex !important; flex-direction: column !important; gap: 8px !important; }' +
    D + '.kc-case-block--columns-3:has(ul > :nth-child(6)) > ul > li > * { margin: 0 !important; }' +
    D + '.kc-case-block--stat-grid .kc-case-figure--photo { display: none !important; }' +
    D + '.kc-case-block--stat-grid .kc-case-figure:nth-last-child(2) { grid-column: 1 / -1 !important; }' +
    D + '.kc-case-block--numbered-rows .kc-case-nrows > .kc-case-nrow > :is(.kc-case-item-title, .kc-case-text) { grid-column: 2 / -1 !important; max-width: none !important; }' +
    D + '.kc-case-block--title-table .kc-case-table-row { display: grid !important; grid-template-columns: 1fr auto !important; column-gap: 24px !important; align-items: baseline !important; }' +
    D + '.kc-case-block--title-table .kc-case-table-value { text-align: right !important; }' +
    D + '.kc-case-chapter > :is(.kc-case-block--numbered-rows, .kc-case-block--two-columns, .kc-case-block--columns-3, .kc-case-block--title-table) :is(.kc-case-text, .kc-case-table-value) { text-wrap: wrap !important; }';
  NARROW += D + '.kc-case-chapter > .kc-case-block--columns-3:has(ul > :nth-child(6)) > ul > li.kc-case-card:nth-child(-n+2) { border-top: 0 !important; padding-top: 0 !important; }';
  var C3B = '.kc-case-chapter > .kc-case-block--columns-3:not(:has(ul > :nth-child(4)))';
  var C3S8 = D + C3B + ' { grid-column: 3 / span 8 !important; padding: 0 !important; background: none !important; border: 0 !important; }' +
    D + C3B + ' > ul { display: flex !important; flex-direction: column !important; gap: 0 !important; counter-reset: c3; }' +
    D + C3B + ' > ul > li.kc-case-card { display: flex !important; flex-direction: column !important; gap: 8px !important; padding: 24px 0 !important; border: 0 !important; border-top: 1px solid var(--border-subtle) !important; margin: 0 !important; }' +
    D + C3B + ' > ul > li.kc-case-card:first-child { border-top: 0 !important; padding-top: 0 !important; }' +
    D + C3B + ' > ul > li.kc-case-card:last-child { padding-bottom: 0 !important; }' +
    D + C3B + ' > ul > li > * { margin: 0 !important; }';
  var P_ = D + '.kc-case-chapter > ';
  var FINAL = D + '.kc-case-hero { row-gap: 48px !important; padding-top: 24px !important; }' +
    D + '.kc-case-hero-text { row-gap: 16px !important; column-gap: 16px !important; grid-column: 3 / -1 !important; }' +
    D + '.kc-case-hero-name { row-gap: 16px !important; column-gap: 16px !important; max-width: 632px !important; }' +
    D + '.kc-lab-meta { row-gap: 16px !important; }' +
    D + '.kc-case-block--columns-3 > ul.kc-case-cardgrid { row-gap: 24px !important; }' +
    D + '.kc-case-block--columns-3:has(ul > :nth-child(6)) > ul.kc-case-cardgrid { row-gap: 24px !important; }' +
    D + '.kc-case-ttable { row-gap: 16px !important; }' + D + '.kc-case-bars { row-gap: 24px !important; }' +
    D + '.kc-case-block--title-table .kc-case-table-row { padding: 16px 0 !important; }' +
    D + '.kc-case-block--title-table .kc-case-table-row:first-child { padding-top: 0 !important; }' +
    D + '.kc-case-block--title-table .kc-case-table-row:last-child { padding-bottom: 0 !important; }' +
    D + '.kc-case-block--stat-grid .kc-case-figures { gap: 24px !important; }' +
    D + '.kc-case-block--stat-grid .kc-case-figure { padding: 24px !important; display: flex !important; flex-direction: column !important; justify-content: flex-start !important; gap: 8px !important; min-height: 0 !important; }' +
    D + '.kc-case-chapter figure.kc-case-cols { row-gap: 8px !important; }' +
    D + '.kc-case-chapter .kc-case-block--two-columns h4.kc-case-item-title { font-size: 16px !important; line-height: 22px !important; }' +
    D + '.kc-case-caption { font-size: 12px !important; line-height: 18px !important; }' +
    D + '.kc-case-quote-text { line-height: 24px !important; }' +
    D + '.kc-case-tags li[hidden] { display: block !important; }' +
    D + '.kc-case-tags .kc-case-tags-more { display: none !important; }' +
    P_ + ':is(' + PANELS.join(',') + ') * { border-color: var(--border-subtle) !important; }' +
    P_ + '.kc-case-chapter-title + .kc-case-block { margin-top: 16px !important; }' +
    D + '.kc-case-principle > .kc-case-text { margin-top: 8px !important; }' +
    D + '.kc-case-tags li { padding-top: 4px !important; padding-bottom: 4px !important; }';

  /* Система 11-12: аудит → правила. Уровни: 8 заголовок→свой текст, 24 пункт↔пункт и вступление→свой блок, 48 блок↔блок, 96 раздел (подзаголовок), 192 глава. */
  var C_ = D + '.kc-case-chapter > ';
  /* Система 11-12 v2. Все тексты обрезаны по заглавной и базовой линии, поэтому числа = расстояние на глаз.
     Только токены: 8 · 16 · 24 · 40 · 64 · 128 (+192 глава, токена нет).
     16 заголовок → свой текст; 40 внутри блока: пункт ↔ пункт, заголовок/текст блока → содержимое; 64 блок ↔ блок; 128 раздел; 192 глава. */
  var TRIM = ':is(.kc-case-swatch-role, .kc-case-label, .kc-case-chapter-num, .kc-case-callout, .kc-case-bar-value, .kc-case-text, .kc-case-subhead, .kc-case-item-title, .kc-case-principle-title, .kc-case-anat-title, .kc-ai-title, .kc-case-stat-title, .kc-case-ttable-title, .kc-case-group-label, .kc-case-caption, .kc-case-table-name, .kc-case-table-value, .kc-case-figure-value, .kc-case-figure-label, .kc-case-anat-name, .kc-case-bar-label, .kc-case-quote-source, .kc-case-code-pre, .kc-lab-meta dt, .kc-lab-meta dd)';
  var SYS = D + '.kc-case-hero-name { row-gap: 32px !important; gap: 32px !important; }' + D + '.kc-case-chapter-title { font-size: 28px !important; line-height: 34px !important; row-gap: 8px !important; column-gap: 8px !important; }' +
    D + '.kc-case-tags li { padding-left: 8px !important; padding-right: 8px !important; }' +
    D + '.kc-case-nrows { counter-reset: lab-nr; } ' + D + '.kc-case-nrow { display: block !important; } ' + D + '.kc-case-nrow-num { display: none !important; } ' + D + '.kc-case-nrow > .kc-case-item-title::before { content: counter(lab-nr) ". "; counter-increment: lab-nr; } ' + D + '.kc-case-nrow > .kc-case-text { margin-top: 16px !important; }' +
    D + '.kc-case-chapter ' + TRIM + ' { text-box: trim-both cap alphabetic !important; }' +
    C_ + '.kc-case-block, ' + C_ + '.kc-case-chapter-title, ' + C_ + '.kc-case-ai { margin-bottom: 0 !important; }' +
    C_ + '.kc-case-block + .kc-case-block { margin-top: 64px !important; }' +
    C_ + '.kc-case-block--text-6 + .kc-case-block--text-6 { margin-top: 16px !important; }' +
    C_ + '.kc-case-block + :is(.kc-case-block--title-table, .kc-case-block--stat-bars, .kc-case-block--stat-grid, .kc-case-block--prompt-anatomy) { margin-top: 128px !important; }' +
    C_ + '.kc-case-block--subheading + .kc-case-block { margin-top: 16px !important; }' +
    C_ + ':is(.kc-case-block--image-full, .kc-case-block--image-pair, .kc-case-block--image-row-3, .kc-case-block--sequence) + :is(.kc-case-block--image-full, .kc-case-block--image-pair, .kc-case-block--image-row-3, .kc-case-block--sequence) { margin-top: 24px !important; }' +
    C_ + '.kc-case-block--subheading + .kc-case-block--text-6 { margin-top: 16px !important; }' +
    C_ + '.kc-case-block--subheading + :is(.kc-case-block--principles-list, .kc-case-block--numbered-rows, .kc-case-block--columns-3, .kc-case-block--title-table, .kc-case-block--two-columns, .kc-case-block--stat-grid, .kc-case-block--stat-bars) { margin-top: 32px !important; }' +
    C_ + ':is(.kc-case-block--chapter-intro, .kc-case-block--text-6) + .kc-case-block--callout { margin-top: 32px !important; }' +
    C_ + ':is(.kc-case-block--chapter-intro, .kc-case-block--text-6) + .kc-case-block--two-columns { margin-top: 48px !important; }' +
    C_ + '.kc-case-block + .kc-case-block--subheading { margin-top: 128px !important; }' +
    C_ + '.kc-case-block + :is(.kc-case-block--lead, .kc-case-block--quote), ' + C_ + ':is(.kc-case-block--lead, .kc-case-block--quote) + .kc-case-block { margin-top: 128px !important; }' +
    C_ + '.kc-case-chapter-title + .kc-case-block { margin-top: 16px !important; } ' + C_ + '.kc-case-chapter-title + .kc-case-block--subheading { margin-top: 32px !important; }' +
    D.trim() + ' { --kc-case-gap-chapter: 192px !important; }' +
    C_ + '.kc-case-ai { margin-top: 64px !important; }' +
    /* пункты списка: без линий, 40 между, название → текст 16 */
    D + ':is(.kc-case-principle, .kc-case-nrow, .kc-case-card, .kc-case-anat-row) { border: 0 !important; padding: 0 !important; }' +
    D + ':is(.kc-case-principle + .kc-case-principle, .kc-case-nrow + .kc-case-nrow) { margin-top: 32px !important; }' +
    D + 'ul.kc-case-cardgrid { row-gap: 32px !important; column-gap: 24px !important; }' +
    D + '.kc-case-principle[data-lab-stack] > .kc-case-text { margin-top: 16px !important; }' + D + '.kc-case-chapter .kc-case-card > .kc-case-text { margin-top: 0 !important; }' +
    D + '.kc-case-nrow.kc-case-cols { row-gap: 16px !important; }' +
    D + '.kc-case-stages { row-gap: 32px !important; }' +
    D + '.kc-case-chapter > .kc-case-block--columns-3:has(ul > :nth-child(6)) > ul > li.kc-case-card { border-top: 0 !important; padding-top: 0 !important; gap: 16px !important; }' +
    D + C3B + ' > ul { gap: 32px !important; }' + D + C3B + ' > ul > li.kc-case-card { padding: 0 !important; border: 0 !important; gap: 16px !important; }' +
    /* строки «ключ → значение» (ключ и значение далеко по горизонтали): 16 | линия | 16 */
    D + '.kc-case-principle:not([data-lab-stack]) > .kc-case-text { margin-top: 0 !important; }' +
    D + '.kc-case-principle:not([data-lab-stack]) + .kc-case-principle:not([data-lab-stack]) { margin-top: 16px !important; padding-top: 16px !important; border-top: 1px solid var(--border-subtle) !important; }' +
    D + '.kc-case-anat-row + .kc-case-anat-row { margin-top: 16px !important; padding-top: 16px !important; border-top: 1px solid var(--border-subtle) !important; }' +
    D + '.kc-case-anat-rows { margin-top: 32px !important; }' + D + '.kc-case-anat-title + * { margin-top: 16px !important; }' + D + '.kc-case-anat-title { margin: 0 !important; }' +
    D + '.kc-case-block--title-table .kc-case-table-row { padding: 16px 0 !important; border-color: var(--border-subtle) !important; }' +
    D + '.kc-case-block--title-table .kc-case-table-row:first-child { padding-top: 0 !important; }' +
    D + '.kc-case-block--title-table .kc-case-table-row:last-child { padding-bottom: 0 !important; }' +
    D + '.kc-case-ttable { row-gap: 32px !important; }' +
    D + '.kc-case-block--title-table .kc-case-table-row { align-items: start !important; }' + D + '.kc-case-block--title-table .kc-case-table-row > * { margin: 0 !important; }' +
    D + '.kc-case-chapter .kc-case-caption { margin-top: 8px !important; }' + D + '.kc-case-chapter :is(figure.kc-case-cols, .kc-case-slider) { row-gap: 0 !important; }' +
    D + '.kc-vcell { row-gap: 16px !important; }' +
    D + '.kc-acc-row span { font-size: 14px !important; line-height: 18.2px !important; }' +
    D + ':is(.kc-case-quote-source, .kc-case-label, .kc-lab-meta dt) { font-size: 12px !important; line-height: 18px !important; font-weight: 400 !important; letter-spacing: 0.04em !important; text-transform: uppercase !important; color: var(--neutral-800) !important; }' +
    'html' + D + 'body :is(.kc-case-code-pre, .kc-ai-prompt, .kc-drawer pre, .kc-drawer .kc-case-text, .kc-case-code-box .kc-case-text):is(*, *) { font-size: 14px !important; line-height: 21px !important; }' +
    D + '.kc-lab-meta dd { font-size: 14px !important; line-height: 21px !important; color: var(--text-default) !important; }' +
    D + '.kc-case-chapter-num { font-size: 14px !important; line-height: 18px !important; color: var(--neutral-800) !important; }' +
    D + '.kc-case-chapter.kc-case-chapter > .kc-case-ai { grid-column: 1 / -1 !important; }' +
    D + '.kc-case-ai.kc-case-ai.kc-case-ai .kc-ai { display: grid !important; grid-template-columns: repeat(12, 1fr) !important; column-gap: 24px !important; row-gap: 0 !important; align-items: stretch !important; }' +
    D + '.kc-case-ai.kc-case-ai.kc-case-ai .kc-ai .kc-ai-copy { grid-row: 1 !important; grid-column: 1 / span 4 !important; display: flex !important; flex-direction: column !important; margin: 0 !important; }' + D + '.kc-case-ai.kc-case-ai.kc-case-ai .kc-ai .kc-ai-title { position: absolute !important; }' +
    D + '.kc-case-ai.kc-case-ai.kc-case-ai .kc-ai .kc-ai-notes { display: flex !important; flex-direction: column !important; flex: 1 1 auto !important; gap: 0 !important; margin: 0 !important; }' +
    D + '.kc-case-ai.kc-case-ai.kc-case-ai .kc-ai .kc-acc-item:has(> .kc-case-label.kc-acc-head) { row-gap: 16px !important; } ' +
    D + '.kc-case-ai.kc-case-ai.kc-case-ai .kc-ai .kc-acc-item { margin: 0 !important; } ' + D + '.kc-case-ai.kc-case-ai.kc-case-ai .kc-ai .kc-acc-item + .kc-acc-item { margin-top: 32px !important; }' +
    D + '.kc-case-ai.kc-case-ai.kc-case-ai .kc-ai .kc-acc-row { margin-top: auto !important; } ' + D + '.kc-case-ai.kc-case-ai.kc-case-ai .kc-ai .kc-acc-item:last-of-type { margin-bottom: 32px !important; }' +
    D + '.kc-case-ai.kc-case-ai.kc-case-ai .kc-ai .kc-ai-media { grid-row: 1 !important; grid-column: 5 / -1 !important; margin: 0 !important; height: auto !important; }' +
    D + '.kc-case-ai.kc-case-ai.kc-case-ai .kc-ai .kc-compare-stage { display: grid !important; grid-template-columns: 1fr 1fr !important; column-gap: 24px !important; align-items: stretch !important; height: auto !important; width: 100% !important; aspect-ratio: auto !important; max-inline-size: none !important; }' +
    D + '.kc-case-ai.kc-case-ai.kc-case-ai .kc-ai .kc-compare-layer { position: relative !important; inset: auto !important; clip-path: none !important; width: auto !important; height: auto !important; overflow: hidden !important; border-radius: var(--radius) !important; }' +
    D + '.kc-case-ai.kc-case-ai.kc-case-ai .kc-ai .kc-compare-layer--before img { position: static !important; width: 100% !important; height: auto !important; display: block !important; } ' + D + '.kc-case-ai.kc-case-ai.kc-case-ai .kc-ai .kc-compare-layer--after img { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; object-fit: cover !important; display: block !important; }' +
    D + '.kc-case-ai.kc-case-ai.kc-case-ai .kc-ai :is(.kc-compare-range, .kc-compare-line, .kc-compare-handle) { display: none !important; }' + D + '.kc-case-ai.kc-case-ai.kc-case-ai .kc-ai .kc-compare { height: auto !important; aspect-ratio: auto !important; width: 100% !important; max-inline-size: none !important; margin: 0 !important; }' +
    D + '.kc-case-ai-tabs { margin-bottom: 32px !important; }' +
    D + '.kc-case-block--image-full .kc-case-frame:has(img[src*="light-study-4-schemes"]) { aspect-ratio: 25 / 18 !important; height: auto !important; } ' + D + '.kc-case-block--image-full img[src*="light-study-4-schemes"] { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; object-fit: cover !important; object-position: 50% 0 !important; }' +
    D + '.kc-case-anat { align-items: start !important; } ' + D + '.kc-case-anat > .kc-case-anat-col { grid-column: 1 / span var(--lab-anat-t, 6) !important; grid-row: 1 !important; align-self: stretch !important; } ' + D + '.kc-case-anat > .kc-case-cell { grid-column: span var(--lab-anat-n, 6) / -1 !important; grid-row: 1 !important; height: auto !important; }' +
    D + '.kc-case-anat > .kc-case-cell :is(img, picture, .kc-case-frame) { height: auto !important; width: 100% !important; object-fit: contain !important; aspect-ratio: auto !important; } ' + D + '.kc-case-anat > .kc-case-cell.kc-case-cell img { position: static !important; display: block !important; width: 100% !important; height: auto !important; aspect-ratio: 4 / 5 !important; object-fit: cover !important; object-position: 50% 50% !important; } ' + D + '.kc-case-anat > .kc-case-cell .kc-case-frame { position: relative !important; border-radius: var(--radius) !important; overflow: hidden !important; }' +
    D + '.kc-drawer-title { font-size: 20px !important; line-height: 26px !important; font-weight: 600 !important; }' +
    D + '.kc-drawer-head { border-bottom-color: transparent !important; } ' + D + '.kc-drawer-head[data-lab-scrolled] { border-bottom-color: var(--border-subtle) !important; }' +
    D + C3B + ' > ul { gap: 0 !important; }' + D + C3B + ' > ul > li.kc-case-card { display: grid !important; grid-template-columns: 1fr 1fr !important; column-gap: 24px !important; align-items: first baseline !important; padding: 16px 0 !important; border-top: 1px solid var(--border-subtle) !important; }' +
    D + C3B + ' > ul > li.kc-case-card:first-child { border-top: 0 !important; padding-top: 0 !important; } ' + D + C3B + ' > ul > li.kc-case-card:last-child { padding-bottom: 0 !important; }' +
    D + '.kc-case-ai [data-kc-ai-tab] { padding-top: 0 !important; }' +
    D + '.kc-lab-meta { row-gap: 0 !important; }' + D + '.kc-lab-meta > div { display: grid !important; grid-column: 1 / -1 !important; grid-template-columns: subgrid !important; padding: 16px 0 !important; }' + D + '.kc-lab-meta > div + div { border-top: 1px solid var(--border-subtle) !important; }' +
    D + '.kc-lab-meta > div:first-child { padding-top: 0 !important; }' + D + '.kc-lab-meta > div:last-child { padding-bottom: 0 !important; }' +
    /* цифры: заголовок → описание 16, → карточки 40, карточки 24 (гаттер), внутри 24, число → подпись 16 */
    D + '.kc-case-stat { row-gap: 0 !important; }' + D + '.kc-case-stat > .kc-case-stat-desc { margin-top: 16px !important; }' +
    D + '.kc-case-stat > .kc-case-figures { margin-top: 32px !important; }' + D + '.kc-case-stat > .kc-case-bars { margin-top: 32px !important; }' + D + '.kc-case-stat-desc + .kc-case-bars { margin-top: 32px !important; }' +
    D + '.kc-case-block--stat-grid .kc-case-figure.kc-case-figure { gap: 16px !important; padding: 24px !important; }' +
    D + '.kc-case-block--stat-grid .kc-case-figure.kc-case-figure--photo { display: none !important; }' +
    /* плашка кода: только код, 24 со всех сторон на глаз; название и пояснение подписью под ней */
    D + '.kc-case-code-plate { padding: 24px !important; }' + D + '.kc-case-code-plate > * { margin-top: 0 !important; }' +
    D + 'figure.kc-case-code { row-gap: 8px !important; }' +
    D + '.kc-case-hero-desc { line-height: 30px !important; }' +
    D + 'dl[data-lab-grid2] { display: grid !important; grid-template-columns: 1fr 1fr !important; column-gap: 24px !important; row-gap: 32px !important; }' + D + 'dl[data-lab-grid2] > .kc-case-principle { margin-top: 0 !important; }' +
    D + '.kc-case-side-title { margin: 16px 0 !important; }' +
    D + ':is(.kc-case-principle, .kc-case-card, li, p, div, span, figure)[data-lab-hid][data-lab-hid] { display: none !important; }' +
    D + '.kc-case-block--hero-reveal ~ .kc-case-chapter-title { margin-top: 192px !important; }' +
    D + 'dl[data-lab-grid2] > .kc-case-principle { grid-column: auto !important; }' +
    D + '.kc-lab-meta { margin-bottom: 0 !important; }' +
    D + '.kc-case-block--columns-3:has(ul > :nth-child(6)) > ul.kc-case-cardgrid { row-gap: 32px !important; }' +
    '.lab-it { font-style: italic !important; font-weight: 400 !important; }';
  var BILAN = D + '.kc-case-block--video:has([data-shape="tallpair"]) { grid-column: 3 / span 8 !important; }' +
    D + '.kc-video[data-shape="tallpair"] { display: grid !important; grid-template-columns: 1fr 1fr !important; column-gap: 24px !important; }' +
    D + '.kc-video[data-shape="tallpair"] > .kc-vcell { grid-column: auto !important; }';
  var STACKAUTO = D + '.kc-case-principle[data-lab-stack] { display: block !important; }' +
    D + '.kc-case-principle[data-lab-stack] > .kc-case-principle-title { margin-bottom: 0 !important; }' +
    D + '.kc-case-principle[data-lab-stack] > .kc-case-text { margin-top: 12px !important; }';
  var CALLOUT = D + '.kc-case-callout { background: none !important; border-radius: 0 !important; border-left: 2px solid var(--neutral-800) !important; padding: 0 0 0 16px !important; color: var(--neutral-900) !important; }';
  var DOCK = { w6: '.kc-case-dock-box { grid-column: 4 / span 6 !important; }', w8: '.kc-case-dock-box { grid-column: 3 / span 8 !important; }',
    light: '.kc-case-dock-box { grid-column: 3 / span 8 !important; } .kc-case-dock-bar { background: rgba(255,255,255,.94) !important; color: #222 !important; box-shadow: 0 0 0 1px #dcdce0, 0 8px 24px rgba(0,0,0,.08) !important; } .kc-case-dock-bar * { color: #222 !important; } .kc-case-dock-lang { background: #f1f1f3 !important; } .kc-case-dock-hire { background: #f2b8f0 !important; }' };
  var META_ROWS = function (col, n) { return D + '.kc-lab-meta { grid-column: ' + col + ' !important; grid-template-columns: repeat(' + n + ', 1fr) !important; row-gap: 12px !important; } .kc-lab-meta > div { display: contents !important; } .kc-lab-meta dt { grid-column: span 2; } .kc-lab-meta dd { grid-column: span ' + (n - 2) + '; }'; };
  var META = META_ROWS('3 / span 8', 8);
  var RHYTHM = D + '.kc-case-chapter-title:not(.kc-case-visually-hidden) { display: flex !important; flex-direction: column !important; align-items: flex-start !important; gap: 8px !important; }' +
    D + '.kc-case-chapter-num { display: block !important; font-size: 12px !important; line-height: 18px !important; font-weight: 400 !important; color: #9b9b9b !important; letter-spacing: 0 !important; }';
  var HERO_COMMON = D + '.kc-case-hero { display: grid !important; grid-template-columns: repeat(12, minmax(0, 1fr)) !important; row-gap: 40px !important; }' +
    D + '.kc-case-hero-text { height: auto !important; justify-content: flex-start !important; gap: 20px !important; }' +
    D + '.kc-case-hero-top { order: 0 !important; margin-bottom: 8px !important; } ' + D + '.kc-case-hero-name { order: 1 !important; }' +
    D + '.kc-case-hero-top .kc-case-tags { display: flex !important; flex-direction: row !important; flex-wrap: wrap !important; gap: 8px !important; }' +
    D + '.kc-case-hero .kc-case-title { font-size: 56px !important; line-height: 1.1 !important; }' +
    D + '.kc-case-hero-name { display: flex !important; flex-direction: column !important; gap: 12px !important; }' + D + '.kc-case-hero-desc { font-size: 14px !important; line-height: 21px !important; color: var(--neutral-800) !important; margin: 0 !important; }' +
    D + '.kc-case-hero-media { aspect-ratio: 16 / 9 !important; height: auto !important; margin: 0 !important; border-radius: var(--radius) !important; }' +
    '.kc-lab-meta { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; } .kc-lab-meta dt { font-size: 14px; color: #8a8a90; margin: 0 0 4px; } .kc-lab-meta dd { margin: 0; font-size: 16px; line-height: 22px; color: #222; } .kc-lab-meta > div { min-width: 0; }';
  var HERO_PAD = D + '.kc-case-hero { padding-top: 32px !important; }';
  var HERO_A = HERO_PAD + HERO_COMMON +
    D + '.kc-case-hero-text { grid-column: 3 / span 8 !important; grid-row: 1 !important; }' +
    D + '.kc-case-hero-media { grid-column: 1 / -1 !important; grid-row: 2 !important; }' +
    D + '.kc-lab-meta { grid-column: 1 / -1; grid-row: 3; }' +
    D + '.kc-case-block--lead { grid-column: 3 / span 8 !important; }';
  var HERO_C = HERO_A + D + '.kc-case-hero-desc { font-size: 20px !important; line-height: 26px !important; max-width: 632px !important; }';
  var TABS = D + '.kc-case-chapter > .kc-case-ai { grid-column: 1 / -1 !important; }' +
    D + '.kc-case-ai-tabs { display: grid !important; grid-template-columns: repeat(4, minmax(0, 1fr)) !important; column-gap: 24px !important; margin-bottom: 24px !important; }' +
    D + '.kc-case-ai-tabs[hidden] { display: none !important; }' +
    D + '.kc-case-ai-tab { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; min-height: 44px; margin: 0; padding: 8px 0; border: 0; border-bottom: 1px solid var(--border-subtle); background: none; font: 500 14px/20px var(--font-body); text-align: start; color: var(--text-muted); cursor: pointer; }' +
    D + '.kc-case-ai-tab-num { font-size: 12px; font-weight: 400; line-height: 18px; }' +
    D + '.kc-case-ai-tab[aria-selected="true"] { color: var(--text-default); box-shadow: inset 0 -2px 0 currentColor; }' +
    D + '.kc-case-ai[data-lab-tabs] .kc-ai-title { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }' +
    D + '.kc-case-ai[data-lab-tabs] .kc-ai { align-items: stretch !important; } ' + D + '.kc-case-ai[data-lab-tabs] .kc-ai-copy > .kc-drawer-row { margin-top: auto !important; }';
  var TABS_48 = D + '.kc-case-ai[data-lab-tabs] .kc-ai-media { grid-column: 1 / span 4 !important; } ' + D + '.kc-case-ai[data-lab-tabs] .kc-ai-copy { grid-column: 5 / -1 !important; }';
  function CMPCSS(col) {
    var K = 'html' + D + '.kc-case-chapter.kc-case-chapter.kc-case-chapter > .kc-case-block.kc-case-block--two-columns', C = K + ' .kc-case-compare', G = C + ' > .kc-case-compare-group';
    var base = K + ' { grid-column: ' + col + ' !important; background: none !important; border: 0 !important; padding: 0 !important; }' +
      C + ' { display: grid !important; max-inline-size: none !important; inline-size: 100% !important; margin-inline: 0 !important; grid-template-columns: 1fr 1fr !important; grid-template-rows: auto repeat(var(--rows, 4), auto) !important; column-gap: 24px !important; row-gap: 0 !important; }' +
      G + ' { grid-row: 1 / span calc(var(--rows, 4) + 1) !important; display: grid !important; grid-template-rows: subgrid !important; padding: 0 !important; background: none !important; border: 0 !important; }' +
      G + ':first-child { grid-column: 1 !important; } ' + G + ':last-child { grid-column: 2 !important; }' +
      G + ' > .kc-case-group-label { grid-row: 1 !important; margin: 0 !important; font: 400 12px/18px var(--font-body) !important; letter-spacing: 0.04em !important; text-transform: uppercase !important; color: var(--neutral-800) !important; text-box: trim-both cap alphabetic !important; }' +
      G + ' > .kc-case-compare-list { grid-row: 2 / span var(--rows, 4) !important; display: grid !important; grid-template-rows: subgrid !important; margin: 0 !important; padding: 0 !important; }' +
      G + ' .kc-case-compare-row { border: 0 !important; margin: 0 !important; padding: 24px 0 0 !important; }' +
      G + ' .kc-case-compare-row:first-child { padding-top: 0 !important; }' +
      G + ' .kc-case-item-title { font: 600 16px/22px var(--font-body) !important; margin: 0 0 16px !important; color: var(--text-default) !important; }' +
      G + ' .kc-case-text { font-size: 14px !important; line-height: 21px !important; margin: 0 !important; max-inline-size: none !important; }';
    base += G + ' .kc-case-text { color: var(--neutral-800) !important; }';
    return base + G + ', ' + G + ' > * { background: none !important; } ' + G + ' > .kc-case-group-label { position: relative !important; padding: 0 0 8px !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; border-bottom: 1px solid var(--border-subtle) !important; margin-bottom: 0 !important; }' +
      G + ' .kc-case-compare-row { padding: 32px 0 0 !important; border: 0 !important; }' + G + ' .kc-case-compare-row:first-child { padding-top: 16px !important; }' +
      G + ':first-child > .kc-case-group-label::after { content: \'\'; position: absolute; left: 100%; width: 24px; border-top: 1px solid var(--border-subtle); }' +
      G + ':first-child > .kc-case-group-label::after { bottom: -1px; }';
  }
  var CMP = CMPCSS('3 / span 8');
  var ANAT_GAP = D + '.kc-case-anat-rows { margin-bottom: 24px !important; } ';
  var ANAT_P4T8 = ANAT_GAP + D + '.kc-case-anat { align-items: stretch !important; } ' + D + '.kc-case-anat > .kc-case-cell { grid-column: 1 / span 4 !important; } ' + D + '.kc-case-anat > .kc-case-anat-col { grid-column: 5 / -1 !important; } ' + D + '.kc-case-anat-col > .kc-drawer-row { margin-top: auto !important; }';
  var LAB_CSS = '[data-lab="summary"] .kc-case-intro { color: inherit; }';

  function applyVariants() {
    try {
      var d = frame.contentDocument; if (!d || !d.head || !d.body) return;
      var root = d.documentElement, c = DATA[state.case], lang = state.lang;
      d.querySelectorAll('[data-lab]').forEach(function (e) { e.remove(); });
      d.querySelectorAll('[data-lab-hid]').forEach(function (e) { e.hidden = false; e.removeAttribute('data-lab-hid'); });
      var st = d.getElementById('lab-vars'); if (st) st.remove();
      $('patch').setAttribute('aria-pressed', state.patch);
      if (state.patch) {
        st = d.createElement('style'); st.id = 'lab-vars';
        st.textContent = LAB_CSS + CENTER + TONE + TYPE + RHYTHM + HERO_C + CALLOUT + (DOCK[state.dock] || '') + META + panelCss('1 / -1') + NARROW + BILAN + STACKAUTO + TABS + TABS_48 + CMP + C3S8 + ANAT_P4T8 + FINAL + SYS;
        d.head.appendChild(st);
      }
      if (state.patch) {
        var hero = d.querySelector('.kc-case-hero'), items = [];
        if (c.passport) items = c.passport[lang].slice(0, 4);
        else d.querySelectorAll('.kc-case-block--principles-list .kc-case-principle').forEach(function (r) { var k = r.querySelector('dt').textContent, v = r.querySelector('dd').textContent; if (items.length < 4 && !(/^R[oô]le$/i.test(k.trim()) && v.length > 40)) items.push([k, v]); });
        if (hero && items.length) {
          var m = d.createElement('dl'); m.className = 'kc-lab-meta'; m.setAttribute('data-lab', 'meta');
          m.innerHTML = items.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
          hero.appendChild(m);
          d.querySelectorAll('#chapter-reveal .kc-case-block--principles-list').forEach(function (e) { e.style.display = 'none'; });
        }
      }
      d.querySelectorAll('.kc-case-ai').forEach(function (g) {
        var list = g.querySelector('[data-kc-ai-tablist]'); if (!list) return;
        var tabs = [].slice.call(list.querySelectorAll('[data-kc-ai-tab]')), panels = tabs.map(function (t) { return d.getElementById(t.getAttribute('aria-controls')); });
        var on = state.patch;
        function show(i) { tabs.forEach(function (t, k) { t.setAttribute('aria-selected', String(k === i)); if (panels[k]) panels[k].hidden = k !== i; }); g.setAttribute('data-lab-sel', i); }
        if (on) { g.setAttribute('data-lab-tabs', ''); list.hidden = false; show(+(g.getAttribute('data-lab-sel') || 0)); if (!g.__labTabs) { g.__labTabs = 1; tabs.forEach(function (t, k) { t.addEventListener('click', function () { if (g.hasAttribute('data-lab-tabs')) { show(k); drawGrid(); } }); }); } }
        else if (g.hasAttribute('data-lab-tabs')) { g.removeAttribute('data-lab-tabs'); list.hidden = true; panels.forEach(function (p) { if (p) p.hidden = false; }); }
      });
      if (state.patch) {
        var i = 0;
        d.querySelectorAll(PANELS.join(',')).forEach(function (e) { e.style.border = ''; e.style.background = PANEL_COLORS[i++ % PANEL_COLORS.length]; });
      } else d.querySelectorAll(PANELS.join(',')).forEach(function (e) { e.style.background = ''; e.style.border = ''; });
      var closingFix = function () { var cl = d.querySelector('.kc-case-principle--closing'); if (cl) { var src = d.querySelector('.kc-case-block--callout:not([data-lab-closing])'); var host = cl.closest('.kc-case-block'); if (src && host) { var nb = src.cloneNode(true); nb.setAttribute('data-lab-closing', ''); var p = nb.querySelector('.kc-case-callout'); var t = cl.querySelector('dt'), x = cl.querySelector('dd'); p.innerHTML = '<strong class="kc-case-callout-label">' + t.textContent + (d.documentElement.lang === 'fr' ? ' :' : ':') + '</strong> ' + x.textContent; host.parentNode.insertBefore(nb, host.nextSibling); cl.remove(); } }
        d.querySelectorAll('.kc-case-principles').forEach(function (dl) { var long = false; dl.querySelectorAll('.kc-case-principle dd').forEach(function (dd) { if (dd.textContent.length > 160 || dl.hasAttribute('data-lab-grid2')) long = true; }); dl.querySelectorAll('.kc-case-principle').forEach(function (pr) { if (long) pr.setAttribute('data-lab-stack', ''); else pr.removeAttribute('data-lab-stack'); }); }); };
      closingFix(); setTimeout(closingFix, 400); setTimeout(closingFix, 1500);

      var anatFit = function () { try { var vh = d.defaultView.innerHeight * 0.85; d.querySelectorAll('.kc-case-anat').forEach(function (a) { var img = a.querySelector('.kc-case-cell img'); var ratio = 1.25; /* фото Anatomie кадрируется в 4:5 (решение Камилы 11-12) */ var cw = parseFloat(getComputedStyle(a).gridTemplateColumns) || 58, n = 6; while (n > 3 && (cw * n + 24 * (n - 1)) * ratio > vh) n--; a.style.setProperty('--lab-anat-n', n); a.style.setProperty('--lab-anat-t', 12 - n); }); d.querySelectorAll('.kc-case-chapter > .kc-case-block--image-full').forEach(function (b) { var im = b.querySelector('img'); if (!im) return; var rr = im.getBoundingClientRect(); if (!b.__labRat && !b.hasAttribute('data-lab-narrow') && rr.height > 20) b.__labRat = rr.height / rr.width; var rat = b.__labRat; if (!rat) return; var wFull = b.parentElement.getBoundingClientRect().width || 960; b.toggleAttribute('data-lab-narrow', wFull * rat > vh); if (!im.__labL) { im.__labL = 1; im.addEventListener('load', anatFit); } }); } catch (e) {} };
      { anatFit(); setTimeout(anatFit, 600); setTimeout(anatFit, 2000); if (!d.__labAnat) { d.__labAnat = 1; d.defaultView.addEventListener('resize', anatFit); d.querySelectorAll('.kc-case-anat img').forEach(function (im) { im.addEventListener('load', anatFit); }); } }
      if (!d.__labScroll) { d.__labScroll = 1; d.addEventListener('scroll', function (ev) { var t = ev.target; if (!t || !t.closest) return; var dr = t.closest('[role=dialog], [class*=drawer]'); if (!dr) return; var h = dr.querySelector('.kc-drawer-head'); if (h) { if (t.scrollTop > 0) h.setAttribute('data-lab-scrolled', ''); else h.removeAttribute('data-lab-scrolled'); } }, true); }
      d.querySelectorAll('.lab-it').forEach(function (e) { e.classList.remove('lab-it'); });
      d.querySelectorAll('[data-lab-moved]').forEach(function (e) { if (e.__home) e.__home.p.insertBefore(e, e.__home.n); e.removeAttribute('data-lab-moved'); });
      d.querySelectorAll('[data-lab-grid2]').forEach(function (e) { e.removeAttribute('data-lab-grid2'); e.removeAttribute('data-lab-draft'); });
      d.querySelectorAll('.kc-case-lead[data-lab-draft]').forEach(function (e) { e.removeAttribute('data-lab-draft'); });
      d.querySelectorAll('[data-lab-orig]').forEach(function (e) { e.innerHTML = e.getAttribute('data-lab-orig'); e.removeAttribute('data-lab-orig'); e.removeAttribute('data-lab-draft'); });
      var setText = function (el, html) { if (!el) return; if (!el.hasAttribute('data-lab-orig')) el.setAttribute('data-lab-orig', el.innerHTML); el.innerHTML = html; el.setAttribute('data-lab-draft', ''); };
      var draft = function (el, html, tag) { if (!el) return null; var c = el.cloneNode(false); c.innerHTML = html; c.setAttribute('data-lab', tag || 'v2'); c.setAttribute('data-lab-draft', ''); el.parentNode.insertBefore(c, el.nextSibling); el.hidden = true; el.setAttribute('data-lab-hid', ''); return c; };
      if (state.patch) {
        d.querySelectorAll('.kc-case-block--code-box').forEach(function (b) {
          var lab = b.querySelector('.kc-case-code-label'); if (!lab) return;
          var prev = b.previousElementSibling;
          if (prev && prev.classList.contains('kc-case-block--subheading')) { lab.hidden = true; lab.setAttribute('data-lab-hid', ''); return; }
          var plate = b.querySelector('.kc-case-code-plate'); var note = b.querySelector('.kc-case-code-note'); var cap = d.createElement('p'); cap.className = 'kc-case-caption'; cap.textContent = lab.textContent.trim().replace(/[.:]?$/, '') + (note ? '. ' + note.textContent.trim() : ''); cap.setAttribute('data-lab', 'codecap'); if (note) { note.hidden = true; note.setAttribute('data-lab-hid', ''); }
          plate.parentNode.insertBefore(cap, plate.nextSibling); lab.hidden = true; lab.setAttribute('data-lab-hid', '');
        });
      }
      var FR = state.lang === 'fr';
      if (state.patch) {
        var V2 = {
          jane: { line2: FR ? 'une marque et son sac' : 'a brand and its bag', desc: FR ? 'Une marque et un sac, imaginés de zéro avec l’IA générative : logo, identité et visuels. La marque explore la féminité au-delà des définitions figées.' : 'A brand and a bag, imagined from scratch with generative AI: logo, identity and visuals. The brand explores femininity beyond fixed definitions.', lead: 'hide', tag0: FR ? 'IA générative' : 'Generative AI', bilan: FR ? 'Compétences' : 'Skills', quoteIt: true, anatDesc: FR ? 'Voici le prompt complet du plan C : le sac suspendu entre deux rochers, « La douceur sous pression ».' : 'Here is the full prompt of shot C: the bag hanging between two rocks, “Softness under pressure”.' },
          greenly: { desc: FR ? 'Un workflow Claude documenté pour refondre ou créer des présentations Google Slides. Règles de marque, blocs réutilisables, relecture humaine et limites claires.' : 'A documented Claude workflow to rework or create Google Slides presentations. Brand rules, reusable blocks, human review and clear limits.', lead: 'move', leadTo: '#chapter-blocs', itemText: FR ? { 'Graphiques dans Google Docs': 'Un modèle réutilisable et un skill qui repère dans un document les chiffres à visualiser, déjà utilisé par une autre équipe.' } : { 'Charts inside Google Docs': 'A reusable template and a skill that spots the figures to visualise in a document, already used by another team.' }, intro: FR ? { 'Premiers tests': 'J’ai testé en trois étapes pour voir où Claude était utile et où il ne suffisait pas.', 'Autres initiatives': 'J’ai aussi utilisé Claude en dehors de ce workflow, pour automatiser des tâches de design qui se répètent.', 'Limites et suite': 'Voici ce que le workflow ne fait pas encore, et ce que je proposerais ensuite.' } : { 'First test runs': 'I tested in three steps to see where Claude was useful and where it was not enough.', 'Other initiatives': 'I also used Claude outside this workflow, to automate design tasks that keep coming back.', 'Limits and next steps': 'Here is what the workflow does not do yet, and what I would suggest next.' } },
          motion: { line2: FR ? 'une sélection d’animations' : 'a selection of animations', desc: FR ? 'Animations narratives, mobiles et web, illustration animée et promos courtes.' : 'Narrative, mobile and web animations, animated illustration and short promos.' }
        }[state.case];
        if (V2) {
          var h1 = d.querySelector('.kc-case-title');
          if (h1) { var ls = h1.querySelectorAll('.kc-case-title-line');
            if (ls.length > 1) ls[ls.length - 1].classList.add('lab-it');
            else if (V2.line2) { var sp = d.createElement('span'); sp.className = 'kc-case-title-line lab-it'; sp.setAttribute('data-lab', 'v2'); sp.setAttribute('data-lab-draft', ''); sp.textContent = V2.line2; sp.style.display = 'block'; h1.appendChild(d.createTextNode(' ')); h1.appendChild(sp); if (!ls.length) { h1.style.display = 'block'; } } }
          draft(d.querySelector('.kc-case-hero-desc'), V2.desc);
          var LB = d.querySelector('.kc-case-block--lead');
          if (LB && V2.lead === 'hide') { LB.hidden = true; LB.setAttribute('data-lab-hid', ''); }
          if (LB && V2.lead === 'move') {
            var dest = d.querySelector(V2.leadTo); if (dest) { if (!LB.__home) LB.__home = { p: LB.parentNode, n: LB.nextSibling }; dest.appendChild(LB); LB.setAttribute('data-lab-moved', ''); }
            var lw = [].slice.call(LB.querySelectorAll('.kc-case-lead-word'));
            var e1 = lw.findIndex(function (w) { return /[.!?]$/.test(w.textContent.trim()); });
            var colon = lw.findIndex(function (w, i) { return i > e1 && /:$/.test(w.textContent.trim()); });
            lw.forEach(function (w, i) { if (i <= e1) { w.hidden = true; w.setAttribute('data-lab-hid', ''); } else if (colon > -1 && i > colon) w.classList.add('lab-it'); });
            LB.querySelector('.kc-case-lead').setAttribute('data-lab-draft', '');
          }
          if (V2.bilan) { d.querySelectorAll('#chapter-outcome .kc-case-principles').forEach(function (dl) { var hit = null; dl.querySelectorAll('.kc-case-principle').forEach(function (pr) { var t = pr.querySelector('.kc-case-principle-title'); if (t && t.textContent.trim() === V2.bilan) hit = pr; }); if (hit) { hit.hidden = true; hit.setAttribute('data-lab-hid', ''); dl.setAttribute('data-lab-grid2', ''); dl.setAttribute('data-lab-draft', ''); } }); }
          if (V2.itemText) d.querySelectorAll('.kc-case-principle').forEach(function (pr) { var t = pr.querySelector('.kc-case-principle-title'), dd = pr.querySelector('.kc-case-text'); if (t && dd && V2.itemText[t.textContent.replace(/\u00a0/g, ' ').trim()]) setText(dd, V2.itemText[t.textContent.replace(/\u00a0/g, ' ').trim()]); });
          if (V2.anatDesc) { var ad = d.querySelector('.kc-case-anat-col > .kc-case-text'); if (ad) setText(ad, V2.anatDesc); }
          if (V2.quoteIt) { var qw = [].slice.call(d.querySelectorAll('.kc-case-block--quote .kc-case-lead-word')); var q1 = qw.findIndex(function (w) { return /[.!?]$/.test(w.textContent.trim()); }); qw.forEach(function (w, i) { if (q1 > -1 && i > q1) w.classList.add('lab-it'); }); var qp = d.querySelector('.kc-case-block--quote .kc-case-lead'); if (qp) qp.setAttribute('data-lab-draft', ''); }
          if (V2.tag0) { var t0 = d.querySelector('.kc-case-tags li'); if (t0) setText(t0, V2.tag0); }
          if (V2.intro) Object.keys(V2.intro).forEach(function (k) { d.querySelectorAll('.kc-case-subhead, .kc-case-chapter-title').forEach(function (h) { if (h.textContent.replace(/\u00a0|\u202f/g, ' ').indexOf(k) < 0) return; var blk = h.closest('.kc-case-block') || h; var nx = blk.nextElementSibling; while (nx && nx.hidden) nx = nx.nextElementSibling; var tp = nx && (nx.querySelector('.kc-case-text') || nx.querySelector('p')); if (tp) draft(tp, V2.intro[k]); }); });
        }
      } else { var lp0 = d.querySelector('.kc-case-lead[data-lab-draft]'); if (lp0) lp0.removeAttribute('data-lab-draft'); }
      /* 11-12 тексты (повторы): финальные FR по решениям Камилы, замена по полному совпадению текста */
      var TEXTS = {"greenly": [["Le design system décrivait la marque, mais pas comment composer une slide. Je l’ai écrit : tailles de texte, palette et icônes fermées, aucun filet décoratif, slides trop denses découpées, texte d’origine intact, lignes alignées dans les comparatifs. Avec ces règles, j’ai ensuite construit les blocs récurrents, de la couverture à la clôture.", "J’ai donc écrit ces règles en six points, puis construit les blocs récurrents."], ["Voici le workflow, du design system jusqu’à l’export, avec une relecture humaine au milieu. Claude produit, je relis chaque slide et je corrige avant l’export. Quand une erreur revient, j’en fais une nouvelle règle écrite, comme ça je ne corrige pas deux fois la même chose.", "Voici le workflow, du design system jusqu’à l’export, avec une relecture humaine au milieu. Une erreur qui revient devient une règle écrite : je ne corrige jamais deux fois la même chose."], ["Claude Design produit, je relis chaque slide et je corrige, puis chaque erreur récurrente devient une nouvelle règle.", "Claude Design produit, je relis chaque slide et je corrige."], ["Claude exécute et propose, je contrôle et je décide. Chaque tâche a un responsable clair et la décision finale reste toujours humaine. Claude applique les règles et recompose les contenus dans les blocs ; moi, je relis chaque slide, je place les photos et je valide les découpages.", "Claude exécute et propose, je contrôle et je décide : la décision finale reste toujours humaine."], ["Voici ce qui a coincé, ce que j’ai changé dans les règles et ce qui reste ouvert. Chaque blocage est devenu une règle ou une vérification, pour ne pas retomber dans le même piège. Les plus parlants : les slides trop denses, les colonnes mal alignées, un graphique « propre » mais faux et l’export vers Google Slides.", "Voici ce qui a coincé, ce que j’ai changé dans les règles et ce qui reste ouvert. Chaque blocage est devenu une règle ou une vérification, pour ne pas retomber dans le même piège."], ["Les icônes absentes de Google Slides sont intégrées en PNG. Les icônes et les ligatures altérées sont à contrôler après chaque export. Le semi-bold altéré est corrigé par un script Apps Script écrit avec Claude.", "Les icônes manquantes sont intégrées en PNG. Après chaque export, je contrôle les icônes et les ligatures altérées. Le semi-bold est corrigé par un script Apps Script écrit avec Claude."], ["La validation créative et la validation réglementaire restent toujours humaines : l’IA prépare et propose, l’équipe décide.", "Les deux restent toujours humaines : l’IA prépare et propose, l’équipe décide."], ["Le résultat était prometteur, mais pas livrable : tailles de texte mélangées, titres qui changeaient de place, slides trop vides ou trop pleines.", "Le résultat était prometteur, mais pas livrable."]], "jane": [["Les lianes se tordent et se croisent sans aucun plan. J’en ai tiré le principe du sac : des anses tubulaires en cuir, portées parallèles ou entrelacées, et un corps aux plis asymétriques. Les images suivent ce passage de la liane à l’anse, puis au sac complet.", "Les lianes se tordent et se croisent sans aucun plan. J’en ai tiré le principe du sac : des anses tubulaires en cuir, portées parallèles ou entrelacées, et un corps aux plis asymétriques."], ["Générer une belle image, c’est facile. Garder la même direction artistique sur toute une série, c’est beaucoup plus dur, et ça demande une méthode. La mienne a quatre étapes : fixer les références, décider de l’image, guider le générateur, puis corriger un seul élément à la fois.", "Générer une belle image, c’est facile. Garder la même direction artistique sur toute une série, c’est beaucoup plus dur, et ça demande une méthode en quatre étapes."], ["Pour la lumière, j’ai testé quatre géométries sur la même pièce : le portail, la faille, l’ombre découpée et l’impact. Le sac et la matière restent identiques, seule la lumière change, et c’est elle qui décide du relief des plis du cuir et de l’ambiance de l’image.", "Pour la lumière, j’ai testé quatre géométries sur la même pièce. Le sac et la matière restent identiques, seule la lumière change, et c’est elle qui décide du relief des plis du cuir et de l’ambiance de l’image."], ["A Le portail · B La faille · C L’ombre découpée · D L’impact. Une pièce, quatre géométries de lumière.", "A Le portail · B La faille · C L’ombre découpée · D L’impact."], ["Une série générée par l’IA ne sort jamais propre du premier coup. Voici quatre erreurs de cette série : ce qui n’allait pas, comment je l’ai corrigé et le prompt utilisé. À chaque fois, je corrige un seul élément à partir de l’image validée, pour ne pas casser le reste.", "Une série générée par l’IA ne sort jamais propre du premier coup. Voici ce qui n’allait pas dans celle-ci et comment je l’ai corrigé."], ["Une marque complète : l’identité, le produit, l’image et le packaging viennent du même univers et peuvent accueillir les prochaines pièces. Sur 90 générations, j’ai gardé 24 images, et le même visage, le même sac et la même lumière tiennent sur toute la série.", "Une marque complète, qui peut accueillir les prochaines pièces. Sur 90 générations, j’ai gardé 24 images."]], "motion": [["Deux pièces où l'animation porte le récit. Inside out est une campagne de sensibilisation à la santé mentale, racontée en collage animé ; Rise est une pièce de typographie cinétique, conçue de l'idée à l'animation finale en une journée de brief. Les deux sont réalisées sous After Effects.", "Deux pièces où l'animation porte le récit."], ["Campagne de sensibilisation à la santé mentale sur l'anxiété sociale et le débordement d'émotions. Scénario, direction visuelle et animation sont les miens, en collage : yeux et lèvres découpés, papier froissé. Réalisée sous After Effects pour un concours motion entre les écoles du réseau My Digital School, où elle a obtenu la 2e place du jury.", "Campagne de sensibilisation à la santé mentale sur l'anxiété sociale et le débordement d'émotions. Scénario, direction visuelle et animation sont les miens, en collage : yeux et lèvres découpés, papier froissé. Réalisée pour un concours motion entre les écoles du réseau My Digital School, où elle a obtenu la 2e place du jury."], ["Typographie cinétique de 40 secondes, réalisée sous After Effects dans le cadre d'un brief imposé de 7 heures : il fallait imaginer l'univers visuel, écrire le scénario, dessiner le logo et animer l'ensemble dans le temps imparti.", "Typographie cinétique de 40 secondes, dans le cadre d'un brief imposé de 7 heures : il fallait imaginer l'univers visuel, écrire le scénario, dessiner le logo et animer l'ensemble dans le temps imparti."], ["Animation de 27 secondes pour l'Atelier Gargantua, qui réunit cuisine et céramique à Paris. Le personnage-logo, dessiné d'abord en croquis puis à la main, change d'accessoires selon les activités : atelier, bistrot, boutique. Storyboard, illustrations et animation sous After Effects, de ma main.", "Animation de 27 secondes pour l'Atelier Gargantua, qui réunit cuisine et céramique à Paris. Le personnage-logo, dessiné d'abord en croquis puis à la main, change d'accessoires selon les activités : atelier, bistrot, boutique. Storyboard, illustrations et animation, de ma main."], ["Deux pièces pensées pour l'écran du téléphone. L'animation de Tour de parole montre le parcours de l'utilisateur et les transitions entre les écrans, pour guider l'attention sans ralentir la lecture ; le promo Surf tient en seize secondes, en plein format vertical, avec du son.", "Deux pièces pensées pour l'écran du téléphone."], ["Promo en plein format vertical, avec du son, conçue pour le téléphone : une idée, seize secondes.", "Promo en plein format vertical, avec du son : une idée, seize secondes."], ["Deux boucles carrées de dix secondes pour D-Lab et Mon marché : un produit, une idée, comprise dès les premières secondes. Les deux tournent en boucle et sans son, pour se lire d'un coup d'œil dans un flux ou sur une page produit. Réalisées sous After Effects.", "Deux boucles carrées : un produit, une idée, comprise dès les premières secondes. Elles tournent sans son, pour se lire d'un coup d'œil dans un flux ou sur une page produit."], ["D-Lab : promo produit, 10 s, After Effects", "D-Lab · 10 s"], ["Mon marché : promo produits locaux, 10 s, After Effects", "Mon marché · 10 s"]]};
      var TEXTS_EN = {"greenly": [["The design system described the brand, but not how to compose a slide. I wrote that down: fixed text sizes, palette and icons, no decorative lines, dense slides split, original text left intact, rows aligned in comparisons. With these rules I then built the recurring blocks, from the cover to the closing slide.", "So I wrote these rules in six points, then built the recurring blocks."], ["Here is the workflow, from the design system to the export, with a human review in the middle. Claude produces, I read through each slide and fix it before the export. When an error comes back, I turn it into a new written rule, so I never fix the same thing twice.", "Here is the workflow, from the design system to the export, with a human review in the middle. An error that comes back becomes a written rule: I never fix the same thing twice."], ["Claude Design produces, I read each slide and fix it, then every recurring mistake becomes a new rule.", "Claude Design produces, I read each slide and fix it."], ["Claude carries out and proposes, I check and decide. Every task has a clear owner and the final decision is always human. Claude applies the rules and recomposes the content in the blocks; I read every slide, place the photos and approve the splits.", "Claude carries out and proposes, I check and decide: the final decision always stays human."], ["Here is what got stuck, what I changed in the rules and what is still open. Every blocker became a rule or a check, so I would not fall into the same trap again. The most telling: slides that were too dense, misaligned columns, a “clean” but wrong chart and the export to Google Slides.", "Here is what got stuck, what I changed in the rules and what is still open. Every blocker became a rule or a check, so I would not fall into the same trap again."], ["Icons missing from Google Slides are embedded as PNG. Altered icons and ligatures need checking after each export. The altered semi-bold is fixed by an Apps Script written with Claude.", "Missing icons are embedded as PNG. After each export, I check for altered icons and ligatures. The semi-bold is fixed by an Apps Script written with Claude."], ["Creative and regulatory approval always stay human: the AI prepares and proposes, the team decides.", "Both always stay human: the AI prepares and proposes, the team decides."], ["The result was promising but not deliverable: mixed text sizes, titles that moved around, slides that were too empty or too full.", "The result was promising, but not deliverable."]], "jane": [["Lianas twist and cross without any plan. I took the principle of the bag from them: tubular leather handles, worn parallel or intertwined, and a body with asymmetric folds. The images follow this move from the liana to the handle, then to the whole bag.", "Lianas twist and cross without any plan. I took the principle of the bag from them: tubular leather handles, worn parallel or intertwined, and a body with asymmetric folds."], ["Generating a good image is easy. Keeping the same art direction across a whole series is much harder and takes a method. Mine has four steps: fix the references, decide the image, guide the generator, then correct one element at a time.", "Generating a good image is easy. Keeping the same art direction across a whole series is much harder, and it takes a method in four steps."], ["For the light, I tested four geometries on the same piece: the portal, the crack, the cut-out shadow and the impact. The bag and the material stay identical, only the light changes, and it is the light that decides the relief of the leather folds and the mood of the image.", "For the light, I tested four geometries on the same piece. The bag and the material stay identical, only the light changes, and it is the light that decides the relief of the leather folds and the mood of the image."], ["A The portal · B The fissure · C Shadow cut · D The impact. One piece, four geometries of light.", "A The portal · B The fissure · C Shadow cut · D The impact."], ["A series generated by AI never comes out clean the first time. Here are four errors from this series: what went wrong, how I fixed it and the prompt I used. Each time I correct one element only, starting from the validated image, so that I do not break the rest.", "A series generated by AI never comes out clean the first time. Here is what went wrong in this one and how I fixed it."], ["A complete brand: identity, product, image and packaging come from the same world and can welcome the next pieces. Out of 90 generations I kept 24 images, and the same face, the same bag and the same light hold across the whole series.", "A complete brand that can welcome the next pieces. Out of 90 generations I kept 24 images."], ["A campaign in natural settings and in the studio, product shots and a light study. The bag, the face and the jewellery stay the same.", "A campaign in natural settings and in studio, product shots and a light study. The bag, the face and the jewellery stay the same."]], "motion": [["Two pieces where animation carries the story. Inside out is an awareness campaign about mental health, told as an animated collage; Rise is a kinetic typography piece, conceived from the idea to the final animation within a one-day brief. Both were made in After Effects.", "Two pieces where animation carries the story."], ["Awareness campaign about mental health, focusing on social anxiety and overflowing emotions. Script, art direction and animation are all mine, done as a collage: cut-out eyes and lips, crumpled paper. Made in After Effects for a motion contest between My Digital School network schools, where it won the jury's 2nd place.", "Awareness campaign about mental health, focusing on social anxiety and overflowing emotions. Script, art direction and animation are all mine, done as a collage: cut-out eyes and lips, crumpled paper. Made for a motion contest between My Digital School network schools, where it won the jury's 2nd place."], ["A 40-second kinetic typography piece, made in After Effects for a set 7-hour brief: I had to invent the visual world, write the script, draw the logo and animate everything within the time limit.", "A 40-second kinetic typography piece, for a set 7-hour brief: I had to invent the visual world, write the script, draw the logo and animate everything within the time limit."], ["27-second animation for Atelier Gargantua, which brings together cooking and ceramics in Paris. The logo character, drawn first as sketches and then by hand, changes accessories according to the activity: workshop, bistro, shop. Storyboard, illustrations and animation in After Effects, all by me.", "27-second animation for Atelier Gargantua, which brings together cooking and ceramics in Paris. The logo character, drawn first as sketches and then by hand, changes accessories according to the activity: workshop, bistro, shop. Storyboard, illustrations and animation, all by me."], ["Two pieces designed for the phone screen. The Tour de parole animation shows the user journey and the transitions between screens, guiding attention without slowing down reading; the Surf promo runs sixteen seconds, in full vertical format, with sound.", "Two pieces designed for the phone screen."], ["Promo in full vertical format, with sound, designed for the phone: one idea, sixteen seconds.", "Promo in full vertical format, with sound: one idea, sixteen seconds."], ["Two square ten-second loops for D-Lab and Mon marché: one product, one idea, understood within the first seconds. Both loop without sound, so they read at a glance in a feed or on a product page. Made in After Effects.", "Two square loops: one product, one idea, understood within the first seconds. They run without sound, so they read at a glance in a feed or on a product page."], ["D-Lab: product promo, 10 s, After Effects", "D-Lab · 10 s"], ["Mon marché: local products promo, 10 s, After Effects", "Mon marché · 10 s"]]};
      var TX = state.lang === 'fr' ? TEXTS : TEXTS_EN;
      if (state.patch && TX[state.case]) {
        var nrm = function (s) { return s.replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim(); };
        var leaves = [].filter.call(d.querySelectorAll('.kc-case-chapter *'), function (e) { return !e.children.length && !e.hidden; });
        TX[state.case].forEach(function (p) { var el = leaves.filter(function (e) { return nrm(e.textContent) === nrm(p[0]); })[0]; if (el) setText(el, p[1]); else console.warn('lab-text: не найден', p[0].slice(0, 60)); });
      }
      { var stripNb = function () { var w = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) { if (/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue; var v = n.nodeValue, o = v;
          v = v.replace(/\u00a0/g, ' ');
          v = v.replace(/(?<=^|[\s\u00a0(\u00ab\u2019'])([A-Za-z\u00c0-\u00ff]{1,2}|[Ll]es|[Dd]es|[Uu]ne|[Aa]ux|[Pp]ar|[Ss]ur|[Pp]our|[Dd]ans|[Ss]ans|[Qq]ui|[Qq]ue|[Cc]es|[Ss]es|[Mm]es|[Nn]os|[Vv]os|[Ss]on|[Ee]st|[Pp]as|[Mm]ais|[Tt]he|[Aa]nd|[Bb]ut|[Ff]or|[Uu]n) (?=\S)/g, function (m0, w1) { return w1 + '\u00a0'; });
          v = v.replace(/(\d) (?=[A-Za-z\u00c0-\u00ff%\u20ac])/g, '$1\u00a0');
          v = v.replace(/ ([:;?!\u00bb])/g, '\u00a0$1').replace(/\u00ab /g, '\u00ab\u00a0');
          if (v !== o) n.nodeValue = v; }
          d.querySelectorAll('.kc-case-chapter p, .kc-case-chapter dd, .kc-case-chapter .kc-case-text, .kc-case-hero-desc').forEach(function (el) { if (el.querySelector('p, dd, .kc-case-text')) return; var tw = d.createTreeWalker(el, NodeFilter.SHOW_TEXT), t, lastT = null; while ((t = tw.nextNode())) if (/ \S/.test(t.nodeValue)) lastT = t; if (!lastT) return; var v2 = lastT.nodeValue, k = v2.lastIndexOf(' '), tail = v2.slice(k + 1), k0 = v2.lastIndexOf(' ', k - 1), prevW = v2.slice(k0 + 1, k); var ragged = function () { var R = el.getBoundingClientRect(); if (R.width < 250) return false; var rg = d.createRange(); rg.selectNodeContents(el); var ln = {}; [].forEach.call(rg.getClientRects(), function (q) { var t = Math.round(q.top); ln[t] = Math.max(ln[t] || 0, q.right); }); var tops = Object.keys(ln).map(Number).sort(function (a, b) { return a - b; }); return tops.slice(0, -1).some(function (t) { return ln[t] - R.left < R.width * 0.66; }); };
            if (k > -1 && tail.indexOf('\u00a0') < 0 && (tail.length + prevW.length + 1) <= 26) { var before = lastT.nodeValue, wasRag = ragged(); lastT.nodeValue = v2.slice(0, k) + '\u00a0' + v2.slice(k + 1); if (!wasRag && ragged()) { lastT.nodeValue = before; el.setAttribute('data-lab-widow-ok', ''); } else el.removeAttribute('data-lab-widow-ok'); } }); }; stripNb(); setTimeout(stripNb, 400); setTimeout(stripNb, 1500); }
      setTimeout(function () { try { frame.contentWindow.dispatchEvent(new Event('resize')); } catch (e) {} drawGrid(); measureCpl(); }, 120);
    } catch (e) { console.error(e); }
  }
  function measureCpl() {
    try {
      var d = frame.contentDocument, out = [];
      d.querySelectorAll('.kc-case-chapter p.kc-case-text, .kc-case-chapter p.kc-case-intro').forEach(function (p) {
        var n = p.innerText.length; if (n < 90 || p.closest('.kc-case-hero-text,[data-kc-ai-tabs],.kc-case-callout')) return;
        var cs = frame.contentWindow.getComputedStyle(p), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5, b = p.getBoundingClientRect(), ln = Math.round(b.height / lh);
        if (ln >= 3) out.push({ c: Math.round(n / ln), w: Math.round(b.width) });
      });
      if (!out.length) { $('cpl').textContent = 'строка: —'; return; }
      out.sort(function (a, b) { return a.c - b.c; }); var m = out[Math.floor(out.length / 2)];
      $('cpl').textContent = 'строка: ~' + m.c + ' зн. · колонка ' + m.w + ' px';
      $('cpl').style.background = m.c > 80 ? '#ffd9d9' : m.c < 45 ? '#fff0c9' : '#d9f2dc';
    } catch (e) {}
  }
  function applyPatches() { applyVariants(); }

  function layout() {
    var avail = wrap.clientWidth - 32;
    var scale = state.fit && state.w > avail ? Math.max(.1, avail / state.w) : 1;
    frame.style.width = state.w + 'px'; frame.style.height = state.h + 'px';
    frame.style.transform = ov.style.transform = 'scale(' + scale + ')';
    setTimeout(function () { drawGrid(); measureCpl(); }, 160);
    stage.style.width = state.w * scale + 'px'; stage.style.height = state.h * scale + 'px';
    badge.style.right = '8px';
    drawGrid();
  }

  function refresh() {
    var d = describe(state.w);
    wI.value = state.w; rng.value = state.w; hI.value = state.h;
    var z = zoneOf(state.w);
    $('zone').className = 'zone ' + z; $('zone').textContent = z === 'mobile' ? 'телефон' : z === 'tablet' ? 'планшет' : 'десктоп';
    $('where').innerHTML = d.real ? '<b>' + d.text + '</b>' : d.text;
    document.querySelectorAll('.dev').forEach(function (e) { e.classList.toggle('on', +e.dataset.w === state.w); });
    document.querySelectorAll('.bp').forEach(function (e) { e.classList.toggle('on', Math.abs(+e.dataset.w - state.w) <= 8); });
    $('cur').textContent = state.w + '×' + state.h + ' · ' + d.text + ' · ' + state.lang.toUpperCase();
    layout();
  }

  function setSize(w, h) {
    state.w = Math.max(MIN, Math.min(MAX, Math.round(w)));
    if (h) state.h = h;
    refresh();
  }

  // The page is fetched live and put into the frame with hero.js swapped for the lab copy (tags rows). Always the current file of the repository.
  function loadPage() {
    var url = DATA[state.case].path[state.lang];
    fetch(url, { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (html) {
      html = html.replace('data-kc-layout="split"', 'data-kc-layout="dock"');
      frame.srcdoc = html;
    });
  }
  function setLang(l) {
    state.lang = l;
    $('fr').setAttribute('aria-pressed', l === 'fr'); $('en').setAttribute('aria-pressed', l === 'en');
    loadPage();
    refresh();
  }

  rng.addEventListener('input', function () { setSize(+rng.value); });
  wI.addEventListener('change', function () { setSize(+wI.value || state.w); });
  hI.addEventListener('change', function () { state.h = Math.max(320, +hI.value || state.h); refresh(); });
  $('fr').addEventListener('click', function () { setLang('fr'); });
  $('en').addEventListener('click', function () { setLang('en'); });
  $('grid').addEventListener('click', function () { state.grid = !state.grid; drawGrid(); });
  $('patch').addEventListener('click', function () { state.patch = !state.patch; applyPatches(); });
  document.querySelectorAll('[data-case]').forEach(function (b) { b.addEventListener('click', function () {
    state.case = b.dataset.case; document.querySelectorAll('[data-case]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); loadPage(); }); });
  ['dock'].forEach(function (k) { $('v-' + k).addEventListener('change', function () { state[k] = this.value; applyVariants(); }); });
  function toggleUI() { var b = document.querySelector('.bar'), h = b.style.display === 'none'; b.style.display = h ? '' : 'none'; document.querySelector('.hint') && 0; layout(); }
  $('hideui').addEventListener('click', toggleUI);
  $('fit').addEventListener('change', function () { state.fit = this.checked; layout(); });
  $('reload').addEventListener('click', function () { loadPage(); });
  addEventListener('resize', layout);

  function onKey(e) {
    var t = e.target;
    if (t && (t.isContentEditable || /^(TEXTAREA|SELECT)$/.test(t.tagName) || (t.tagName === 'INPUT' && t.type !== 'range'))) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'g' || e.key === 'G') { if (!e.repeat) { state.grid = !state.grid; drawGrid(); } return; }
    if (e.key === 'h' || e.key === 'H') { if (!e.repeat) toggleUI(); return; }
    if (e.key === 'p' || e.key === 'P') { if (!e.repeat) { state.patch = !state.patch; applyPatches(); } return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); setSize(state.w + (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 10 : 1));
    }
  }
  addEventListener('keydown', onKey);
  frame.addEventListener('load', function () {
    try { frame.contentWindow.addEventListener('keydown', onKey); } catch (e) {}
    applyPatches();
  });

  // ---- notes ----
  function save() { store.set('jane-lab-notes', notes); renderNotes(); }
  function scrollOf() { try { return Math.round(frame.contentWindow.scrollY); } catch (e) { return 0; } }
  function renderNotes() {
    $('cnt').textContent = notes.length;
    var real = notes.filter(function (n) { return n.real; }), btw = notes.filter(function (n) { return !n.real; });
    var out = '';
    function group(title, arr) {
      if (!arr.length) return;
      out += '<h3>' + title + ' (' + arr.length + ')</h3>';
      arr.sort(function (a, b) { return a.w - b.w; }).forEach(function (n) {
        out += '<div class="note"><div class="meta"><span>' + n.w + '×' + n.h + ' · ' + n.lang.toUpperCase() + ' · ' + n.where + '</span><button class="del" data-del="' + n.id + '" title="Удалить">✕</button></div>' +
          esc(n.text) + '<div class="meta"><button class="go" data-go="' + n.id + '">показать</button><span>скролл ' + n.y + '</span></div></div>';
      });
    }
    group('Реальные экраны — чинить первыми', real);
    group('Между экранами — во вторую очередь', btw);
    $('list').innerHTML = out || '<p class="hint" style="padding:12px 0">Пока пусто. Тяни ползунок, найди сломанное место, пиши заметку — она запомнит ширину, язык и место на странице.</p>';
  }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }).replace(/\n/g, '<br>'); }
  $('notesbtn').addEventListener('click', function () {
    var o = $('notes').classList.toggle('open'); this.setAttribute('aria-pressed', o); layout();
  });
  $('addnote').addEventListener('click', function () {
    var t = $('txt').value.trim(); if (!t) return;
    var d = describe(state.w);
    notes.push({ id: Date.now(), w: state.w, h: state.h, lang: state.lang, real: d.real, where: d.real ? d.label : d.text, text: t, y: scrollOf() });
    $('txt').value = ''; save();
  });
  $('list').addEventListener('click', function (e) {
    var g = e.target.getAttribute('data-go'), d = e.target.getAttribute('data-del');
    if (g) { var n = notes.filter(function (x) { return String(x.id) === g; })[0]; if (!n) return;
      var go = function () { setSize(n.w, n.h); setTimeout(function () { try { frame.contentWindow.scrollTo(0, n.y); } catch (e) {} }, 150); };
      if (n.lang !== state.lang) { state.lang = n.lang; frame.addEventListener('load', function once() { frame.removeEventListener('load', once); go(); }); setLang(n.lang); } else go(); }
    if (d) { notes = notes.filter(function (x) { return String(x.id) !== d; }); save(); }
  });
  $('clear').addEventListener('click', function () { if (notes.length && confirm('Удалить все заметки?')) { notes = []; save(); } });
  $('copy').addEventListener('click', function () {
    var real = notes.filter(function (n) { return n.real; }).sort(function (a, b) { return a.w - b.w; });
    var btw = notes.filter(function (n) { return !n.real; }).sort(function (a, b) { return a.w - b.w; });
    function line(n) { return '- [' + n.w + '×' + n.h + ', ' + n.lang.toUpperCase() + ', ' + n.where + ', скролл ' + n.y + ' px] ' + n.text.replace(/\n/g, ' '); }
    var md = '# Правки по адаптиву кейса Jane\n\nИсточник: адаптив-лаборатория (iframe реальной страницы, ширина окна = ширина viewport).\n\n' +
      '## 1. Реальные экраны (приоритет)\n' + (real.map(line).join('\n') || '- нет') + '\n\n' +
      '## 2. Между экранами (во вторую очередь)\n' + (btw.map(line).join('\n') || '- нет') + '\n';
    var done = function () { var b = $('copy'), o = b.textContent; b.textContent = 'Скопировано ✓'; setTimeout(function () { b.textContent = o; }, 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(md).then(done, function () { prompt('Скопируй:', md); }); else prompt('Скопируй:', md);
  });

  // init: default height fits the stage
  $('v-dock').value = state.dock;
  state.h = 790; /* окно браузера на MacBook 1440×900 (экран минус меню и панель браузера) — по нему правило 85% */
  renderNotes(); refresh(); loadPage();
})();
