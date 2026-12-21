---
name: Kamila Comme — case pages, new base
description: A neutral frame with one soft pink action; the work on the page carries the colour. Generated from next/base/tokens.css (node next/tools/docs-check.mjs --write).
colors:
  text-default: "#222022"
  text-muted: "#5c575c"
  surface-page: "#ffffff"
  surface-panel: "#f6f4f6"
  line-subtle: "#e6e0e6"
  line-callout: "#5c575c"
  line-active: "#222022"
  action: "#fdb4f5"
  nav-pill-light: "#f6f4f6"
  backdrop: "rgba(8, 8, 10, 0.72)"
  surface-plate: "#ffffff"
  surface-dock: "#222022"
  text-on-dark: "#ffffff"
  line-progress: "#222022"
  focus-ring: "#222022"
  bar-base: "#b0e5fd"
  bar-accent: "#f589ea"
  plate-on-dark: "#ffffff"
  plate-on-light: "#222022"
  plate-on-dark-soft: "#e6e0e6"
  plate-on-light-soft: "#5c575c"
typography:
  cover:
    fontFamily: "Figtree, Figtree fallback, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  display:
    fontFamily: "Figtree, Figtree fallback, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  chapter:
    fontFamily: "Figtree, Figtree fallback, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: "34px"
    letterSpacing: "-0.03em"
  subheading:
    fontFamily: "Figtree, Figtree fallback, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: "26px"
    letterSpacing: "-0.03em"
  chapter-num:
    fontFamily: "Figtree, Figtree fallback, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "18px"
    letterSpacing: "normal"
  cover-desc:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  item-title:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: "22px"
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "21px"
    letterSpacing: "-0.01em"
  ui:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "normal"
  caption:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "18px"
    letterSpacing: "-0.01em"
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "18px"
    letterSpacing: "0.04em"
  code:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "21px"
    letterSpacing: "normal"
  logo:
    fontFamily: "Figtree, Figtree fallback, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  logo-mark:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.45em"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "normal"
  ui-nav:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "normal"
  card:
    fontFamily: "Figtree, Figtree fallback, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  stat:
    fontFamily: "Figtree, Figtree fallback, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: "22px"
    letterSpacing: "-0.03em"
rounded:
  case: "4px"
  round: "50%"
spacing:
  space-1: "8px"
  space-2: "16px"
  space-3: "24px"
  space-4: "32px"
  space-5: "40px"
  space-6: "48px"
  space-8: "64px"
  space-9: "72px"
  space-10: "80px"
  space-16: "128px"
  space-20: "160px"
  space-24: "192px"
  space-25: "200px"
  space-half: "4px"
---

# Дизайн-система кейсов: новая база

**Что описывает.** Общую базу страниц кейсов в `next/base/` (ветка `rebuild/cases`) в том виде, в каком она есть после шага 4.7г (21-12): токены, роли и правила, по которым собраны Jane, Greenly и Motion. На шаге 4.9б база переедет из `next/base/` в `base/`; правила не меняются.
**Чего не описывает.** Главную страницу и страницы проектов: они пока на старой системе (`styles/`, `_ds/`). Их описание осталось в `DESIGN.md` ветки `main` и в истории git (последняя правка старого текста — коммит 8621adb). Главная переходит на новую базу отдельным этапом.
**Где остальное.** Блоки и их варианты — `next/base/catalog.md`. Отличия от каталога 12-12 и от лабы, с датой и решением Камилы — `docs/catalog-vs-lab.md`. План и статусы — `docs/rebuild-plan.md`.

## Главная мысль: рама и стена

Сайт — рама, работа — стена. Рама (текст, плашки, навбар, док) нейтральная и тихая: белый, светло-серый, графит. Цвет на странице — цвет проектов. У рамы одно мягкое розовое действие: плашка «Me recruter» в навбаре (роль `action`). Розовая ещё полоса-результат в блоке полос (`bar-accent`): это данные кейса, а не украшение.

Тон спокойный, точный, немного игривый: Figtree для заголовков, Inter для всего остального, крупные паузы между главами, ничто не отбрасывает тень.

## Как устроена база

- **Один источник чисел.** `next/base/tokens.json` → скрипт `next/tools/build-tokens.mjs` → `next/base/tokens.css`. Руками `tokens.css` не правится.
- **Два слоя.** Примитивы (`--p-…`: палитра, шкала размеров, шкала отступов, числа движения) берут только роли. Блоки, навбар, док и движение берут только роли (`--text-default`, `--gap-block`, `--motion-mask` …). Вид меняется в одном месте, и все кейсы меняются сами.
- **Одни правила, без костылей** (Камила 21-12). Новое число сначала ищем среди принятых правил: то же значение с тем же смыслом — та же роль или тот же шаг шкалы. Отдельный токен «для одной вещи» — только если общего правила нет.
- **Палитра и роли** (Камила 21-12). В палитре все 12 цветов каталога 12-12, даже неиспользуемые, и 4 цвета, которые добавила база. Страница берёт только цвета, у которых есть роль. Новому содержанию, которому нужен цвет, сначала дают роль.
- **Запись отличий** (Камила 13-12). Любое значение, которое отличается по экранам или от каталога 12-12, записано с датой, причиной и решением в `docs/catalog-vs-lab.md` и в `usage` токена в `tokens.json`; токен, которого нет в каталоге, — ещё и в `added` файла `next/tools/catalog-deviations.json`.
- **Проверки.** `tokens-catalog-check` (значения каталога 12-12: 153 из 153 равны), `token-usage-check` (каждая роль используется; неиспользуемые цвета палитры перечисляются, это не ошибка), `css-check` (в CSS базы нет чисел и цветов вне токенов, нет `!important`), `motion-check` (длительности и кривые только из токенов), `docs-check` (этот документ и каталог совпадают с кодом).

