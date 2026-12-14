#!/usr/bin/env node
// Builds the summary page of the tokens, next/showcase/tokens/index.html + swatches.css, from
// next/base/tokens.json (numbers) and next/content/cases/*.json (real texts, FR). Nothing is typed twice:
// a token renamed or changed in tokens.json shows up here after a rebuild.
//   node next/tools/build-tokens-page.mjs          write
//   node next/tools/build-tokens-page.mjs --check  exit 1 if the files differ from a fresh build
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadTokens} from './build-tokens.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const next = path.resolve(here, '..');
const outDir = path.join(next, 'showcase', 'tokens');
const T = loadTokens();
const caseJson = (id) => JSON.parse(fs.readFileSync(path.join(next, 'content', 'cases', `${id}.json`), 'utf8'));
const jane = caseJson('jane');
const greenly = caseJson('greenly');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fr = (t) => esc(t.fr);
const blocks = (c) => c.chapters.flatMap((ch) => ch.blocks.map((b) => ({...b, chapter: ch})));
const find = (c, type, pick = () => true) => {
  const b = blocks(c).find((x) => x.type === type && pick(x));
  if (!b) throw new Error(`no block ${type} in ${c.id}`);
  return b;
};
// Bold the key words of a text (lead, quote), the rest keeps the role style.
const withKeys = (text, keys) => keys.reduce((s, k) => s.replace(esc(k), `<strong>${esc(k)}</strong>`), esc(text));
const resolve = (v) => {
  const m = /^\{([a-z-]+)\.([a-z0-9-]+)\}$/.exec(v);
  return m ? T.primitive[m[1]][m[2]].value : v;
};
const px = (v) => resolve(v).replace(/px$/, '');
// "56 · 48 · 32" for a value by screen, from desktop down to phone.
const byScreen = (v) => {
  if (typeof v === 'string') return px(v);
  const order = ['desktop', 'touch-wide', 'two-col', 'compact', 'phone', 'base'];
  const label = {desktop: '≥1080', 'touch-wide': '1080–1366 касание', 'two-col': '≥740', compact: '≥630', phone: '≥500', base: 'ниже'};
  return order.filter((k) => v[k] !== undefined).map((k) => `${label[k]}: ${px(v[k])}`).join(' · ');
};

// Real texts.
const hero = find(jane, 'hero-reveal');
const lead = find(greenly, 'lead');
const quote = find(jane, 'quote');
const lightSub = find(jane, 'subheading');
const janeBlocks = blocks(jane);
const lightText = janeBlocks[janeBlocks.findIndex((b) => b.type === 'subheading') + 1];
const principle = find(jane, 'principles-list', (b) => !b.variant).items[0];
const episodes = blocks(jane).filter((b) => b.type === 'ai-episode');
const anatomy = find(jane, 'prompt-anatomy');
const rowCaption = find(jane, 'image-row-3').caption;
const nextSteps = find(jane, 'callout', (b) => b.chapter.id === 'outcome');
const code = find(greenly, 'code-box');
const chapter2 = jane.chapters[1];
const chapterIntro = find(jane, 'chapter-intro', (b) => b.chapter.id === chapter2.id);
const table = find(greenly, 'title-table');
const statGrid = find(greenly, 'stat-grid');
const bars = find(greenly, 'stat-bars');
const track = find(greenly, 'track');

