# Шаг 4.6 — кейс Motion (FR и EN) на новой базе, решения по 4.5 и 4.6 (15-12)

Ветка `rebuild/cases`. Страницы: `next/out/cases/motion/` и `next/out/en/cases/motion/`. Снимки — `docs/rebuild-step-4.6/`.

## Для Камилы простыми словами

**Что сделано.**
- Motion собран на новой базе, FR и EN. Новый общий блок «видео» с тремя видами: **ссылка** (большая картинка 16:9 с белым кругом «play», открывает YouTube или Readymag), **пара вертикальных видео** со звуком и кнопками, на одной высоте, **пара квадратных петель** с подписями «D-Lab · 10 s» и «Mon marché · 10 s». Тексты страницы не переписаны.
- После обложки сразу идёт «01 Motion narratif», вторая строка названия — как в лабе.
- Петли грузятся только после первого экрана и только у окна, вне экрана — пауза; при «уменьшить движение» не грузятся, виден постер. Вертикальные видео ничего не грузят до нажатия «play».
- Картинка карточки Motion на других страницах — из обложки нового кейса. Файлов старого сайта страница не берёт.
- **Решения по 4.5:** цвет кнопки, линии и плашек шторки выбирается сам по яркости картинки; тонкая рамка у светлых картинок ставится сама (Greenly 7, как в лабе); «Avant/Après» из данных удалены. Плашки Б включаются одним токеном, сейчас А.
- **Решения по 4.6 (ваши, 15-12):**
  1. 7 подписей постеров (FR и EN) переписаны без «Image»: что в кадре (таблица «было → стало», раздел 2). Проверка не ослаблена и теперь зелёная.
  2. Плашки — А, пока вы смотрите снимки `tone-*`.
  3. Отступ «текст → вертикальное видео» — **32 на всех экранах** (`gap-stack`, как в эпизоде ИИ). Роль `gap-clip-media` и примитив 40 (`space-5`) удалены из базы, каталог и № 82 обновлены. Отличие от лабы: −8 px от 500, +8 px ниже 500.
  4. Видео — **по весу как старые** (crf 29): разницы на кадрах не видно (снимки `video-crf-*.jpg`). Медиа Motion: 8,4 → 7,5 МБ.
  5. «0:00» до нажатия оставлено.
- В план добавлены шаги **4.6б «Расстояния»** и **4.6в «Переносы и неразрывные пробелы»**, до 4.7.

**Коммиты и пуши.** Сделаны, ветка `rebuild/cases` отправлена (хэши — в журнале плана и в конце отчёта).

**Что проверено.** Все 17 быстрых проверок — код 0. Сверка с лабой: Jane, Greenly и Motion на 9 ширинах совпадают, кроме записанных отличий (1 662). Проверки краснеют, где должны (7 из 7). Lighthouse: новая страница легче старой (телефон 0,72 МБ против 1,09 МБ, 10 запросов против 41).

**Что ждёт вашего решения.** Плашки А или Б; остальное — в разделе 7. 4.7 не начат.

uncommitted files 0, unpushed commits 0 (после пуша `rebuild/cases`)

## Решения по 4.6 (15-12)

### Подписи постеров: было → стало

Правила: что в кадре, от 3 слов, только факты, без запрещённых слов (`case-layout-rules.md`, тон; `AGENTS.md`). Файла «site-content-rules» в репозитории и в «Cases and Jane» нет, поэтому взяты эти правила. Подпись Perfectionnisme начиналась не с «Image» и не менялась.

