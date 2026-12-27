// Cards «Continuer à explorer» (step 4.3е; catalogue of the base, «The cover and the card»). Not a block of the data: the build
// writes it after the last chapter from «next» of the case (scripts/cases/media.mjs, cardsOf). A card takes everything from the
// cover of the case it points to: the first line of the title, the description, at most three tags (the extra ones of a narrow
// card are hidden from the end), the horizontal picture cut to 4:3. A project without a case page: content/cases-base/projects.json.
// Three cards from 1080 (4 columns each), two below (the third is hidden), one per row below 500.
// Step 4.7 (decision of Kamila 16-12, No 55): over the picture of a card plays the loop of the cover of that case (behavior.js);
// a project without a case page (Tour de parole) has no loop and keeps its picture.
// Step 4.7в: over a card a mouse sees the round cursor «Voir» / «View» (data-cursor, label from «cursor» of site.json; as in the lab
// a74be87: the whole card; base/motion/behavior.js). The link and the keyboard work as before; the cursor is only a picture.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function render(cards, ctx) {
  const items = cards.map((card, i) => {
    const name = ctx.l(card.title);
    const tags = card.tags.slice(0, 3).map((x) => `<span class="kc-next-tag">${ctx.t(ctx.l(x), { last: false })}</span>`).join('');
    const ext = card.external ? ' target="_blank" rel="noopener"' : '';
    return `<li class="kc-next-item${i >= 2 ? ' kc-next-extra' : ''}"><a class="kc-next-card" href="${esc(ctx.l(card.href))}"${ext} data-cursor="${esc(ctx.l(ctx.site.cursor.view))}" aria-label="${esc(ctx.l(ctx.site.next.card).replace('{name}', name))}">
<span class="kc-next-media">${ctx.picture(card.slot, { desktop: 4, phone: 6, base: 12 }, { outline: false })}${card.loop ? ctx.cardLoop(card.id, card.loop, 'kc-next-loop') : ''}<span class="kc-next-tags" aria-hidden="true">${tags}</span></span>
<span class="kc-next-name">${ctx.t(name, { last: false })}</span>
<span class="kc-next-desc">${ctx.t(ctx.l(card.description))}</span>
</a></li>`;
  }).join('\n');
  return `<section class="kc-next kc-grid${ctx.cls}" aria-labelledby="kc-next-title" data-next>
<h2 class="kc-next-title" id="kc-next-title">${ctx.t(ctx.l(ctx.site.next.title), { last: false, keys: ctx.site.next.keys[ctx.lang], keyClass: 'kc-next-key' })}</h2>
<ul class="kc-next-list">
${items}
</ul>
</section>`;
}