<!-- gen:counts -->
Таблицы ниже собирает скрипт `node next/tools/docs-check.mjs --write` из `next/base/tokens.css`; руками их не править. Сейчас 121 примитивов (16 цветов, 14 шагов шкалы отступов, 51 движения) и 325 переменных ролей (17 ролей текста со своими подсвойствами, 30 расстояний и полей, вместе с гаттером и полем сетки, 30 сетки, 37 медиа и размеров, 61 движения).
<!-- /gen -->

## Цвета

Правила:
- Текст двух цветов: `text-default` (графит) и `text-muted` (серый для второстепенного). Светлее серого текста нет.
- Фон страницы `surface-page` (белый), серые плашки и окна `surface-panel`, белые плашки на фото и круг курсора `surface-plate`, пилюля навбара `nav-pill-light`, тёмный язычок дока `surface-dock` с текстом `text-on-dark`.
- Линии: обычная `line-subtle`, выбранная и активная `line-active`, линия выноски `line-callout`, прочитанная часть полоски дока `line-progress`.
- Розовый: только действие `action` («Me recruter») и полоса-результат `bar-accent`; остальные полосы `bar-base` (голубой).
- Кольцо фокуса `focus-ring` — графит, не розовое.
- Плашки «Avant / Après» и ручка шторки берут цвет по яркости своей картинки: `plate-on-dark`, `plate-on-light`. Вариант Б (`plate-on-dark-soft`, `plate-on-light-soft`) включается одним токеном `media-plate-soft`; сейчас 0 %, то есть вариант А, как решила Камила (№ 79).
- Затемнение под окном «Prompt» — `backdrop`.

### Палитра (примитивы)
<!-- gen:palette -->
| цвет | значение | откуда | роли, которые его берут |
| --- | --- | --- | --- |
| `white` | #ffffff | каталог 12-12 | `surface-page`, `surface-plate`, `text-on-dark`, `plate-on-dark` |
| `neutral-200` | #f6f4f6 | каталог 12-12 | `surface-panel`, `nav-pill-light` |
| `neutral-300` | #f2eef2 | каталог 12-12 | роли нет (остаётся в палитре, Камила 21-12) |
| `neutral-400` | #e6e0e6 | каталог 12-12 | `line-subtle`, `plate-on-dark-soft` |
| `neutral-700` | #9e9a9e | каталог 12-12 | роли нет (остаётся в палитре, Камила 21-12) |
| `neutral-800` | #5c575c | каталог 12-12 | `text-muted`, `line-callout`, `plate-on-light-soft` |
| `neutral-900` | #222022 | каталог 12-12 | `text-default`, `line-active`, `surface-dock`, `line-progress`, `focus-ring`, `plate-on-light` |
| `pink-200` | #ffebfd | каталог 12-12 | роли нет (остаётся в палитре, Камила 21-12) |
| `pink-300` | #ffdcfb | добавлен базой | роли нет (остаётся в палитре, Камила 21-12) |
| `pink-500` | #fdb4f5 | каталог 12-12 | `action` |
| `pink-600` | #f589ea | добавлен базой | `bar-accent` |
| `pink-800` | #821c78 | каталог 12-12 | роли нет (остаётся в палитре, Камила 21-12) |
| `ink-72` | rgba(8, 8, 10, 0.72) | добавлен базой | `backdrop` |
| `blue-200` | #e1f5ff | каталог 12-12 | роли нет (остаётся в палитре, Камила 21-12) |
| `blue-300` | #b0e5fd | добавлен базой | `bar-base` |
| `lemon-200` | #f8fee7 | каталог 12-12 | роли нет (остаётся в палитре, Камила 21-12) |
<!-- /gen -->