// Typography rows: role → sample markup.
const site = JSON.parse(fs.readFileSync(new URL('../content/site.json', import.meta.url), 'utf8'));   // texts of the navbar and the dock (step 4.3д)
const typeSamples = {
  cover: `<p class="t-cover" lang="fr">${fr(hero.title)}<br><span class="t-cover-line2">${fr(hero.titleLine2)}</span></p>`,
  display: `<p class="t-display" lang="fr">${withKeys(lead.text.fr, lead.keys.fr)}</p><p class="t-display t-display--quote" lang="en">${withKeys(quote.text, quote.keys)}</p>`,
  chapter: `<p class="t-chapter" lang="fr">${fr(chapter2.title)}</p><p class="t-chapter t-chapter--figure" lang="fr">${fr(statGrid.items[0].value)}</p>`,
  subheading: `<p class="t-subheading" lang="fr">${fr(lightSub.title)}</p>`,
  'chapter-num': `<p class="t-chapter-num">02</p>`,
  'cover-desc': `<p class="t-cover-desc" lang="fr">${fr(hero.description)}</p>`,
  'item-title': `<p class="t-item-title" lang="fr">${fr(principle.title)}</p>`,
  body: `<p class="t-body" lang="fr">${fr(principle.text)}</p>`,
  ui: `<p class="t-ui" lang="fr">${episodes.map((e) => fr(e.title)).join(' &nbsp;·&nbsp; ')}</p>`,
  caption: `<p class="t-caption" lang="fr">${fr(rowCaption)}</p>`,
  label: `<p class="t-label" lang="fr">${hero.passport.map((r) => fr(r.label)).join(' &nbsp; ')}</p>`,
  code: `<pre class="t-code" lang="fr">${esc(code.code)}</pre>`,
  logo: `<p class="t-logo">Kamila Comme<sup class="t-logo-mark">®</sup></p>`,
  'logo-mark': `<p class="t-logo-mark">®</p>`,
  'ui-nav': `<p class="t-ui-nav" lang="fr">${site.nav.hire.fr} &nbsp;·&nbsp; 03</p>`,
  card: `<p class="t-card" lang="fr">${fr(hero.title)}</p>`,
  stat: `<p class="t-stat" lang="fr">${bars.bars.map((b) => fr(b.value)).join(' &nbsp;·&nbsp; ')}</p>`,
};
const roleName = {
  cover: 'Обложка', display: 'Самый крупный', chapter: 'Глава', subheading: 'Подзаголовок', 'chapter-num': 'Номер главы',
  'cover-desc': 'Описание обложки', 'item-title': 'Название пункта', body: 'Текст', ui: 'Интерфейс', caption: 'Подпись', label: 'Метка', code: 'Код',
  logo: 'Лого в навбаре', 'logo-mark': 'Знак ® у лого', 'ui-nav': 'Кнопка навбара и язычок дока', card: 'Название карточки «Continuer»', stat: 'Число у полосы',
};
const typeRows = Object.entries(T.role.type).map(([k, t]) => {
  if (!typeSamples[k]) throw new Error(`no sample for type role ${k}`);
  const fam = resolve(t.family).split(',')[0];
  return `<article class="row">
  <header class="row-head"><h3 class="row-name">${roleName[k]} <code>${k}</code></h3>
  <p class="row-spec">${esc(fam)} · размер ${byScreen(t.size)} · строка ${byScreen(t.leading)} · вес ${px(t.weight)}${t.style === 'italic' ? ' курсив' : ''}${t.case === 'uppercase' ? ' · капс' : ''} · трекинг ${esc(resolve(t.tracking))}</p>
  <p class="row-live">сейчас: <span data-live-type="${k}"></span></p></header>
  <div class="row-sample">${typeSamples[k]}</div>
</article>`;
}).join('\n');