| Постер | Язык | Было | Стало |
|---|---|---|---|
| narratif-poster-inside-out | FR | Image d’Inside out : un visage en collage, les yeux et les lèvres découpés sur un fond de papier froissé. | Inside out : un visage en collage, les yeux et les lèvres découpés sur un fond de papier froissé. |
| | EN | Image of Inside out: a collage face with cut-out eyes and lips on a background of crumpled paper. | Inside out: a collage face with cut-out eyes and lips on a background of crumpled paper. |
| narratif-poster-rise | FR | Image de Rise, pièce de typographie cinétique. | Rise : des bandes jaunes « YES » croisées sur de grandes lettres blanches, fond bleu. |
| | EN | Image of Rise, a kinetic typography piece. | Rise: yellow “YES” tapes crossing large white letters on a blue background. |
| mobile-poster-tour-de-parole | FR | Image de l’animation de l’interface de l’application Tour de parole. | L’application Tour de parole dans un téléphone : classement, statistiques et progression, sur fond rose. |
| | EN | Image of the Tour de parole app interface animation. | The Tour de parole app on a phone: ranking, statistics and progress, on a pink background. |
| mobile-poster-surf | FR | Image du promo Surf, format vertical. | Promo Surf : « Summer time is coming » en lettres blanches sur des vagues bleues, une planche de surf et des fleurs roses. |
| | EN | Image of the Surf promo, vertical format. | Surf promo: “Summer time is coming” in white letters over blue waves, a surfboard and pink flowers. |
| illustration-poster-gargantua | FR | Image de l’animation du personnage-logo de l’atelier culinaire Gargantua. | Gargantua : un petit chef cuisinier, logo du « Bistrot de dégustation », devant une grande bouche ouverte. |
| | EN | Image of the animation of the logo character of the Gargantua cooking workshop. | Gargantua: a small chef, logo of the “Bistrot de dégustation”, in front of a large open mouth. |
| promos-poster-d-lab | FR | Image du promo D-Lab. | Promo D-Lab : le logo et trois produits, pro-collagène, minceur café et brûle-graisses, sur fond vert d’eau. |
| | EN | Image of the D-Lab promo. | D-Lab promo: the logo and three products, pro-collagen, slimming coffee and fat burner, on a mint background. |
| promos-poster-mon-marche | FR | Image du promo Mon marché. | Promo Mon marché : le logo vert mon-marché.fr au centre d’un fond crème. |
| | EN | Image of the Mon marché promo. | Mon marché promo: the green mon-marché.fr logo in the centre of a cream background. |

### Отступ «текст → вертикальное видео»

Было 24 ниже 500 и 40 от 500 (как в лабе), стало 32 везде. Замер на странице: 1440 — 32 / 32, 744 — 32 / 32, 390 — 32 / 32. Снимки `03-mobile-*.jpg` пересняты. Отличие от лабы записано (`lab-layout-deviations.json`, № 82; у вертикальных кадров в сверке свой вид `tall-frame`, чтобы запись не прощала ссылки и петли).

### Вес видео: до и после

| Файл | crf 26 (было) | crf 29 (стало) | Старый сайт | Сходство с crf 26 (SSIM) |
|---|---|---|---|---|
| d-lab.mp4 | 275 КБ | 210 КБ | 212 КБ | 0,993 |
| mon-marche.mp4 | 264 КБ | 209 КБ | 194 КБ | 0,996 |
| surf.mp4 | 562 КБ | 497 КБ | 466 КБ | 0,996 |
| tour-de-parole-interface.mp4 | 3 748 КБ | 3 069 КБ | 3 045 КБ | 0,997 |

crf 28 был тяжелее старых (D-Lab 228, Tour de parole 3 265), поэтому 29. Кадры начала (1 с) и середины — `video-crf-d-lab.jpg`, `video-crf-surf.jpg`, `video-crf-tour-de-parole.jpg`: разницы не видно, поэтому взято. Петли обложки не менялись (у них своё правило). Lighthouse не переснят: вертикальные видео и петли не грузятся при открытии страницы, вес первого экрана не меняется.

## 1. Решения по 4.5 (14-12)

### № 69 — цвет кнопки, линии и плашек шторки по яркости картинки

Сборка (`images.mjs`) меряет среднюю яркость каждой картинки и пишет в манифест тон: светлая или тёмная (порог 0,5, правило `look` в `next/base/layout/media.json`). Кнопка и линия берут тон шторки (среднее двух картинок), плашка — тон своей картинки.

- Тёмное фото: кнопка белая с чёрной иконкой, линия серая (`neutral-400`).
- Светлое фото: кнопка чёрная с белой иконкой, линия тёмно-серая (`neutral-800`), как в лабе.

