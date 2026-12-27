// One wide frame on the whole media lane (catalogue 12-12, ImageFull). Which file on which screen: scripts/cases/media.mjs.
// Caption (optional) under the frame.
import { photo } from '../../motion/accent.mjs';
export function render(b, ctx) {
  const [slot] = ctx.slots(b);
  const cap = b.image.caption ? `<figcaption class="kc-caption">${ctx.t(ctx.l(b.image.caption))}</figcaption>` : '';
  return `<figure class="kc-photo-full${ctx.cls}">${ctx.picture(slot, { desktop: 12, phone: 12, base: 12 }, photo(b))}${cap}</figure>`;
}