// Spacing: every gap between two real texts, the gap itself is the pink band.
const gapDemo = {
  'gap-caption': [`<div class="demo-photo"><span class="t-caption">фото</span></div>`, `<p class="t-caption" lang="fr">${fr(rowCaption)}</p>`],
  'gap-title': [`<p class="t-subheading" lang="fr">${fr(lightSub.title)}</p>`, `<p class="t-body" lang="fr">${fr(lightText.text)}</p>`],
  'gap-cover-title': [`<p class="t-cover" lang="fr">${fr(hero.title)}</p>`, `<p class="t-cover-desc" lang="fr">${fr(hero.description)}</p>`],
  'gap-photo': [`<div class="demo-photo"><span class="t-caption">фото</span></div>`, `<div class="demo-photo"><span class="t-caption">фото</span></div>`],
  'gap-list': [`<p class="t-chapter" lang="fr">${fr(chapter2.title)}</p>`, `<p class="t-subheading" lang="fr">${fr(lightSub.title)}</p>`],
  'gap-row': [`<p class="t-body" lang="fr"><span class="t-label">${fr(hero.passport[0].label)}</span> ${fr(hero.passport[0].value)}</p><hr class="demo-line">`, `<p class="t-body" lang="fr"><span class="t-label">${fr(hero.passport[1].label)}</span> ${fr(hero.passport[1].value)}</p>`],
  'gap-group': [`<p class="t-body" lang="fr">${fr(find(greenly, 'chapter-intro', (b) => b.chapter.id === table.chapter.id).text)}</p>`, `<p class="t-subheading" lang="fr">${fr(table.title)}</p>`],
  'gap-block': [`<p class="t-body" lang="fr">${fr(chapterIntro.text)}</p>`, `<div class="demo-photo"><span class="t-caption">фото</span></div>`],
  'gap-section': [`<div class="demo-photo"><span class="t-caption">фото</span></div>`, `<p class="t-subheading" lang="fr">${fr(lightSub.title)}</p>`],
  'gap-chapter': [`<p class="t-body" lang="fr">${fr(nextSteps.text)}</p>`, `<p class="t-chapter-num">02</p><p class="t-chapter t-after-num" lang="fr">${fr(chapter2.title)}</p>`],
  'nav-space': [`<div class="demo-photo"><span class="t-caption">верх страницы (место под навбар; дальше ещё гаттер)</span></div>`, `<p class="t-cover" lang="fr">${fr(hero.title)}</p>`],
  'gap-tight': [`<p class="t-item-title" lang="fr">${fr(track.stages[0].title)}</p>`, `<p class="t-body" lang="fr">${fr(track.stages[0].text)}</p>`],
  'gap-track': [`<div class="demo-photo"><span class="t-caption">точка трека</span></div>`, `<p class="t-item-title" lang="fr">${fr(track.stages[0].title)}</p>`],
  'gap-panel': [`<div class="demo-photo"><span class="t-caption">плашка цифры</span></div>`, `<div class="demo-photo"><span class="t-caption">плашка цифры</span></div>`],
  'inset-panel': [`<div class="demo-photo"><span class="t-caption">край плашки</span></div>`, `<p class="t-chapter t-chapter--figure" lang="fr">${fr(statGrid.items[0].value)}</p>`],
  'gap-inner': [`<p class="t-chapter-num">01</p>`, `<p class="t-body" lang="fr">${fr(episodes[0].title)}</p>`],
  'gap-cover-tags': [`<p class="t-label" lang="fr">${fr(hero.tags[0])}</p>`, `<p class="t-cover" lang="fr">${fr(hero.title)}</p>`],
  'gap-tags': [`<p class="t-label" lang="fr">${fr(hero.tags[0])}</p>`, `<p class="t-label" lang="fr">${fr(hero.tags[1])}</p>`],
  'gap-cover-media': [`<p class="t-cover-desc" lang="fr">${fr(hero.description)}</p>`, `<div class="demo-photo"><span class="t-caption">видео обложки</span></div>`],
  'gap-cover-passport': [`<div class="demo-photo"><span class="t-caption">видео обложки</span></div>`, `<p class="t-body" lang="fr"><span class="t-label">${fr(hero.passport[0].label)}</span> ${fr(hero.passport[0].value)}</p>`],
  'gap-stack': [`<p class="t-body" lang="fr">${fr(episodes[0].problem)}</p>`, `<div class="demo-photo"><span class="t-caption">кадры «до / после»</span></div>`],
  'gap-action': [`<p class="t-body" lang="fr">${fr(anatomy.rows.at(-1).value)}</p>`, `<p class="t-ui" lang="fr">${fr(anatomy.label)} +</p>`],
  'gap-tabs': [`<p class="t-ui" lang="fr">${fr(episodes[0].title)}</p>`, `<p class="t-ui" lang="fr">${fr(episodes[2].title)}</p>`],
  'inset-plate': [`<div class="demo-photo"><span class="t-caption">край фото</span></div>`, `<p class="t-label" lang="fr">${fr(anatomy.plate)}</p>`],
  'inset-drawer': [`<div class="demo-photo"><span class="t-caption">край окна «Prompt» (слева и справа)</span></div>`, `<p class="t-subheading" lang="fr">${fr(anatomy.prompt.title)} · Prompt</p>`],
  'inset-code': [`<div class="demo-photo"><span class="t-caption">серое поле промпта</span></div>`, `<p class="t-code">${esc(anatomy.prompt.text.split('\n')[0])}</p>`],
  'inset-drawer-y': [`<div class="demo-photo"><span class="t-caption">верх окна «Prompt»</span></div>`, `<p class="t-subheading" lang="fr">${fr(anatomy.prompt.title)} · Prompt</p>`],
  'inset-drawer-body': [`<div class="demo-photo"><span class="t-caption">шапка окна «Prompt»</span></div>`, `<p class="t-code">${esc(anatomy.prompt.text.split('\n')[0])}</p>`],
  'inset-tag': [`<div class="demo-photo"><span class="t-caption">край кадра</span></div>`, `<p class="t-label" lang="fr">Avant</p>`],
  'inset-tab': [`<p class="t-ui" lang="fr">${fr(episodes[0].title)}</p>`, `<hr class="demo-line">`],
  'nav-top': [`<div class="demo-photo"><span class="t-caption">верх окна</span></div>`, `<p class="t-logo">Kamila Comme</p>`],
  'inset-pill-y': [`<div class="demo-photo"><span class="t-caption">край пилюли навбара (сверху и снизу)</span></div>`, `<p class="t-label">${site.nav.projects.fr}</p>`],
  'inset-pill-x': [`<div class="demo-photo"><span class="t-caption">край пилюли навбара (слева и справа)</span></div>`, `<p class="t-label">${site.nav.projects.fr}</p>`],
  'inset-nav-x': [`<div class="demo-photo"><span class="t-caption">край окна (телефон)</span></div>`, `<p class="t-caption">пилюля навбара</p>`],
  'gap-nav': [`<p class="t-label">${site.nav.projects.fr}</p>`, `<p class="t-logo">Kamila Comme</p>`],
  'inset-nav-link': [`<div class="demo-photo"><span class="t-caption">край ссылки (нажатие)</span></div>`, `<p class="t-label">${site.nav.lang.fr}</p>`],
  'inset-action': [`<div class="demo-photo"><span class="t-caption">край розовой кнопки</span></div>`, `<p class="t-ui-nav">${site.nav.hire.fr}</p>`],
  'inset-dock': [`<div class="demo-photo"><span class="t-caption">левый край окна</span></div>`, `<p class="t-ui-nav">03 ▴</p>`],
  'inset-dock-tab': [`<div class="demo-photo"><span class="t-caption">край язычка дока</span></div>`, `<p class="t-ui-nav">03</p>`],
  'gap-dock-tab': [`<p class="t-ui-nav">03</p>`, `<p class="t-ui-nav">▴</p>`],
  'inset-sommaire': [`<div class="demo-photo"><span class="t-caption">край Sommaire</span></div>`, `<p class="t-label">${site.dock.title.fr}</p>`],
  'inset-sommaire-end': [`<p class="t-label">${site.dock.title.fr}</p>`, `<p class="t-ui">01 &nbsp; ${fr(chapter2.title)}</p>`],
  'gap-inner-x': [`<p class="t-label" lang="fr">${fr(hero.tags[0])}</p>`, `<p class="t-label" lang="fr">${fr(hero.tags[1])}</p>`],
  'gap-next': [`<p class="t-display" lang="fr">${site.next.title.fr}</p>`, `<div class="demo-photo"><span class="t-caption">карточки</span></div>`],
  'gap-card': [`<p class="t-card" lang="fr">${fr(hero.title)}</p>`, `<p class="t-body" lang="fr">${fr(hero.description)}</p>`],
  'gap-page-end': [`<p class="t-body" lang="fr">${fr(hero.description)}</p>`, `<div class="demo-photo"><span class="t-caption">конец страницы</span></div>`],
};
const spaceRows = Object.entries(T.role.space).map(([k, t]) => {
  if (!gapDemo[k]) throw new Error(`no demo for space role ${k}`);
  return `<article class="row">
  <header class="row-head"><h3 class="row-name"><code>${k}</code></h3><p class="row-spec">${byScreen(t.value)} px · ${esc(t.usage)}</p>
  <p class="row-live">сейчас: <span data-live="--${k}"></span></p></header>
  <div class="row-sample gap-demo">${gapDemo[k][0]}<div class="gap-band gap-band--${k}"></div>${gapDemo[k][1]}</div>
</article>`;
}).join('\n');
const primSpace = Object.entries(T.primitive.space).map(([k, t]) => `<li class="scale-item"><span class="scale-bar scale-bar--${k}"></span><span class="t-caption">${px(t.value)}${t.usage ? ' · ' + esc(t.usage) : ''}</span></li>`).join('\n');