| Шторка | «до» | «после» | Тон шторки (кнопка, линия) | Плашка «Avant» | Плашка «Après» |
|---|---|---|---|---|---|
| Greenly 1, гувернанс | 0,889 светлая | 0,885 светлая | светлый: чёрная кнопка | чёрная | чёрная |
| Greenly 2, плотная таблица | 0,808 светлая | 0,907 светлая | светлый: чёрная кнопка | чёрная | чёрная |
| Greenly 3, траектория | 0,872 светлая | 0,064 тёмная | тёмный (среднее 0,468): белая кнопка | чёрная | белая |
| Jane, эпизоды 1–4 | тёмные | тёмные | тёмный: белая кнопка | белая | белая |

Так же, как в лабе (в лабе на шторке 3 «до» — тёмная плашка, «после» — белая, кнопка белая).

**Варианты плашек** — снимки `tone-greenly-1-1440.jpg`, `tone-greenly-2-1440.jpg`, `tone-greenly-3-1440.jpg`, `tone-jane-episode-1-1440.jpg`, `tone-jane-episode-1-390.jpg` (слева А, справа Б).

| Вариант | На тёмном фото | На светлом фото | Контраст текста |
|---|---|---|---|
| А (как в лабе, сейчас) | белая плашка, чёрный текст | чёрная плашка (`neutral-900`), белый текст | 16,18 : 1 и 16,18 : 1 |
| Б (спокойнее) | светло-серая `neutral-400`, тёмный текст `neutral-900` | тёмно-серая `neutral-800`, белый текст | 12,46 : 1 и 7,06 : 1 |

Оба варианта выше 4,5 : 1. Серые только из существующих токенов. Переключение: `media.plate-soft` в `tokens.json` с `0%` на `100%` → `node next/tools/build-tokens.mjs` → сборка.

### № 78 — тонкая рамка у картинок со светлым краем

Сборка меряет край картинки (полоса 1 % по краю; рамка, если 90 % точек края светлее 0,85). Рамка 1 px `line-subtle` внутрь картинки. Постеры видео, обложки, шторки и карточки без рамки.

| Кейс | Картинки с рамкой | Сверка с лабой |
|---|---|---|
| Greenly | contents, two-columns, three-cards, four-cards, table, planning, editable-zones — **7** | в лабе 7, те же |
| Jane | vines-regular-intertwined, three-configurations, ways-of-wearing — 3 на странице | как в лабе на странице; 3 референса в окне «Prompt» без рамки (№ 38) |
| Motion | нет (у постера Mon marché светлый край, но постеры без рамки, как в лабе) | как в лабе |

### Остальные решения

- **№ 77:** «zones modifiables» не обрезается, рамка 1920:1200 в `greenly.sources.json` — оставлено.
- **Подписи «Avant/Après»** удалены из 5 шторок Greenly (FR/EN), осталась одна настоящая подпись «Après : un tableau dense devenu 4 slides lisibles». `case-json-check` теперь краснеет, если подпись шторки — просто «Avant/Après» (проверено). `lab-text-check` 0.
- **30 рваных строк Greenly** приняты. **Видео обложки Greenly** оставлено до 4.9б.

## 2. Motion: что нового в базе (первая версия)

- Блок `video` (`next/base/blocks/video/`): разметка, стиль, поведение. Варианты словом в JSON: `link`, `inline`, `loop`. Пропорции — токены `media-video-link` 16/9, `media-video-inline` 9/16, `media-video-loop` 1/1; круг «play» 64 (`media-play`).
- Пара вертикальных видео: на полосе текста (3/11 от 630, на телефоне вся ширина), от 500 в две колонки, название и текст над видео на одной высоте (subgrid). Отступ текст → видео 32 везде (`gap-stack`, решение 15-12).
- Петли: две колонки от 500, подпись под каждой.
- Глава «reveal» без номера: заголовок главы есть для скринридера, но не виден (как в лабе), поэтому «01» — у «Motion narratif».
- Постер вертикального видео: картинка под видео; когда она загрузилась, поведение блока отдаёт её видео как постер (Chrome без постера рисует поверх тёмный прямоугольник). Так в лабе: постер у видео.
- Кольцо фокуса 2 px — то же общее правило базы, добавлены видео с кнопками.
- Видео: ширина 720, H.264 crf 29 (решение 15-12), звук только у вертикальных (AAC 96k). Правило `clip` в `media.json`.

