/* 11-12 v7: проверки токенов, линий и повторов. window.__tokens('jane'), window.__lines('jane'), window.__dup('jane') */
window.__labOpen = async function (cs) { document.querySelector('[data-case=' + cs + ']').click(); await new Promise(function (r) { setTimeout(r, 5500); }); return document.getElementById('fr_').contentDocument; };
window.__visEls = function (d) { return [].filter.call(d.querySelectorAll('.kc-case-chapter *, .kc-case-block--hero-reveal *'), function (e) { var r = e.getBoundingClientRect(); if (!r.height || !r.width || e.closest('[hidden], dialog:not([open])')) return false; var s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none'; }); };
window.__tokens = async function (cs) {
  var d = await __labOpen(cs), w = d.defaultView, root = getComputedStyle(d.documentElement), probe = d.createElement('i'); d.body.appendChild(probe);
  var COLORS = {}; for (var k = 0; k < root.length; k++) { var nm = root[k]; if (nm.indexOf('--') !== 0) continue; var v = root.getPropertyValue(nm).trim(); if (!/^(#|rgb|hsl|oklch|color)/.test(v)) continue; probe.style.color = ''; probe.style.color = v; var c = getComputedStyle(probe).color; COLORS[c] = nm; }
  probe.remove();
  var SP = [0, 1, 2, 4, 8, 16, 24, 32, 40, 48, 64, 80, 96, 128, 192], RAD = [0, 4, 9999], out = { цвета: {}, отступы: {}, радиусы: {} };
  var name = function (e) { return (e.className && e.className.baseVal === undefined ? String(e.className).split(' ')[0] : e.tagName) || e.tagName; };
  var add = function (grp, key, e) { if (!out[grp][key]) out[grp][key] = name(e) + ' «' + (e.textContent || '').trim().slice(0, 18) + '»'; };
  __visEls(d).forEach(function (e) { var s = getComputedStyle(e); if (e.closest('.kc-case-swatch-chip, .kc-case-block--palette-swatches .kc-case-swatch')) return;
    var own = [].some.call(e.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); });
    if (own && !COLORS[s.color]) add('цвета', 'текст ' + s.color, e);
    if (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && !COLORS[s.backgroundColor]) add('цвета', 'фон ' + s.backgroundColor, e);
    ['Top', 'Bottom', 'Left', 'Right'].forEach(function (sd) { if (parseFloat(s['border' + sd + 'Width']) > 0 && s['border' + sd + 'Style'] !== 'none') { var bc = s['border' + sd + 'Color']; if (bc !== 'rgba(0, 0, 0, 0)' && !COLORS[bc]) add('цвета', 'линия ' + bc, e); } });
    ['marginTop', 'marginBottom', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight', 'rowGap', 'columnGap'].forEach(function (pr) { var v = parseFloat(s[pr]); if (isNaN(v) || s[pr] === 'normal') return; v = Math.round(Math.abs(v) * 10) / 10; if (SP.indexOf(v) < 0 && !(pr === 'marginTop' && e.style.marginTop === '' && /acc-row|drawer-row/.test(e.className)) && !(pr === 'columnGap' && /^(inline|block)$/.test(s.display))) add('отступы', pr + ' ' + v, e); });
    var rr = parseFloat(s.borderTopLeftRadius); if (rr && RAD.indexOf(Math.round(rr)) < 0 && rr < 1000 && !/%/.test(s.borderTopLeftRadius)) add('радиусы', String(rr), e);
  });
  return out;
};
window.__lines = async function (cs) {
  var d = await __labOpen(cs), out = { разрешены: {}, лишние: [] };
  var OK = '.kc-case-callout, .kc-case-principle:not([data-lab-stack]), .kc-case-block--columns-3 li.kc-case-card, .kc-case-group-label, .kc-case-table-row, .kc-case-anat-row, .kc-lab-meta > div, .kc-acc-row, .kc-drawer-row, .kc-case-ai-tab, .kc-drawer-head, [class*="dock"], [class*="dock"] *, .kc-case-tag';
  __visEls(d).forEach(function (e) { var s = getComputedStyle(e), sides = ['Top', 'Bottom', 'Left', 'Right'].filter(function (sd) { return parseFloat(s['border' + sd + 'Width']) > 0 && s['border' + sd + 'Style'] !== 'none' && s['border' + sd + 'Color'] !== 'rgba(0, 0, 0, 0)'; }); if (!sides.length || sides.length === 4) return;
    var nm = String(e.className).split(' ')[0] || e.tagName; if (e.matches(OK)) { out.разрешены[nm] = (out.разрешены[nm] || 0) + 1; return; }
    out.лишние.push(nm + ' (' + sides.join('+') + ') «' + e.textContent.trim().slice(0, 24) + '»'); });
  /* псевдоэлементы с линиями */
  __visEls(d).forEach(function (e) { ['::before', '::after'].forEach(function (ps) { var s = getComputedStyle(e, ps); if (s.content === 'none' || s.content === 'normal') return; var sd4 = ['Top', 'Bottom', 'Left', 'Right'].filter(function (x) { return parseFloat(s['border' + x + 'Width']) > 0 && s['border' + x + 'Style'] !== 'none'; }); if (sd4.length && sd4.length < 4 && !e.matches(OK)) out.лишние.push(String(e.className).split(' ')[0] + ps + ' «' + e.textContent.trim().slice(0, 20) + '»'); }); });
  return out;
};
window.__dup = async function (cs) {
  var d = await __labOpen(cs), out = [];
  var STOP = /^(dans|avec|pour|sans|elle|elles|cette|cela|ceux|leur|leurs|plus|tout|tous|toute|toutes|sont|être|fait|faire|comme|mais|aussi|très|entre|chaque|même|encore|deux|trois|quatre|avant|après|that|this|with|from|have|were|what|which|their|there|then|than|into|also|each)$/;
  var words = function (t) { return (t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]{4,}/g) || []).filter(function (x) { return !STOP.test(x); }); };
  var stem = function (x) { return x.slice(0, 6); };
  var units = function (ch) { return [].filter.call(ch.querySelectorAll('.kc-case-intro, .kc-case-text, .kc-case-subhead, .kc-case-item-title, .kc-case-principle-title, .kc-case-callout, .kc-case-caption, .kc-case-label, .kc-case-code-label, .kc-case-stat-title, .kc-case-ttable-title, .kc-case-anat-title, .kc-case-group-label, .kc-case-lead, .kc-case-quote-text, figcaption'), function (e) { return e.getBoundingClientRect().height && !e.closest('[hidden], [data-lab-hid]') && !e.querySelector('.kc-case-text, .kc-case-intro, .kc-case-lead'); }).filter(function (e, i, arr) { return !arr.some(function (o) { return o !== e && o.contains(e); }); }); };
  var sents = {};
  d.querySelectorAll('.kc-case-chapter').forEach(function (ch) { var U = units(ch), nm = ch.id.replace('chapter-', '');
    var W = U.map(function (e) { return words(e.textContent).map(stem); });
    for (var a = 0; a < U.length; a++) for (var b = a + 1; b < U.length; b++) { var A = W[a], B = W[b]; if (A.length < 3 || B.length < 3) continue; if (U[a].matches('.kc-case-caption, figcaption') || U[b].matches('.kc-case-caption, figcaption')) continue; /* 11-12: подпись может повторять слова текста (решение Камилы) */
      var sb = {}; B.forEach(function (x) { sb[x] = 1; }); var sh = A.filter(function (x, i) { return sb[x] && A.indexOf(x) === i; });
      var ratio = sh.length / Math.min(new Set(A).size, new Set(B).size);
      if (sh.length >= 4 && ratio >= 0.6 && !(U[a].closest('.kc-case-compare-group') && U[b].closest('.kc-case-compare-group') && U[a].closest('.kc-case-compare-group') !== U[b].closest('.kc-case-compare-group'))) out.push(nm + ': «' + U[a].textContent.trim().slice(0, 30) + '» ↔ «' + U[b].textContent.trim().slice(0, 30) + '» (общие: ' + sh.slice(0, 6).join(', ') + ')'); }
    /* вступление пересказывает пункты: доля слов вступления, которые есть в пунктах ниже */
    var intro = U.filter(function (e) { return e.classList.contains('kc-case-intro') || e.closest('.kc-case-block--text-6'); });
    intro.forEach(function (it) { var iw = words(it.textContent).map(stem); if (iw.length < 9) return; var rest = {}; U.forEach(function (e, k) { if (e !== it && it.compareDocumentPosition(e) & 4) W[k].forEach(function (x) { rest[x] = 1; }); }); var hit = iw.filter(function (x) { return rest[x]; }).length; if (hit / iw.length >= 0.55) out.push(nm + ': вступление на ' + Math.round(hit / iw.length * 100) + '% пересказывает то, что ниже: «' + it.textContent.trim().slice(0, 40) + '»'); });
    U.forEach(function (e) { e.textContent.split(/(?<=[.!?])\s+/).forEach(function (sn) { var k = words(sn).join(' '); if (k.split(' ').length < 4) return; (sents[k] = sents[k] || []).push(nm); }); });
  });
  Object.keys(sents).forEach(function (k) { if (sents[k].length > 1) out.push('одна и та же фраза в: ' + sents[k].join(', ') + ' — ' + k.slice(0, 50)); });
  return out;
};