// Colours.
const primColor = Object.entries(T.primitive.color).map(([k, t]) => `<li class="swatch"><span class="swatch-chip swatch-chip--${k}"></span><span class="t-item-title">${k}</span><span class="t-caption">${esc(t.value)} · ${esc(t.usage)}</span></li>`).join('\n');
const roleColor = Object.entries(T.role.color).map(([k, t]) => `<li class="swatch"><span class="swatch-chip swatch-chip--role-${k}"></span><span class="t-item-title">${k}</span><span class="t-caption">→ ${esc(t.value.replace(/[{}]/g, '').replace('color.', ''))} ${esc(resolve(t.value))} · ${esc(t.usage)}</span></li>`).join('\n');

// Radius: one box per role; the case radius carries a real tag.
const radiusRows = Object.entries(T.role.radius).map(([k, t]) => `    <li class="radius-item"><span class="radius-box radius-box--${k}">${k === 'case' ? `<span class="t-label tag" lang="fr">${fr(hero.tags[0])}</span>` : ''}</span><span class="t-caption"><code>radius-${k}</code> ${esc(px(t.value))} · ${esc(t.usage)}</span></li>`).join('\n');

// Photos, logos, palette (step 4.3в): one line per role, the value by screen and why.
const mediaRows = Object.entries(T.role.media || {}).map(([k, t]) => `    <li class="t-caption"><code>media-${k}</code> ${esc(byScreen(t.value))} · ${esc(t.usage)}</li>`).join('\n');

