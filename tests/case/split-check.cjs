// Split layout QA on /cases/jane/ and /en/cases/jane/ (task 8, docs/case-format.md "Layout").
// Usage: start `npm run test:serve`, then `node tests/case/split-check.cjs [report.json]`.
// Env: BASE_URL (default http://127.0.0.1:8000), BROWSER=chromium|webkit (default chromium),
//      CHROME_PATH (chromium only; default macOS Google Chrome), CASE (default jane; a case in layout "split").
//
// Desktop (the desktop profile from a 1100px window; 1280x720, 1440x812, 1920x940, 3200x1600, 1100x800), FR and EN:
//   no horizontal scroll and no console errors; the fixed column of 4 of 12 columns (tags, the only h1, description, chapter list; no
//   "Me recruter") stays put while the page scrolls and leaves with the Footer; the chapters stand in the other 8 columns, the margin is
//   the shared gutter and the 1584px ceiling does not apply; the top of the cover photo is the top of the first tag (the title at a
//   height of 760 or less); the photo is 100svh - top - 128 high; the opening statement is 64px under it and its first line is on the
//   first screen; the spacing ladder (title 24 intro, intro 64 frame, block 96 block, chapter 128 chapter, also after the six
//   learnings); lead 40px, lead text 16px (one token at every width) at line 1.6 (--body-line) and at most 48em; the Navbar is white and on top in every
//   place (also over the Footer, pill readable); no bottom dock; the chapter links are real anchors with aria-current and a visible
//   focus; the AI episodes are four tabs under 1600 (ARIA roles, arrows, Home / End) and a 2 x 2 grid from 1600, switching with the
//   width without a reload; Problem and Method are text; six learnings 2 x 3 without numbers; the outcome tables 4 + 4 columns;
//   prefers-reduced-motion keeps the page still.
// Under 1100px, on a tablet and on a phone: the page is as before (no fixed column, no side list, the dock at the bottom, all
//   episodes shown, no tab list). Layout "dock" is covered by tests/case/dock-check.cjs and tests/content/case-format.test.mjs.
const pw = require('playwright');
const fs = require('fs');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000';
const BROWSER = process.env.BROWSER || 'chromium';
const CASE = process.env.CASE || 'jane';
const DESKTOP = [[1280, 720], [1440, 812], [1920, 940], [3200, 1600], [1100, 800]];
const OTHER = [[1099, 800], [1024, 768], [834, 1194], [1032, 1376], [768, 1024], [430, 932], [390, 844]];
const failures = [];
const rows = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const near = (a, b, t = 1.5) => Math.abs(a - b) <= t;
const settle = p => p.waitForTimeout(350);
const url = lang => `${BASE}${lang === 'fr' ? '' : '/en'}/cases/${CASE}/`;

async function launch() {
  if (BROWSER === 'webkit') return pw.webkit.launch();
  return pw.chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
}
const scrollTo = async (p, y) => { await p.evaluate(v => window.scrollTo({ top: v, behavior: 'instant' }), y); await settle(p); };
const scrollToEl = async (p, selector, offset = 0) => {
  await p.evaluate(([s, o]) => { const e = document.querySelector(s); window.scrollTo({ top: e.getBoundingClientRect().top + scrollY + o, behavior: 'instant' }); }, [selector, offset]);
  await settle(p);
};

// Everything the page says about its own geometry at one scroll position.
const measure = () => {
  const r = el => el.getBoundingClientRect();
  const root = document.documentElement;
  const W = root.clientWidth, H = window.innerHeight;
  const g = parseFloat(getComputedStyle(root).getPropertyValue('--kc-page-gutter-x')) || 32;
  const gap = 24;
  const col = (W - 2 * g - 11 * gap) / 12;
  const text = document.querySelector('.kc-case-hero-text');
  const media = document.querySelector('.kc-case-hero-media');
  const tags = document.querySelector('.kc-case-tags');
  const title = document.querySelector('.kc-case-hero .kc-case-title');
  const desc = document.querySelector('.kc-case-hero-desc');
  const nav = document.querySelector('.kc-responsive-nav');
  const lead = document.querySelector('.kc-case-lead');
  const dock = document.querySelector('[data-kc-dock]');
  const side = document.querySelector('[data-kc-side-nav]');
  const visible = el => !!el && getComputedStyle(el).display !== 'none' && r(el).width > 0;
  const hero = document.querySelector('.kc-case-chapter--hero');
  return {
    W, H, g, col, gap,
    scrollW: root.scrollWidth, scrollX: window.scrollX,
    layout: root.getAttribute('data-kc-layout'), profile: root.getAttribute('data-kc-profile'),
    h1s: document.querySelectorAll('h1').length,
    h1InColumn: !!title && !!text && text.contains(title),
    textPos: text && getComputedStyle(text).position,
    text: text && { left: r(text).left, top: r(text).top, right: r(text).right, bottom: r(text).bottom, width: r(text).width },
    hasHire: !!text && /Me recruter|Hire me/.test(text.textContent),
    tagsVisible: visible(tags), tagsTop: tags && r(tags).top,
    titleTop: title && r(title).top, titleSize: title && parseFloat(getComputedStyle(title).fontSize),
    descSize: desc && parseFloat(getComputedStyle(desc).fontSize), descLine: desc && parseFloat(getComputedStyle(desc).lineHeight),
    descWidth: desc && r(desc).width,
    sideVisible: visible(side),
    media: media && { left: r(media).left, top: r(media).top, right: r(media).right, bottom: r(media).bottom, height: r(media).height, width: r(media).width },
    lead: lead && { top: r(lead).top, left: r(lead).left, right: r(lead).right, size: parseFloat(getComputedStyle(lead).fontSize) },
    heroContainer: hero && getComputedStyle(hero).containerType,
    nav: nav && { top: r(nav).top, bottom: r(nav).bottom, bg: getComputedStyle(nav).backgroundColor, hidden: root.hasAttribute('data-kc-nav-hidden'), vis: getComputedStyle(nav).visibility },
    pill: (() => { const e = document.querySelector('[data-kc-nav-availability-copy]'); return e && getComputedStyle(e).color; })(),
    dockShown: visible(dock) && getComputedStyle(dock).visibility !== 'hidden' && getComputedStyle(dock).opacity !== '0',
    dockDisplay: dock && getComputedStyle(dock).display,
    lang: (() => { const e = document.querySelector('.kc-language-switch'); return e && { right: r(e).right, w: r(e).width }; })(),
  };
};

