// Harness only (step 4.8b proof): the page gets every scroll event LATE_MS later, as on a loaded machine where the frame with the
// scroll event comes late. Same for the old and the new check; the checks themselves are not changed by it.
import { createRequire } from 'node:module';
const pw = createRequire('/home/user/kamilacomme.github.io/')('playwright');
const LATE = Number(process.env.LATE_MS || 400);
const launch = pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch = async (o) => {
  const b = await launch({ ...o, channel: undefined, executablePath: '/opt/pw-browsers/chromium' });
  const nc = b.newContext.bind(b);
  b.newContext = async (co) => { const ctx = await nc(co);
    if (LATE >= 0) await ctx.addInitScript((late) => { const add = window.addEventListener; window.addEventListener = function (t, f, o) { if (t === 'scroll' && typeof f === 'function') { const g = function (e) { setTimeout(() => f.call(window, e), late); }; return add.call(this, t, g, o); } return add.call(this, t, f, o); }; }, LATE);
    return ctx; };
  return b;
};