// Breakpoints.
const bps = Object.entries(T.breakpoints).filter(([k]) => k !== 'note');
const bpRows = bps.map(([k, b]) => b.value
  ? `<li class="bp" data-bp="${px(b.value)}" data-bp-name="${k}"><span class="t-item-title">${px(b.value)} <code>${k}</code></span> <span class="t-body">${esc(b.usage)}</span></li>`
  : `<li class="bp" data-bp-name="${k}"><span class="t-item-title">${px(T.breakpoints[b.from].value)}–${px(b.to)}, ${b.pointer === 'coarse' ? 'касание' : esc(b.pointer)} <code>${k}</code></span> <span class="t-body">${esc(b.usage)}</span></li>`).join('\n');

const fontRows = T.fontFiles.faces.map((f) => {
  const size = fs.statSync(path.join(next, 'base', f.file)).size;
  return `<li class="t-body"><span class="font-sample font-sample--${f.family.toLowerCase()}-${f.style}" lang="fr">${f.family} ${f.style === 'italic' ? 'italique' : 'romain'} — Trouve ta Jane, une marque et son sac</span> <span class="t-caption">${f.file.replace('fonts/', '')}, ${Math.round(size / 1024)} КБ</span></li>`;
}).join('\n');

const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Токены базы кейсов · шаг 4.2</title>
<link rel="stylesheet" href="../../base/tokens.css">
<link rel="stylesheet" href="../../base/layout/page.css">
<link rel="stylesheet" href="../../base/layout/grid.css">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="swatches.css">
<script src="live.js" defer></script>
</head>
<body>
<div class="grid-overlay kc-grid" aria-hidden="true">${'<span></span>'.repeat(12)}</div>
<main class="kc-grid">
<header class="kc-lane-text page-head">
  <p class="t-label">Шаг 4.2 · сводная страница токенов</p>
  <h1 class="t-chapter">Токены базы кейсов</h1>
  <p class="t-body">Все числа и цвета на этой странице взяты из <code>next/base/tokens.json</code> (собран из каталога 12-12), тексты — из JSON кейсов Jane и Greenly. Розовые полосы — отступы, серые колонки — сетка (кнопка ниже). Сузьте окно или откройте на телефоне: размеры меняются на брейкпоинтах.</p>
  <p class="t-body now">Окно: <strong data-live-width></strong> px · экран: <strong data-live-screen></strong> · колонок: <strong data-live="--grid-columns"></strong> · поле: <strong data-live-margin></strong> · гаттер: <strong data-live="--grid-gutter"></strong> · полоса текста: <strong data-live-lane></strong> px</p>
  <p class="t-body"><button type="button" class="t-ui toggle" data-toggle-grid aria-pressed="false">Показать сетку</button></p>
</header>

<section class="kc-lane-text section" aria-labelledby="h-type">
  <h2 class="t-chapter" id="h-type">1. Шкала текста</h2>
  <p class="t-body intro">12 ролей. Одна роль = один размер и одна высота строки на данном экране. Figtree — крупное и заголовки, Inter — текст, моно — код.</p>
${typeRows}
</section>

<section class="kc-lane-text section" aria-labelledby="h-space">
  <h2 class="t-chapter" id="h-space">2. Отступы</h2>
  <p class="t-body intro">Смысловые отступы на настоящих текстах; розовая полоса — сам отступ. Текст здесь обрезан по высоте букв, как в лабе, поэтому полоса = расстояние на глаз.</p>
${spaceRows}
  <h3 class="t-subheading sub">Шаг 8: примитивы</h3>
  <ul class="scale">
${primSpace}
  </ul>
</section>

<section class="kc-lane-media section" aria-labelledby="h-color">
  <h2 class="t-chapter" id="h-color">3. Цвета</h2>
  <p class="t-body intro">Примитивы (палитра) и смысловые роли (что из палитры берёт блок). Блоки берут только роли.</p>
  <h3 class="t-subheading sub">Роли</h3>
  <ul class="swatches">
