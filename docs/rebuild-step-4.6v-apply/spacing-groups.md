
### внешние

| отношение | роль | 390 | 500 | 630 | 744 | 1080+ | где (правило CSS) | кейсы |
|---|---|---:|---:|---:|---:|---:|---|---|
| блок → блок; вступление → первый блок | `gap-block` | 48 | 48 | 64 | 64 | 64 | `.kc-gap-block` margin | jane, greenly, motion |
| глава → глава; последний блок → «Continuer» | `gap-chapter` | 128 | 128 | 192 | 192 | 192 | `.kc-gap-chapter` margin | jane, greenly, motion |
| карточки «Continuer» → конец страницы | `gap-page-end` | 80 | 80 | 80 | 80 | 80 | `.kc-next` padding | jane, greenly, motion |
| обложка: описание → видео, видео → паспорт (шаг блока, П7) | `gap-block` | 48 | 48 | 64 | 64 | 64 | `.kc-cover-media` margin; `.kc-passport` margin | jane, greenly, motion |
| перед блоком с заголовком или большим текстом | `gap-section` | 80 | 80 | 128 | 128 | 128 | `.kc-gap-section` margin | jane, greenly, motion |
| перед ячейкой пары видео с подзаголовком (столбиком, ниже 500) | `gap-section` | 80 | – | – | – | – | `.kc-clips--inline` gap | motion |

### край страницы (вне проверки 1)

| отношение | роль | 390 | 500 | 630 | 744 | 1080+ | где (правило CSS) | кейсы |
|---|---|---:|---:|---:|---:|---:|---|---|
| верх обложки: навбар 72 + гаттер + 24 → теги | `gap-cover-tags` | 24 | 24 | 24 | 24 | 24 | `.kc-cover` padding | jane, greenly, motion |
| поле страницы слева и справа | `grid-margin` | 16 | 32 | 32 | 32 | – | `.kc-grid` margin | jane, greenly, motion |

### внутренние