### Роли цвета
<!-- gen:colourRoles -->
| роль | цвет | значение | где используется |
| --- | --- | --- | --- |
| `text-default` | `neutral-900` | #222022 | ai-episode, callout, chapter-title, chrome, code-box, hero-reveal, layout/page, lead, motion, next-cards, numbered-rows, palette-swatches, parts/compare, parts/drawer, principles-list, prompt-anatomy, quote, stat-bars, stat-grid, subheading, title-table, track, two-columns, video |
| `text-muted` | `neutral-800` | #5c575c | ai-episode, chapter-intro, chapter-title, chrome, hero-reveal, layout/media, next-cards, numbered-rows, principles-list, prompt-anatomy, quote, stat-bars, stat-grid, text, title-table, track, two-columns, video |
| `surface-page` | `white` | #ffffff | chrome, layout/page, parts/drawer |
| `surface-panel` | `neutral-200` | #f6f4f6 | ai-episode, chrome, code-box, hero-reveal, logo-showcase, next-cards, parts/compare, parts/drawer, prompt-anatomy, stat-bars, stat-grid, video |
| `line-subtle` | `neutral-400` | #e6e0e6 | ai-episode, chrome, hero-reveal, layout/media, motion, parts/drawer, principles-list, prompt-anatomy, title-table, track, two-columns |
| `line-callout` | `neutral-800` | #5c575c | callout |
| `line-active` | `neutral-900` | #222022 | ai-episode, motion, track |
| `action` | `pink-500` | #fdb4f5 | chrome |
| `nav-pill-light` | `neutral-200` | #f6f4f6 | chrome |
| `backdrop` | `ink-72` | rgba(8, 8, 10, 0.72) | parts/drawer |
| `surface-plate` | `white` | #ffffff | motion, next-cards, prompt-anatomy, video |
| `surface-dock` | `neutral-900` | #222022 | chrome |
| `text-on-dark` | `white` | #ffffff | chrome, parts/compare |
| `line-progress` | `neutral-900` | #222022 | chrome |
| `focus-ring` | `neutral-900` | #222022 | layout/page, parts/compare |
| `bar-base` | `blue-300` | #b0e5fd | stat-bars |
| `bar-accent` | `pink-600` | #f589ea | stat-bars |
| `plate-on-dark` | `white` | #ffffff | parts/compare |
| `plate-on-light` | `neutral-900` | #222022 | parts/compare |
| `plate-on-dark-soft` | `neutral-400` | #e6e0e6 | parts/compare |
| `plate-on-light-soft` | `neutral-800` | #5c575c | parts/compare |
<!-- /gen -->

## Текст

Два шрифта, свои файлы woff2 (Figtree и Inter, переменные, лицензия OFL 1.1), без Google. Пока Figtree грузится, заголовки рисуются шрифтом «Figtree fallback»: это Arial устройства, подогнанный по ширине, поэтому строки не прыгают (№ 120). Третий шрифт только у кода: системный моноширинный, без файла (роль `code`).

Правила:
- У каждого видимого текста есть роль (`docs/case-typography-roles.md`). Одна роль = один размер и одна высота строки на каждом экране; заголовок крупнее текста под ним.
- Размер зависит от ширины окна: <630, 630–1079, ≥1080. Одно исключение: на касании 1080–1366 (горизонтальный iPad) крупные роли `cover` и `display` 48, а не 56 (№ 16; точка `touch-wide`). Раскладка от касания не зависит.
- Подсвойства роли (столбец «ещё»): вторая строка названия обложки 400 курсив, ключевые слова крупного текста 700 прямые, цифра в названии главы 700, метка выноски 600.
- Переносы и неразрывные пробелы ставит сборка (`next/scripts/typography.mjs`); в данных только обычные пробелы. Правила — `next/base/catalog.md`, раздел «Typography of the build».

<!-- gen:type -->
| роль | шрифт | <630 | 630–1079 | ≥1080, мышь | 1080–1366, касание | высота строки | вес | начертание | трекинг | регистр | ещё |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `cover` | Figtree | 32px | 48px | 56px | 48px | 1.1 | 700 | normal | -0.03em | none | line2-weight 400; line2-style italic |
| `display` | Figtree | 32px | 48px | 56px | 48px | 1.2 | 400 | italic | -0.03em | none | key-weight 700; key-style normal |
| `chapter` | Figtree | 24px | 28px | 28px | 28px | 1.2 / 34px | 600 | normal | -0.03em | none | figure-weight 700 |
| `subheading` | Figtree | 20px | 20px | 20px | 20px | 26px | 600 | normal | -0.03em | none | — |
| `chapter-num` | Figtree | 14px | 14px | 14px | 14px | 18px | 400 | normal | normal | none | — |
| `cover-desc` | Inter | 16px | 20px | 20px | 20px | 1.5 | 400 | normal | -0.01em | none | — |
| `item-title` | Inter | 16px | 16px | 16px | 16px | 22px | 600 | normal | -0.01em | none | — |
| `body` | Inter | 14px | 14px | 14px | 14px | 21px | 400 | normal | -0.01em | none | label-weight 600 |
| `ui` | Inter | 14px | 14px | 14px | 14px | 1.3 | 400 | normal | normal | none | — |
| `caption` | Inter | 12px | 12px | 12px | 12px | 18px | 400 | normal | -0.01em | none | — |
| `label` | Inter | 12px | 12px | 12px | 12px | 18px | 400 | normal | 0.04em | uppercase | — |
| `code` | monospace | 14px | 14px | 14px | 14px | 21px | 400 | normal | normal | none | — |
| `logo` | Figtree | 16px | 20px | 20px | 20px | 1.2 | 700 | normal | -0.02em | none | — |
| `logo-mark` | Inter | 0.45em | 0.45em | 0.45em | 0.45em | 1.4 | 400 | normal | normal | none | — |
| `ui-nav` | Inter | 12px | 14px | 14px | 14px | 1.3 | 400 | normal | normal | none | — |
| `card` | Figtree | 24px | 24px | 24px | 24px | 1.2 | 700 | normal | -0.03em | none | — |
| `stat` | Figtree | 16px | 16px | 16px | 16px | 22px | 600 | normal | -0.03em | none | — |
<!-- /gen -->

