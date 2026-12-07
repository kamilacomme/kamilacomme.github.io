import { readFile, mkdir, writeFile, mkdtemp, rm } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { validateGeneratedHTML } from './validate-generated-html.mjs';
import { layoutOf, loadCaseCardTags, loadCases, loadDock, loadProjects, nextErrors } from './case-data.mjs';
import { renderCaseContent } from './case-render.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const outArg = args.find(arg => arg.startsWith('--out='));
const localeArg = args.find(arg => arg.startsWith('--locale='));
const checkOnly = args.includes('--check');
const siteOutput = args.includes('--site');
const requestedLocales = localeArg ? [localeArg.slice('--locale='.length)] : ['fr', 'en'];
if (requestedLocales.some(locale => !['fr', 'en'].includes(locale))) throw new Error('Locale must be fr or en');
const output = checkOnly ? await mkdtemp(path.join(os.tmpdir(), 'kc-phase4-check-'))
  : path.resolve(root, outArg ? outArg.slice('--out='.length) : siteOutput ? '.' : 'dist/phase4-preview');
execFileSync(process.execPath, [path.join(root, 'scripts/content/validate-project-data.mjs')], { stdio: 'inherit' });
const projectsData = JSON.parse(await readFile(path.join(root, 'content/projects.json'), 'utf8'));
const aboutData = JSON.parse(await readFile(path.join(root, 'content/about.json'), 'utf8'));
const ui = JSON.parse(await readFile(path.join(root, 'content/ui.en.json'), 'utf8'));
const site = JSON.parse(await readFile(path.join(root, 'content/site.en.json'), 'utf8'));
const projects = new Map(projectsData.projects.map(project => [project.id, project]));
const canonicalOrder = projectsData.canonicalOrder;
const caseCardTags = await loadCaseCardTags();
const layeredTicketCSS = await readFile(path.join(root, 'styles/layered-ticket.css'), 'utf8');

