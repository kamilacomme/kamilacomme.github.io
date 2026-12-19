// Video (step 4.6; lab a74be87, Motion, measured 15-12 on 1920, 1440, 744, 600, 520, 480, 390; docs/catalog-vs-lab.md No 81–84).
// One block, three variants, named by a word in the data; the proportion of a frame follows its variant (tokens media-video-*):
//   link    one poster 16:9 on the media lane, a round play mark in its centre; the whole frame is a link to the page of the
//           video, in a new tab (no player on the page).
//   inline  a pair of tall videos (9:16) with sound and controls; each stands under its title and text, the two frames at one
//           height (the text rows are shared from 500). The file loads only when the visitor presses play (preload none).
//   loop    a pair of silent square loops (1:1), each with its caption; a loop loads after the first screen, only near the
//           window and after its poster, plays only while on the screen, never with «reduce motion» (behavior.js).
// The poster is the picture of the frame (next/scripts/media.mjs, files by images.mjs, below the first screen as every picture);
// the video stands over it (no outline on a poster: the video covers it while it plays). Files of the site: next/content/media/<id>/<file> made by images.mjs from «videos» of sources.json.
const PLAY = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function render(b, ctx) {
  const slots = ctx.slots(b);
  if (b.variant === 'link') {
    return `<a class="kc-clip-frame kc-clip-link${ctx.cls}" href="${attr(b.href)}" target="_blank" rel="noopener" aria-label="${attr(ctx.l(b.label))}">${ctx.picture(slots[0], { desktop: 12, phone: 12, base: 4 }, { outline: false })}<span class="kc-clip-play">${PLAY}</span></a>`;
  }
  if (b.variant === 'inline') {
    const cells = b.items.map((it, i) => `<div class="kc-clip-cell">
<h3 class="kc-clip-title">${ctx.t(ctx.l(it.title))}</h3>
<p class="kc-clip-text">${ctx.t(ctx.l(it.text))}</p>
<div class="kc-clip-frame kc-clip-tall">${ctx.picture(slots[i], { desktop: 4, phone: 6, base: 4 }, { outline: false })}${ctx.clip(it.file, `controls playsinline preload="none" aria-label="${attr(ctx.l(it.label))}"`)}</div>
</div>`);
    return `<div class="kc-clips kc-clips--inline${ctx.cls}">\n${cells.join('\n')}\n</div>`;
  }
  if (b.variant === 'loop') {
    const cells = b.items.map((it, i) => `<figure class="kc-clip-cell"><div class="kc-clip-frame kc-clip-square">${ctx.picture(slots[i], { desktop: 6, phone: 6, base: 4 }, { outline: false })}${ctx.clip(it.file, `muted loop playsinline preload="none" data-loop aria-label="${attr(ctx.l(it.label))}"`, { later: true })}</div>${it.caption ? `<figcaption class="kc-caption">${ctx.t(ctx.l(it.caption), { last: false })}</figcaption>` : ''}</figure>`);
    return `<div class="kc-clips kc-clips--loop${ctx.cls}">\n${cells.join('\n')}\n</div>`;
  }
  throw new Error(`video: unknown variant ${b.variant}`);
}