| отношение | роль | 390 | 500 | 630 | 744 | 1080+ | где (правило CSS) | кейсы |
|---|---|---:|---:|---:|---:|---:|---|---|
| внутри мелкого элемента (плашка, тег, вкладка) | `gap-inner` | 4 | 4 | 4 | 4 | 4 | `.kc-compare-tag` padding; `.kc-episode-tab` gap; `.kc-cover-tag` padding; `.kc-next-tag` padding; ещё 1 | jane, greenly, motion |
| внутри мелкого элемента (плашка, тег, вкладка) | `gap-inner-x` | 8 | 8 | 8 | 8 | 8 | `.kc-compare-tag` padding; `.kc-cover-tag` padding; `.kc-next-tag` padding; `.kc-plate` padding | jane, greenly, motion |
| карточка ↔ карточка «Continuer» | `gap-block` | 48 | 48 | 64 | 64 | 64 | `.kc-next-list` gap | jane, greenly, motion |
| колонка ↔ колонка таблицы пар столбиком (ниже 740) | `gap-block` | 48 | 48 | 64 | – | – | `.kc-columns` gap | greenly |
| плашка от угла кадра | `inset-plate` | 8 | 16 | 16 | 16 | 16 | `.kc-compare-tag` top; `.kc-compare-tag` left; `.kc-compare-after .kc-compare-tag` right; `.kc-next-tags` top; ещё 4 | jane, greenly, motion |
| поле серой плашки и окна | `inset-panel` | 16 | 24 | 24 | 24 | 24 | `.kc-drawer-head` padding; `.kc-drawer-body` padding; `.kc-prompt` padding; `.kc-code-text` padding; ещё 1 | jane, greenly |
| поле шапки окна «Prompt» сверху и снизу | `inset-drawer-y` | 16 | 16 | 16 | 16 | 16 | `.kc-drawer-head` padding | jane |
| пункт ↔ пункт без линий; заметка ↔ заметка; заметки → строка «Prompt» | `gap-list` | 32 | 32 | 32 | 32 | 32 | `.kc-episode-note + .kc-episode-note` margin; `.kc-step + .kc-step` margin; `.kc-list-item + .kc-list-item` margin; `.kc-rows-item + .kc-rows-item` margin; ещё 1 | jane, greenly |
| пункт ↔ пункт без линий; заметка ↔ заметка; заметки → строка «Prompt» | `gap-list` | 32 | 32 | 32 | 32 | – | `.kc-episode-copy .kc-action` margin | jane |
| пункт ↔ пункт без линий; заметка ↔ заметка; заметки → строка «Prompt» | `gap-list` | – | – | – | – | 32 | `.kc-episode-copy .kc-episode-note:last-of-type` margin; `.kc-list--summary` gap | jane, greenly |
| пункт ↔ пункт без линий; заметка ↔ заметка; заметки → строка «Prompt» | `gap-list` | – | – | – | 32 | 32 | `.kc-track` gap | greenly |
| ряд ↔ ряд, кадр ↔ кадр, колонка ↔ колонка внутри блока (гаттер) | `grid-gutter` | 16 | 24 | 24 | 24 | 24 | `.kc-grid` gap; `.kc-episode-tabs` gap; `.kc-photo-pair` gap; `.kc-photo-row` gap; ещё 11 | jane, greenly, motion |
| ряд ↔ ряд, кадр ↔ кадр, колонка ↔ колонка внутри блока (гаттер) | `grid-gutter` | – | 24 | 24 | 24 | 24 | `.kc-episode .kc-compare-stage` gap; `.kc-passport-row` gap; `.kc-table-row` gap; `.kc-clips--inline` gap | jane, greenly, motion |
| ряд ↔ ряд, кадр ↔ кадр, колонка ↔ колонка внутри блока (гаттер) | `grid-gutter` | – | – | – | – | 24 | `.kc-list--short .kc-list-item` gap; `.kc-list--summary` gap | jane, greenly |
| ряд ↔ ряд, кадр ↔ кадр, колонка ↔ колонка внутри блока (гаттер) | `grid-gutter` | – | – | – | 24 | 24 | `.kc-track` gap; `.kc-columns` gap | greenly |
| рядом в строке: подпись ↔ «+», заголовок окна ↔ крестик, название ↔ значение, референс ↔ референс | `gap-title` | 16 | 16 | 16 | 16 | 16 | `.kc-action` gap; `.kc-drawer-head` gap; `.kc-refs` gap | jane |
| рядом в строке: подпись ↔ «+», заголовок окна ↔ крестик, название ↔ значение, референс ↔ референс | `gap-title` | – | 16 | 16 | 16 | 16 | `.kc-anatomy-row` gap | jane |
| строка с линией: текст · линия · текст | `gap-row` | 16 | 16 | 16 | 16 | 16 | `.kc-callout` padding; `.kc-passport-row + .kc-passport-row` padding; `.kc-passport-row:not(:last-child)` padding; `.kc-anatomy-row + .kc-anatomy-row` margin; ещё 2 | jane, greenly, motion |
| строка с линией: текст · линия · текст | `gap-row` | – | – | – | – | 16 | `.kc-list--short .kc-list-item + .kc-list-item` margin; `.kc-list--short .kc-list-item + .kc-list-item` padding | jane, greenly |
| таблица анатомии → строка «Prompt» (П2) | `gap-list` | 32 | 32 | 32 | 32 | 32 | `.kc-anatomy-rows` margin | jane |
| тесная пара внутри элемента (тег ↔ тег, текст → линия, название → описание) | `gap-tight` | 8 | 8 | 8 | 8 | 8 | `.kc-action` padding; `.kc-episode-tab` padding; `.kc-cover-tags` gap; `.kc-next-tags` gap; ещё 5 | jane, greenly, motion |
| тесная пара внутри элемента (тег ↔ тег, текст → линия, название → описание) | `gap-tight` | – | – | – | 8 | 8 | `.kc-stage, .kc-stage:last-child` gap | greenly |
| трек: точка → название этапа | `gap-track` | 24 | 24 | 24 | – | – | `.kc-stage` gap | greenly |
| трек: точка → название этапа | `gap-track` | – | – | – | 24 | 24 | `.kc-stage-title` margin | greenly |