## Расстояния

Все расстояния — шаги одной шкалы. Одна связь = одна роль: после шага 4.6б (Камила 15-12) осталось 30 ролей расстояний и полей вместо 48.

<!-- gen:scale -->
| шаг | значение | роли, которые его берут |
| --- | --- | --- |
| `space.1` | 8px | `gap-inner-x`, `inset-plate`, `inset-pill-x`, `inset-nav-x`, `inset-control`, `gap-dock-tab`, `inset-sommaire-end`, `gap-tight`, `motion-scroll-top` |
| `space.2` | 16px | `gap-title`, `gap-cover-title`, `gap-row`, `inset-plate`, `inset-drawer-y`, `nav-top`, `inset-control`, `inset-action`, `inset-dock`, `inset-sommaire`, `inset-panel`, `grid-gutter`, `grid-margin`, `media-dock-arrow`, `media-track-dot`, `motion-shift` |
| `space.3` | 24px | `gap-cover-title`, `gap-cover-tags`, `inset-nav-x`, `gap-nav`, `inset-action`, `gap-track`, `inset-panel`, `grid-gutter` |
| `space.4` | 32px | `gap-list`, `gap-stack`, `inset-dock`, `grid-margin`, `media-tap-mark`, `media-nav-action`, `media-dock-tab`, `motion-pop-shift` |
| `space.5` | 40px | `motion-scroll-away` |
| `space.6` | 48px | `gap-block`, `media-dock-tab-min`, `media-bar` |
| `space.8` | 64px | `gap-block`, `media-dock-tab-min`, `media-play` |
| `space.9` | 72px | `nav-space` |
| `space.10` | 80px | `gap-section`, `gap-page-end`, `media-cursor`, `motion-dock-end` |
| `space.16` | 128px | `gap-section`, `gap-chapter`, `media-swatch-height` |
| `space.20` | 160px | `media-sommaire-max`, `media-window-reserve` |
| `space.24` | 192px | `gap-chapter` |
| `space.25` | 200px | `motion-chapter-line` |
| `space.half` | 4px | `gap-inner`, `inset-pill-x`, `gap-nav`, `gap-dock-tab`, `motion-scroll-step` |
<!-- /gen -->

Три группы (проверка `spacing-groups`: самое маленькое внешнее расстояние не меньше самого большого внутреннего):
- **Внешние** — между блоками, главами и в конце страницы: `gap-block` 48 / 64, `gap-section` 80 / 128, `gap-chapter` 128 / 192, `gap-page-end` 80; место под навбаром над обложкой `nav-space` 72; край страницы `grid-margin`.
- **Внутренние** — поля плашек и окон, ряд ↔ ряд и кадр ↔ кадр внутри блока: `inset-panel` 16 / 24, `inset-plate` 8 / 16, `inset-drawer-y` 16, гаттер `grid-gutter` 16 / 24, `gap-row` 16, `gap-track` 24, `gap-tight` 8, `gap-inner` 4, `gap-inner-x` 8.
- **Ритм** — пара одного элемента: название → текст `gap-title` 16, название обложки → описание `gap-cover-title` 16 / 24 (№ 103), текст → список, таблица, сетка `gap-list` 32, текст → кадр внутри блока `gap-stack` 32, теги обложки → название `gap-cover-tags` 24, кадр → подпись `gap-tight` 8.
- Навбар, док и Sommaire держат свои поля (`nav-top`, `inset-pill-x`, `inset-nav-x`, `gap-nav`, `inset-control`, `inset-action`, `inset-dock`, `gap-dock-tab`, `inset-sommaire`, `inset-sommaire-end`).
- Какое расстояние стоит между двумя блоками, решает база по типам двух блоков (`next/base/layout/pairs.json`), не данные.

