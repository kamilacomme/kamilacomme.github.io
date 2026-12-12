/* Проверка по спецификации (11-12, v3): каждое расстояние сравнивается с правилом. window.__spec('jane') */
window.__SPEC = { title_text: 16, title_content: 16, item: 32, kv: 16, text_block: 32, media: 24, block: 64, section: 128, statement: 128, chapter: 192, caption: 8 };
window.__spec = async function (cs) {
  document.querySelector('[data-case=' + cs + ']').click(); await new Promise(function (r) { setTimeout(r, 5000); });
  var S = window.__SPEC, d = document.getElementById('fr_').contentDocument, out = [], n = 0;
  var vis = function (e) { var r = e.getBoundingClientRect(); return r.height > 0 && !e.hidden && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).position !== 'absolute'; };
  var painted = function (e) { var s = getComputedStyle(e); return s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent'; };
  var own = function (x) { return [].some.call(x.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); }); };
  function box(e) { if (painted(e) || /^(IMG|VIDEO)$/.test(e.tagName)) { var r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom }; }
    var t = 1e9, b = -1e9; var add = function (r) { if (r.height <= 0) return; t = Math.min(t, r.top); b = Math.max(b, r.bottom); };
    if (own(e)) add(e.getBoundingClientRect());
    (function walk(x) { [].forEach.call(x.children, function (c) { if (!vis(c)) return; if (painted(c) || /^(IMG|VIDEO|PICTURE|svg|CANVAS)$/.test(c.tagName) || c.classList.contains('kc-compare')) { add(c.getBoundingClientRect()); return; } if (own(c)) add(c.getBoundingClientRect()); walk(c); }); })(e);
    [e].concat([].slice.call(e.querySelectorAll('*'))).forEach(function (c) { if (!vis(c)) return; var s2 = getComputedStyle(c), r2 = c.getBoundingClientRect(); if (parseFloat(s2.borderTopWidth) > 0 && s2.borderTopStyle !== 'none') add({ top: r2.top, bottom: r2.top + 1, height: 1 }); if (parseFloat(s2.borderBottomWidth) > 0 && s2.borderBottomStyle !== 'none') add({ top: r2.bottom - 1, bottom: r2.bottom, height: 1 }); });
    if (t > b) { var q = e.getBoundingClientRect(); return { t: q.top, b: q.bottom }; } return { t: t, b: b }; }
  var gap = function (a, b) { return Math.round(box(b).t - box(a).b); };
  var chk = function (where, a, b, want) { if (!a || !b || !vis(a) || !vis(b)) return; n++; var g = gap(a, b); if (Math.abs(g - want) > 3) out.push(where + ': ' + g + ' вместо ' + want); };
  var bt = function (k) { return k.dataset.kcBlock || (k.classList.contains('kc-case-chapter-title') ? 'title' : k.classList.contains('kc-case-ai') ? 'ai' : k.tagName); };
  var TITLED = /^(title-table|stat-bars|stat-grid|prompt-anatomy)$/;
  var chs = [].filter.call(d.querySelectorAll('.kc-case-chapter'), vis), prevLast = null;
  chs.forEach(function (ch) {
    var kids = [].filter.call(ch.children, vis), name = ch.id.replace('chapter-', '');
    if (prevLast && kids[0]) chk(name + ' глава ← предыдущая', prevLast, kids[0], S.chapter);
    for (var i = 1; i < kids.length; i++) { var a = kids[i - 1], b = kids[i], A = bt(a), B = bt(b), w;
      if (A === 'hero-reveal') continue;
      if (A === 'title') w = B === 'subheading' ? S.item : S.title_text;
      else if (/^(lead|quote)$/.test(A) || /^(lead|quote)$/.test(B)) w = S.statement;
      else if (B === 'subheading') w = S.section;
      else if (TITLED.test(B)) w = S.section;
      else if (A === 'subheading') w = B === 'text-6' ? S.title_text : (/^(principles-list|numbered-rows|columns-3|title-table|two-columns|stat-grid|stat-bars)$/.test(B) ? S.item : S.title_content);
      else if (/^(chapter-intro|text-6)$/.test(A) && B === 'callout') w = S.item;
      else if (/^(chapter-intro|text-6)$/.test(A) && B === 'two-columns') w = 48;
      else if (A === 'text-6' && B === 'text-6') w = S.title_text;
      else if (/^(image-full|image-pair|image-row-3|sequence)$/.test(A) && /^(image-full|image-pair|image-row-3|sequence)$/.test(B)) w = S.media;
      else w = S.block;
      chk(name + ' ' + A + ' → ' + B, a, b, w); }
    prevLast = kids[kids.length - 1];
    /* внутри блоков */
    ch.querySelectorAll('.kc-case-stat-title, .kc-case-ttable-title, .kc-case-anat-title, .kc-case-subhead').forEach(function (h) { var nx = h.nextElementSibling; while (nx && !vis(nx)) nx = nx.nextElementSibling; if (!nx) return; chk(name + ' заголовок «' + h.textContent.trim().slice(0, 18) + '» → ' + (nx.className || nx.tagName).toString().split(' ')[0], h, nx, /text|desc/.test(nx.className) ? S.title_text : (/table|bars|figures/.test(nx.className) ? S.item : S.title_content)); });
    ch.querySelectorAll('.kc-case-stat-desc, .kc-case-anat-col > .kc-case-text').forEach(function (t) { var nx = t.nextElementSibling; while (nx && !vis(nx)) nx = nx.nextElementSibling; if (nx) chk(name + ' текст блока → содержимое', t, nx, S.text_block); });
    ch.querySelectorAll('.kc-case-principle[data-lab-stack], .kc-case-card, .kc-case-nrow, .kc-case-compare-row').forEach(function (it) { var k = [].filter.call(it.children, vis); var ti = k.find(function (x) { return /title/.test(x.className); }); var tx = k.find(function (x) { return /kc-case-text/.test(x.className); }); if (ti && tx && box(tx).t > box(ti).b - 2) chk(name + ' пункт: название → текст', ti, tx, S.title_text); });
    var lists = new Map(); ch.querySelectorAll('.kc-case-principle, .kc-case-card, .kc-case-nrow, .kc-case-anat-row, .kc-case-table-row, .kc-lab-meta > div, .kc-case-compare-row').forEach(function (it) { if (!vis(it)) return; var p = it.parentElement; if (!lists.has(p)) lists.set(p, []); lists.get(p).push(it); });
    lists.forEach(function (l) { for (var j = 1; j < l.length; j++) { var a = l[j - 1], b = l[j]; if (box(b).t < box(a).b - 2) continue; var kv = /anat-row|table-row/.test(a.className) || a.parentElement.classList.contains('kc-lab-meta') || (a.classList.contains('kc-case-principle') && !a.hasAttribute('data-lab-stack')) || parseFloat(getComputedStyle(b).borderTopWidth) > 0; var two = a.classList.contains('kc-case-compare-row'); if (two) { var grp = a.closest('.kc-case-compare'), idx = [].indexOf.call(a.parentElement.children, a); var mx = 0; grp.querySelectorAll('.kc-case-compare-list').forEach(function (L) { var c = L.children[idx]; if (c) mx = Math.max(mx, box(c).b); }); n++; var g2 = Math.round(box(b).t - mx); if (Math.abs(g2 - S.item) > 3) out.push(name + ' строка таблицы пар: ' + g2 + ' вместо ' + S.item); } else chk(name + ' ' + (kv ? 'строка ключ-значение' : 'пункт ↔ пункт') + ' «' + a.textContent.trim().slice(0, 14) + '»', a, b, kv ? S.kv : S.item); } });
    ch.querySelectorAll('.kc-case-group-label').forEach(function (h) { var r1 = h.parentElement.querySelector('.kc-case-compare-row'); if (r1) chk(name + ' линия шапки → первая строка', h, r1, 16); });
    ch.querySelectorAll('.kc-case-caption').forEach(function (c) { if (c.closest('.kc-case-block--palette-swatches, .kc-case-block--logo-showcase')) return; var pv = c.previousElementSibling; while (pv && !vis(pv)) pv = pv.previousElementSibling; if (pv) chk(name + ' подпись', pv, c, S.caption); });
  });
  return { проверено: n, ошибок: out.length, список: out };
};