Отличия от лабы и каталога записаны в `docs/catalog-vs-lab.md`, № 79–87.

## 3. Видео: вес (первая версия, crf 26; итог — раздел «Решения по 4.6»)

| Файл | Новая страница | Старый сайт |
|---|---|---|
| d-lab.mp4 | 275 КБ | 212 КБ |
| mon-marche.mp4 | 264 КБ | 194 КБ |
| surf.mp4 | 562 КБ | 466 КБ |
| tour-de-parole-interface.mp4 | 3 748 КБ | 3 045 КБ |
| hero-loop-wide (mp4 / webm) | 534 / 891 КБ | 578 / 786 КБ |
| hero-loop-tall (mp4 / webm) | 501 / 463 КБ | 695 / 531 КБ |

Видео в главах тяжелее старых на 20–35 %: одно правило качества (crf 26) для всех. С crf 28 D-Lab — 228 КБ (почти как старый). Решение — № 87. WebM для петель не делаем: VP9 даёт больше (D-Lab 291 КБ). Всего медиа Motion: 19 кадров, 43 файла, 8,4 МБ.

## 4. Lighthouse (правило 4.4: медиана 3 прогонов, телефон и компьютер, FR и EN)

| Страница | Профиль | Оценка | LCP | CLS | Вес | Запросы |
|---|---|---|---|---|---|---|
| новая FR | телефон | 81 | 4,88 с | 0,000 | 0,72 МБ | 10 |
| новая EN | телефон | 81 | 4,88 с | 0,000 | 0,72 МБ | 10 |
| старая FR | телефон | 85 | 3,79 с | 0,000 | 1,09 МБ | 41 |
| старая EN | телефон | 70 | 7,21 с | 0,000 | 1,08 МБ | 41 |
| лаба FR | телефон | 58 | 4,74 с | 0,388 | 1,28 МБ | 43 |
| новая FR | компьютер | 100 | 0,54 с | 0,000 | 1,12 МБ | 10 |
| новая EN | компьютер | 100 | 0,52 с | 0,000 | 1,12 МБ | 10 |
| старая FR | компьютер | 98 | 0,97 с | 0,003 | 1,32 МБ | 41 |
| старая EN | компьютер | 94 | 1,59 с | 0,003 | 1,32 МБ | 41 |
| лаба FR | компьютер | 79 | 0,55 с | 0,458 | 1,51 МБ | 43 |

Новая легче и с меньшим числом запросов. На телефоне LCP новой 4,88 с: между старой FR (3,79 с, разброс прогонов 3,68–7,36 с) и старой EN (7,21 с). Больше всего весит петля обложки (453 КБ на телефоне) — она же вопрос 4.9б. Цифры лабораторные, на этом Маке, не данные посетителей.

## 5. Проверки (настоящие коды выхода, после решений по 4.6)

| Проверка | Код | Числа |
|---|---|---|
| `next:build:check` | 0 | две сборки равны, 330 файлов |
| `lab-compare jane greenly motion` (9 ширин, FR/EN) | 0 | 1 662 записанных отличия |
| `lab-text-check jane greenly motion` | 0 | 0 различий |
| `case-json-check jane greenly motion` | 0 | jane 46 картинок, greenly 19, motion 10 — 0 проблем |
| `css-check` | 0 | 0 ошибок |
| `token-usage-check` | 0 | роли 283/283, примитивы 63/63 |
| `tokens-catalog-check` | 0 | 151 сравнено, 151 равны; удалений 12 (вернулся `space-5`) |
| `build-tokens --check`, `build-tokens-page --check` | 0, 0 | |
| `images.mjs --check jane greenly motion` | 0 | Jane 77 кадров, Greenly 31, Motion 19 / 43 файла / 7,5 МБ |
| `old-site-check` | 0 | 18 файлов, 744 ссылки |
| `font-glyphs --check` | 0 | |
| `ragged-check motion` | 0 | 1 рваная строка: EN 390 «Two square loops…», строка 3 из 4 |
| `chrome-check` | 0 | 89 / 0 |
| `keyboard-check` (Jane) | 0 | 32 / 0 |
| клавиатура Motion (проба) | — | 16 остановок: навбар, Sommaire, 4 ссылки-видео, 2 видео, 3 карточки; кольцо 2 px везде |
| петли (проба) | — | с движением: файлы петель только у петель, после первого экрана; вне окна — пауза; «уменьшить движение» — 0 файлов |
| `content:check`, `content:build:check` | 0, 0 | |