<!-- gen:space -->
| роль | значение (от узкого экрана к широкому) | где используется |
| --- | --- | --- |
| `gap-title` | 16px | ai-episode, hero-reveal, layout/flow, next-cards, numbered-rows, palette-swatches, parts/drawer, principles-list, prompt-anatomy, quote, stat-grid, title-table, two-columns, video |
| `gap-cover-title` | 16px · 24px от 630 | hero-reveal |
| `gap-list` | 32px | ai-episode, layout/flow, next-cards, numbered-rows, principles-list, prompt-anatomy, stat-bars, stat-grid, title-table, track, two-columns |
| `gap-row` | 16px | callout, hero-reveal, principles-list, prompt-anatomy, title-table |
| `gap-block` | 48px · 64px от 630 | hero-reveal, layout/flow, next-cards, two-columns |
| `gap-section` | 80px · 128px от 630 | layout/flow, video |
| `gap-chapter` | 128px · 192px от 630 | layout/flow |
| `nav-space` | 72px | layout/page |
| `gap-inner` | 4px | ai-episode, chrome, hero-reveal, motion, next-cards, parts/compare, prompt-anatomy |
| `gap-inner-x` | 8px | hero-reveal, motion, next-cards, parts/compare, prompt-anatomy |
| `gap-cover-tags` | 24px | hero-reveal |
| `gap-stack` | 32px | ai-episode, prompt-anatomy, video |
| `inset-plate` | 8px · 16px от 500 | next-cards, parts/compare, prompt-anatomy |
| `inset-drawer-y` | 16px | parts/drawer |
| `nav-top` | 16px | chrome |
| `inset-pill-x` | 8px · 4px от 630 | chrome |
| `inset-nav-x` | 8px · 24px от 500 | chrome |
| `gap-nav` | 4px · 24px от 630 | chrome |
| `inset-control` | 8px · 16px от 630 | chrome |
| `inset-action` | 16px · 24px от 630 | chrome |
| `inset-dock` | 16px · 32px от 500 | chrome |
| `gap-dock-tab` | 4px · 8px от 630 | chrome |
| `inset-sommaire` | 16px | chrome |
| `inset-sommaire-end` | 8px | chrome |
| `gap-page-end` | 80px | next-cards |
| `gap-tight` | 8px | ai-episode, chapter-title, hero-reveal, layout/media, motion, next-cards, parts/drawer, stat-bars, track, two-columns |
| `gap-track` | 24px | track |
| `inset-panel` | 16px · 24px от 500 | code-box, parts/drawer, stat-grid |
<!-- /gen -->

## Сетка и экраны

- Колонки `grid-columns` 4 / 12 (12 от 500), гаттер `grid-gutter` 16 / 24 (24 от 500), поля `grid-margin` 16 / 32 (32 от 500); от 1080 сетка шириной `grid-width` 960 по центру.
- Две полосы: полоса медиа `grid-lane-media` — вся сетка; полоса текста `grid-lane-text` — вся сетка ниже 500, 10 колонок на 500–629, 8 колонок от 630.
- Раскладка зависит только от ширины окна (горизонтальный iPad 1180 и 1366 получает компьютерную раскладку сам). От высоты окна зависит одно место — колонки анатомии промпта (точки `anatomy-5`, `anatomy-4`, `anatomy-3`).

<!-- gen:breakpoints -->
| имя | где | что меняется (из usage в tokens.json) |
| --- | --- | --- |
| `phone` | ширина ≥ 500px | <500: сетка 4 колонки, поля 16, всё в 1 колонку |
| `compact` | ширина ≥ 630px | <630: размеры и крупные отступы телефона |
| `two-col` | ширина ≥ 740px | ≥740: таблицы и логотипы раскладываются в 2–3 колонки, compare на 12 колонок |
| `ai` | ширина ≥ 1000px | ≥1000: эпизод ИИ — текст 4 колонки слева, фото справа |
| `desktop` | ширина ≥ 1080px | ≥1080: сетка 960 по центру |
| `touch-wide` | ширина 1080px–1366px, касание (pointer: coarse) | 1080–1366 с касанием (pointer: coarse; горизонтальный iPad 1180, 1194, 1366): крупный текст планшета 48 (обложка, «самый крупный») |
| `anatomy-5` | высота окна ≤ 688px | Высота окна ≤688 (от 1080 в ширину): анатомия 7/5 |
| `anatomy-4` | высота окна ≤ 567px | Высота окна ≤567: анатомия 8/4 (фото 386 × 482,5; 482,5 / 0,85 = 567,6) |
| `anatomy-3` | высота окна ≤ 447px | Высота окна ≤447: анатомия 9/3 (фото 304 × 380; 380 / 0,85 = 447,1; меньше трёх колонок в лабе не бывает) |
<!-- /gen -->

