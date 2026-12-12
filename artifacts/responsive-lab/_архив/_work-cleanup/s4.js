/* Самопроверка типов ошибок, которые находила Камила (11-12): размеры без роли, текст без обрезки, хвосты после скрытия, цвета линий. window.__self('greenly') */
window.__self = async function (cs) {
  document.querySelector('[data-case=' + cs + ']').click(); await new Promise(function (r) { setTimeout(r, 5000); });
  var d = document.getElementById('fr_').contentDocument, R = { размеры_вне_шкалы: {}, одна_роль_разные_размеры: {}, без_обрезки: {}, хвост_после_скрытого: [], цвета_линий: {} };
  var SIZES = [56, 28, 20, 16, 14, 12], byClass = {};
  var own = function (x) { return [].some.call(x.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); }); };
  d.querySelectorAll('.kc-case-chapter *').forEach(function (e) {
    var r = e.getBoundingClientRect(); if (!r.height || e.closest('[hidden]')) return; var s = getComputedStyle(e); if (s.visibility === 'hidden') return;
    var cls = (String(e.className).split(' ').filter(function (c) { return c.indexOf('kc-') === 0; })[0] || e.tagName) + '@' + ((e.closest('[data-kc-block]') || {}).dataset || {}).kcBlock;
    if (own(e)) { var fs = Math.round(parseFloat(s.fontSize)); if (SIZES.indexOf(fs) < 0) R.размеры_вне_шкалы[cls] = fs + 'px «' + e.textContent.trim().slice(0, 20) + '»';
      (byClass[cls.split('@')[0]] = byClass[cls.split('@')[0]] || {})[fs + '/' + s.fontWeight] = 1;
      if (/^(block|list-item|grid|flex)$/.test(s.display) && s.textBoxTrim === 'none' && !e.closest('.kc-case-block--lead, .kc-case-block--quote .kc-case-lead, button, [role=tab], .kc-acc-row, .kc-case-tags, .kc-compare, .kc-video-frame, .kc-case-frame')) R.без_обрезки[cls] = '«' + e.textContent.trim().slice(0, 24) + '»'; }
    var pv = e.previousElementSibling, hid = false; while (pv && (pv.hidden || getComputedStyle(pv).display === 'none')) { hid = true; pv = pv.previousElementSibling; }
    if (hid && !pv && parseFloat(s.marginTop) > 0 && e.parentElement && !e.parentElement.classList.contains('kc-case-chapter')) R.хвост_после_скрытого.push(cls + ' отступ ' + s.marginTop);
    ['Top', 'Bottom', 'Left'].forEach(function (k) { if (parseFloat(s['border' + k + 'Width']) > 0 && s['border' + k + 'Style'] !== 'none') R.цвета_линий[s['border' + k + 'Color']] = cls; });
  });
  Object.keys(byClass).forEach(function (k) { if (Object.keys(byClass[k]).length > 1) R.одна_роль_разные_размеры[k] = Object.keys(byClass[k]).join(', '); });
  R.код_промпт_не_14 = []; d.querySelectorAll('pre, .kc-case-code-pre, .kc-ai-prompt, .kc-drawer .kc-case-text').forEach(function (e) { if (!e.textContent.trim()) return; var f = parseFloat(getComputedStyle(e).fontSize); if (f !== 14) R.код_промпт_не_14.push(f + ' «' + e.textContent.trim().slice(0, 24) + '»'); });
  return R;
};