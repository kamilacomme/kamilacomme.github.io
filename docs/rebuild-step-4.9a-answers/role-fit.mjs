// Passport row «Rôle» of Jane: value fits on how many lines, on 393, 768, 1440, FR and EN. Deadline 120 s, 15 s per page.
import { chromium } from 'playwright';
const kill = setTimeout(() => { console.error('deadline 120 s passed'); process.exit(2); }, 120000);
const b = await chromium.launch({ channel: 'chrome' });
const out = []; let done = 0; const total = 6;
const tick = setInterval(() => console.log(`done ${done} of ${total}`), 30000);
for (const lang of ['fr', 'en']) for (const [w, h] of [[393, 852], [768, 1024], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  p.setDefaultTimeout(15000);
  await p.goto(`http://localhost:8000/next/out/${lang === 'en' ? 'en/' : ''}cases/jane/`, { waitUntil: 'load', timeout: 15000 });
  await p.evaluate(() => document.fonts.ready);
  const r = await p.evaluate(() => {
    const rows = [...document.querySelectorAll('.kc-passport-row')];
    const row = rows.find((x) => /R[ôo]le/.test(x.querySelector('dt').textContent));
    const dd = row.querySelector('dd'); const cs = getComputedStyle(dd);
    const lh = parseFloat(cs.lineHeight); const rect = dd.getBoundingClientRect();
    const range = document.createRange(); range.selectNodeContents(dd);
    const tops = new Set([...range.getClientRects()].map((q) => Math.round(q.top)));
    return { textW: Math.round(range.getBoundingClientRect().width), fs: cs.fontSize, text: dd.textContent, lines: tops.size, height: Math.round(rect.height), lineHeight: lh, width: Math.round(rect.width), rowHeights: rows.map((x) => Math.round(x.getBoundingClientRect().height)) };
  });
  out.push({ lang, w, ...r }); done++; await p.close();
}
clearInterval(tick); clearTimeout(kill); await b.close();
for (const o of out) console.log(`${o.lang} ${o.w}: lines ${o.lines}, value width ${o.width}, text width ${o.textW}, font ${o.fs}, lh ${o.lineHeight}, height ${o.height}, rows ${o.rowHeights.join('/')} — «${o.text}»`);
process.exit(out.every((o) => o.lines === 1) ? 0 : 1);