const escapeText = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const escapeAttribute = value => escapeText(value).replaceAll('"', '&quot;');
const normalize = value => value.replace(/\s+/g, ' ').trim();
const decodeEntities = value => value
  .replace(/&nbsp;/gi, '\u00a0').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
  .replace(/&quot;/gi, '"').replace(/&#39;|&#x27;/gi, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
const translated = new Map(Object.entries(ui.translations).map(([from, to]) => [normalize(from), to]));
function polishEnglishLineBreaks(value) {
  if (!value || value.length < 30 || value.includes('\n')) return value;
  return value.replace(/\b(a|an|of|to|in|on|at|by|for|with|the) ([A-Za-z][A-Za-z’'-]*)/gi, (_, word, next) => `${word}\u00a0${next}`);
}

function normalizeFrenchTypography(value) {
  return value
    .replace(/[ \t\u00a0\u202f]+([?!:;])/g, '\u202f$1')
    .replace(/«[ \t\u00a0\u202f]*/g, '«\u202f')
    .replace(/[ \t\u00a0\u202f]*»/g, '\u202f»');
}

function normalizeFrenchMarkup(html) {
  let result = '', cursor = 0;
  while (cursor < html.length) {
    const open = html.indexOf('<', cursor);
    if (open < 0) { result += normalizeFrenchTypography(html.slice(cursor)); break; }
    result += normalizeFrenchTypography(html.slice(cursor, open));
    if (html.startsWith('<!--', open)) {
      const end = html.indexOf('-->', open + 4);
      const stop = end < 0 ? html.length : end + 3;
      result += html.slice(open, stop); cursor = stop; continue;
    }
    const end = findTagEnd(html, open);
    let tag = html.slice(open, end);
    tag = tag.replace(/\b(aria-label|title|placeholder|alt|content)=("([^"]*)"|'([^']*)')/g,
      (whole, name, quoted, doubleValue, singleValue) => {
        const value = normalizeFrenchTypography(doubleValue ?? singleValue ?? '');
        const quote = quoted[0];
        return `${name}=${quote}${value}${quote}`;
      });
    result += tag;
    const rawTag = /^<\s*(script|style)\b/i.exec(tag);
    cursor = end;
    if (rawTag && !/^<\s*\//.test(tag)) {
      const close = new RegExp(`<\\/\\s*${rawTag[1]}\\s*>`, 'ig');
      close.lastIndex = cursor;
      const match = close.exec(html);
      if (match) { result += html.slice(cursor, match.index) + match[0]; cursor = close.lastIndex; }
    }
  }
  return result;
}

function renderMedia(items, layout) {
  return items.map((item, index) => {
    if (layout === 'desktop') {
      if (item.element === 'img') return `<img alt="" class="media-layer${index === 0 ? ' active' : ''}" decoding="async" loading="${escapeAttribute(item.loading || 'lazy')}" src="${escapeAttribute(item.src)}"/>`;
      return `<video aria-hidden="true" class="media-layer" data-src="${escapeAttribute(item['data-src'])}" loop="" muted="" playsinline="" preload="${escapeAttribute(item.preload || 'none')}"></video>`;
    }
    if (layout === 'tablet') {
      if (item.element === 'img') return `<img alt="" class="media-layer active" decoding="async" loading="${escapeAttribute(item.loading || 'lazy')}" src="${escapeAttribute(item.src)}"/>`;
      return `<video aria-hidden="true" class="media-layer motion" data-src="${escapeAttribute(item['data-src'])}" loop="" muted="" playsinline="" preload="${escapeAttribute(item.preload || 'none')}"></video>`;
    }
    if (item.element === 'img') return `<img class="poster" src="${escapeAttribute(item.src)}" alt="" loading="${escapeAttribute(item.loading || 'lazy')}" />`;
    return `<video class="motion" muted loop playsinline preload="${escapeAttribute(item.preload || 'none')}" poster="${escapeAttribute(item.poster || '')}" data-src="${escapeAttribute(item['data-src'])}" aria-hidden="true"></video>`;
  }).join('');
}

async function renderCards(layout, locale) {
  const output = [];
  for (const id of canonicalOrder) {
    const project = projects.get(id);
    const localized = project.locales[locale];
    const override = localized.layoutOverrides[layout === 'tablet' ? 'tablet-portrait' : layout] ?? {};
    const presentationKey = layout === 'tablet' ? 'tablet-portrait' : layout;
    const presentation = project.presentations[presentationKey];
    const ticketPresentation = layout === 'tablet' ? project.presentations.desktop : presentation;
    // The homepage ticket shows the first two tags (they come by importance); the third one is only for "Continuer à explorer" in the cases.
    const tags = (override.tags ?? caseCardTags.get(project.caseId)?.[locale] ?? localized.tags).slice(0, 2);
    const fields = {
      id,
      // A project whose card opens a case page of the site (`internal`, `caseId`) stays in the same tab; the others open in a new one.
      url: project.internal ? `${locale === 'fr' ? '' : '/en'}/cases/${project.caseId}/` : project.url,
      // The desktop cards live in an iframe: an internal link must leave it (`_top`).
      targetAttr: project.internal ? (layout === 'desktop' ? ' target="_top"' : '') : ' target="_blank"',
      relAttr: project.internal ? '' : ' rel="noopener noreferrer"',
      title: override.title ?? localized.title,
      description: override.description ?? localized.description,
      cardAccessibleName: localized.accessibility.card ?? '',
      mediaAccessibleName: localized.accessibility.mediaPreview,
      // The layered ticket's poster is consumed from an external stylesheet, so
      // use a root path rather than a path relative to /styles/.
      posterStyle: `--poster:url('/${(ticketPresentation.styleAssets[0] ?? '').replace(/^\/+/, '')}')`,
      mediaLayers: renderMedia(presentation.media, layout),
      sequence: (presentation.sequenceByLocale?.[locale] ?? []).join(' '),
    };
    fields.tagSpans = tags.map(tag => `<span>${escapeText(tag)}</span>`).join('');
    const templateName = layout === 'mobile' ? 'mobile' : 'layered-ticket';
    let template = await readFile(path.join(root, 'templates/cards', `${templateName}.html`), 'utf8');
    if (layout === 'mobile') {
      const geometry = presentation.geometry;
      const barcodeTemplate = await readFile(path.join(root, 'templates/partials', `mobile-barcode-${geometry.barcodeProfile}.html`), 'utf8');
      fields.cardStyle = geometry.card;
      fields.visualStyle = geometry.visual;
      fields.titleStyle = geometry.title;
      fields.descriptionStyle = geometry.description;
      fields.categoriesStyle = geometry.categories;
      fields.barcode = barcodeTemplate.replace('{{barcodeTop}}', geometry.barcodeTop);
    }
    for (const [key, value] of Object.entries(fields)) {
      const escaped = key === 'mediaLayers' || key === 'tagSpans' || key === 'barcode' || key === 'targetAttr' || key === 'relAttr' ? value
        : ['title', 'description'].includes(key) || /^tag\d+$/.test(key) ? escapeText(value)
        : escapeAttribute(value);
      template = template.replaceAll(`{{${key}}}`, escaped);
    }
    if (/\{\{[^}]+\}\}/.test(template)) throw new Error(`Unfilled template token in ${layout}/${id}`);
    output.push(template.trim());
  }
  return output.join('');
}

function findTagEnd(html, start) {
  let quote = '';
  for (let i = start; i < html.length; i++) {
    const ch = html[i];
    if (quote) { if (ch === quote) quote = ''; continue; }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '>') return i + 1;
  }
  return html.length;
}

function translateTextNode(value) {
  const decoded = decodeEntities(value);
  const normalized = normalize(decoded);
  const result = translated.get(normalized);
  if (result === undefined) return value;
  const leading = decoded.match(/^\s*/)?.[0] ?? '';
  const trailing = decoded.match(/\s*$/)?.[0] ?? '';
  return escapeText(leading + polishEnglishLineBreaks(result) + trailing);
}

function translateAttributes(tag) {
  return tag.replace(/\b(aria-label|title|placeholder|alt)=("([^"]*)"|'([^']*)')/g, (whole, name, quoted, doubleValue, singleValue) => {
    const value = doubleValue ?? singleValue ?? '';
    const result = translated.get(normalize(decodeEntities(value)));
    if (result === undefined) return whole;
    const quote = quoted[0];
    return `${name}=${quote}${escapeAttribute(result)}${quote}`;
  });
}

