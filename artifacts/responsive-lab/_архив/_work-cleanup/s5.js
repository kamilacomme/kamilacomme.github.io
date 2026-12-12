/* Проверка на принципы (11-12, v6), не зависит от таблицы правил:
   P1 большой отступ (>= 96) только перед настоящим заголовком (шрифт >= 20 по факту) или большим текстом;
   P2 перед заголовком >= 20 отступ не меньше 96 (кроме сразу после заголовка главы);
   P3 у заголовка и метки расстояние до своего содержимого меньше, чем до предыдущего элемента (родитель/ребёнок). window.__gaps('greenly') */
window.__gaps = async function (cs) {
  document.querySelector('[data-case=' + cs + ']').click(); await new Promise(function (r) { setTimeout(r, 5500); });
  var d = document.getElementById('fr_').contentDocument, out = [];
  var vis = function (e) { var r = e.getBoundingClientRect(); var s = getComputedStyle(e); return r.height > 0 && r.width > 0 && !e.hidden && s.visibility !== 'hidden' && s.position !== 'absolute' && s.position !== 'fixed' && !e.closest('dialog, [hidden]'); };
  var own = function (x) { return [].some.call(x.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); }); };
  var painted = function (e) { var s = getComputedStyle(e); return s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent'; };
  var leaves = [];
  d.querySelectorAll('.kc-case-chapter *').forEach(function (e) { if (!vis(e)) return; var media = /^(IMG|VIDEO)$/.test(e.tagName) || painted(e) || e.classList.contains('kc-compare'); var txt = (own(e) || e.classList.contains('kc-case-lead')) && /^(block|list-item|grid|flex)$/.test(getComputedStyle(e).display); if (!media && !txt) return; if (e.parentElement.closest('.kc-compare, .kc-case-frame, .kc-video-frame') && !e.classList.contains('kc-compare')) return; var r = e.getBoundingClientRect(); var s = getComputedStyle(e); leaves.push({ e: e, t: r.top, b: r.bottom, l: r.left, r: r.right, fs: txt ? parseFloat(s.fontSize) : 0, fw: txt ? parseInt(s.fontWeight) : 0, up: s.textTransform === 'uppercase', media: media }); });
  var name = function (L) { return (L.e.textContent || L.e.tagName).trim().replace(/\s+/g, ' ').slice(0, 26); };
  var over = function (a, b) { return Math.min(a.r, b.r) - Math.max(a.l, b.l) > 8; };
  var above = function (L) { var best = null; leaves.forEach(function (o) { if (o === L || o.b > L.t + 1 || !over(o, L)) return; if (!best || o.b > best.b) best = o; }); return best; };
  var below = function (L) { var best = null; leaves.forEach(function (o) { if (o === L || o.t < L.b - 1 || !over(o, L)) return; if (!best || o.t < best.t) best = o; }); return best; };
  leaves.forEach(function (L) {
    if (L.media || L.e.closest('.kc-case-block--hero-reveal, .kc-case-figure, .kc-case-bars, .kc-case-tags')) return; var cell = leaves.some(function (o) { return o !== L && !o.media && o.t < L.b - 2 && o.b > L.t + 2 && !over(o, L); }); if (cell && !L.up) return; var A = above(L), B = below(L); if (!A) return; var blk = L.e.closest('.kc-case-block'); if (blk && blk.matches('.kc-case-block--lead, .kc-case-block--quote')) return; var ga = Math.round(L.t - A.b), gb = B ? Math.round(B.t - L.b) : null;
    var heading = L.fs >= 20 || L.e.closest('.kc-case-block--lead, .kc-case-block--quote');
    if (ga >= 92 && !heading && !L.e.closest('.kc-acc-row') && !A.e.closest('.kc-case-block--lead, .kc-case-block--quote') && !L.e.closest('.kc-case-chapter-title')) out.push('P1 большой отступ ' + ga + ' перед «' + name(L) + '» (не заголовок)');
    if (L.fs >= 20 && L.fw >= 600 && ga < 92 && !A.e.closest('.kc-case-chapter-title') && !L.e.closest('.kc-case-chapter-title')) out.push('P2 заголовку «' + name(L) + '» мало места сверху: ' + ga);
    var isHead = (L.fw >= 600 && L.fs >= 16) || L.up;
    if (isHead && gb != null && ga > 0 && gb >= ga && !L.e.closest('.kc-case-tags, .kc-compare')) out.push('P3 «' + name(L) + '» ближе к предыдущему (' + ga + ') чем к своему (' + gb + ')');
  });
  /* P4: «на глаз» отступ меряется до первого заметного элемента (текст >= 14 или медиа), а не до светлой метки 12 или линии */
  d.querySelectorAll('.kc-case-chapter').forEach(function (ch) { var kids = [].filter.call(ch.children, vis);
    for (var k = 1; k < kids.length; k++) { var A = kids[k - 1], B = kids[k];
      var inA = leaves.filter(function (L) { return A.contains(L.e); }), inB = leaves.filter(function (L) { return B.contains(L.e); }); if (!inA.length || !inB.length) continue;
      var bot = Math.max.apply(null, inA.map(function (L) { return L.b; })), top = Math.min.apply(null, inB.map(function (L) { return L.t; }));
      var heavy = inB.filter(function (L) { return L.media || L.fs >= 14; }); if (!heavy.length) continue; var ht = Math.min.apply(null, heavy.map(function (L) { return L.t; }));
      var raw = Math.round(top - bot), eff = Math.round(ht - bot); if (raw < 92 && eff > 96) out.push('P4 на глаз ' + eff + ' (по CSS ' + raw + ') перед «' + (B.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 26) + '» — почти как раздел'); } });
  /* P5: многострочный крупный заголовок (>= 28): от него до следующего текста на глаз (база → верх заглавных) минимум в 1,8 раза больше межстрочного */
  var met = function (el) { var st = getComputedStyle(el), c = d.createElement('canvas').getContext('2d'); c.font = st.fontStyle + ' ' + st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily; var m = c.measureText('H'); return { asc: m.fontBoundingBoxAscent, des: m.fontBoundingBoxDescent, cap: m.actualBoundingBoxAscent, lh: parseFloat(st.lineHeight) || parseFloat(st.fontSize) * 1.2, trim: st.textBoxTrim && st.textBoxTrim !== 'none' }; };
  [].filter.call(d.querySelectorAll('h1, h2, .kc-case-title'), function (e) { var f0 = getComputedStyle(e).fontSize; return e.getBoundingClientRect().height && parseFloat(f0) >= 28 && ![].some.call(e.querySelectorAll('*'), function (c) { return c.getBoundingClientRect().height && getComputedStyle(c).fontSize !== f0; }); }).forEach(function (h) {
    var rg = d.createRange(); rg.selectNodeContents(h); var tops = []; [].forEach.call(rg.getClientRects(), function (q) { var t = Math.round(q.top); if (tops.indexOf(t) < 0 && !tops.some(function (x) { return Math.abs(x - t) < 8; })) tops.push(t); }); if (tops.length < 2) return;
    var M = met(h), inter = M.trim ? M.lh - M.cap : M.lh - M.cap; var R = h.getBoundingClientRect(), base = M.trim ? R.bottom : R.bottom - (M.lh - (M.asc + M.des)) / 2 - M.des;
    var nx = h.nextElementSibling; while (nx && !nx.getBoundingClientRect().height) nx = nx.nextElementSibling; if (!nx) return; var N = met(nx), NR = nx.getBoundingClientRect(), capTop = N.trim ? NR.top : NR.top + (N.lh - (N.asc + N.des)) / 2 + N.asc - N.cap;
    var g = Math.round(capTop - base); if (g < inter * 1.8) out.push('P5 «' + h.textContent.trim().slice(0, 24) + '»: межстрочное ' + Math.round(inter) + ', до текста ниже ' + g + ' (нужно ≥ ' + Math.round(inter * 1.8) + ')'); });
  /* P6: блок с фото/видео целиком виден на экране — не выше 85% высоты окна (правило Камилы 10-12) */
  var VH = d.defaultView.innerHeight * 0.85;
  d.querySelectorAll('.kc-case-chapter > *').forEach(function (b) { if (!b.getBoundingClientRect().height || !b.querySelector('img, video')) return; var unit = b.matches('.kc-case-ai') ? [].filter.call(b.querySelectorAll('.kc-case-block--ai-episode'), function (x) { return !x.hidden; })[0] || b : b; var h = Math.round(unit.getBoundingClientRect().height); var med = [].filter.call(unit.querySelectorAll('img, video'), function (m) { return m.getBoundingClientRect().height > VH; }); if (med.length) out.push('P6 фото/видео выше 85% окна (' + Math.round(med[0].getBoundingClientRect().height) + ' > ' + Math.round(VH) + ') в блоке «' + (b.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 24) + '»'); });
  return out;
};