<!-- gen:grid -->
| роль | значение | где используется |
| --- | --- | --- |
| `grid-columns` | 4 · 12 от 500 | layout/grid |
| `grid-track` | minmax(0, 1fr) | ai-episode, image-pair, image-row-3, layout/grid, logo-showcase, palette-swatches, principles-list, sequence, stat-bars, stat-grid, title-table, track, two-columns, video |
| `grid-gutter` | 16px · 24px от 500 | ai-episode, hero-reveal, image-pair, image-row-3, layout/flow, layout/grid, layout/page, logo-showcase, palette-swatches, principles-list, sequence, stat-bars, stat-grid, title-table, track, two-columns, video |
| `grid-margin` | 16px · 32px от 500 · auto от 1080 | chrome, layout/grid |
| `grid-width` | auto · 960px от 1080 | chrome, layout/grid |
| `grid-lane-text` | 1 / -1 · 2 / 12 от 500 · 3 / 11 от 630 | ai-episode, callout, chapter-intro, chapter-title, code-box, hero-reveal, layout/grid, logo-showcase, numbered-rows, principles-list, prompt-anatomy, stat-bars, stat-grid, subheading, text, title-table, track, two-columns |
| `grid-lane-media` | 1 / -1 | ai-episode, hero-reveal, image-full, image-pair, image-row-3, layout/grid, lead, logo-showcase, next-cards, palette-swatches, prompt-anatomy, quote, sequence, stat-grid, track, two-columns, video |
| `grid-passport` | repeat(8, minmax(0, 1fr)) | hero-reveal |
| `grid-passport-label` | 1 / 3 | hero-reveal |
| `grid-passport-value` | 3 / -1 | hero-reveal |
| `grid-anatomy-row` | 112px minmax(0, 1fr) | prompt-anatomy |
| `grid-ai-tabs` | repeat(2, minmax(0, 1fr)) · repeat(4, minmax(0, 1fr)) от 1000 | ai-episode |
| `grid-ai-copy` | 1 / 5 | ai-episode |
| `grid-ai-media` | 5 / -1 | ai-episode |
| `grid-anatomy-text-6` | 1 / 7 | prompt-anatomy |
| `grid-anatomy-media-6` | 7 / -1 | prompt-anatomy |
| `grid-anatomy-text-5` | 1 / 8 | prompt-anatomy |
| `grid-anatomy-media-5` | 8 / -1 | prompt-anatomy |
| `grid-anatomy-text-4` | 1 / 9 | prompt-anatomy |
| `grid-anatomy-media-4` | 9 / -1 | prompt-anatomy |
| `grid-anatomy-text-3` | 1 / 10 | prompt-anatomy |
| `grid-anatomy-media-3` | 10 / -1 | prompt-anatomy |
| `grid-refs` | repeat(3, minmax(0, 1fr)) | ai-episode |
| `grid-stack` | "stack" | parts/compare, video |
| `grid-nav` | 1 / -1 · 2 / 12 от 740 · 3 / 11 от 1080 | chrome |
| `grid-nav-pill` | auto minmax(0, 1fr) · minmax(0, 1fr) auto minmax(0, 1fr) от 630 | chrome |
| `grid-sommaire` | 32px minmax(0, 1fr) | chrome |
| `grid-card` | 1 / -1 · span 6 от 500 · span 4 от 1080 | next-cards |
| `grid-lane-clips` | 1 / -1 · 3 / 11 от 630 | video |
| `grid-clip-cell` | span 3 | video |
<!-- /gen -->

## Линии, углы, фокус

- Все линии базы `line-width` 1 px (Камила 14-12, № 40). Два индикатора состояния — не линии: полоска дока `line-indicator-width` 3 px (№ 65) и кольцо фокуса `focus-width` 2 px на расстоянии `focus-offset` 2 px от элемента, только с клавиатуры (`:focus-visible`), одно правило в `next/base/layout/page.css`.
- Угол `radius-case` 4 px у кадров, плашек, кнопок и окон; круг `radius-round` у точки этапа, кнопки play, ручки шторки и курсора.
- Тонкая обводка толщиной `line-width` 1 px цветом `line-subtle` внутрь кадра — только у картинки со светлым краем; её находит сборка (`next/scripts/images.mjs`), в данных поля нет.
- Теней, размытия и фильтров в базе нет.

<!-- gen:lines -->
| роль | значение | где используется |
| --- | --- | --- |
| `line-width` | 1px | ai-episode, callout, chrome, hero-reveal, layout/media, parts/compare, parts/drawer, principles-list, prompt-anatomy, title-table, track, two-columns |
| `line-indicator-width` | 3px | chrome |
| `radius-case` | 4px | ai-episode, chrome, code-box, hero-reveal, layout/media, logo-showcase, next-cards, palette-swatches, parts/compare, parts/drawer, prompt-anatomy, stat-bars, stat-grid, video |
| `radius-round` | 50% | motion, parts/compare, track, video |
| `focus-width` | 2px | layout/page, parts/compare |
| `focus-offset` | 2px | layout/page, parts/compare |
<!-- /gen -->

## Медиа и размеры

Пропорции кадров, размеры логотипов, высота полос, размеры навбара и дока, слой над страницей. Какой файл и в какой пропорции стоит на каком экране, решает одно правило блока (`next/scripts/media.mjs`, `next/base/layout/media.json`); в данных только картинка, её alt и подпись.