### ритм

| отношение | роль | 390 | 500 | 630 | 744 | 1080+ | где (правило CSS) | кейсы |
|---|---|---:|---:|---:|---:|---:|---|---|
| вкладки → эпизод | `gap-stack` | 32 | 32 | 32 | 32 | 32 | `.kc-episode` margin | jane |
| группа плашек (теги обложки) → название | `gap-cover-tags` | 24 | 24 | 24 | 24 | 24 | `.kc-cover-title` margin | jane, greenly, motion |
| заголовок / текст → список, таблица, сетка | `gap-list` | 32 | 32 | 32 | 32 | 32 | `.kc-next-list` margin; `.kc-anatomy-rows` margin; `.kc-gap-list` margin; `.kc-bars-list` margin; ещё 2 | jane, greenly, motion |
| заголовок → текст | `gap-title` | 16 | 16 | 16 | 16 | 16 | `.kc-episode-text` margin; `.kc-refs` margin; `.kc-next-name` margin; `.kc-swatch-role` margin; ещё 10 | jane, greenly, motion |
| заголовок → текст | `gap-title` | 16 | – | – | – | – | `.kc-passport-value` margin; `.kc-anatomy-value` margin; `.kc-table-value` margin | jane, greenly, motion |
| кадр → подпись | `gap-tight` | 8 | 8 | 8 | 8 | 8 | `.kc-caption` margin | jane, greenly, motion |
| малая метка (номер главы) → название | `gap-tight` | 8 | 8 | 8 | 8 | 8 | `.kc-chapter-num` margin | jane, greenly, motion |
| название обложки → описание (две ступени) | `gap-cover-title` | 16 | 16 | 24 | 24 | 24 | `.kc-cover-desc` margin | jane, greenly, motion |
| текст → кадр внутри блока | `gap-stack` | 32 | 32 | 32 | 32 | – | `.kc-episode` gap; `.kc-anatomy-photo` margin | jane |
| текст → кадр внутри блока | `gap-stack` | 32 | 32 | 32 | 32 | 32 | `.kc-clip-tall` margin | motion |

### интерфейс (навбар, док; вне проверок)

| отношение | роль | 390 | 500 | 630 | 744 | 1080+ | где (правило CSS) | кейсы |
|---|---|---:|---:|---:|---:|---:|---|---|
| навбар, док, Sommaire | `nav-top` | 16 | 16 | 16 | 16 | 16 | `.kc-nav` padding | jane, greenly, motion |
| навбар, док, Sommaire | `inset-nav-x` | 8 | 24 | – | – | – | `.kc-nav-grid` margin | jane, greenly, motion |
| навбар, док, Sommaire | `gap-nav` | 4 | 4 | 24 | 24 | 24 | `.kc-nav-pill` gap | jane, greenly, motion |
| навбар, док, Sommaire | `gap-inner` | 4 | 4 | 4 | 4 | 4 | `.kc-nav-pill` padding; `.kc-nav-end` gap; `.kc-nav-logo-text` gap | jane, greenly, motion |
| навбар, док, Sommaire | `inset-pill-x` | 8 | 8 | 4 | 4 | 4 | `.kc-nav-pill` padding | jane, greenly, motion |
| навбар, док, Sommaire | `inset-control` | 8 | 8 | 16 | 16 | 16 | `.kc-nav-link` padding; `.kc-dock-tab` padding | jane, greenly, motion |
| навбар, док, Sommaire | `inset-action` | 16 | 16 | 24 | 24 | 24 | `.kc-nav-hire > span` padding | jane, greenly, motion |
| навбар, док, Sommaire | `grid-margin` | – | – | 32 | 32 | – | `.kc-nav-grid` margin | jane, greenly, motion |
| навбар, док, Sommaire | `inset-dock` | 16 | 32 | 32 | 32 | 32 | `.kc-dock-box` left; `.kc-dock-box` right | jane, greenly, motion |
| навбар, док, Sommaire | `inset-sommaire-end` | 8 | 8 | 8 | 8 | 8 | `.kc-dock-box` gap; `.kc-sommaire` padding; `.kc-sommaire-title` margin | jane, greenly, motion |
| навбар, док, Sommaire | `gap-dock-tab` | 4 | 4 | 8 | 8 | 8 | `.kc-dock-tab` gap | jane, greenly, motion |
| навбар, док, Sommaire | `inset-sommaire` | 16 | 16 | 16 | 16 | 16 | `.kc-sommaire` padding | jane, greenly, motion |