// The approved English Projects headings. Each responsive layout has its own line
// composition, so they are set as whole markup rather than translated word by word.
// The container is matched by id/class only, whatever its tag; if a document contains
// the container but its heading no longer matches, the build fails instead of silently
// emitting the word-by-word fallback.
const englishProjectHeadings = [
  { marker: 'class="heading"', pattern: /<h1 class="heading">[\s\S]*?<\/h1>/, replacement: '<h1 class="heading">A selection of my most<br/><em>recent projects.</em></h1>' },
  { marker: 'id="kc-t-stage"', pattern: /(<[a-z]+\b[^>]*\bid="kc-t-stage"[^>]*><h1>)[\s\S]*?(<\/h1>)/, replacement: '$1<span class="kc-title-line">A selection of my</span><span class="kc-title-line"><em>recent projects.</em></span>$2' },
  { marker: 'id="kc-m-canvas"', pattern: /(<[a-z]+\b[^>]*\bid="kc-m-canvas"[^>]*><h1>)[\s\S]*?(<\/h1>)/, replacement: '$1A selection of my most<br><em>recent projects.</em>$2' },
];

function localizeProjectHeadings(html) {
  for (const { marker, pattern, replacement } of englishProjectHeadings) {
    if (!html.includes(marker)) continue;
    if (!pattern.test(html)) throw new Error(`English Projects heading not found for ${marker}; update englishProjectHeadings to the template markup`);
    html = html.replace(pattern, replacement);
  }
  return html;
}

function translateMarkup(html) {
  html = localizeProjectHeadings(html);

  let result = '', cursor = 0;
  while (cursor < html.length) {
    const open = html.indexOf('<', cursor);
    if (open < 0) { result += translateTextNode(html.slice(cursor)); break; }
    result += translateTextNode(html.slice(cursor, open));
    if (html.startsWith('<!--', open)) {
      const end = html.indexOf('-->', open + 4);
      const stop = end < 0 ? html.length : end + 3;
      result += html.slice(open, stop); cursor = stop; continue;
    }
    const end = findTagEnd(html, open);
    let tag = html.slice(open, end);
    tag = translateAttributes(tag);
    result += tag;
    const rawTag = /^<\s*(script|style|noscript)\b/i.exec(tag);
    cursor = end;
    if (rawTag && !/^<\s*\//.test(tag)) {
      const close = new RegExp(`<\\/\\s*${rawTag[1]}\\s*>`, 'ig');
      close.lastIndex = cursor;
      const match = close.exec(html);
      if (match) { result += html.slice(cursor, match.index) + match[0]; cursor = close.lastIndex; }
    }
  }
  return result;
}