## 6. Проверки краснеют, где должны

| Порча (временно, потом возвращено из копии) | Проверка | Код |
|---|---|---|
| подпись шторки Greenly «Avant» | `case-json-check greenly` | 1 (1 проблема) |
| у петли нет файла | `case-json-check motion` | 1 (17 вместо 14) |
| поле вида `tone` в видео | `case-json-check motion` | 1 (15 вместо 14) |
| `gap: 12px` в CSS видео | `css-check` | 1 |
| `plate-on-dark` нет в записи отличий | `tokens-catalog-check` | 1 |
| ссылка на `/assets/…` старого сайта в странице | `old-site-check` | 1 |
| нет файла `d-lab.mp4` | `images.mjs --check motion` | 1 |

Порчи сделаны до переписи подписей (тогда у motion было 14 замечаний, поэтому «17 вместо 14»). После возврата каждая проверка вернулась к прежнему результату; сейчас все — 0.

## 7. Ждёт Камилу

| № | Вопрос | Варианты | Сейчас |
|---|---|---|---|
| 1 | Плашки «Avant/Après» (№ 79) | А как в лабе / Б серые (снимки `tone-*`) | А |
| 2 | Линия шторки на тёмном фото серая, в лабе белая | серая / белая | серая |
| 3 | Петли рядом от 500, в лабе от ≈ 544 (№ 84) | 500 / 544 | 500 |
| 4 | Tour de parole на 390 FR — 3 строки, в лабе 2 (№ 86) | принять / в 4.6в | записано |
| 5 | WebM обложки Motion (широкий) тяжелее MP4 (891 против 534 КБ) | до 4.9б / сейчас | до 4.9б |
| 6 | 1 рваная строка (EN 390 «Two square loops…») | принять / в 4.6в | показано |

Решено 15-12: подписи постеров (а), отступ 32, видео crf 29, «0:00».

## 8. Снимки

`docs/rebuild-step-4.6/`: «лаба слева, страница справа» по главам — 1440, 1180 с касанием, 744, 390 FR и 390 EN (30 снимков); варианты плашек — 5 снимков `tone-*`; кадры видео crf 26 / 29 — 3 снимка `video-crf-*`. На снимках лаба склеена из кусков по высоте окна (видна тонкая линия стыка); при «уменьшить движение» видео обложки показано постером.

## 9. Файлы

База: `next/base/blocks/video/`, `parts/compare`, `layout/media.css`, `layout/media.json`, `layout/page.css`, `chapter-title`, `ai-episode`, `image-pair`, `hero-reveal`, `next-cards`, `tokens.json` / `tokens.css`, `catalog.md`. Сборка: `next/scripts/build.mjs`, `images.mjs`, `media.mjs`. Проверки: `case-json-check`, `lab-compare` (+ `lab-layout-deviations.json`), `catalog-deviations.json`, `speed-check` (`--case`), `build-tokens-page`. Данные: `greenly.json`, `motion.sources.json`, манифесты медиа. Записи: `docs/catalog-vs-lab.md` № 79–87.

## 10. Коммиты

`fcbab09` — база и проверки; `335ee92` — данные, медиа и собранные страницы; `27b3f66` — отчёт, снимки, шаги 4.6б и 4.6в в плане; запись в журнал плана и эти строки — следующий коммит `docs`. Пуш: `rebuild/cases`.
