// The legal texts of every page, each in the side window of the base (part «drawer», as «Prompt»): focus, Esc and the way back are the browser's.
// Texts: «legal» of content/cases-base/footer.json. The buttons that open them stand in the last line of the footer (base/footer/).
// ctx: { l (text of the language), t (typeset), esc }
export const parts = ['drawer'];
export const windows = (data, { l, t, esc }) => {
  const text = (x) => t(l(x), { last: false });
  // the words of a paragraph that are a link: the typesetting may have made their spaces and hyphens unbreakable
  const paragraph = (p) => {
    if (!p.link) return text(p);
    const words = new RegExp(l(p.link).split(' ').map((w) => w.replace(/-/g, '[-\u2011]')).join('(?:\\s|&nbsp;)')), html = text(p);
    if (!words.test(html)) throw new Error(`footer.json: «${l(p.link)}» is not in its paragraph`);
    return html.replace(words, (w) => `<a href="${esc(p.link.href)}" target="_blank" rel="noopener">${w}</a>`);
  };
  const section = (s) => `<div class="kc-legal-group">
${s.title ? `<h3 class="kc-legal-title">${text(s.title)}</h3>\n` : ''}${s.text.map((p) => `<p class="kc-legal-text">${paragraph(p)}</p>`).join('\n')}
</div>`;
  return data.legal.map((x) => `<dialog class="kc-drawer" id="${x.id}" aria-labelledby="${x.id}-title">
<div class="kc-drawer-head"><h2 class="kc-drawer-title" id="${x.id}-title">${text(x.title)}</h2><button type="button" class="kc-drawer-close" aria-label="${esc(l(data.close))}"><span aria-hidden="true">✕</span></button></div>
<div class="kc-drawer-body">
${x.sections.map(section).join('\n')}
</div>
</dialog>`).join('\n');
};