function addLocaleMetadata(html, locale) {
  if (locale === 'fr') {
    html = html.replace('<head>', '<head>\n<link rel="canonical" href="https://kamilacomme.github.io/">\n<link rel="alternate" hreflang="fr" href="https://kamilacomme.github.io/">\n<link rel="alternate" hreflang="en" href="https://kamilacomme.github.io/en/">');
    return html;
  }
  html = html.replace('<html lang="fr">', '<html lang="en">');
  html = html.replace('<head>', '<head><base href="/">\n<meta property="og:locale" content="en_US">\n<link rel="canonical" href="https://kamilacomme.github.io/en/">\n<link rel="alternate" hreflang="fr" href="https://kamilacomme.github.io/">\n<link rel="alternate" hreflang="en" href="https://kamilacomme.github.io/en/">');
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeText(site.title)}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escapeAttribute(site.description)}">`);
  html = html.replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${escapeAttribute(site.openGraphTitle)}">`);
  html = html.replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${escapeAttribute(site.openGraphDescription)}">`);
  html = html.replaceAll('content="https://kamilacomme.github.io/"', 'content="https://kamilacomme.github.io/en/"');
  html = html.replace('src="desktop-project-embedded.html"', 'src="/en/desktop-project-embedded.html"');
  html = html.replace(/href="#([^\"]+)"/g, 'href="/en/#$1"');
  return translateMarkup(html);
}

// One Footer source for every page. The homepage keeps its x-dc ref bindings; pages
// without that runtime receive plain data hooks consumed by scripts/footer/site-footer.js.
const footerDialogsMarker = '\n<!-- kc:footer-dialogs -->\n';
const footerHooks = {
  page: {
    footerRefAttr: 'ref="{{ footerRef }}"',
    clothRefAttr: 'ref="{{ clothRef }}"',
    creditRefAttr: 'ref="{{ creditRef }}"',
    legalRefAttr: 'ref="{{ legalRef }}"',
  },
  case: {
    footerRefAttr: 'data-kc-footer-root',
    clothRefAttr: 'data-kc-footer-cloth',
    creditRefAttr: 'data-kc-footer-group',
    legalRefAttr: 'data-kc-legal-sheet',
  },
};

async function insertSharedFooter(html, templatePath, layoutKind) {
  const partial = await readFile(path.join(root, 'templates/partials/footer.html'), 'utf8');
  const split = partial.indexOf(footerDialogsMarker);
  if (split < 0) throw new Error('Footer partial is missing its dialog marker');
  let footer = partial.slice(0, split);
  let dialogs = partial.slice(split + footerDialogsMarker.length).replace(/\n$/, '');
  for (const [key, value] of Object.entries(footerHooks[layoutKind])) {
    footer = footer.replaceAll(`{{${key}}}`, value);
    dialogs = dialogs.replaceAll(`{{${key}}}`, value);
  }
  for (const slot of ['footer', 'footerDialogs']) {
    if (!html.includes(`{{${slot}}}`)) throw new Error(`Missing shared ${slot} slot in ${templatePath}`);
  }
  html = html.replace('{{footer}}', () => footer).replace('{{footerDialogs}}', () => dialogs);
  if (/\{\{\w+RefAttr\}\}/.test(html)) throw new Error(`Unfilled Footer hook in ${templatePath}`);
  return html;
}