### Проверки

| ширина | проверка | итог | подробно |
|---:|---|---|---|
| 390 | внешнее ≥ внутреннего | да | наименьшее внешнее 48 (gap-block .kc-cover-media), наибольшее внутреннее 48 (gap-block .kc-next-list gap; gap-block .kc-columns gap) |
| 390 | ритм: «кадр → подпись» | одно число | 8: gap-tight .kc-caption |
| 390 | ритм: «текст → кадр внутри блока» | одно число | 32: gap-stack .kc-episode, gap-stack .kc-anatomy-photo, gap-stack .kc-clip-tall |
| 390 | ритм: «вкладки → эпизод» | одно число | 32: gap-stack .kc-episode |
| 390 | ритм: «заголовок → текст» | одно число | 16: gap-title .kc-episode-text, gap-title .kc-refs, gap-title .kc-passport-value |
| 390 | ритм: «малая метка (номер главы) → название» | одно число | 8: gap-tight .kc-chapter-num |
| 390 | ритм: «группа плашек (теги обложки) → название» | одно число | 24: gap-cover-tags .kc-cover-title |
| 390 | ритм: «название обложки → описание (две ступени)» | одно число | 16: gap-cover-title .kc-cover-desc |
| 390 | ритм: «заголовок / текст → список, таблица, сетка» | одно число | 32: gap-list .kc-next-list, gap-list .kc-anatomy-rows, gap-list .kc-gap-list |
| 500 | внешнее ≥ внутреннего | да | наименьшее внешнее 48 (gap-block .kc-cover-media), наибольшее внутреннее 48 (gap-block .kc-next-list gap; gap-block .kc-columns gap) |
| 500 | ритм: «кадр → подпись» | одно число | 8: gap-tight .kc-caption |
| 500 | ритм: «текст → кадр внутри блока» | одно число | 32: gap-stack .kc-episode, gap-stack .kc-anatomy-photo, gap-stack .kc-clip-tall |
| 500 | ритм: «вкладки → эпизод» | одно число | 32: gap-stack .kc-episode |
| 500 | ритм: «заголовок → текст» | одно число | 16: gap-title .kc-episode-text, gap-title .kc-refs, gap-title .kc-next-name |
| 500 | ритм: «малая метка (номер главы) → название» | одно число | 8: gap-tight .kc-chapter-num |
| 500 | ритм: «группа плашек (теги обложки) → название» | одно число | 24: gap-cover-tags .kc-cover-title |
| 500 | ритм: «название обложки → описание (две ступени)» | одно число | 16: gap-cover-title .kc-cover-desc |
| 500 | ритм: «заголовок / текст → список, таблица, сетка» | одно число | 32: gap-list .kc-next-list, gap-list .kc-anatomy-rows, gap-list .kc-gap-list |
| 630 | внешнее ≥ внутреннего | да | наименьшее внешнее 64 (gap-block .kc-cover-media), наибольшее внутреннее 64 (gap-block .kc-next-list gap; gap-block .kc-columns gap) |
| 630 | ритм: «кадр → подпись» | одно число | 8: gap-tight .kc-caption |
| 630 | ритм: «текст → кадр внутри блока» | одно число | 32: gap-stack .kc-episode, gap-stack .kc-anatomy-photo, gap-stack .kc-clip-tall |
| 630 | ритм: «вкладки → эпизод» | одно число | 32: gap-stack .kc-episode |
| 630 | ритм: «заголовок → текст» | одно число | 16: gap-title .kc-episode-text, gap-title .kc-refs, gap-title .kc-next-name |
| 630 | ритм: «малая метка (номер главы) → название» | одно число | 8: gap-tight .kc-chapter-num |
| 630 | ритм: «группа плашек (теги обложки) → название» | одно число | 24: gap-cover-tags .kc-cover-title |
| 630 | ритм: «название обложки → описание (две ступени)» | одно число | 24: gap-cover-title .kc-cover-desc |
| 630 | ритм: «заголовок / текст → список, таблица, сетка» | одно число | 32: gap-list .kc-next-list, gap-list .kc-anatomy-rows, gap-list .kc-gap-list |
| 744 | внешнее ≥ внутреннего | да | наименьшее внешнее 64 (gap-block .kc-cover-media), наибольшее внутреннее 64 (gap-block .kc-next-list gap) |
| 744 | ритм: «кадр → подпись» | одно число | 8: gap-tight .kc-caption |
| 744 | ритм: «текст → кадр внутри блока» | одно число | 32: gap-stack .kc-episode, gap-stack .kc-anatomy-photo, gap-stack .kc-clip-tall |
| 744 | ритм: «вкладки → эпизод» | одно число | 32: gap-stack .kc-episode |
| 744 | ритм: «заголовок → текст» | одно число | 16: gap-title .kc-episode-text, gap-title .kc-refs, gap-title .kc-next-name |
| 744 | ритм: «малая метка (номер главы) → название» | одно число | 8: gap-tight .kc-chapter-num |
| 744 | ритм: «группа плашек (теги обложки) → название» | одно число | 24: gap-cover-tags .kc-cover-title |
| 744 | ритм: «название обложки → описание (две ступени)» | одно число | 24: gap-cover-title .kc-cover-desc |
| 744 | ритм: «заголовок / текст → список, таблица, сетка» | одно число | 32: gap-list .kc-next-list, gap-list .kc-anatomy-rows, gap-list .kc-gap-list |
| 1080 | внешнее ≥ внутреннего | да | наименьшее внешнее 64 (gap-block .kc-cover-media), наибольшее внутреннее 64 (gap-block .kc-next-list gap) |
| 1080 | ритм: «кадр → подпись» | одно число | 8: gap-tight .kc-caption |
| 1080 | ритм: «вкладки → эпизод» | одно число | 32: gap-stack .kc-episode |
| 1080 | ритм: «заголовок → текст» | одно число | 16: gap-title .kc-episode-text, gap-title .kc-refs, gap-title .kc-next-name |
| 1080 | ритм: «малая метка (номер главы) → название» | одно число | 8: gap-tight .kc-chapter-num |
| 1080 | ритм: «группа плашек (теги обложки) → название» | одно число | 24: gap-cover-tags .kc-cover-title |
| 1080 | ритм: «название обложки → описание (две ступени)» | одно число | 24: gap-cover-title .kc-cover-desc |
| 1080 | ритм: «заголовок / текст → список, таблица, сетка» | одно число | 32: gap-list .kc-next-list, gap-list .kc-anatomy-rows, gap-list .kc-gap-list |
| 1080 | ритм: «текст → кадр внутри блока» | одно число | 32: gap-stack .kc-clip-tall |
