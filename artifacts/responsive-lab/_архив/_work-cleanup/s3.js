/* Висящие слова (11-12): короткое служебное слово в конце строки и одно слово в последней строке. window.__hang('jane') */
window.__hang = async function (cs) {
  document.querySelector('[data-case=' + cs + ']').click(); await new Promise(function (r) { setTimeout(r, 5000); });
  var d = document.getElementById('fr_').contentDocument, out = [], SHORT = /^(à|a|y|de|du|le|la|l|d|un|et|en|au|ou|ne|je|il|on|ce|sa|se|son|les|des|une|aux|par|sur|pour|dans|sans|qui|que|ces|ses|mes|nos|vos|est|pas|mais|the|and|of|to|a|an|in|on|at|by|for|but)$/i;
  d.querySelectorAll('.kc-case-chapter p, .kc-case-chapter dd, .kc-case-chapter li, .kc-case-chapter h2, .kc-case-chapter h3, .kc-case-chapter h4, .kc-case-hero-desc').forEach(function (el) {
    var isHead = /^H[1-6]$/.test(el.tagName);
    if (!el.getBoundingClientRect().height || el.closest('[hidden]') || el.querySelector('p, li, dd')) return;
    var w = d.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, words = [];
    while ((n = w.nextNode())) { var re = /[^\s ]+/g, m; while ((m = re.exec(n.nodeValue))) { var r = d.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); var rc = r.getClientRects()[0]; if (rc) words.push({ t: m[0], top: Math.round(rc.top), r: rc.right }); } }
    if (words.length < 4) return; var lines = 1;
    for (var i = 0; i < words.length - 1; i++) { if (words[i + 1].top > words[i].top + 3) { lines++; var bare = words[i].t.replace(/[’'].*$/, '').replace(/[^A-Za-zÀ-ÿ]/g, ''); var tail = words[i].t.replace(/^[A-Za-z][’']/, ''); var sentStart = false; /* 11-12: исключения для слова в начале предложения больше нет */ if (!sentStart && !/[,;:.]$/.test(words[i].t) && (SHORT.test(bare) && SHORT.test(tail.replace(/[^A-Za-zÀ-ÿ]/g, '')) || /[’']$/.test(words[i].t))) out.push('конец строки «' + words[i].t + '»: ' + el.textContent.trim().slice(0, 50)); } }
    var ER = el.getBoundingClientRect(), ls = [], cur = null; words.forEach(function (wd, k) { if (!cur || wd.top > cur.top + 3) { cur = { top: wd.top, r: wd.r, first: k }; ls.push(cur); } else cur.r = Math.max(cur.r, wd.r); });
    if (ER.width >= 250 && !isHead && !el.closest('.kc-case-block--lead, .kc-case-block--quote, .kc-case-hero')) ls.slice(0, -1).forEach(function (L, k) { var nx = ls[k + 1], nw = words[nx.first]; if ((L.r - ER.left) < ER.width * 0.66) out.push('рваная строка (' + Math.round((L.r - ER.left) / ER.width * 100) + '% ширины): ' + el.textContent.trim().slice(0, 50)); });
    var last = words[words.length - 1], prev = words[words.length - 2]; if (lines > 1 && last.top > prev.top + 3 && !el.hasAttribute('data-lab-widow-ok')) out.push('одно слово в последней строке «' + last.t + '»: ' + el.textContent.trim().slice(0, 50));
  });
  return out;
};