async function buildPage(templatePath, cardSlots, locale, layoutKind) {
  let html = await readFile(templatePath, 'utf8');
  if (layoutKind === 'page' || layoutKind === '404') {
    const partial = await readFile(path.join(root, 'templates/partials/navbar.html'), 'utf8');
    const navLabel = locale === 'fr' ? 'Navigation principale' : 'Main navigation';
    const navHireLabel = locale === 'fr'
      ? 'Me recruter — m’écrire à comme.kamila@gmail.com'
      : 'Hire me — email comme.kamila@gmail.com';
    const navbar = partial
      .replaceAll('{{navVariantClass}}', layoutKind === '404' ? 'kc-static-nav' : '')
      .replaceAll('{{navRefAttr}}', layoutKind === 'page' ? 'ref="{{navRef}}"' : '')
      .replaceAll('{{pillRefAttr}}', layoutKind === 'page' ? 'ref="{{pillRef}}"' : '')
      .replaceAll('{{navLabel}}', escapeAttribute(navLabel))
      .replaceAll('{{navHireLabel}}', escapeAttribute(navHireLabel));
    if (!html.includes('{{navbar}}')) throw new Error(`Missing shared navbar slot in ${templatePath}`);
    html = html.replace('{{navbar}}', navbar);
  }
  if (layoutKind === 'page') html = await insertSharedFooter(html, templatePath, layoutKind);
  if (layoutKind === '404') return `${html.trimEnd()}\n`;
  if (layoutKind === 'page') {
    const languageSwitch = (await readFile(path.join(root, 'templates/partials/language-switch.html'), 'utf8')).trimEnd();
    if (!html.includes('{{languageSwitch}}')) throw new Error(`Missing language switch slot in ${templatePath}`);
    html = html.replace('{{languageSwitch}}', () => languageSwitch);
    const switchFields = locale === 'fr'
      ? { languageSwitchHref: '/en/', languageSwitchLabel: 'EN — Switch to English', languageSwitchLocale: 'en', languageSwitchText: 'EN', navHireLabel: 'Me recruter — m’écrire à comme.kamila@gmail.com', navLabel: 'Navigation principale' }
      : { languageSwitchHref: '/', languageSwitchLabel: 'FR — Passer en français', languageSwitchLocale: 'fr', languageSwitchText: 'FR', navHireLabel: 'Hire me — email comme.kamila@gmail.com', navLabel: 'Main navigation' };
    for (const [key, value] of Object.entries(switchFields)) {
      html = html.replaceAll(`{{${key}}}`, escapeAttribute(value));
    }
  }
  for (const [slot, markup] of Object.entries(cardSlots)) {
    if (!html.includes(`{{${slot}}}`)) throw new Error(`Missing card slot ${slot} in ${templatePath}`);
    html = html.replace(`{{${slot}}}`, markup);
  }
  if (layoutKind === 'page') {
    for (const layout of ['desktop', 'tablet', 'mobile']) {
      for (const card of aboutData.cards) {
        const text = { ...card.locales[locale], ...card.layoutOverrides[layout]?.[locale] };
        for (const field of ['title', 'description']) {
          const token = `{{about_${layout}_${card.id}_${field}}}`;
          if (!html.includes(token)) throw new Error(`Missing About token ${token}`);
          html = html.replace(token, escapeText(text[field]));
        }
      }
    }
    if (html.includes('{{about_')) throw new Error('Unfilled About content token');
  }
  if (locale === 'en') {
    html = addLocaleMetadata(html, locale);
    if (layoutKind === 'desktop-embed') html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>Portfolio — Projects</title>');
  } else html = addLocaleMetadata(html, locale);
  if (locale === 'fr') html = normalizeFrenchMarkup(html);
  return `${html.trimEnd()}\n`;
}

// Case-study pages: shared Navbar, Footer and language link around a page-owned <main>.
// They never load the homepage controller; see scripts/static-page/static-page.js.
const casesData = { cases: await loadCases() };
const dockSetting = await loadDock();
const hasLocale = ({ data }, locale) => !Array.isArray(data?.locales) || data.locales.includes(locale);
const caseRoute = (id, locale) => `${locale === 'fr' ? '' : '/en'}/cases/${id}/`;

