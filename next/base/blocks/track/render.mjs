// Track (step 4.5): the stages of a process in their order, each a dot and a line, a title and a text (catalogue, «track»;
// variant «grid»: the stages in two columns from 500). «done» is content: a done stage has a full dot and a dark line,
// and says so to a screen reader; a stage not done yet an empty dot and a grey line.
// Motion (step 4.7в, as on the site now and in the lab a74be87, scripts/case/track.js): data-motion="track", the stages light up one
// after another as the block scrolls through the window (next/base/motion/behavior.js, 5).
const UI = { fr: { done: 'Fait', todo: 'À faire' }, en: { done: 'Done', todo: 'To do' } };
export function render(b, ctx) {
  const ui = UI[ctx.lang];
  const stages = b.stages.map((s) => `<li class="kc-stage${s.done ? ' kc-stage--done' : ''}"><span class="kc-stage-dot" role="img" aria-label="${s.done ? ui.done : ui.todo}"></span><span class="kc-stage-line" aria-hidden="true"></span><h3 class="kc-stage-title">${ctx.t(ctx.l(s.title), { last: false })}</h3><p class="kc-stage-text">${ctx.t(ctx.l(s.text))}</p></li>`).join('');
  return `<ol class="kc-track${ctx.cls}" data-motion="track">${stages}</ol>`;
}
