// Footer of every page (Kamila 22-12, docs/catalog-vs-lab.md No 134): one shared part of the base, as the navbar and the dock.
// A new look changes base/footer/, a new text changes content/cases-base/footer.json; no page and no block knows what is inside.
// The look is the old footer of the site (Kamila 22-12, No 136), until the new home page brings a new one: a black screen with the curtain,
// top: the phrase and the e-mail (role display: 400 italic and 700 upright), bottom: contacts | legal links.
// A legal link opens its text in the side window of the base (part «drawer», as «Prompt»): focus, Esc and the way back are the browser's.
// id="contact": the address of the footer of the old pages (/cases/jane/#contact) keeps working.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const parts = ['drawer'];

// files the footer shares with the home page: the build copies them to media/footer/ (one source, no second copy in the repository)
export const files = { 'curtain-cloth.js': 'curtain-cloth.js', 'footer-curtain.webp': 'assets/about/footer-curtain.webp' };

// data: content/cases-base/footer.json; ctx: { l (text of the language), t (typeset), up (path to the root of the site) }
export function footer(data, ctx) {
  const text = (x) => ctx.t(ctx.l(x), { last: false });
  const email = esc(data.email).replace('@', '<wbr>@');   // on a phone the address may break before the @
  const section = (s) => `<div class="kc-legal-group">
${s.title ? `<h3 class="kc-legal-title">${text(s.title)}</h3>\n` : ''}${s.text.map((p) => `<p class="kc-legal-text">${text(p)}</p>`).join('\n')}
</div>`;
  return `<footer class="kc-footer" id="contact">
<div class="kc-footer-curtain" data-curtain="${ctx.up}media/footer/curtain-cloth.js" data-texture="${ctx.up}media/footer/footer-curtain.webp" aria-hidden="true"></div>
<div class="kc-footer-page">
<p class="kc-footer-lead">${text(data.lead)} <a class="kc-footer-mail" href="${esc(ctx.l(data.emailHref))}" aria-label="${esc(ctx.l(data.emailLabel))}">${email}</a></p>
<div class="kc-footer-end">
<ul class="kc-footer-contacts">
${data.contacts.map((c) => `<li>${c.href ? `<a class="kc-footer-tel" href="${esc(c.href)}">${text(c)}</a>` : text(c)}</li>`).join('\n')}
</ul>
<ul class="kc-footer-legal">
${data.legal.map((x) => `<li><button type="button" class="kc-footer-link" data-drawer="${x.id}" aria-haspopup="dialog">${text(x.title)}</button></li>`).join('\n')}
</ul>
</div>
</div>
${data.legal.map((x) => `<dialog class="kc-drawer" id="${x.id}" aria-labelledby="${x.id}-title">
<div class="kc-drawer-head"><h2 class="kc-drawer-title" id="${x.id}-title">${text(x.title)}</h2><button type="button" class="kc-drawer-close" aria-label="${esc(ctx.l(data.close))}"><span aria-hidden="true">✕</span></button></div>
<div class="kc-drawer-body">
${x.sections.map(section).join('\n')}
</div>
</dialog>`).join('\n')}
</footer>`;
}