<!-- gen:media -->
| роль | значение | где используется |
| --- | --- | --- |
| `media-fill` | 100% | ai-episode, hero-reveal, image-full, image-pair, image-row-3, motion, next-cards, palette-swatches, parts/compare, parts/drawer, prompt-anatomy, sequence, stat-bars, video |
| `media-focus` | 50% 35% | hero-reveal, image-row-3 |
| `media-logo-frame` | 16 / 7 · 4 / 3 от 740 | logo-showcase |
| `media-logo-vertical` | 37% · 46% от 1080 | logo-showcase |
| `media-logo-horizontal` | 70% · 86.4% от 1080 | logo-showcase |
| `media-logo-symbol` | 13% · 15.8% от 1080 | logo-showcase |
| `media-swatch-height` | 128px | palette-swatches |
| `media-cover` | 4 / 5 · 16 / 9 от 500 | hero-reveal |
| `media-drawer-width` | 560px | parts/drawer |
| `media-tap` | 44px | chrome, parts/compare, parts/drawer |
| `media-tap-mark` | 32px | parts/drawer |
| `media-episode-phone` | 3 / 4 | ai-episode |
| `media-compare-start` | 50% | parts/compare |
| `media-nav-action` | 32px · 44px от 630 | chrome |
| `media-dock-tab` | 32px · 44px от 630 | chrome |
| `media-dock-tab-min` | 48px · 64px от 630 | chrome |
| `media-dock-arrow` | 12px · 16px от 630 | chrome |
| `media-sommaire-width` | 304px | chrome |
| `media-sommaire-max` | calc(100svh - 160px) | chrome |
| `media-window-reserve` | 160px | motion |
| `media-nav-shift` | 0 -100% | chrome |
| `media-turn` | 0.5turn | chrome |
| `media-progress` | 0 | chrome |
| `media-card` | 4 / 3 | next-cards |
| `media-layer` | 520 | chrome |
| `media-defer-ahead` | 100% 0px | load, next-cards |
| `media-track-dot` | 16px | track |
| `media-bar` | 48px | stat-bars |
| `media-plate-soft` | 0% | parts/compare |
| `media-edge-offset` | calc(-1 * 1px) | layout/media |
| `media-video-link` | 16 / 9 | video |
| `media-video-inline` | 9 / 16 | video |
| `media-video-loop` | 1 / 1 | video |
| `media-play` | 64px | video |
| `media-hidden` | 1px | chapter-title |
| `media-hidden-clip` | inset(50%) | chapter-title |
| `media-cursor` | 80px | motion |
<!-- /gen -->

## Движение

Раньше здесь было правило «двигается только карусель». Теперь движение — одно правило базы для трёх кейсов: вариант D лабы (принят Камилой 13-12), сделано на шаге 4.7; курсор и этапы приняты Камилой 21-12. Код: `next/base/motion/` (стиль и скрипт), числа — токены `--motion-*`.

Правила:
- **Один раз и без сдвига раскладки.** Меняются только прозрачность, сдвиг, масштаб и обрезка; раскладка не двигается (CLS прокрутки 0). Элемент появляется один раз, когда доходит до линии `motion-reveal-line` 75 % высоты окна. Первый экран не прячется.
- **Всё видно сразу** при «уменьшить движение», в печати и без скрипта. Скрытое состояние есть, только пока скрипт держит элемент.
- **Где двигается, решает тип блока**: палитра, серия кадров, полосы, плитки с цифрами, крупный текст, этапы, первая шторка страницы, карточки «Continuer». Отдельное фото или список данные могут отметить словом `accent` (список слов — `next/base/motion/accent.mjs` и `next/base/catalog.md`, раздел «Accents»); длительностей и чисел в данных нет.
- **Приёмы:**
  - по очереди (`sequence`): элемент поднимается на `motion-shift` 16 за `motion-sequence` 500; шаг между элементами по типу блока: `motion-step-palette` 120, `motion-step-sequence` 90, `motion-step-list` 180, `motion-step-list-summary` 150, `motion-step-list-process` 250, `motion-step-row` 200, `motion-step-pair` 250;
  - маска (`mask`): фото открывается слева направо за `motion-mask` 1000;
  - отъезд (`settle`): фото возвращается к своему размеру из `motion-settle-scale` 1.15 за `motion-settle` 1600;
  - заполнение (`fill`): полоса заполняется слева за `motion-fill` 1100, шаг `motion-step-bars` 600;
  - выскакивание (`pop`): плитка поднимается на `motion-pop-shift` 32 из `motion-pop-scale` 0.95 за `motion-pop` 550, шаг `motion-step-stats` 120;
  - за скроллом (`follow`): слова крупного текста проявляются между `motion-follow-start` 90 % и `motion-follow-end` 35 % высоты окна, бледность `motion-follow-dim` 0.5, в обе стороны;
  - этапы (`track`): загораются по очереди за прокруткой, начиная с `motion-track-start` 80 % на пути `motion-track-span` 30 % окна; ещё не дошедший этап бледнее (`motion-track-dim` 0.82); в обе стороны (№ 124);
  - качание первой шторки: один раз, когда она на экране; касание, клик или клавиша его останавливают (`motion-nudge` 1900);
  - наведение мышью: фото с `accent` `zoom` растёт до `motion-zoom-scale` 1.05 за `motion-zoom` 300; картинка карточки «Continuer» — до `motion-hover-scale` 1.03 за `motion-hover` 400; круг play сереет за `motion-state` 240;
  - смена состояния за `motion-state` 240: навбар прячется и возвращается, эпизод ИИ проявляется после выбора вкладки.
