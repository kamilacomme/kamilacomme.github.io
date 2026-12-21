/* Curtain «before / after» (part compare, step 4.5; was in ai-episode since 4.3г): the range over the frame moves the curtain
   (it overrides the token --media-compare-start on its own stage only). */
(function () {
  document.querySelectorAll('.kc-compare-range').forEach(function (r) {
    var stage = r.parentElement.querySelector('.kc-compare-stage');
    r.addEventListener('input', function () { stage.style.setProperty('--media-compare-start', r.value + '%'); });
  });
})();