const luminance = rgb => {
  const [R, G, B] = (rgb.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
};
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

// The vertical ladder of the chapters, measured on element boxes.
const ladder = () => {
  const r = el => el.getBoundingClientRect();
  const top = el => r(el).top + scrollY, bottom = el => r(el).bottom + scrollY;
  const out = {};
  const chapter = id => document.getElementById(`chapter-${id}`);
  const kids = c => [...c.children].filter(e => getComputedStyle(e).position !== 'absolute');
  // Title to intro, intro to its first frame, block to block (in "campaign": title, intro, photo, pair, photo).
  const c = chapter('campaign');
  const k = kids(c);
  const title = k.find(e => e.classList.contains('kc-case-chapter-title'));
  out.titleToIntro = top(k[1]) - bottom(title);
  out.introToFrame = top(k[2]) - bottom(k[1]);
  out.photoToPhoto = top(k[3]) - bottom(k[2]);
  // Block to block: the list of principles to the palette in "identity" (title, intro, logos, list, palette).
  const kid = kids(chapter('identity'));
  out.blockToBlock = top(kid[4]) - bottom(kid[3]);
  // Chapter to chapter: the end of the last block to the next title (identity follows campaign).
  const gapBetween = (a, b) => {
    const last = kids(chapter(a)).at(-1);
    const next = chapter(b).querySelector('.kc-case-chapter-title');
    return top(next) - bottom(last);
  };
  out.chapterToChapter = gapBetween('campaign', 'identity');
  // After the last AI episodes (the AI chapter's last block) the next chapter title is also 128 away.
  const episodes = chapter('designing-with-ai').querySelector('.kc-case-ai');
  out.afterLearnings = top(chapter('beyond-the-product').querySelector('.kc-case-chapter-title')) - bottom(episodes);
  return out;
};

const body = () => {
  const r = el => el.getBoundingClientRect();
  const root = document.documentElement;
  const W = root.clientWidth;
  const g = parseFloat(getComputedStyle(root).getPropertyValue('--kc-page-gutter-x')) || 32;
  const col = (W - 2 * g - 11 * 24) / 12;
  const left = g + 4 * (col + 24), right = W - g, eight = 8 * col + 7 * 24;
  const out = { left, right, eight, outside: [], sizes: {} };
  // Everything inside a chapter stands in the 8 columns (the carousel row may run on to the window edge: it is clipped, not counted).
  for (const el of document.querySelectorAll('.kc-case-chapter .kc-case-block, .kc-case-chapter .kc-case-chapter-title')) {
    if (el.closest('[data-kc-carousel]')) continue;
    const b = r(el);
    if (b.width && (b.left < left - 1.5 || b.right > right + 1.5)) out.outside.push(`${el.className.split(' ').slice(0, 2).join('.')} ${b.left.toFixed(0)}-${b.right.toFixed(0)}`);
  }
  const wide = document.querySelector('.kc-case-full[data-wide] .kc-case-frame');
  out.wide = wide && { width: r(wide).width, left: r(wide).left };
  const px = (sel, prop = 'fontSize') => [...document.querySelectorAll(sel)].map(e => {
    const s = getComputedStyle(e);
    return { size: parseFloat(s[prop]), line: parseFloat(s.lineHeight) / parseFloat(s.fontSize), width: r(e).width, em: parseFloat(s.fontSize) };
  });
  out.sizes.intro = px('.kc-case-block--chapter-intro .kc-case-intro');
  out.sizes.text6 = px('.kc-case-block--text-6 .kc-case-text');
  out.sizes.card = px('.kc-case-cardgrid .kc-case-text');
  out.sizes.aiNote = px('.kc-ai-notes .kc-case-text');
  out.sizes.lead = px('.kc-case-lead');
  out.sizes.caption = px('.kc-case-caption');
  out.sizes.aiTitle = [...document.querySelectorAll('.kc-ai-title')].map(e => ({ size: parseFloat(getComputedStyle(e).fontSize), shown: r(e).width > 2 }));
  return out;
};

const aiState = () => {
  const r = el => el.getBoundingClientRect();
  const group = document.querySelector('[data-kc-ai]');
  const list = group.querySelector('[data-kc-ai-tablist]');
  const tabs = [...group.querySelectorAll('[data-kc-ai-tab]')];
  const panels = [...group.querySelectorAll('[data-kc-ai-panel]')];
  const shown = panels.filter(p => !p.hidden && getComputedStyle(p).display !== 'none');
  return {
    mode: group.getAttribute('data-kc-ai-mode'),
    listShown: !list.hidden && getComputedStyle(list).display !== 'none',
    listRole: list.getAttribute('role'),
    tabs: tabs.map(t => ({ role: t.getAttribute('role'), sel: t.getAttribute('aria-selected'), idx: t.tabIndex, ctl: t.getAttribute('aria-controls'), left: r(t).left, w: r(t).width, top: r(t).top, text: t.textContent })),
    panels: panels.map(p => ({ id: p.id, role: p.getAttribute('role'), by: p.getAttribute('aria-labelledby'), hidden: p.hidden || getComputedStyle(p).display === 'none' })),
    shown: shown.length,
    rects: shown.map(p => ({ left: r(p).left, top: r(p).top, w: r(p).width, h: r(p).height })),
    // Only the episodes on screen: a hidden episode is not measured and unfolds when it is shown.
    foldedHeads: shown.reduce((n, e) => n + e.querySelectorAll('.kc-ai-notes button[aria-expanded]').length, 0),
    hiddenNotes: shown.reduce((n, e) => n + e.querySelectorAll('.kc-ai-notes .kc-acc-panel[hidden]').length, 0),
    active: document.activeElement && document.activeElement.id,
  };
};


// "Keep exploring" and the logo link: the same on every layout and size (task 9).
const nextBlock = () => {
  const r = el => el.getBoundingClientRect();
  const root = document.documentElement;
  const W = root.clientWidth;
  const g = parseFloat(getComputedStyle(root).getPropertyValue('--kc-page-gutter-x')) || 32;
  const sec = document.querySelector('[data-kc-next]');
  const title = sec.querySelector('.kc-case-next-title');
  const cards = [...sec.querySelectorAll('.kc-case-next-card')].filter(c => c.offsetParent !== null);
  const media = cards.map(c => c.querySelector('.kc-case-next-media'));
  const last = [...document.querySelectorAll('.kc-case-chapter')].at(-1);
  const lastBlock = [...last.children].filter(e => getComputedStyle(e).position !== 'absolute').at(-1);
  const footer = document.getElementById('contact');
  const cs = el => getComputedStyle(el);
  return {
    W, g,
    isH2: title.tagName === 'H2', title: title.textContent, titleSize: parseFloat(cs(title).fontSize),
    sec: { left: r(sec).left, right: r(sec).right, top: r(sec).top + scrollY, bottom: r(sec).bottom + scrollY },
    titleBox: { left: r(title).left, top: r(title).top + scrollY, bottom: r(title).bottom + scrollY },
    lastBottom: r(lastBlock).bottom + scrollY,
    footerTop: r(footer).top + scrollY,
    cards: cards.map((c, i) => ({
      tag: c.tagName, href: c.getAttribute('href'), target: c.getAttribute('target'), rel: c.getAttribute('rel'), label: c.getAttribute('aria-label'),
      links: c.querySelectorAll('a').length,
      left: r(c).left, right: r(c).right, top: r(c).top + scrollY, bottom: r(c).bottom + scrollY,
      mediaW: r(media[i]).width, mediaH: r(media[i]).height, radius: cs(media[i]).borderTopLeftRadius,
      imgFit: cs(media[i].querySelector('img')).objectFit, alt: media[i].querySelector('img').getAttribute('alt'),
      nameSize: parseFloat(cs(c.querySelector('.kc-case-next-name')).fontSize), name: c.querySelector('.kc-case-next-name').textContent,
      tags: [...c.querySelectorAll('.kc-case-next-tag')].map(t => ({ text: t.textContent.replace(/\u00a0/g, ' '), size: parseFloat(cs(t).fontSize), bg: cs(t).backgroundColor, radius: cs(t).borderTopLeftRadius, tt: cs(t).textTransform, color: cs(t).color, dx: r(t).left - r(media[i]).left, dy: r(t).top - r(media[i]).top, inMedia: media[i].contains(t), bottom: r(t).bottom - r(media[i]).top })),
      tagsRows: new Set([...c.querySelectorAll('.kc-case-next-tag')].map(t => Math.round(r(t).top))).size,
      desc: c.querySelector('.kc-case-next-desc') && { text: c.querySelector('.kc-case-next-desc').textContent.replace(/\u00a0/g, ' '), size: parseFloat(cs(c.querySelector('.kc-case-next-desc')).fontSize), line: parseFloat(cs(c.querySelector('.kc-case-next-desc')).lineHeight), top: r(c.querySelector('.kc-case-next-desc')).top, nameBottom: r(c.querySelector('.kc-case-next-name')).bottom },
      oldTagsLine: [...c.querySelectorAll('.kc-case-next-tags')].some(t => !media[i].contains(t)),
      nameBottom: r(c.querySelector('.kc-case-next-name')).top - r(media[i]).bottom,
    })),
  };
};
const logoInfo = () => {
  const a = document.querySelector('.kc-case-logo-link');
  const r = a.getBoundingClientRect();
  return { href: a.getAttribute('href'), label: a.getAttribute('aria-label'), w: r.width, h: r.height, top: r.top, text: a.textContent.replace(/\s+/g, ' ').trim() };
};

async function nextChecks(p, at, w, lang, { split = false } = {}) {
  await scrollToEl(p, '[data-kc-next]', -200);
  const n = await p.evaluate(nextBlock);
  const phone = w < 500;
  check(n.isH2 && /^(Continuer à explorer\.|Continue exploring\.)$/.test(n.title) && n.title === (lang === 'fr' ? 'Continuer à explorer.' : 'Continue exploring.'), `${at}: next heading "${n.title}"`);
  // Task 6 + Kamila 2026-12-05: the heading is the chapter level 40 / 32 / 32, the card name the subheading level 32 / 24 / 24.
  const deskProfile = await p.evaluate(() => document.documentElement.dataset.kcProfile === 'desktop');
  check(n.titleSize === (deskProfile ? 40 : 32), `${at}: next heading ${n.titleSize}px (${deskProfile ? 40 : 32})`);
  // Task 13: three cards on a desktop (from 1100px, not a phone), two below 1100px (the third is not shown).
  const wantCards = w >= 1100 && !phone ? 3 : 2;
  check(n.cards.length === wantCards && n.cards.every(c => c.tag === 'A' && c.links === 0 && (/^\/(en\/)?cases\/[a-z-]+\/$/.test(c.href) ? c.target !== '_blank' : (c.target === '_blank' && /noopener/.test(c.rel) && /^https:\/\/(www\.behance\.net|www\.youtube\.com)\//.test(c.href))) && c.label && c.alt === ''), `${at}: next cards are not single links like the tickets ${JSON.stringify(n.cards.map(c => [c.tag, c.links, c.target, c.rel, c.href, c.label]))}`);
  check(n.cards.every(c => near(c.mediaW / c.mediaH, 4 / 3, 0.01) && c.radius === '4px' && c.imgFit === 'cover'), `${at}: next photos are not 4:3 with radius 4 ${JSON.stringify(n.cards.map(c => [c.mediaW, c.mediaH, c.radius]))}`);
  const run = 16; // task 13: the description is Body 16 on every width
  check(n.cards.every(c => c.nameSize === (deskProfile ? 32 : 24) && c.name), `${at}: next name sizes ${JSON.stringify(n.cards.map(c => c.nameSize))}`);
  // Task 11: three tag plates on the photo (top left, 16px in, phone 8; white, radius 4, Label 12 in capitals, Ink), the description under the name at Body 16.
  const off = phone ? 8 : 16;
  check(n.cards.every(c => c.tags.length >= 2 && c.tags.every(t => t.inMedia && t.size === 12 && t.bg === 'rgb(255, 255, 255)' && t.radius === '4px' && t.tt === 'uppercase' && contrast(t.color, t.bg) >= 4.5)), `${at}: next tags ${JSON.stringify(n.cards.map(c => c.tags.map(t => [t.text, t.size, t.bg, t.radius, t.tt])))}`);
  check(n.cards.every(c => near(c.tags[0].dx, off, 1) && near(c.tags[0].dy, off, 1) && c.tags.every(t => t.bottom < c.mediaH)), `${at}: next tags are not ${off}px from the top left ${JSON.stringify(n.cards.map(c => [c.tags[0].dx, c.tags[0].dy]))}`);
  check(n.cards.every(c => !c.oldTagsLine), `${at}: a line of tags under the name is still there`);
  check(n.cards.every(c => c.desc && c.desc.size === run && c.desc.top >= c.desc.nameBottom - 1), `${at}: next description ${JSON.stringify(n.cards.map(c => c.desc && [c.desc.size, c.desc.top - c.desc.nameBottom]))} (${run}px under the name)`);
  const fr = lang === 'fr';
  const want = [
    [fr ? ['Claude', 'Design system', 'Google Slides'] : ['Claude', 'Design system', 'Google Slides'], 'Workflow Claude', fr ? 'Un workflow Claude documenté pour refondre ou créer des présentations Google Slides.' : 'A documented Claude workflow to redesign or build Google Slides presentations.'],
    [fr ? ['After Effects', 'Animation d\'interface', 'Animation web'] : ['After Effects', 'Interface animation', 'Web animation'], 'Motion design', fr ? 'Animations narratives, mobiles et web, illustration animée et promos courtes, sous After Effects.' : 'Narrative, mobile and web animation, animated illustration and short promos, made in After Effects.'],
    [fr ? ['UX/UI design', 'Identité complète', 'Design produit'] : ['UX/UI design', 'Full identity', 'Product design'], 'Tour de parole', fr ? 'Une école en ligne qui apprend aux jeunes à négocier un salaire, un tarif ou un entretien, de manière ludique.' : 'An online school that teaches young people to negotiate salaries, rates and interviews through play.'],
  ];
  const norm = x => x.replace(/\s+/g, ' ').trim();
  check(n.cards.every((c, i) => JSON.stringify(c.tags.map(t => norm(t.text))) === JSON.stringify(want[i][0]) && norm(c.name.replace(/\u00a0/g, ' ')) === want[i][1] && norm(c.desc.text) === want[i][2]), `${at}: next data ${JSON.stringify(n.cards.map(c => [c.name, c.tags.map(t => t.text), c.desc && c.desc.text]))}`);
  const gap = 24;
  if (phone) {
    check(n.cards[0].left === n.cards[1].left && near(n.cards[1].top - n.cards[0].bottom, 64, 1.5), `${at}: phone cards are not one column 64px apart (${n.cards[1].top - n.cards[0].bottom})`);
  } else {
    // Three cards of 4 columns on a desktop, two of 6 columns below 1100px.
    const each = (n.sec.right - n.sec.left - 2 * n.g - (wantCards - 1) * gap) / wantCards;
    check(n.cards.every((c, i) => near(c.top, n.cards[0].top, 1) && near(c.right - c.left, each, 2) && (i === 0 || near(c.left - n.cards[i - 1].right, gap, 1.5))), `${at}: cards are not ${wantCards === 3 ? '4 + 4 + 4' : '6 + 6'} (${JSON.stringify(n.cards.map(c => [c.left, c.right]))}, each ${each})`);
  }
  // Ladder: chapter step above the block (192, phone 128), heading to cards the title step (24 on every screen), 80 above the Footer.
  // Kamila 2026-12-04: on a desktop the last block is one block step (96) from "keep exploring"; a tablet and a phone keep the chapter step.
  const desktop = await p.evaluate(() => document.documentElement.dataset.kcProfile === 'desktop');
  const stepNext = phone ? 128 : desktop ? 96 : 192;
  check(near(n.titleBox.top - n.lastBottom, stepNext, 1.5), `${at}: last chapter to "keep exploring" ${(n.titleBox.top - n.lastBottom).toFixed(1)} (${stepNext})`);
  check(near(n.cards[0].top - n.titleBox.bottom, 24, 1.5), `${at}: heading to cards ${(n.cards[0].top - n.titleBox.bottom).toFixed(1)} (24 on every screen: --kc-case-gap-title)`);
  check(near(n.footerTop - Math.max(...n.cards.map(c => c.bottom)), 80, 1.5), `${at}: cards to the Footer ${(n.footerTop - Math.max(...n.cards.map(c => c.bottom))).toFixed(1)} (80)`);
  if (split && w >= 1100) {
    check(near(n.sec.left, 0, 1) && near(n.cards[0].left, n.g, 1.5) && near(n.cards.at(-1).right, n.W - n.g, 1.5), `${at}: in the split layout the block is not 12 columns wide (${n.cards[0].left}-${n.cards.at(-1).right}, margin ${n.g})`);
  }
  // Focus: visible outline from the keyboard.
  await p.focus('.kc-case-next-card');
  await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab');
  const f = await p.evaluate(() => { const a = document.activeElement; const s = getComputedStyle(a); return { cls: a.className, w: parseFloat(s.outlineWidth), style: s.outlineStyle }; });
  check(/kc-case-next-card/.test(f.cls) && f.style !== 'none' && f.w >= 2, `${at}: next card has no visible focus ${JSON.stringify(f)}`);
  return n;
}

async function logoChecks(p, at) {
  const l = await p.evaluate(logoInfo);
  check(/Kamila Comme/.test(l.text) && l.label && /Kamila Comme/.test(l.label), `${at}: the logo link name "${l.label}"`);
  check(l.href === (at.startsWith('fr') ? '/' : '/en/'), `${at}: the logo link goes to ${l.href}`);
  await scrollTo(p, 0);
  await p.focus('.kc-case-logo-link');
  await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab');
  const f = await p.evaluate(() => { const a = document.activeElement; const s = getComputedStyle(a); return { cls: a.className, w: parseFloat(s.outlineWidth), style: s.outlineStyle }; });
  check(/kc-case-logo-link/.test(f.cls) && f.style !== 'none' && f.w >= 2, `${at}: the logo link has no visible focus ${JSON.stringify(f)}`);
  return l;
}

async function desktopChecks(browser, lang, [w, h]) {
  const at = `${lang} ${w}x${h}`;
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  const errors = [];
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('pageerror', e => errors.push(String(e)));
  await p.goto(url(lang), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await settle(p);
  const m = await p.evaluate(measure);
  check(m.profile === 'desktop' && m.layout === 'split', `${at}: profile ${m.profile}, layout ${m.layout}`);
  check(m.scrollW <= m.W, `${at}: horizontal scroll (${m.scrollW} > ${m.W})`);
  check(m.h1s === 1 && m.h1InColumn, `${at}: ${m.h1s} h1 on the page, in the fixed column: ${m.h1InColumn}`);
  check(m.textPos === 'fixed', `${at}: the column is ${m.textPos}, not fixed`);
  check(!m.hasHire, `${at}: the column has a "Me recruter" button`);
  check(m.heroContainer === 'normal', `${at}: the cover chapter is a size container (${m.heroContainer}); a fixed column inside would scroll`);
  // Column: left at the gutter, 4 columns wide.
  const col4 = 4 * m.col + 3 * m.gap;
  check(near(m.text.left, m.g) && near(m.text.width, col4, 2), `${at}: column left ${m.text.left}, width ${m.text.width} (gutter ${m.g}, 4 columns ${col4.toFixed(1)})`);
  check(m.text.bottom <= m.H - m.g + 1 && near(m.text.bottom, m.H - m.g, 1.5), `${at}: the column ends ${m.H - m.text.bottom}px above the window bottom (margin ${m.g})`);
  // Photo: in the 8 columns, the margin on the right is the gutter, top = first tag.
  const left8 = m.g + 4 * (m.col + m.gap);
  check(near(m.media.left, left8) && near(m.media.right, m.W - m.g), `${at}: photo ${m.media.left}-${m.media.right}, expected ${left8.toFixed(1)}-${m.W - m.g} (8 columns, no 1584px ceiling)`);
  const firstTop = m.tagsVisible ? m.tagsTop : m.titleTop;
  check(m.tagsVisible, `${at}: tags hidden at height ${h} (task 13: they fold into one row with +N, never vanish)`);
  check(near(m.media.top, firstTop, 2), `${at}: photo top ${m.media.top} is not the top of the first ${m.tagsVisible ? 'tag' : 'title'} (${firstTop})`);
  check(near(m.media.top, m.nav.bottom + 24, 1.5), `${at}: photo top ${m.media.top} is not Navbar bottom ${m.nav.bottom} + 24 (one frame step)`);
  check(near(m.media.height, h - m.media.top - 128, 1.5), `${at}: photo height ${m.media.height}, expected ${h - m.media.top - 128}`);
  check(near(m.lead.top - m.media.bottom, 48, 1.5), `${at}: photo to the opening statement is ${m.lead.top - m.media.bottom}px (48, the group step)`);
  check(m.lead.size === 40, `${at}: lead is ${m.lead.size}px (40)`);
  const firstLine = await p.evaluate(() => { const e = document.querySelector('.kc-case-lead'); const range = document.createRange(); range.selectNodeContents(e); const rect = range.getClientRects()[0]; return { bottom: rect.bottom, H: innerHeight }; });
  check(firstLine.bottom <= firstLine.H, `${at}: the first line of the opening statement ends at ${firstLine.bottom} below the window (${firstLine.H})`);
  check(m.titleSize === 40 && m.lead.size === 40, `${at}: page title ${m.titleSize}px, lead ${m.lead.size}px (both 40 at every height, task 13 item 34)`);
  const run = 16; // task 3 (2026-12-05): one lead token, 16 (the body size) at every width
  check(m.descSize === run && near(m.descLine / m.descSize, 1.6, 0.01), `${at}: description ${m.descSize}px / ${(m.descLine / m.descSize).toFixed(2)} (${run}px / 1.6)`);
  check(m.sideVisible, `${at}: the chapter list is hidden`);
  check(m.nav.top === 0 && /rgb\(255, 255, 255\)|rgba\(255, 255, 255, 1\)/.test(m.nav.bg), `${at}: Navbar top ${m.nav.top}, background ${m.nav.bg}`);
  check(!m.dockShown && m.dockDisplay === 'none', `${at}: the dock is there (display ${m.dockDisplay})`);
  check(!!m.lang && m.lang.w > 0, `${at}: the language switch is missing`);

  // Content: 8 columns, text sizes, ladder.
  const b = await p.evaluate(body);
  check(b.outside.length === 0, `${at}: content outside the 8 columns: ${b.outside.slice(0, 4).join('; ')}`);
  check(b.wide && near(b.wide.width, b.eight, 2) && near(b.wide.left, b.left, 1.5), `${at}: wide photo ${JSON.stringify(b.wide)}, expected width ${b.eight.toFixed(1)}`);
  for (const key of ['intro']) for (const s of b.sizes[key]) {
    check(s.size === run && near(s.line, 1.6, 0.01), `${at}: ${key} ${s.size}px / ${s.line.toFixed(2)} (${run}px / 1.6)`);
    check(near(s.width, b.eight, 2), `${at}: ${key} is ${s.width.toFixed(0)}px wide, not the 8 columns (${b.eight.toFixed(0)}; no 48em stop since task 13)`);
  }
  check(b.sizes.intro.length > 0, `${at}: no chapter intro found`);
  for (const s of b.sizes.card) check(s.size === 16, `${at}: card text ${s.size}px (16)`);
  for (const s of b.sizes.aiNote) check(s.size === 16, `${at}: episode note ${s.size}px (16)`);
  for (const s of b.sizes.caption) check(s.size === 14, `${at}: caption ${s.size}px (14)`);
  const lad = await p.evaluate(ladder);
  check(near(lad.titleToIntro, 24, 1.5), `${at}: title to intro ${lad.titleToIntro.toFixed(1)} (24)`);
  check(near(lad.introToFrame, 48, 1.5), `${at}: intro to the first frame ${lad.introToFrame.toFixed(1)} (48)`);
  check(near(lad.photoToPhoto, 24, 1.5), `${at}: photo block to photo block ${lad.photoToPhoto.toFixed(1)} (24)`);
  check(near(lad.blockToBlock, 96, 1.5), `${at}: block to block ${lad.blockToBlock.toFixed(1)} (96)`);
  check(near(lad.chapterToChapter, 192, 1.5), `${at}: chapter to chapter ${lad.chapterToChapter.toFixed(1)} (192)`);
  check(near(lad.afterLearnings, 192, 1.5), `${at}: the AI episodes to the next chapter title is ${lad.afterLearnings.toFixed(1)} (192)`);

  // The column stays while the page scrolls; the Navbar stays and is white; the list marks the current chapter.
  await scrollToEl(p, '#chapter-identity', 200);
  const mid = await p.evaluate(measure);
  check(near(mid.text.top, m.text.top, 1) && near(mid.text.left, m.text.left, 1), `${at}: the column moved while scrolling (${m.text.top} -> ${mid.text.top})`);
  check(mid.nav.top === 0 && !mid.nav.hidden && mid.nav.vis === 'visible', `${at}: Navbar top ${mid.nav.top}, hidden ${mid.nav.hidden}`);
  check(!mid.dockShown, `${at}: the dock shows in the middle of the page`);
  const cur = await p.evaluate(() => [...document.querySelectorAll('[data-kc-side-link][aria-current]')].map(a => a.dataset.kcSideLink));
  check(cur.length === 1 && cur[0] === 'identity', `${at}: current chapter ${JSON.stringify(cur)}, expected identity`);
  // The chapter list marks the current chapter by weight and colour only: no line under it.
  const curStyle = await p.evaluate(() => { const a = document.querySelector('[data-kc-side-link][aria-current]'); const s = getComputedStyle(a), o = getComputedStyle(document.querySelector('[data-kc-side-link]:not([aria-current])')); return { shadow: s.boxShadow, weight: s.fontWeight, color: s.color, otherWeight: o.fontWeight, bg: s.backgroundColor, ink: getComputedStyle(document.body).getPropertyValue('--text-default') }; });
  check(curStyle.shadow === 'none' && curStyle.weight === '600' && curStyle.otherWeight !== '600' && curStyle.bg === 'rgb(255, 255, 255)', `${at}: the current chapter is marked by ${JSON.stringify(curStyle)} (weight 600, background white (the plate on the panel, --kc-case-side-plate; task 19), no line)`);
  // The list has a visible name ("Sommaire" / "Contents": a label, not a heading), 12px in, full-width dividers, and fits in the column.
  const toc = await p.evaluate(() => {
    const r = el => el.getBoundingClientRect(), cs = el => getComputedStyle(el);
    const nav = document.querySelector('[data-kc-side-nav]'), title = nav.querySelector('.kc-case-side-title'), list = nav.querySelector('.kc-case-side-list'), link = nav.querySelector('.kc-case-side-link');
    const col = document.querySelector('.kc-case-hero-text'), desc = document.querySelector('.kc-case-hero-desc'), tags = document.querySelector('.kc-case-tags'), h1 = document.querySelector('.kc-case-hero .kc-case-title');
    const labelled = document.getElementById(nav.getAttribute('aria-labelledby'));
    return { text: title.textContent, tag: title.tagName, size: cs(title).fontSize, line: cs(title).lineHeight, upper: cs(title).textTransform, track: cs(title).letterSpacing, color: cs(title).color, mb: cs(title).marginBottom, pl: cs(title).paddingLeft, pr: cs(title).paddingRight,
      linkPl: cs(link).paddingLeft, linkPr: cs(link).paddingRight, linkW: r(link).width, listW: r(list).width, labelledBy: labelled === title, navLabel: nav.getAttribute('aria-label'), navHeadings: nav.querySelectorAll('h1,h2,h3,h4,h5,h6').length, h1s: document.querySelectorAll('h1').length,
      overflow: col.scrollHeight - col.clientHeight, navTop: r(nav).top, above: Math.max(r(desc).bottom, r(h1).bottom, tags && getComputedStyle(tags).display !== 'none' ? r(tags).bottom : 0), listBottom: r(list).bottom, colBottom: r(col).bottom };
  });
  check(toc.text === (lang === 'fr' ? 'Sommaire' : 'Contents') && toc.tag === 'P' && toc.labelledBy && toc.navLabel === null, `${at}: the list name ${JSON.stringify([toc.text, toc.tag, toc.labelledBy, toc.navLabel])}`);
  check(toc.size === '12px' && near(parseFloat(toc.line), 20.04, 0.05) && toc.upper === 'uppercase' && near(parseFloat(toc.track), 0.48, 0.02) && toc.mb === '8px' && toc.pl === '12px' && toc.pr === '12px', `${at}: the list name style ${JSON.stringify([toc.size, toc.line, toc.upper, toc.track, toc.mb, toc.pl, toc.pr])}`);
  check(toc.linkPl === '12px' && toc.linkPr === '12px' && near(toc.linkW, toc.listW, 1), `${at}: rows ${toc.linkPl}/${toc.linkPr} in, width ${toc.linkW} of ${toc.listW}`);
  check(contrast(toc.color, 'rgb(255, 255, 255)') >= 4.5, `${at}: the list name colour ${toc.color}`);
  check(toc.navHeadings === 0 && toc.h1s === 1, `${at}: the list name is a heading (${toc.navHeadings}) or h1 count changed (${toc.h1s})`);
  check(toc.overflow <= 1 && toc.navTop >= toc.above, `${at}: the list overlaps the title / description / tags or is cut (overflow ${toc.overflow}, list top ${toc.navTop}, text bottom ${toc.above})`);
  check(toc.listBottom <= toc.colBottom + 1, `${at}: the list ends below the column (${toc.listBottom} > ${toc.colBottom})`);
  // The grey follows the scroll up and down; the focus ring is seen on the grey row.
  const seq = [];
  for (const id of ['identity', 'designing-with-ai', 'campaign', 'reveal']) {
    await scrollToEl(p, id === 'reveal' ? '.kc-case-hero' : `#chapter-${id}`, id === 'reveal' ? -9999 : 120);
    seq.push(await p.evaluate(() => [...document.querySelectorAll('[data-kc-side-link]')].filter(a => getComputedStyle(a).backgroundColor === 'rgb(255, 255, 255)').map(a => a.dataset.kcSideLink + (a.hasAttribute('aria-current') ? '*' : ''))));
  }
  check(JSON.stringify(seq) === JSON.stringify([['identity*'], ['designing-with-ai*'], ['campaign*'], ['reveal*']]), `${at}: the grey row while scrolling down then up ${JSON.stringify(seq)}`);
  await scrollToEl(p, '#chapter-identity', 120);
  await p.focus('[data-kc-side-link][aria-current]');
  await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab');
  const gf = await p.evaluate(() => { const a = document.activeElement, s = getComputedStyle(a); return { cur: a.hasAttribute('aria-current'), bg: s.backgroundColor, outline: s.outlineStyle, w: parseFloat(s.outlineWidth), color: s.outlineColor }; });
  check(gf.cur && gf.bg === 'rgb(255, 255, 255)' && gf.outline !== 'none' && gf.w >= 2, `${at}: focus on the grey row ${JSON.stringify(gf)}`);
  await scrollTo(p, 0);
  // "Keep exploring": all 12 columns, the column leaves before it.
  await nextChecks(p, at, w, lang, { split: true });
  const lifted = await p.evaluate(() => { const col = document.querySelector('.kc-case-hero-text').getBoundingClientRect(); return { colBottom: col.bottom }; });
  await scrollToEl(p, '[data-kc-next]', -Math.round(h * 0.4));
  // Kamila 2026-12-04 (scripts/case/side.js): the column leaves with the content when the bottom of the last block of the last chapter is as high as the
  // bottom of the last row of the contents list; the two bottoms are then the same line.
  const lift = await p.evaluate(() => {
    const chapters = document.querySelectorAll('[data-kc-chapter]'), last = chapters[chapters.length - 1];
    const block = [...last.children].reverse().find(e => e.getBoundingClientRect().height > 0 && getComputedStyle(e).display !== 'none');
    const links = document.querySelectorAll('[data-kc-side-link]');
    return { blockBottom: block.getBoundingClientRect().bottom, linkBottom: links[links.length - 1].getBoundingClientRect().bottom, lift: parseFloat(document.documentElement.style.getPropertyValue('--kc-side-lift')) || 0 };
  });
  check(lift.lift < 0 && Math.abs(lift.blockBottom - lift.linkBottom) <= 2.5, `${at}: the last block (bottom ${lift.blockBottom}) and the last row of the list (bottom ${lift.linkBottom}) are not one line (lift ${lift.lift})`);
  await logoChecks(p, at);
  // The white round cursor: "Scroll" over the cover photo at the top of the page, "Voir le projet" over a card; no underline and no dimming on a card.
  await scrollTo(p, 0);
  const pb = await p.evaluate(() => { const r = document.querySelector('.kc-case-hero-media').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await p.mouse.move(pb[0] - 8, pb[1]); await p.mouse.move(pb[0], pb[1]); await p.waitForTimeout(250);
  const c1 = await p.evaluate(() => [...document.querySelectorAll('.kc-case-cursor')].filter(c => c.hasAttribute('data-on')).map(c => [c.textContent, getComputedStyle(c).opacity, getComputedStyle(c).backgroundColor]));
  check(c1.length === 1 && c1[0][0] === 'Scroll' && c1[0][1] === '1' && /255, 255, 255/.test(c1[0][2]), `${at}: the cover cursor over the photo is ${JSON.stringify(c1)}`);
  await scrollToEl(p, '[data-kc-next]', -Math.round(h * 0.2)); await p.waitForTimeout(1200);
  const cb = await p.evaluate(() => { const r = document.querySelector('.kc-case-next-media').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await p.mouse.move(cb[0] - 8, cb[1]); await p.mouse.move(cb[0], cb[1]); await p.waitForTimeout(250);
  const c2 = await p.evaluate(() => { const card = document.querySelector('.kc-case-next-card'); const n = card.querySelector('.kc-case-next-name'), t = card.querySelector('.kc-case-next-tags'); return { cursors: [...document.querySelectorAll('.kc-case-cursor')].filter(c => c.hasAttribute('data-on')).map(c => c.textContent), underline: [n, t].map(e => getComputedStyle(e).textDecorationLine), opacity: getComputedStyle(card).opacity, img: getComputedStyle(card.querySelector('img')).filter, imgOpacity: getComputedStyle(card.querySelector('img')).opacity, label: card.getAttribute('data-cursor-label') }; });
  check(c2.cursors.length === 1 && c2.cursors[0] === (lang === 'fr' ? 'Voir' : 'View') && c2.label === c2.cursors[0], `${at}: the card cursor is ${JSON.stringify(c2.cursors)}`);
  check(c2.underline.every(u => u === 'none') && c2.opacity === '1' && c2.img === 'none' && c2.imgOpacity === '1', `${at}: a hovered card changes: ${JSON.stringify(c2)}`);
  await p.mouse.move(5, 300);
  // Footer: the column leaves with it, the Navbar stays white, the pill is readable.
  await scrollTo(p, await p.evaluate(() => document.documentElement.scrollHeight));
  const end = await p.evaluate(measure);
  const footerTop = await p.evaluate(() => document.getElementById('contact').getBoundingClientRect().top);
  check(end.text.bottom <= footerTop - end.g + 2.5, `${at}: at the Footer the column ends at ${end.text.bottom}, the Footer starts at ${footerTop}`);
  check(/rgb\(255, 255, 255\)/.test(end.nav.bg) && !end.nav.hidden, `${at}: over the Footer the Navbar is ${end.nav.bg}`);
  check(end.pill && contrast(end.pill, 'rgb(255, 255, 255)') >= 4.5, `${at}: the pill text ${end.pill} on white has contrast ${end.pill ? contrast(end.pill, 'rgb(255, 255, 255)').toFixed(2) : '?'}`);
  // A page at the end also fits: no horizontal scroll.
  check(end.scrollW <= end.W, `${at}: horizontal scroll at the end`);

  // Chapter links: real anchors, one current chapter, keyboard.
  const links = await p.evaluate(() => [...document.querySelectorAll('[data-kc-side-link]')].map(a => ({ href: a.getAttribute('href'), ok: !!document.getElementById(a.getAttribute('href').slice(1)), tag: a.tagName })));
  check(links.length === 8 && links.every(l => l.tag === 'A' && l.ok && /^#chapter-/.test(l.href)), `${at}: chapter links ${JSON.stringify(links)}`);
  await scrollTo(p, 0);
  await p.focus('[data-kc-side-link="campaign"]');
  await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab');
  const focus = await p.evaluate(() => { const a = document.activeElement; const s = getComputedStyle(a); return { id: a.dataset.kcSideLink, outline: s.outlineStyle, w: parseFloat(s.outlineWidth) }; });
  check(focus.id === 'campaign' && focus.outline !== 'none' && focus.w >= 2, `${at}: the chapter link has no visible focus (${JSON.stringify(focus)})`);
  await p.keyboard.press('Enter');
  // A smooth scroll ends when the position stays the same for a while (WebKit is slower than Chromium).
  { let last = -1, still = 0; for (let i = 0; i < 100 && still < 4; i++) { await p.waitForTimeout(100); const y = await p.evaluate(() => scrollY); still = y === last ? still + 1 : 0; last = y; } }
  const after = await p.evaluate(() => ({ top: document.querySelector('#chapter-campaign .kc-case-chapter-title').getBoundingClientRect().top, cur: [...document.querySelectorAll('[data-kc-side-link][aria-current]')].map(a => a.dataset.kcSideLink), tags: document.querySelector('.kc-case-tags') ? document.querySelector('.kc-case-tags').getBoundingClientRect().top : 0 }));
  check(near(after.top, m.media.top, 3), `${at}: after the link the chapter title is at ${after.top}, the photo / tag line is ${m.media.top}`);
  check(after.cur.length === 1 && after.cur[0] === 'campaign', `${at}: after the link the current chapter is ${JSON.stringify(after.cur)}`);

  rows.push({ at, column: m.text, photo: m.media, lead: m.lead, ladder: lad, titleToIntro: lad.titleToIntro });
  check(errors.length === 0, `${at}: console errors ${errors.join(' | ')}`);
  await ctx.close();
}

async function aiChecks(browser, lang) {
  const at = `${lang} AI`;
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errors = [];
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('pageerror', e => errors.push(String(e)));
  await p.goto(url(lang), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await scrollToEl(p, '[data-kc-ai]', -250);
  let s = await p.evaluate(aiState);
  check(s.mode === 'tabs' && s.listShown && s.listRole === 'tablist', `${at} 1440: mode ${s.mode}, tab list shown ${s.listShown}`);
  check(s.tabs.length === 4 && s.tabs.every(t => t.role === 'tab'), `${at}: four tabs with role tab`);
  check(s.tabs.every((t, i) => near(t.w, s.tabs[0].w, 1) && (i === 0 || t.left > s.tabs[i - 1].left)), `${at}: the four tabs are one row of equal widths`);
  check(s.shown === 1 && s.panels.filter(x => !x.hidden)[0].role === 'tabpanel', `${at}: ${s.shown} episodes shown in tabs`);
  check(s.tabs[0].sel === 'true' && s.tabs[0].idx === 0 && s.tabs.slice(1).every(t => t.sel === 'false' && t.idx === -1), `${at}: roving tabindex / aria-selected ${JSON.stringify(s.tabs.map(t => [t.sel, t.idx]))}`);
  check(s.panels.every(x => !x.role || x.by), `${at}: a tab panel has no aria-labelledby`);
  check(s.foldedHeads === 0 && s.hiddenNotes === 0, `${at}: Problem / Method are folded (${s.foldedHeads} buttons, ${s.hiddenNotes} hidden)`);
  // The title of the episode is hidden visually in tabs and the shown episode has its frame and text side by side.
  const t0 = await p.evaluate(() => [...document.querySelectorAll('.kc-ai-title')].map(e => e.getBoundingClientRect().width > 2));
  check(t0.every(v => !v), `${at}: an episode title is visible in tabs`);
  const sideBySide = await p.evaluate(() => { const a = document.querySelector('[data-kc-ai-panel]:not([hidden])'); const m = a.querySelector('.kc-ai-media').getBoundingClientRect(), c = a.querySelector('.kc-ai-copy').getBoundingClientRect(); return { mediaRight: m.right, copyLeft: c.left, mediaW: m.width, copyW: c.width }; });
  check(sideBySide.copyLeft >= sideBySide.mediaRight && near(sideBySide.mediaW, sideBySide.copyW, 6), `${at}: episode media ${sideBySide.mediaW} and text ${sideBySide.copyW} are not 4 + 4 columns side by side`);
  // Keyboard: Tab reaches the selected tab, arrows move and select, Home / End.
  await p.focus('[data-kc-ai-tab]');
  await p.keyboard.press('ArrowRight');
  s = await p.evaluate(aiState);
  check(s.tabs[1].sel === 'true' && s.active === s.tabs[1].ctl.replace(/-(\d)$/, '-tab-$1') && s.shown === 1 && !s.panels[1].hidden, `${at}: ArrowRight did not select and focus the second tab (${JSON.stringify(s.tabs.map(t => t.sel))}, focus ${s.active})`);
  await p.keyboard.press('End');
  s = await p.evaluate(aiState);
  check(s.tabs[3].sel === 'true' && !s.panels[3].hidden, `${at}: End did not select the last tab`);
  await p.keyboard.press('ArrowRight');
  s = await p.evaluate(aiState);
  check(s.tabs[0].sel === 'true', `${at}: ArrowRight after the last tab did not wrap to the first`);
  await p.keyboard.press('ArrowLeft');
  s = await p.evaluate(aiState);
  check(s.tabs[3].sel === 'true', `${at}: ArrowLeft before the first tab did not wrap to the last`);
  await p.keyboard.press('Home');
  s = await p.evaluate(aiState);
  check(s.tabs[0].sel === 'true' && s.shown === 1, `${at}: Home did not select the first tab`);
  const tabStops = await p.evaluate(() => [...document.querySelectorAll('[data-kc-ai-tab]')].filter(t => t.tabIndex >= 0).length);
  check(tabStops === 1, `${at}: ${tabStops} tab stops in the tab list (1)`);
  await p.click('[data-kc-ai-tab]:nth-child(3)');
  s = await p.evaluate(aiState);
  check(s.tabs[2].sel === 'true' && s.shown === 1 && !s.panels[2].hidden, `${at}: a click did not select the third tab`);
  await settle(p);
  s = await p.evaluate(aiState);
  check(s.foldedHeads === 0 && s.hiddenNotes === 0, `${at}: after a tab change Problem / Method are folded (${s.foldedHeads} buttons, ${s.hiddenNotes} hidden)`);
  // 1599 -> 1600 -> 1599 without a reload: tabs / 2 x 2 / tabs, the chosen tab is kept.
  await p.setViewportSize({ width: 1600, height: 900 }); await settle(p);
  s = await p.evaluate(aiState);
  check(s.mode === 'grid' && !s.listShown && s.shown === 4, `${at} 1600: mode ${s.mode}, list shown ${s.listShown}, ${s.shown} episodes`);
  check(s.panels.every(x => !x.role && !x.by), `${at} 1600: tab roles remain on the episodes`);
  const lefts = [...new Set(s.rects.map(r => Math.round(r.left)))], tops = [...new Set(s.rects.map(r => Math.round(r.top)))];
  check(lefts.length === 2 && tops.length === 2, `${at} 1600: the episodes are not 2 x 2 (${lefts.length} columns, ${tops.length} rows)`);
  check(s.rects.every(r => near(r.w, s.rects[0].w, 1)) && near(s.rects[0].h, s.rects[1].h, 2) && near(s.rects[2].h, s.rects[3].h, 2), `${at} 1600: the 2 x 2 cells are not equal ${JSON.stringify(s.rects)}`);
  const t1 = await p.evaluate(() => [...document.querySelectorAll('.kc-ai-title')].map(e => ({ size: parseFloat(getComputedStyle(e).fontSize), shown: e.getBoundingClientRect().width > 2 })));
  check(t1.every(t => t.size === 24 && t.shown), `${at} 1600: episode titles ${JSON.stringify(t1)} (24, shown: the group level since task 10, 2026-12-05)`);
  const stacked = await p.evaluate(() => { const a = document.querySelector('[data-kc-ai-panel]'); return a.querySelector('.kc-ai-copy').getBoundingClientRect().top >= a.querySelector('.kc-ai-media').getBoundingClientRect().bottom - 1; });
  check(stacked, `${at} 1600: in the 2 x 2 grid the text is not under its frame`);
  await p.setViewportSize({ width: 1599, height: 900 }); await settle(p);
  s = await p.evaluate(aiState);
  check(s.mode === 'tabs' && s.listShown && s.shown === 1 && s.tabs[2].sel === 'true', `${at} 1599 again: mode ${s.mode}, ${s.shown} shown, tab ${s.tabs.map(t => t.sel)}`);
  // A narrow desktop window (1100) in tabs too; below 1100 every episode is shown.
  await p.setViewportSize({ width: 1100, height: 900 }); await settle(p);
  s = await p.evaluate(aiState);
  check(s.mode === 'tabs' && s.shown === 1, `${at} 1100: mode ${s.mode}`);
  await p.setViewportSize({ width: 1099, height: 900 }); await settle(p);
  s = await p.evaluate(aiState);
  check(s.mode === 'off' && !s.listShown && s.shown === 4 && s.panels.every(x => !x.role), `${at} 1099: mode ${s.mode}, list ${s.listShown}, ${s.shown} shown`);
  check(errors.length === 0, `${at}: console errors ${errors.join(' | ')}`);
  await ctx.close();
}

// Task 11 (Kamila, 2026-12-03): the rows "name | text" and the passport, the plate of the challenge, the quotation with its source above
// it, and the anatomy of a prompt. Measured at 1440 x 900; the sizes of the whole matrix are in tests/case/jane-task11-check.cjs.
async function conclusionChecks(browser, lang) {
  const at = `${lang} task 11 content`;
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(url(lang), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await settle(p);
  const c = await p.evaluate(() => {
    const r = el => el.getBoundingClientRect();
    const cs = el => getComputedStyle(el);
    const root = document.documentElement, W = root.clientWidth, g = parseFloat(cs(root).getPropertyValue('--kc-page-gutter-x')) || 32;
    const col = (W - 2 * g - 11 * 24) / 12, left8 = g + 4 * (col + 24), eight = 8 * col + 7 * 24, col8 = (eight - 7 * 24) / 8;
    const fifth = left8 + 4 * (col8 + 24);
    const token = prop => { const d = document.createElement('div'); d.style.color = `var(${prop})`; document.body.append(d); const v = cs(d).color; d.remove(); return v; };
    const bgToken = prop => { const d = document.createElement('div'); d.style.backgroundColor = `var(${prop})`; document.body.append(d); const v = cs(d).backgroundColor; d.remove(); return v; };
    const lists = [...document.querySelectorAll('.kc-case-principles')].map(ul => ({
      chapter: ul.closest('[data-kc-chapter]').dataset.kcChapter,
      closing: !!ul.querySelector('.kc-case-principle--closing'),
      rows: [...ul.children].map(li => { const t = li.querySelector('.kc-case-principle-title'), x = li.querySelector('.kc-case-text'); return { title: t.textContent, tl: r(t).left, xl: r(x).left, ts: parseFloat(cs(t).fontSize), xs: parseFloat(cs(x).fontSize), top: r(li).top + scrollY, bottom: r(li).bottom + scrollY, xr: r(x).right }; }),
    }));
    const callout = document.querySelector('.kc-case-callout');
    const prompt = document.querySelector('.kc-ai-prompt');
    const q = document.querySelector('.kc-case-quote');
    const src = q.querySelector('.kc-case-quote-source'), qt = q.querySelector('.kc-case-quote-text > p');
    const anat = document.querySelector('[data-kc-anat]');
    const frame = anat.querySelector('.kc-case-frame'), colEl = anat.querySelector('[data-kc-anat-col]'), button = colEl.querySelector('.kc-drawer-row');
    return {
      left8, fifth, right: W - g, lists,
      callout: { tag: callout.tagName, bg: cs(callout).backgroundColor, radius: cs(callout).borderTopLeftRadius, wantBg: bgToken('--surface-muted'), wantRadius: cs(prompt).borderTopLeftRadius, left: r(callout).left, label: callout.querySelector('.kc-case-callout-label').textContent },
      quote: { srcSize: parseFloat(cs(src).fontSize), srcTt: cs(src).textTransform, srcColor: cs(src).color, wantInk: token('--text-default'), bg: cs(src).backgroundColor, border: cs(src).borderTopWidth + cs(src).borderLeftWidth, pad: cs(src).paddingTop + cs(src).paddingLeft, gap: r(qt).top - r(src).bottom, lang: qt.closest('[lang]').getAttribute('lang'), text: qt.textContent.replace(/\u00a0/g, ' '), size: parseFloat(cs(qt).fontSize), style: cs(qt).fontStyle, above: r(src).bottom <= r(qt).top, srcText: src.textContent.replace(/\u00a0|\u202f/g, ' ') },
      anat: { frameLeft: r(frame).left, frameRight: r(frame).right, frameBottom: r(frame).bottom, colLeft: r(colEl).left, colRight: r(colEl).right, buttonBottom: r(button).bottom, colBottom: r(colEl).bottom, rows: colEl.querySelectorAll('[data-kc-anat-row]').length, inTable: colEl.querySelectorAll('[data-kc-anat-rows] [data-kc-anat-row]').length, inPanel: anat.querySelectorAll('[data-kc-anat-extra] [data-kc-anat-row]').length, last: [...colEl.children].map(e => r(e).bottom) },
    };
  });
  const names = { reveal: lang === 'fr' ? ['Type', 'Année', 'Rôle', 'Livrables', 'Outils'] : ['Type', 'Year', 'Role', 'Deliverables', 'Tools'] };
  check(c.lists.length === 4 && c.lists.map(l => l.rows.length).join() === '5,3,4,6', `${at}: rows lists ${c.lists.map(l => `${l.chapter}:${l.rows.length}`)} (5, 3, 4, 6)`);
  for (const l of c.lists) {
    check(l.rows.every((row, i) => near(row.tl, c.left8, 1.5) && (near(row.xl, c.fifth, 2) || (l.closing && i === l.rows.length - 1 && near(row.xl, c.left8, 1.5))) && row.xr <= c.right + 1), `${at}: ${l.chapter} rows start at ${l.rows.map(row => [row.tl, row.xl])}, expected ${c.left8} and column 5 of 8 at ${c.fifth.toFixed(1)}`);
    // The closing item of "Bilan" (task 13): its title is set like a chapter title (40) and its text at the running size (20).
    check(l.rows.every((row, i) => (l.closing && i === l.rows.length - 1) ? row.ts === 32 && row.xs === 16 : row.ts === 20 && row.xs === 16), `${at}: ${l.chapter} row sizes ${l.rows.map(row => [row.ts, row.xs])} (20, 16; the closing row 32, 16: the subheading level since 2026-12-05)`);
    check(l.rows.every((row, i) => i === 0 || row.top >= l.rows[i - 1].bottom - 1), `${at}: ${l.chapter} rows overlap or are not read from top to bottom`);
  }
  check(JSON.stringify(c.lists[0].rows.map(row => row.title)) === JSON.stringify(names.reveal), `${at}: passport ${c.lists[0].rows.map(row => row.title)}`);
  check(c.callout.tag === 'P' && c.callout.bg === c.callout.wantBg && c.callout.radius === c.callout.wantRadius && near(c.callout.left, c.left8, 1.5) && /^(Le\s*défi|The\s*challenge)/.test(c.callout.label), `${at}: the plate of the challenge ${JSON.stringify(c.callout)}`);
  const qk = c.quote;
  check(qk.srcSize === 12 && qk.srcTt === 'uppercase' && qk.srcColor === qk.wantInk && qk.bg === 'rgba(0, 0, 0, 0)' && qk.border === '00px'.replace('00px', '0px0px') && near(qk.gap, 16, 1.5) && qk.above, `${at}: the source of the quotation ${JSON.stringify({ size: qk.srcSize, tt: qk.srcTt, color: qk.srcColor, bg: qk.bg, border: qk.border, gap: qk.gap })}`);
  check(qk.lang === 'en' && qk.text === 'Make the physical compression subtle but unmistakable. The soft leather yields only at the two rock-contact zones.' && qk.size === 40 && qk.style === 'normal', `${at}: the quotation (task 12: a lead, not italic) ${JSON.stringify([qk.lang, qk.text, qk.size, qk.style])}`);
  check(/^(Extrait du prompt « La douceur sous pression »|From the prompt “Softness under pressure”)$/.test(qk.srcText.replace(/«\s*/g, '« ').replace(/\s*»/g, ' »').trim()), `${at}: the source text "${qk.srcText}"`);
  // The rule: the column beside a photo never runs lower than the bottom of the photo; the row of the window stands on its bottom line.
  const a = c.anat;
  check(a.colLeft >= a.frameRight - 1 && near(a.frameLeft, c.left8, 1.5), `${at}: the column does not stand beside the photo (${a.frameLeft}-${a.frameRight}, ${a.colLeft})`);
  check(Math.max(...a.last) <= a.frameBottom + 1 && near(a.buttonBottom, a.frameBottom, 1.5), `${at}: the column runs to ${Math.max(...a.last)}, the button ends at ${a.buttonBottom}, the photo at ${a.frameBottom}`);
  check(a.inTable + a.inPanel === a.rows && a.rows === 6, `${at}: rows ${a.inTable} in the table and ${a.inPanel} in the window of ${a.rows} (6)`);
  await ctx.close();
}

async function motionChecks(browser, lang) {
  const at = `${lang} reduced motion`;
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 812 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(url(lang), { waitUntil: 'load' });
  await settle(p);
  const m = await p.evaluate(() => ({
    behavior: getComputedStyle(document.documentElement).scrollBehavior,
    words: [...document.querySelectorAll('.kc-case-lead-word')].every(w => getComputedStyle(w).opacity === '1'),
    lead: document.documentElement.classList.contains('kc-lead-on'),
  }));
  check(m.behavior === 'auto', `${at}: scroll-behavior is ${m.behavior} (auto)`);
  check(m.words && !m.lead, `${at}: the opening statement is not at full strength`);
  await p.click('[data-kc-side-link="identity"]');
  await settle(p);
  const y = await p.evaluate(() => scrollY);
  check(y > 500, `${at}: the chapter link did not move the page (${y})`);
  await ctx.close();
}

async function otherChecks(browser, lang, [w, h]) {
  const at = `${lang} ${w}x${h}`;
  const phone = w < 500;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1100 && w !== 1099 ? true : false, isMobile: phone });
  const p = await ctx.newPage();
  const errors = [];
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('pageerror', e => errors.push(String(e)));
  await p.goto(url(lang), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await settle(p);
  const m = await p.evaluate(measure);
  check(m.scrollW <= m.W, `${at}: horizontal scroll (${m.scrollW} > ${m.W})`);
  check(m.textPos !== 'fixed', `${at}: the column is fixed under 1100px / on a tablet / on a phone`);
  check(!m.sideVisible, `${at}: the chapter list of the column shows`);
  check(m.h1s === 1, `${at}: ${m.h1s} h1`);
  check(m.heroContainer !== 'normal', `${at}: the cover chapter lost its container`);
  check(!/rgb\(255, 255, 255\)|rgba\(255, 255, 255, 1\)/.test(m.nav.bg), `${at}: the Navbar is solid (${m.nav.bg}); it was transparent here`);
  check(near(m.media.left, m.g) || w >= 600, `${at}: photo left ${m.media.left}`);
  await scrollTo(p, Math.round(h * 0.8));
  const dock = await p.evaluate(() => { const d = document.querySelector('[data-kc-dock]'); const s = getComputedStyle(d); return { display: s.display, shown: d.hasAttribute('data-visible'), pos: s.position }; });
  check(dock.display !== 'none' && dock.shown && dock.pos === 'fixed', `${at}: the bottom dock ${JSON.stringify(dock)}`);
  const ai = await p.evaluate(() => { const g = document.querySelector('[data-kc-ai]'); const l = g.querySelector('[data-kc-ai-tablist]'); return { list: !l.hidden && getComputedStyle(l).display !== 'none', mode: g.getAttribute('data-kc-ai-mode'), shown: [...g.querySelectorAll('[data-kc-ai-panel]')].filter(e => !e.hidden && getComputedStyle(e).display !== 'none').length, roles: g.querySelectorAll('[role=tabpanel]').length }; });
  check(!ai.list && ai.shown === 4 && ai.roles === 0, `${at}: AI episodes ${JSON.stringify(ai)} (all four shown, no tabs)`);
  // The episodes stand one under another with the block step of the ladder (96px; 64px on a phone), never touching (task 8 follow-up:
  // the group lost its grid on a tablet and a phone and the episodes were 0px apart).
  const gaps = await p.evaluate(() => {
    const blocks = [...document.querySelectorAll('[data-kc-ai-panel]')].map(e => e.getBoundingClientRect());
    const grid = getComputedStyle(document.querySelector('.kc-case-ai-grid'));
    return { gaps: blocks.slice(1).map((r, i) => r.top - blocks[i].bottom), rowGap: parseFloat(grid.rowGap), cols: grid.gridTemplateColumns.split(' ').length };
  });
  const step = w < 500 ? 64 : 96;
  check(gaps.cols === 1 && gaps.rowGap === step && gaps.gaps.length === 3 && gaps.gaps.every(g => near(g, step, 1.5)), `${at}: gaps between the AI episodes ${JSON.stringify(gaps)}, expected ${step}px in one column`);

  // Tablet window of 600-1099px (task 13, item 4): the cover is 6 + 6 on the 12 columns. Left: tags (up to three rows), title, description; right: the vertical photo
  // (4:5, columns 7-12). The first tag and the photo stand 24px (one frame step) under the Navbar; the opening statement is 48px under the lower of the two halves.
  // The language circle is hidden on an upright tablet (the dock has the language link). A phone has its own order (tags, title, description, photo).
  const tabletCover = w >= 600 && w < 1100;
  const portrait = h > w && tabletCover;
  await scrollTo(p, 0);
  if (tabletCover) {
    const t = await p.evaluate(() => {
      const r = el => el.getBoundingClientRect();
      const nav = document.querySelector('.kc-responsive-nav');
      const title = document.querySelector('.kc-case-hero .kc-case-title'), desc = document.querySelector('.kc-case-hero-desc'), photo = document.querySelector('.kc-case-hero-media');
      const tags = [...document.querySelectorAll('.kc-case-tags > li:not([hidden])')], lead = document.querySelector('.kc-case-lead');
      const text = document.querySelector('.kc-case-hero-text');
      const img = photo.querySelector('img');
      const sw = document.querySelector('.kc-language-switch');
      return { navBottom: r(nav).bottom, titleLeft: r(title).left, titleRight: r(title).right, descRight: r(desc).right, photoLeft: r(photo).left, photoRight: r(photo).right, photoTop: r(photo).top, photoBottom: r(photo).bottom, photoRatio: r(photo).width / r(photo).height, tagTops: [...new Set(tags.map(e => Math.round(r(e).top)))], tagsTop: Math.min(...tags.map(e => r(e).top)), tagsRight: Math.max(...tags.map(e => r(e).right)), textBottom: r(text).bottom, leadTop: r(lead).top, img: img && img.currentSrc.split('/').pop(), switchDisplay: sw && getComputedStyle(sw).display, dockLang: !!document.querySelector('.kc-case-dock-lang'), W: document.documentElement.clientWidth, g: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kc-page-gutter-x')) || 32 };
    });
    const g = t.g, colw = (t.W - 2 * g - 11 * 24) / 12, left7 = g + 6 * (colw + 24);
    check(near(t.tagsTop - t.navBottom, 24, 1.5) && near(t.photoTop - t.navBottom, 24, 1.5), `${at}: Navbar to the first tag ${(t.tagsTop - t.navBottom).toFixed(1)} and to the photo ${(t.photoTop - t.navBottom).toFixed(1)} (24)`);
    check(near(t.photoLeft, left7, 2) && near(t.photoRight, t.W - g, 2) && near(t.photoRatio, 4 / 5, 0.01), `${at}: the photo ${t.photoLeft.toFixed(1)}-${t.photoRight.toFixed(1)} at ${t.photoRatio.toFixed(3)}, expected columns 7-12 (${left7.toFixed(1)}) at 4:5`);
    check(/vertical/.test(t.img || ''), `${at}: the cover photo is ${t.img} (the vertical frame)`);
    check(t.titleRight <= t.photoLeft - 12 && t.descRight <= t.photoLeft - 12 && t.tagsRight <= t.photoLeft - 12, `${at}: the title, description and tags are not in columns 1-6 ${JSON.stringify([t.titleRight, t.descRight, t.tagsRight, t.photoLeft])}`);
    check(t.tagTops.length <= 3, `${at}: the tags stand in ${t.tagTops.length} rows (at most 3)`);
    check(near(t.leadTop - Math.max(t.photoBottom, t.textBottom), 48, 2), `${at}: the cover to the opening statement ${(t.leadTop - Math.max(t.photoBottom, t.textBottom)).toFixed(1)} (48)`);
    if (portrait) check(t.switchDisplay === 'none' && t.dockLang, `${at}: the language circle is ${t.switchDisplay} on an upright tablet (none), dock language link ${t.dockLang}`);
  }
  if (!portrait) {
    const sw = await p.evaluate(() => { const e = document.querySelector('.kc-language-switch'); return e && getComputedStyle(e).display; });
    check(sw !== 'none', `${at}: the language circle is hidden here (only an upright tablet hides it)`);
  }
  // The photo of the outcome: the vertical frame on a phone only.
  await scrollToEl(p, '#chapter-outcome .kc-case-full', -Math.round(h / 4));
  await p.waitForFunction(() => [...document.querySelectorAll('#chapter-outcome .kc-case-full img')].some(e => e.currentSrc), null, { timeout: 5000 }).catch(() => {});
  const src = await p.evaluate(() => { return [...document.querySelectorAll('#chapter-outcome .kc-case-full img')].map(e => ({ name: e.currentSrc.split('/').pop(), shown: e.getBoundingClientRect().width > 0, ratio: e.getBoundingClientRect().width / e.getBoundingClientRect().height })); });
  const shownImg = src.find(x => x.shown);
  check(shownImg && (phone ? /close-face-vertical/.test(shownImg.name) && shownImg.ratio < 1 : /close-face-\d+\.webp/.test(shownImg.name) && !/vertical/.test(shownImg.name)), `${at}: the outcome photo shown is ${JSON.stringify(shownImg)} (${phone ? 'vertical' : 'horizontal'})`);
  // Phone / tablet: the dock stands above the language circle and covers it while it is shown; every button of the dock works.
  if (!(w >= 1100)) {
    await scrollTo(p, Math.round(h * 0.8));
    const z = await p.evaluate(() => {
      const d = document.querySelector('.kc-case-dock'), c = document.querySelector('.kc-language-switch');
      const dz = parseInt(getComputedStyle(d).zIndex, 10), cz = c && getComputedStyle(c).display !== 'none' ? parseInt(getComputedStyle(c).zIndex, 10) : -1;
      const bar = d.querySelector('.kc-case-dock-bar').getBoundingClientRect();
      const circle = c && getComputedStyle(c).display !== 'none' ? c.getBoundingClientRect() : null;
      const overlap = circle && !(circle.right < bar.left || circle.left > bar.right || circle.bottom < bar.top || circle.top > bar.bottom);
      const hits = {};
      for (const [k, sel] of [['open', '.kc-case-dock-open'], ['lang', '.kc-case-dock-lang'], ['hire', '.kc-case-dock-hire']]) {
        const e = d.querySelector(sel); if (!e || getComputedStyle(e).display === 'none') continue;
        const r = e.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        hits[k] = !!top && (top === e || e.contains(top));
      }
      return { dz, cz, overlap, hits };
    });
    check(z.dz > z.cz, `${at}: the dock (z ${z.dz}) is not above the language circle (z ${z.cz})`);
    check(Object.values(z.hits).length >= 2 && Object.values(z.hits).every(Boolean), `${at}: a dock button is covered ${JSON.stringify(z.hits)}`);
    await p.click('.kc-case-dock-open'); await settle(p);
    const listOk = await p.evaluate(() => { const l = document.querySelector('[data-kc-dock-sheet]'); const a = l.querySelector('a'); const r = a.getBoundingClientRect(); const t = document.elementFromPoint(r.left + 10, r.top + r.height / 2); return !l.hidden && !!t && l.contains(t); });
    check(listOk, `${at}: the chapter list of the dock is covered or not open`);
    await p.keyboard.press('Escape'); await settle(p);
    // Near the top the dock is not there and the circle is seen as before.
    await scrollTo(p, 0);
    const vis = await p.evaluate(() => { const c = document.querySelector('.kc-language-switch'); if (!c || getComputedStyle(c).display === 'none') return null; const r = c.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (t === c || c.contains(t)); });
    check(vis !== false, `${at}: the language circle is covered while the dock is hidden`);
    // "Keep exploring": the dock hides when it comes in, the Navbar does not stand on the cards.
    await scrollToEl(p, '[data-kc-next]', -Math.round(h * 0.45)); await settle(p);
    const nd = await p.evaluate(() => ({ dock: document.querySelector('[data-kc-dock]').hasAttribute('data-visible'), nav: document.documentElement.hasAttribute('data-kc-nav-hidden') }));
    check(!nd.dock && nd.nav, `${at}: at "keep exploring" the dock shows ${nd.dock} and the Navbar is hidden ${nd.nav} (dock hidden, Navbar hidden until the Footer)`);
  }
  await nextChecks(p, at, w, lang);
  await logoChecks(p, at);
  // The dock names the CURRENT language, like the round switch (FR on the French page, EN on the English one).
  if (!portrait) {
    const lt = await p.evaluate(() => ({ dock: document.querySelector('.kc-case-dock-lang').textContent.trim(), circle: document.querySelector('.kc-language-switch').textContent.trim(), label: document.querySelector('.kc-case-dock-lang').getAttribute('aria-label') }));
    check(lt.dock === lt.circle && lt.dock === (lang === 'en' ? 'FR' : 'EN') && /^(FR|EN) — /.test(lt.label), `${at}: dock language ${JSON.stringify(lt)}`);
  }
  check(errors.length === 0, `${at}: console errors ${errors.join(' | ')}`);
  rows.push({ at, nav: m.nav.bg, dock, ai });
  await ctx.close();
}

(async () => {
  const browser = await launch();
  try {
    for (const lang of ['fr', 'en']) {
      for (const size of DESKTOP) await desktopChecks(browser, lang, size);
      await aiChecks(browser, lang);
      await conclusionChecks(browser, lang);
      await motionChecks(browser, lang);
      for (const size of OTHER) await otherChecks(browser, lang, size);
    }
  } finally { await browser.close(); }
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify({ failures, rows }, null, 2));
  if (failures.length) { console.error(`${failures.length} failure(s):\n${failures.map(f => ` - ${f}`).join('\n')}`); process.exit(1); }
  console.log(`split-check (${BROWSER}): all checks passed on ${rows.length} runs, FR and EN.`);
})().catch(e => { console.error(e); process.exit(2); });
