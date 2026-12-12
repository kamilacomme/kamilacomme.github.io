/* Аудит расстояний (11-12): window.__audit('greenly') → нарушения «внутри ≥ снаружи». Видимые края: текст с обрезкой, плашки, линии, медиа. */
window.__audit = async function (cs) {
  document.querySelector('[data-case=' + cs + ']').click(); await new Promise(function (r) { setTimeout(r, 5000); });
  var d = document.getElementById('fr_').contentDocument;
  var vis = function (e) { var r = e.getBoundingClientRect(); return r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.hidden; };
  var painted = function (e) { var s = getComputedStyle(e); return s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent'; };
  var own = function (n) { return [].some.call(n.childNodes, function (x) { return x.nodeType === 3 && x.textContent.trim(); }); };
  function box(e) { if (painted(e) || /^(IMG|VIDEO)$/.test(e.tagName)) { var r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom }; }
    var t = 1e9, b = -1e9; var add = function (r) { t = Math.min(t, r.top); b = Math.max(b, r.bottom); };
    if (own(e)) add(e.getBoundingClientRect());
    (function walk(n) { [].forEach.call(n.children, function (c) { if (!vis(c)) return; if (painted(c) || /^(IMG|VIDEO|PICTURE|svg|CANVAS)$/.test(c.tagName)) { add(c.getBoundingClientRect()); return; } if (own(c)) add(c.getBoundingClientRect()); walk(c); }); })(e);
    [].forEach.call(e.querySelectorAll('*'), function (c) { if (!vis(c)) return; var s = getComputedStyle(c), r = c.getBoundingClientRect(); if (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none') { t = Math.min(t, r.top); b = Math.max(b, r.top); } if (parseFloat(s.borderBottomWidth) > 0 && s.borderBottomStyle !== 'none') { t = Math.min(t, r.bottom); b = Math.max(b, r.bottom); } });
    if (t > b) { var q = e.getBoundingClientRect(); return { t: q.top, b: q.bottom }; } return { t: t, b: b }; }
  var ITEM = 'li, .kc-case-principle, .kc-case-table-row, .kc-case-compare-row, .kc-case-figure, .kc-case-nrow, .kc-case-card, .kc-case-anat-row, .kc-case-bar, .kc-case-stage';
  var bad = [], rows = [];
  d.querySelectorAll('.kc-case-chapter').forEach(function (ch) { var prev = null, pmx = 0, pn = '';
    [].filter.call(ch.children, vis).forEach(function (k) { var bk = box(k); var name = k.dataset.kcBlock || String(k.className).split(' ').filter(function (x) { return x.indexOf('kc-') === 0; })[0] || k.tagName;
      var out = prev ? Math.round(bk.t - prev.b) : null, inner = [];
      var fr0 = k.querySelector('.kc-case-group-label') && k.querySelector('.kc-case-compare-row'); if (prev && fr0) out = Math.round(box(fr0).t - prev.b);
      var its = [].filter.call(k.querySelectorAll(ITEM), vis).filter(function (x) { return !x.parentElement.closest(ITEM); }); var g = new Map(); its.forEach(function (x) { var p = x.parentElement; if (!g.has(p)) g.set(p, []); g.get(p).push(x); });
      g.forEach(function (list) { if (list.length < 2) return; var bx = list.map(box); for (var i = 0; i < bx.length - 1; i++) for (var j = i + 1; j < bx.length; j++) if (bx[j].t >= bx[i].b - 2) { inner.push(Math.round(bx[j].t - bx[i].b)); break; } });
      var mx = inner.length ? Math.max.apply(null, inner) : 0;
      if (out != null && mx && out <= mx) bad.push(ch.id + ': ' + name + ' внутри ' + mx + ' ≥ сверху ' + out);
      if (pmx && out != null && out <= pmx) bad.push(ch.id + ': ' + pn + ' внутри ' + pmx + ' ≥ до ' + name + ' ' + out);
      rows.push([ch.id.replace('chapter-', ''), name, out, inner.join('/')].join(' ')); prev = bk; pmx = mx; pn = name; }); });
  return { bad: bad, rows: rows };
};