${roleColor}
  </ul>
  <h3 class="t-subheading sub">Примитивы</h3>
  <ul class="swatches">
${primColor}
  </ul>
</section>

<section class="kc-lane-text section" aria-labelledby="h-line">
  <h2 class="t-chapter" id="h-line">4. Линии</h2>
  <p class="t-body intro">Одна толщина линии 1 px (<code>line-width</code>, решение Камилы 14-12): серая; выноска — слева; выбранная вкладка и прочитанная часть дока — чёрные.</p>
  <h3 class="t-subheading sub">Паспорт: <code>line-subtle</code></h3>
  <dl class="passport">
${hero.passport.map((r) => `    <div class="passport-row"><dt class="t-label" lang="fr">${fr(r.label)}</dt><dd class="t-body" lang="fr">${fr(r.value)}</dd></div>`).join('\n')}
  </dl>
  <h3 class="t-subheading sub">Выноска: <code>line-callout</code></h3>
  <p class="t-body callout" lang="fr"><strong>${fr(nextSteps.label)} :</strong> ${fr(nextSteps.text)}</p>
  <h3 class="t-subheading sub">Вкладки: <code>line-active</code></h3>
  <p class="tabs" lang="fr">${episodes.map((e, i) => `<span class="t-ui tab${i === 0 ? ' tab--active' : ''}">${fr(e.title)}</span>`).join('')}</p>
</section>

<section class="kc-lane-text section" aria-labelledby="h-radius">
  <h2 class="t-chapter" id="h-radius">5. Радиус</h2>
  <ul class="radius-list">
${radiusRows}
  </ul>
  <h3 class="t-subheading sub">Фото, логотипы, палитра</h3>
  <ul class="media-list">
${mediaRows}
  </ul>
</section>

<section class="kc-lane-text section" aria-labelledby="h-grid">
  <h2 class="t-chapter" id="h-grid">6. Сетка и брейкпоинты</h2>
  <p class="t-body intro">${esc(T.breakpoints.note)}</p>
  <ul class="bps">
${bpRows}
  </ul>
  <h3 class="t-subheading sub">Шрифты: свои файлы, без Google</h3>
  <ul class="fonts">
${fontRows}
  </ul>
</section>
</main>
</body>
</html>
`;

// Per-token rules of the page (only var(), no numbers).
const css = ['/* GENERATED by next/tools/build-tokens-page.mjs from tokens.json. Do not edit by hand. */'];
for (const k of Object.keys(T.role.space)) css.push(`.gap-band--${k} { height: var(--${k}); }`);
for (const k of Object.keys(T.primitive.space)) css.push(`.scale-bar--${k} { width: var(--p-space-${k}); }`);
for (const k of Object.keys(T.primitive.color)) css.push(`.swatch-chip--${k} { background: var(--p-color-${k}); }`);
for (const k of Object.keys(T.role.color)) css.push(`.swatch-chip--role-${k} { background: var(--${k}); }`);
for (const k of Object.keys(T.role.radius)) css.push(`.radius-box--${k} { border-radius: var(--radius-${k}); }`);
for (const k of Object.keys(T.role.type)) css.push(`.t-${k} { font: var(--type-${k}); letter-spacing: var(--type-${k}-tracking); text-transform: var(--type-${k}-case); }`);
for (const f of T.fontFiles.faces) css.push(`.font-sample--${f.family.toLowerCase()}-${f.style} { font-family: var(--p-font-${f.family === 'Figtree' ? 'display' : 'text'}); font-style: ${f.style}; }`);
const swatches = css.join('\n') + '\n';

const files = {[path.join(outDir, 'index.html')]: html, [path.join(outDir, 'swatches.css')]: swatches};
if (process.argv.includes('--check')) {
  const diff = Object.entries(files).filter(([p, c]) => !fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== c);
  if (diff.length) { console.error(`differs from a fresh build: ${diff.map(([p]) => path.relative(process.cwd(), p)).join(', ')}`); process.exit(1); }
  console.log('tokens page matches tokens.json and the case texts');
} else {
  fs.mkdirSync(outDir, {recursive: true});
  for (const [p, c] of Object.entries(files)) fs.writeFileSync(p, c);
  console.log(`wrote ${Object.keys(files).map((p) => path.relative(process.cwd(), p)).join(', ')}`);
}