- **Курсор** (только мышь и тачпад): белый круг `media-cursor` 80 с подписью ролью `label`, на 12 ниже и правее стрелки (`gap-tight` 8 + `gap-inner` 4), появляется за `motion-cursor` 120. Над обложкой «SCROLL», пока страница прокручена не больше `motion-scroll-away` 40; клик прокручивает на высоту окна минус `media-window-reserve` 160. Над карточкой «Continuer» — «VOIR» / «VIEW». Курсор только картинка: экранный диктор его не читает, клики проходят сквозь него (№ 123, 126).
- **Навбар и док** (все пороги — токены с шага 4.7г, № 127): навбар прячется при прокрутке вниз больше `motion-scroll-step` 4 и возвращается при прокрутке вверх; у самого верха (до `motion-scroll-top` 8) виден всегда. Док появляется после `motion-dock-show` 45 % высоты окна и уходит, когда карточки «Continuer» поднялись в окно на `motion-dock-end` 80. Глава текущая, когда её верх выше `motion-chapter-line` 200 от верха окна (номер на язычке, пункт Sommaire, ссылка языка). Sommaire закрывается после прокрутки больше `motion-scroll-away` 40 и не выше окна минус `media-window-reserve` 160 (`media-sommaire-max`).
- Кривые и шаги оставлены как в лабе (6 кривых, 9 шагов «по очереди»); свести их к меньшему числу можно только решением Камилы (№ 118, открыт).

<!-- gen:motion -->
| роль | значение | где используется |
| --- | --- | --- |
| `motion-state` | 240ms | ai-episode, chrome, video |
| `motion-ease` | cubic-bezier(0.2, 0, 0, 1) | ai-episode, chrome, next-cards, video |
| `motion-hover` | 400ms | next-cards |
| `motion-hover-scale` | 1.03 | next-cards |
| `motion-zoom` | 300ms | motion |
| `motion-zoom-scale` | 1.05 | motion |
| `motion-ease-hover` | ease | motion |
| `motion-mask` | 1000ms | motion |
| `motion-mask-from` | inset(0 100% 0 0) | motion |
| `motion-mask-to` | inset(0) | motion |
| `motion-ease-in-out` | cubic-bezier(0.65, 0, 0.35, 1) | motion |
| `motion-settle` | 1600ms | motion |
| `motion-settle-scale` | 1.15 | motion |
| `motion-ease-out` | cubic-bezier(0.165, 0.84, 0.44, 1) | motion |
| `motion-sequence` | 500ms | motion |
| `motion-fill` | 1100ms | motion |
| `motion-fill-from` | 0 1 | motion |
| `motion-pop` | 550ms | motion |
| `motion-pop-fade` | 300ms | motion |
| `motion-ease-fade` | ease-out | motion |
| `motion-ease-pop` | cubic-bezier(0.34, 1.25, 0.64, 1) | motion |
| `motion-pop-scale` | 0.95 | motion |
| `motion-step-palette` | 120ms | palette-swatches |
| `motion-step-list` | 180ms | principles-list |
| `motion-step-list-summary` | 150ms | principles-list |
| `motion-step-list-process` | 250ms | principles-list |
| `motion-step-sequence` | 90ms | sequence |
| `motion-step-row` | 200ms | image-row-3 |
| `motion-step-pair` | 250ms | image-pair |
| `motion-step-bars` | 600ms | stat-bars |
| `motion-step-stats` | 120ms | stat-grid |
| `motion-order` | 0 | image-pair, image-row-3, motion, palette-swatches, principles-list, sequence, stat-bars, stat-grid |
| `motion-reveal-line` | 75% | motion |
| `motion-follow-start` | 90% | motion |
| `motion-follow-end` | 35% | motion |
| `motion-follow-dim` | 0.5 | motion |
| `motion-follow` | 1 | motion |
| `motion-track-start` | 80% | motion |
| `motion-track-span` | 30% | motion |
| `motion-track-dim` | 0.82 | motion |
| `motion-track-state` | 250ms | motion |
| `motion-track` | 1 | motion |
| `motion-nudge-wait` | 300ms | motion |
| `motion-nudge-out` | 500ms | motion |
| `motion-nudge-back` | 1300ms | motion |
| `motion-nudge` | 1900ms | motion |
| `motion-nudge-left` | 30% | motion |
| `motion-nudge-right` | 70% | motion |
| `motion-nudge-top` | 55% | motion |
| `motion-nudge-bottom` | 40% | motion |
| `motion-scroll-settle` | 300ms | chrome |
| `motion-jump-lock` | 1000ms | chrome |
| `motion-shift` | 16px | motion |
| `motion-pop-shift` | 32px | motion |
| `motion-cursor` | 120ms | motion |
| `motion-scroll-away` | 40px | chrome, motion |
| `motion-scroll-step` | 4px | chrome |
| `motion-scroll-top` | 8px | chrome |
| `motion-chapter-line` | 200px | chrome |
| `motion-dock-show` | 45% | chrome |
| `motion-dock-end` | 80px | chrome |
<!-- /gen -->

## Чего в базе нет

- `!important`, `style=` в разметке, числа и цвета вне токенов, шрифты с Google (проверка `css-check`); ссылки на файлы старого сайта (`old-site-check`); `support.js`, `x-dc` и код лабы (своей проверки нет: поиск по ветке на приёмке, раздел 7 плана, пункт 3).
- Поля вида в данных кейсов (`span`, `ratio`, `tone`, `layout` и другие): в JSON только содержание и имя варианта словом (`case-json-check`).
- Тени, подвал на кейсах, боковое меню `split`, блоки только из `example`.