async function buildCasePage({ record, data }, locale) {
  // Case files keep their page text in meta {pageTitle, title}; the foundation route keeps it in the index.
  const text = data
    ? { pageTitle: data.meta.pageTitle[locale] || data.meta.pageTitle.en, title: data.meta.title[locale] || data.meta.title.en }
    : record.locales[locale];
  if (!text?.title || !text?.pageTitle) throw new Error(`Case ${record.id} is missing ${locale} text`);
  let html = await readFile(path.join(root, 'templates/case.html'), 'utf8');
  const homeRoute = locale === 'fr' ? '/' : '/en/';
  const navbarPartial = await readFile(path.join(root, 'templates/partials/navbar.html'), 'utf8');
  const hireLabel = locale === 'fr'
    ? 'Me recruter — m’écrire à comme.kamila@gmail.com'
    : 'Hire me — email comme.kamila@gmail.com';
  const navbar = navbarPartial
    .replaceAll('{{navVariantClass}}', 'kc-static-nav')
    .replaceAll('{{navRefAttr}}', '')
    .replaceAll('{{pillRefAttr}}', '')
    .replaceAll('{{navLabel}}', escapeAttribute(locale === 'fr' ? 'Navigation principale' : 'Main navigation'))
    .replaceAll('{{navHireLabel}}', escapeAttribute(hireLabel))
    // Section links return to the homepage; Contact stays on this page's own Footer.
    // The logo is a link to the homepage on every case page (looks as before; visible focus and a name: styles/case.css).
    .replace(/^(\s*)(<span style="display: inline-flex; align-items: flex-start;[^\n]*?<\/span><\/span>)/m, (_, space, logo) =>
      `${space}<a class="kc-case-logo-link" tabindex="0" href="${homeRoute}" aria-label="${escapeAttribute(locale === 'fr' ? 'Kamila Comme — retour à l’accueil' : 'Kamila Comme — back to the homepage')}">${logo}</a>`)
    .replace('href="#projets"', `href="${homeRoute}#projets"`)
    .replace('href="#apropos"', `href="${homeRoute}#apropos"`);
  if (!html.includes('{{navbar}}')) throw new Error('Missing shared navbar slot in templates/case.html');
  html = html.replace('{{navbar}}', () => navbar);
  html = await insertSharedFooter(html, 'templates/case.html', 'case');
  const languageSwitch = (await readFile(path.join(root, 'templates/partials/language-switch.html'), 'utf8')).trimEnd();
  html = html.replace('{{languageSwitch}}', () => languageSwitch);
  const other = locale === 'fr' ? 'en' : 'fr';
  // Canonical, hreflang and og:locale of case pages built from a case file (the foundation route stays byte-identical).
  const site = 'https://kamilacomme.github.io';
  html = html.replace('{{seoLinks}}', () => data
    ? `\n<meta property="og:locale" content="${locale === 'fr' ? 'fr_FR' : 'en_US'}">\n<link rel="canonical" href="${site}${caseRoute(record.id, locale)}">\n<link rel="alternate" hreflang="fr" href="${site}${caseRoute(record.id, 'fr')}">\n<link rel="alternate" hreflang="en" href="${site}${caseRoute(record.id, 'en')}">`
    : '');
  const fields = {
    pageLocale: locale,
    pageTitle: text.pageTitle,
    robots: record.robots,
    languageSwitchHref: caseRoute(record.id, other),
    // The switch shows the language it goes to (Kamila, 2026-12-04): "EN" on a French page, "FR" on an English one; its name and `lang` are in that language.
    languageSwitchLabel: locale === 'fr' ? 'EN — Switch to English' : 'FR — Passer en français',
    languageSwitchLocale: other,
    languageSwitchText: other.toUpperCase(),
  };
  // The layout setting is on <html> (data-kc-layout) so the stylesheets and scripts can read it; the foundation route has none.
  html = html.replace('{{htmlAttrs}}', data ? ` data-kc-layout="${layoutOf(record)}"` : '');
  for (const [key, value] of Object.entries(fields)) html = html.replaceAll(`{{${key}}}`, escapeAttribute(value));
  // Pages built from a case file add the case tokens; the foundation route stays byte-identical.
  const has = type => !!data?.chapters.some(c => c.blocks.some(block => block.type === type));
  // Styles and behaviour of the reusable blocks (slider, accordion, side window) only where a block that uses them is
  // on the page.
  // The prompt-anatomy block (task 11) only needs the side window; its stylesheet and script are its own (case-prompt, anatomy).
  const hasSlider = !!data?.chapters.some(c => c.blocks.some(block => block.type === 'image-pair' && block.slider));
  const modules = has('ai-episode') ? ['compare', 'accordion', 'drawer'] : has('prompt-anatomy') ? ['drawer'] : hasSlider ? ['compare'] : [];
  const promptModule = has('prompt-anatomy') || has('quote') ? ['prompt'] : [];
  const lead = has('lead') || has('quote') ? ['lead'] : [];
  const dockModule = has('chapter-menu') ? ['dock'] : [];
  // Layout of the page (content/cases.json, `layout`): "split" adds the fixed column and the AI tabs; "dock" is the page with the bottom dock only.
  const layout = data ? layoutOf(record) : null;
  const splitModule = layout === 'split' ? ['split'] : [];
  const nextModule = data?.next ? ['next'] : [];
  // The video block (task 21) has a stylesheet of its own; its script only runs the silent loops.
  const videoModule = has('video') ? ['video'] : [];
  const hasLoop = !!data?.chapters.some(c => c.blocks.some(block => block.type === 'video' && block.mode === 'loop'));
  // The Greenly case (2026-12-04) is mostly text: chapter numbers, an outline on its white slides and the end of the scroll have a stylesheet of its own.
  const caseModule = data?.id === 'greenly' ? ['greenly'] : [];
  // The conclusion blocks (task 29) have a stylesheet of their own, only where one of them is on the page.
  const conclusions = ['columns-3', 'title-table', 'numbered-rows', 'two-columns', 'cards-photo', 'track', 'stat-bars', 'stat-grid'].some(has) ? ['conclusions'] : [];
  html = html.replace('{{caseStyles}}', () => data
    ? '\n<link rel="stylesheet" href="/styles/case-tokens.css">\n<link rel="stylesheet" href="/styles/case-content.css">\n<link rel="stylesheet" href="/styles/case-blocks.css">'
      + [...modules, ...promptModule, ...lead, ...dockModule, ...conclusions, ...videoModule, ...nextModule, ...splitModule, ...caseModule].map(name => `\n<link rel="stylesheet" href="/styles/case-${name}.css">`).join('') : '');
  // Behavior scripts only where their block is on the page.
  const scripts = [...(has('hero-reveal') || data?.next ? ['hero'] : []), ...(has('carousel') || (has('ai-episode') && layout !== 'split') ? ['carousel'] : []), ...modules, ...(has('prompt-anatomy') ? ['anatomy'] : []), ...(data?.chapters?.some(ch => ch.blocks.some(b => b.type === 'track' && b.grid)) ? ['track'] : []), ...lead, ...dockModule,
    ...(hasLoop ? ['video'] : []),
    ...(layout === 'split' ? ['side', ...(has('ai-episode') ? ['ai-tabs'] : [])] : [])];
  html = html.replace('{{caseScripts}}', () => scripts.map(name => `\n<script src="/scripts/case/${name}.js"></script>`).join(''));
  // The grid container for case content. The foundation route shows its column tracks.
  const grid = record.preview
    ? `<div class="kc-case-grid kc-case-grid--preview" data-kc-case-grid>${'<span aria-hidden="true"></span>'.repeat(12)}</div>`
    : '<div class="kc-case-grid" data-kc-case-grid></div>';
  let manifest = {};
  if (data) try { manifest = JSON.parse(await readFile(path.join(root, 'assets/cases', data.id, 'images.json'), 'utf8')).images; } catch {}
  // The chapter dock reuses the Navbar's "Me recruter" address and the language link of the page (task 28).
  const dock = {
    ...dockSetting,
    hire: { href: (navbarPartial.match(/href="(mailto:[^"]+)"/) ?? [])[1], label: hireLabel },
    // The dock shows the language it goes to, like the round switch (Kamila, 2026-12-04).
    lang: { href: caseRoute(record.id, other), label: locale === 'fr' ? 'EN — Switch to English' : 'FR — Passer en français', text: other.toUpperCase(), locale: other },
  };
  if (!dock.hire.href) throw new Error('The Navbar partial has no mailto link for the chapter dock');
  // The "keep exploring" cards: the two projects named by `next`, their title, tags, link, accessible name and photo from content/projects.json.
  const projects = data?.next ? await loadProjects() : [];
  if (data?.next) { const bad = nextErrors(data, projects); if (bad.length) throw new Error(bad.join('\n')); }
  // The accessible name of a card starts with the visible name (WCAG 2.5.3): "Voir le projet" + the card's own title, e.g. "Voir le projet Napoli caffè".
  const cardLabel = (label, projectTitle, cardTitle) => label.includes(cardTitle) ? label : (label.endsWith(projectTitle) ? label.slice(0, -projectTitle.length) + cardTitle : `${label} ${cardTitle}`);
  const nextProjects = (data?.next ?? []).map(id => {
    const project = projects.find(item => item.id === id);
    const text = project.locales[locale];
    const card = text.caseNext;
    // A case page of the site (a project without a place on the homepage, `caseNext` in content/cases.json) opens in the same tab.
    return { id, title: card.title, description: card.description, tags: card.tags, internal: project.internal === true && !project.nextUrl, href: project.nextUrl ?? (project.internal ? caseRoute(project.caseId, locale) : project.url), label: cardLabel(text.accessibility.card, text.title, card.title), video: project.nextVideo, image: project.image ?? project.presentations.mobile.media.find(item => item.element === 'img').src };
  });
  const rendered = data ? renderCaseContent(data, locale, { escapeText, escapeAttribute, manifest, dock, layout, nextProjects }) : null;
  const header = rendered?.ownsTitle ? '' : `<header class="kc-case-header">\n<h1 class="kc-case-title">${escapeText(text.title)}</h1>\n</header>\n`;
  const content = `${header}${rendered ? rendered.html : grid}`;
  html = html.replace('{{caseContent}}', () => content);
  if (/\{\{[^}]+\}\}/.test(html)) throw new Error(`Unfilled template token in case ${record.id}/${locale}`);
  // Shared copy (Navbar, Footer, dialogs) uses the same localization path as the homepage.
  html = locale === 'en' ? translateMarkup(html) : normalizeFrenchMarkup(html);
  return `${html.trimEnd()}\n`;
}

for (const locale of requestedLocales) {
  const folder = path.join(output, locale === 'fr' ? '' : 'en');
  await mkdir(folder, { recursive: true });
  const desktopCards = await renderCards('desktop', locale);
  const tabletCards = await renderCards('tablet', locale);
  const mobileCards = await renderCards('mobile', locale);
  const page = await buildPage(path.join(root, 'templates/page.html'), { tabletCards, mobileCards }, locale, 'page');
  const desktop = await buildPage(path.join(root, 'templates/desktop-project-embedded.html'), { desktopCards }, locale, 'desktop-embed');
  validateGeneratedHTML({ pageHTML: page, desktopHTML: desktop, locale, canonicalOrder, css: layeredTicketCSS });
  await writeFile(path.join(folder, 'index.html'), page);
  await writeFile(path.join(folder, 'desktop-project-embedded.html'), desktop);
  for (const entry of casesData.cases) {
    if (!hasLocale(entry, locale)) continue; // a French-only case (`locales: ["fr"]`) has no page in the other language: its address answers with the 404
    const caseFolder = path.join(folder, 'cases', entry.record.id);
    await mkdir(caseFolder, { recursive: true });
    await writeFile(path.join(caseFolder, 'index.html'), await buildCasePage(entry, locale));
  }
}
const notFound = await buildPage(path.join(root, 'templates/404.html'), {}, 'fr', '404');
await writeFile(path.join(output, '404.html'), notFound);
if (checkOnly) {
  const outputs = requestedLocales.flatMap(locale => {
    const folder = locale === 'fr' ? '' : 'en/';
    return [`${folder}index.html`, `${folder}desktop-project-embedded.html`,
      ...casesData.cases.filter(entry => hasLocale(entry, locale)).map(({ record }) => `${folder}cases/${record.id}/index.html`)];
  });
  outputs.push('404.html');
  for (const relative of outputs) {
    const [generated, committed] = await Promise.all([readFile(path.join(output, relative)), readFile(path.join(root, relative))]);
    if (!generated.equals(committed)) throw new Error(`Generated output is stale: ${relative}`);
  }
  await rm(output, { recursive: true, force: true });
  console.log(`Committed output matches deterministic build (${outputs.join(', ')}).`);
} else {
  console.log(`Generated ${requestedLocales.join(' and ').toUpperCase()} static pages in ${path.relative(root, output)}.`);
}
