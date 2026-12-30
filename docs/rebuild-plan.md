# План чистого переноса кейсов Jane, Greenly, Motion (этап 4)

Статус: **принят Камилой 13-12** (вторая редакция с правками Камилы от 13-12). Записан в шаге 4.0. Где работа сейчас — раздел 5.2 (статусы шагов на 21-12, шаг 4.9а); подробности каждого шага — журнал в конце. **Выпуск на сайт: один общий, вместе с новой главной (Камила 22-12), раздел 5.3.**
Копия: папка «Cases and Jane» на Маке (правило 21).

## Зачем

Портфолио переделывается примерно раз в полгода. Сейчас вид кейсов живёт в трёх местах сразу: в стилях сайта (старая версия), в лабе (правильная версия, но заплатками поверх сайта: 333 `!important`, тексты подменяются кодом) и в самих JSON кейсов (номера колонок, пропорции, цвета плашек). Поэтому одна правка вида требует правок в каждом кейсе.

Цель: одна общая база (токены и блоки). Страница проекта = только содержание: тексты, картинки, выбор блоков. Правка шрифта, цвета, радиуса, отступа или вида блока делается в одном файле базы, и все кейсы меняются сами.

Это новый сайт с нуля: проверки старого сайта (230 хэшей, матрица 492 точки, релизный прогон в Linux-лабе) для него не критерий.

Эталон вида: лаба (`artifacts/responsive-lab/`, ветка `lab-archive`, коммит a74be87). Эталон чисел: «каталог блоков и токены 12-12.md» и «tokens каталог 12-12.json». `DESIGN.md` и `styles/case-tokens.css` — старая версия, их заменяем.

## Решения Камилы (13-12)
1. Подвал на страницах кейсов: нет совсем (ни контакта, ни ссылок). **Отменено Камилой 22-12:** один общий футер базы, № 134.
2. Пробная страница: Jane.
3. `example` в новой ветке не собирается.
4. Палитра Jane остаётся в JSON как содержание (цвета клиента, не сайта).
5. Основа: свой генератор, переписанный начисто (Astro не сравниваем).
6. Правило коммитов в `~/.claude/CLAUDE.md`: вариант (а) — для ветки `rebuild/cases` добавляется исключение «приёмка из docs/rebuild-plan.md» (строку одобряет Камила).
7. Теги Greenly: 5, как в лабе.
8. Фото световых схем: как в лабе — исходник 2528×1696, пропорция 1,49, не обрезать до ровно 3:2.
9. (13-12, шаг 4.3а) Над обложкой: место под навбар 72 (новый примитив `space-9`, роль `nav-space`) + гаттер, как в лабе.
10. (13-12) Над «Continuer à explorer»: обычный шаг главы 192 / 128 на всех экранах (в лабе на компьютере 96; после увеличения текста «Continuer» 96 мало). Примитив 96 удалён: его никто не берёт.
11. (13-12) Карточки «Continuer» на телефоне: шаг блока 48 (в лабе 64). Промежуток 96 в сетке эпизода ИИ не переносится (в лабе не виден).
12. (13-12) Отступ 4: две общие роли `gap-inner` (4) и `gap-inner-x` (8) для мелких элементов; у паспорта своей роли нет.
13. (13-12) Движение в 4.3 не делается (навбар, док, вкладки, наведение — мгновенно); токены движения на 4.7.
14. (13-12) Поле `follows` убрано из JSON: расстояние между блоками задаёт база по типам двух блоков (12 правил, `docs/rebuild-step-4.3a-proposals.md`, раздел 6).
15. (13-12) Правило записи отличий: любое значение, которое отличается по экранам или от каталога, и любое исключение записывается с датой, причиной и решением в `docs/catalog-vs-lab.md`, пометка — в `usage` токена в `tokens.json` (`AGENTS.md`).
16. (14-12, решение Камилы по 4.3е, № 55) Видео на карточках «Continuer» отложено на шаг 4.7 (движение) вместе с замером 4.8; до тех пор на карточке только картинка.
17. (14-12, решение Камилы, шаг 4.3ж) Новые страницы не берут ни картинки, ни видео, ни шрифта из файлов старого сайта: всё через `sources.json` и `next/scripts/images.mjs` в `next/content/media`. Проверка `next/tools/old-site-check.mjs` краснеет (код 1), если в `next/out` есть ссылка на файл вне `next/out` или данные `next/content` называют файл старого сайта (`assets/…`, `content/…`).
18. (16-12, решение Камилы по № 55, сделано в 4.7) Видео на карточках «Continuer»: на карточке играет петля обложки того кейса, на который она ведёт (те же файлы, нового веса нет); у Tour de parole петли нет — остаётся картинка. Грузится только рядом с окном, играет только на экране, при «уменьшить движение» не грузится. **Решено Камилой 16-12.**
19. (28-12, задание Камилы «перенос главной») **Исключение из правила 17:** видео проектов, ролик капли и их постеры (`content/media/home/`, 21 файл) взяты готовыми из макета главной (`home/a/`, cd98613), заново не режутся и через `images.mjs` не проходят: исходники лежат на Mac. Когда исходники появятся в репозитории, исключение снимается. Иконка макета байт в байт равна общей `assets/favicon.png`, второй копии нет.

**Общее правило переноса:** где лаба принята Камилой, переносим как в лабе, без своих исправлений. Если видно расхождение или проблему — показать Камиле, но не менять самому.

---

## 1. Инвентаризация: что есть в лабе и нет на сайте

### 1.1 Тексты и содержание
Лаба меняет тексты кодом после загрузки, в `content/cases/*.json` их нет. Полный список — в приложении: часть А (47 дословных замен абзацев, FR 23 + EN 24), часть Б (обложки, теги, ключевые слова, вступления), часть В (что лаба делает кодом: паспорт, выноска из последнего пункта, подпись кода, большой текст), часть Г (картинки), часть Д (типографика — правило сборки, в JSON не пишется).

Кратко:
- **Jane:** вторая строка названия и новое описание; тег «IA générative»; большой текст убран; паспорт из 4 строк; Bilan без «Compétences», «Prochaines étapes» → выноска, список 2×2; сокращены 6 абзацев, новое вступление «Anatomie»; кулон и печать 3:4, новое фото световых схем, «Anatomie» 4:5.
- **Greenly:** новое описание; паспорт; большой текст перенесён в «Blocs», первая фраза убрана, ключевые слова жирным; сокращены 8 абзацев, 3 вступления, один пункт; подпись кода экспорта в одну строку.
- **Motion:** вторая строка названия и новое описание; паспорт; «sous After Effects» убрано; сокращены вступления; подписи петель «D-Lab · 10 s», «Mon marché · 10 s».

### 1.2 Вид и раскладка (в лабе новое, на сайте старое)
- Токены каталога: шкала текста 56/28/20/16/14/12 по ролям, отступы 8…192 (192 добавить в базу, 96 в кейсах не используется), граница компактного экрана 630, радиус 4, метка везде 12/18 (сейчас у тегов и Avant/Après 12/20).
- Сетка: десктоп 960 по центру, полосы текста 632 / 8 / 10 / 4 колонки, брейкпоинты 500, 630, 740, 1000, 1080.
- Горизонтальный тач-планшет (1180, 1366) получает десктопную раскладку.
- Обрезка текста по высоте букв (`text-box: trim`), отступ задаётся один раз верхним отступом следующего блока. Первый блок после вступления главы = 64 (телефон 48).
- Линии только в разрешённых местах; выноска с линией 2px; таблица пар с одной линией.
- Блоки в новом виде: обложка с паспортом, эпизоды ИИ (вариант 2), анатомия промпта 6/6 → 7/5 → 8/4, пара вертикальных видео на одной высоте, логотипы 37/70/13 в кадре 16:7, StatBars и StatGrid в общей базе (сейчас стили только у Greenly), нумерация «1.» в строке названия.
- Выбор видео обложки по ширине 500 (на сайте 1100).
- У Greenly сейчас боковое меню (`split`), в лабе у всех трёх док. Переносим только док.

### 1.3 Навбар и док
- Навбар-пилюля «Projets | лого | EN + Me recruter», прячется при прокрутке вниз. Камилой не принят окончательно: переносим как один общий компонент базы, чтобы смена дизайна была в одном месте.
- Док «6»: линия 1 px внизу (решение Камилы 14-12: все линии 1 px), язычок с номером главы, Sommaire с главы 01, Esc закрывает.

### 1.4 Движение (вариант D, принят 13-12; сводка правил, раздел 10)
- Jane: маска слева направо (лианы, 2 фото Bilan: лес, сумка на каблуке), медленный отъезд первого большого фото кампании (из 1,15), по очереди палитра и пункты Bilan, увеличение при наведении (кулон, печать, 2 фото с сумкой).
- Greenly: полосы 6 h / 1 h заполняются, плитки результатов выскакивают, по очереди «Ce qui entre», «Le problème», слайды-блоки; первый слайдер до/после один раз качается (касание останавливает).
- Motion: ничего нового.
- Крупный текст идёт за скроллом в обе стороны. Без сдвига раскладки, один раз, первый экран не прячется; при «уменьшить движение», печати и без скрипта всё видно сразу.

### 1.5 Что не переносим
`support.js`, `x-dc`, встроенные `style`, код лабы (`index.html`, `lab-motion.js`, патчи), `!important`, старые стили кейсов, боковое меню `split`, старый подвал (с 22-12 свой общий футер, № 134), главная, блоки только из `example` (`text-image`, `detail-grid`, `outcome-montage`, `carousel`, `label-columns`, `cards-photo`), шрифты с Google.

### 1.6 Что сейчас в JSON кейсов, но относится к виду (убираем)
| Поле | Пример | Куда уходит |
|---|---|---|
| `span` (колонки, 30+ мест) | `"span": 6`, `10`, `12` | правило блока в базе |
| `ratio`, `ratioMobile` | `"1:1"`, `"4:5"` | обрезка в файле картинок (`<id>.sources.json`), пропорция берётся из самого файла |
| `focus`, `headTop`, `minVisible` | точки кадрирования | туда же, к картинке |
| `scale` у логотипов | 0.65 / 1.1 / 0.35 | правило блока «логотипы» (37/70/13 по виду логотипа) |
| `tone` плашек | neutral / blue / pink | база (цвет плашки решает блок) |
| `layout`, `side`, `grid`, `mobile`, `mode` | `"wide"`, `"left"` | именованный вариант блока из каталога (слово, не число) или правило базы |
| `layout` в `content/cases.json` и `id === 'greenly'` в сборке | | убирается, у всех один вид |

Остаются в JSON как содержание: тексты FR/EN, файлы картинок и видео с подписями, выбор блоков, их порядок, имя варианта из каталога, цифры данных (6 h, 1 h, min/max шкалы), цвета палитры бренда Jane.

### 1.7 Новые имена типов блоков (каталог, раздел 9, пункт 7)
| Было | Предлагаю | Почему |
|---|---|---|
| `text-6` | `text` | осталось от сетки 6 колонок, сейчас блок 8 колонок |
| `columns-3` | `principles-list` с `"variant": "process"` | это строки «слева/справа», как у короткого списка пунктов, а не колонки |

Новые имена пишутся в новый JSON сразу (шаг 4.1); каталог и `docs/case-components.md` обновляются в том же шаге.

---

## 2. Основа: свой генератор (решение Камилы)

Новый генератор пишется начисто рядом со старым; старый код кейсов не правим. В новом коде запрещены встроенные стили и `!important` (проверка падает); один блок = одна папка.

Выкладка остаётся как сейчас: GitHub Pages отдаёт готовые файлы из корня `main`, без сборки. Смена способа выкладки (сборка на GitHub, другая папка) — отдельное внешнее изменение, делать его можно только с согласия Камилы; в этот план оно не входит.

---

## 3. Где живёт общая база и куда пишет новый генератор

### 3.1 Конфликт путей и как его решаем
> **С 21-12 (шаг 4.9б) папки `next/` больше нет.** Где что лежит теперь: `next/base/` → `base/`; `next/content/cases/` → `content/cases/`; `next/content/media/` → `content/media/`; `projects.json`, `site.json`, `projects.sources.json` → `content/cases-base/`; `next/scripts/` → `scripts/cases/`; `next/tools/` → `scripts/cases/tools/`; `next/out/cases/`, `next/out/en/cases/` → `cases/`, `en/cases/`; `next/out/media/` → `media/`; `next/lab-text/`, `next/showcase/`, `next/reports/` → `docs/`. Команды: `npm run case:build`, `case:build:check`, `case:images`, `case:checks`. Ниже — как было до переключения; в журнале и старых отчётах пути `next/…` не переписываются, это история.

Старый и новый генератор хотят писать в одни папки `cases/<id>/`, `en/cases/<id>/` и читать один `content/cases/<id>.json`. Если менять их сразу, старые страницы и `content:build:check` сломаются с первого шага.

Поэтому до шага 4.9б всё новое живёт во временной папке `next/`:
```
next/
  base/
    tokens.json          единственный источник чисел: примитивы (цвета, шрифты, шаг 8)
                         и смысловые роли (текст 14/21, глава 28/34, отступ «блок» 64/48…)
    tokens.css           собирается из tokens.json, руками не правится
    fonts/               свои woff2 Figtree и Inter, одна загрузка
    layout/              сетка, полосы текста, брейкпоинты, навбар, док
    blocks/<блок>/       разметка (render.mjs) + стиль (style.css) + при нужде поведение и движение
    motion.css, motion.js  общий набор приёмов: маска, отъезд, по очереди, увеличение, заполнение
    catalog.md           список блоков и их вариантов
  content/cases/<id>.json          только содержание (новые тексты, без полей вида)
  content/cases/<id>.sources.json  исходники картинок и их обрезка
  scripts/               новый генератор
  out/cases/<id>/, out/en/cases/<id>/   собранные страницы
```

- Старые `content/cases/*.json`, `cases/*/` и старый генератор до 4.9б **не меняются**; `content:build:check` проверяет только их и остаётся зелёным.
- У новых страниц своя проверка `next:build:check` (две сборки подряд дают одинаковые файлы).
- Смотреть: `http://IP-Мака:8000/next/out/cases/jane/` рядом с лабой.
- Генератор пишет адреса картинок и стилей так, чтобы те же страницы без правок работали и в `next/out/`, и в корне.
- Шаг 4.9б (переключение): `next/base` → `base/`, `next/content/cases` заменяет `content/cases`, вывод в `cases/<id>/` и `en/cases/<id>/`, старые части сборки кейсов отключаются, `next:build:check` становится главной проверкой сборки, папка `next/` исчезает. Адреса прежние: `/cases/jane/`, `/en/cases/jane/` и т. д.

### 3.2 Правила базы
- Стили блоков только через смысловые токены. Число в пикселях или цвет вне `tokens.css` — ошибка проверки.
- Вид блока (например, фото 8 / 12 колонок / во всю ширину) — одна строка в `blocks/<блок>/style.css`. JSON выбирает только имя варианта (`"variant": "detail"`), без чисел.
- Движение: общие приёмы по типу блока (палитра — «по очереди», полосы — «заполнение»); для отдельного фото JSON может назвать приём словом (`"accent": "mask"`), без длительностей.
- Сборка соединяет нужные стили в один файл на страницу (сейчас кейс грузит 22 файла стилей).

**Новый проект:** папка с картинками → `<id>.sources.json` → `npm run case:images` → `content/cases/<id>.json` из блоков каталога → `npm run case:build` → проверки. Ни одной строки CSS. Новый блок — только с согласия Камилы, сразу в `base/blocks/` и в каталог (этап 5 общего плана).

---

## 4. Пробная страница с замером (до остальных)

Пробная — **Jane**: самая тяжёлая (17 видов блоков, много фото, эпизоды ИИ, анатомия, больше всего анимаций). Если пройдёт Jane, Greenly и Motion — в основном повторение.

Замер до переноса остальных (шаг 4.4, без движения):
1. Совпадение с лабой: положение и размер каждого блока на 1440, 1920, 1180-тач, 1366-тач, 744, 600, 390, FR и EN; расхождение не больше 1 px. Видимый текст совпадает с лабой 1:1.
2. Скорость (Lighthouse, телефонный профиль, 3 прогона, медиана): LCP ≤ 2,5 с, CLS ≤ 0,1; для сравнения тот же замер нынешней `cases/jane/` на `main`.
3. Отклик: INP ≤ 200 мс на вкладках эпизодов, доке, слайдере до/после, Prompt (замер событий в браузере, 3 прогона).
4. Проверки лабы как тесты (раздел 6) — зелёные.
5. Камила смотрит Jane на iPhone и iPad рядом с лабой.

Стоп-точка: если что-то из 1–4 не проходит, останавливаюсь и показываю, остальные кейсы не трогаю.

**Повторный замер после движения (шаг 4.8).** Замер 4.4 идёт без анимаций, а в Jane первое большое фото кампании отъезжает из 1,15 (может влиять на LCP). После 4.7 повторяю пункты 2 и 3 на трёх кейсах с включённым движением и отдельно проверяю, что при «уменьшить движение» всё видно сразу.

---

## 5. Этапы

Работа в ветке `rebuild/cases` от `main`. `main` не трогается до этапа 7 общего плана. Каждый шаг — отдельные коммиты; откат шага = `git revert` его коммитов, ветка остаётся. Между шагами только быстрые проверки (правило Камилы 1), полный прогон — один раз в конце. После каждого шага отчёт в `docs/` и копия в папке «Cases and Jane» на Маке (правило 21).

| № | Что получится | Как проверить глазами | Откат |
|---|---|---|---|
| 4.0 | Ветка `rebuild/cases`; этот план в `docs/rebuild-plan.md`; новый короткий `AGENTS.md` (раздел 5.1) | прочитать `AGENTS.md` простыми словами | удалить ветку (только с согласия) |
| 4.1 | Новые JSON в `next/content/cases/`: все правки приложения (части А–Г) FR/EN, как в лабе; новые имена типов (1.7); поля вида из 1.6 убраны; фото световых схем 2528×1696 и пара кулон/печать 3:4 через `sources.json`; каталог и `docs/case-components.md` с новыми именами | таблица «было в JSON → стало (как в лабе)» FR и EN; автосверка видимого текста лабы и нового JSON | revert 1 коммита на кейс |
| 4.2 | `next/base/tokens.json` → `tokens.css`, свои шрифты, сетка | одна сводная страница токенов на наших текстах (шкала, отступы, цвета, линии) | revert |
| 4.3 | Новый генератор + блоки Jane + навбар и док, **пробная Jane** в `next/out/` | Jane на Маке и на iPhone/iPad рядом с лабой | revert; старые страницы не тронуты |
| 4.4 | Замер раздела 4 без движения, отчёт с цифрами | Камила решает: продолжать или поправить | — |
| 4.5 | Greenly (новые блоки: колонки, трек, код, таблицы, StatBars/StatGrid) | Greenly рядом с лабой, FR/EN | revert |
| 4.6 | Motion (видео, пара вертикальных видео на одной высоте) | Motion рядом с лабой | revert |
| 4.6б | **Расстояния** (решение Камилы 15-12): не «миллион токенов расстояний»; лаба местами ошибалась, и мы это скопировали. Одна таблица всех ролей расстояний и отступов базы (`gap-*`, `inset-*`, `space-*`): значение на каждой ширине и где используется. Найти почти одинаковые (например 24 / 32 / 40 для «текст над кадром») и предложить объединить по шкале; для каждого объединения снимки «до / после» и сколько px меняется. **Пиксели не менять без решения Камилы**. **Решено Камилой 15-12:** приняты все П1–П9 и Н1–Н2, 48 → 30 ролей; пункт 3б — группы «внешние / внутренние / ритм» и проверка `spacing-groups` (отчёт `docs/rebuild-step-4.6b-apply-report.md`) | таблица и снимки «до / после» на настоящих текстах трёх кейсов | revert коммита применения |
| 4.6в | **Переносы и неразрывные пробелы** (решение Камилы 14-12; правила — приложение, часть Д) | список мест на снимках трёх кейсов | revert |
| 4.6г | **Переносы: только то, что нельзя разрывать** (решение Камилы 19-12, № 111; заменяет склейку № 107–110) | числа до / после, картинки, правки текста для строк из одного слова | revert |
| 4.7 | Движение заново по разделу 10 сводки; **видео на карточках «Continuer» (№ 55, решение 14-12)**: решить, какой файл играет (например, петля обложки кейса), и сделать вместе с остальным движением | на телефоне и компьютере; «уменьшить движение» на iPhone/Mac — всё видно сразу | revert одного коммита |
| 4.8 | Повторный замер скорости и отклика с движением (раздел 4) | отчёт с цифрами до и после движения | — |
| 4.9а | Документы: `DESIGN.md` переписан под токены каталога и новое правило о движении (вместо «только карусель»); каталог, `docs/case-components.md`, этот план обновлены по факту | прочитать простыми словами | revert |
| 4.9б | Переключение из `next/` (раздел 3.1): база и новые JSON на свои места, новый генератор пишет в `cases/<id>/` и `en/cases/<id>/`, `next/` исчезает | 3 кейса открываются по прежним адресам, FR и EN, вид как в `next/out/` | revert одного коммита |
| 4.9в | **Перед удалением `assets/` старых кейсов:** `node scripts/cases/tools/old-site-check.mjs` с кодом 0 (ни одной ссылки на файлы старого сайта; картинки карточек Greenly и Motion уже из их исходников, с 4.5/4.6 — из обложки нового кейса). Старый код кейсов убран группами, по коммиту на группу (`case-*.css`, `scripts/case/*`, старые части сборки); `example` не собирается. Перед удалением каждой группы — поиск ссылок на неё в коде, тестах, `package.json`, генераторе и собранных страницах<br>**Список удаления 4.9в (Камила 21-12):** `docs/case-components.md` (описывает старый сайт, пометка в начале файла); `docs/case-format.md`; блок `chapter-menu` из данных трёх кейсов (`content/cases/*.json`), из проверки данных (`scripts/cases/tools/case-json-check.mjs`) и из каталога — **сначала** правка сборки: сейчас заголовок главы ставится перед первым блоком после обложки, и в Motion таким блоком оказывается `chapter-menu`; без него пропадает скрытый заголовок «Motion design» первой главы, а ссылка `aria-labelledby` раздела указывает в пустоту (проверено сборкой 21-12, правка откачена)<br>**Добавлено на 4.9б:** `tests/content/case-format.test.mjs` и `tests/case/*` проверяют старые страницы и старый формат данных кейсов, после переключения часть из них красная — решить их судьбу здесь. **Не удалять:** `templates/partials/footer.html`, `scripts/footer/site-footer.js`, `curtain-cloth.js`, `assets/about/footer-curtain.webp` (футер главной до её переделки; `curtain-cloth.js` и `footer-curtain.webp` берут и новые кейсы, сборка копирует их в `media/footer/`), `assets/favicon.png` (значок новых страниц и главной), картинки `assets/cases/…`, которые берёт главная | ссылки 3 кейсов открываются, ничего не пропало | revert группы |
| 4.9г | **Кривые и шаги движения** (№ 118, решение Камилы 21-12: отдельный шаг после 4.9): свести 6 кривых и 9 шагов «по очереди» к меньшему числу по правилу «одни правила, без костылей»; пиксели и длительности не менять без решения Камилы | видео «до / после» на настоящих страницах трёх кейсов (телефон и компьютер), Камила смотрит и решает | revert одного коммита |
| 4.10 | Приёмка отдельной сессией (раздел 7) | отчёт простыми словами | — |

### 5.1 Новый короткий `AGENTS.md` в ветке `rebuild/cases`
Заменяет старый в этой ветке; старый остаётся в `main` и в истории git.
- Остаётся: правила безопасности git — `main` не трогать и не сливать без разрешения Камилы, без force push и reset, метка старой версии сайта перед запуском, коммитить только нужные файлы, ключи и личные данные не коммитить.
- Новое: запреты — `!important`, `style=` в разметке, `support.js`, `x-dc`, код лабы, числа и цвета вне токенов, поля вида в JSON кейсов.
- Новое: приёмка — раздел 7 этого плана.
- Новое: где лаба принята Камилой, переносить как в лабе; расхождение показать, не исправлять самому.
- Остаются правила Камилы для кейсов: роли текста, длина текста по контейнеру, обрезка фото, тон текстов и запрещённые слова, настоящие коды выхода в отчётах, хранение вне чата (правило 21).
- Убирается: 230 хэшей, матрица 492 точки, релизный прогон в Linux-лабе, `_foundation`, таблица старых файлов.

### 5.2 Статусы шагов на 21-12 (шаг 4.9а, ответы Камилы)

Слова в таблице: **реализовано** — код или документ в ветке; **проверено** — проверки шага прошли с кодом 0, числа в журнале; **принято** — только где в журнале записано слово Камилы о шаге или о его результате. Где журнал пишет только «решения Камилы» по отдельным вопросам, а слова о шаге целиком нет, стоит «проверено, решения Камилы записаны»: принятие шага нужно подтвердить.

| Шаг | Реализовано | Проверено | Принято Камилой | Коммиты (последние) | Что открыто |
|---|---|---|---|---|---|
| 4.0 ветка, план, `AGENTS.md` | да | да | план — да, 13-12 (строка «Статус» выше); `AGENTS.md` — слова о приёмке в журнале нет | 84c2235, ed01cd6 | — |
| 4.1 новые JSON | да | да | решения Камилы записаны (86ef92e); слова о шаге целиком нет | 86ef92e | — (имена вариантов приняты Камилой 21-12, № 128; «Rôle» Jane решён Камилой 21-12, № 33) |
| 4.2 токены, шрифты, сетка | да | да | **да, 13-12** | d4dc393 | — |
| 4.3а–4.3ж генератор, Jane, навбар и док | да | да | решения Камилы по каждому шагу записаны; слова о шаге целиком нет | de7b173 | — |
| 4.4 и 4.4б замер без движения | да | да | решения Камилы по отчёту 4.4 записаны (4.4б) | 96484a8 | — |
| 4.5 Greenly | да | да | решения Камилы записаны; слова о шаге целиком нет | 74a2dea | — (№ 77 закрыт без правок, Камила 21-12) |
| 4.6 Motion | да | да | решения Камилы записаны; слова о шаге целиком нет | 27b3f66 | № 88 (WebM петли обложки Motion — решить до 4.9б) |
| 4.6б расстояния | да | да | **да, 15-12** (П1–П9, Н1–Н2) | ddf9bef | — |
| 4.6в переносы | да | да | **да, 16-12** («переносы: принято, дальше не оптимизируем»); заменено шагом 4.6г | d2ee5be | — |
| 4.6г переносы, только неразрывное | да | да | **да, 19-12** (№ 111, 112) | c7d7722 | — |
| 4.7 движение | да | да | вариант D — да, 13-12; видео карточек — да, 16-12 (№ 115); шаг целиком — слова нет | d4d4475 | кривые и шаги (№ 118) — отдельный шаг 4.9г; `accent` у списков принят Камилой 21-12 (№ 114) |
| 4.7б баг Safari | да | да | **да, 21-12** (№ 119 «Safari закрыт») | 161bbcc | — |
| 4.8 и 4.8б замер с движением | да | да: LCP телефона 2,11–2,33 с на сервере как GitHub Pages | способ замера — да, 20-12 (№ 121); результат — слова нет | b36d2eb | запасной шрифт — взгляд Камилы (№ 120) |
| 4.7в курсор, этапы, полосы | да | да | **да, 21-12** (движения, полосы, серый этапов, «Scroll» во FR, палитра, 40 и 160) | 15b4fff, bf57897 | — |
| 4.7г числа навбара и дока | да | да (расхождений 0) | проверено; решение Камилы по числам записано (№ 127 принят 21-12), слова о шаге целиком нет | 473203f, d27529f | — |
| 4.9а документы | да | да: `docs-check` 0, `run-checks` 24 из 24 | проверено, ответы Камилы 21-12 записаны (`DESIGN.md` на английском, `docs-check` в общем прогоне, решения в `docs/catalog-vs-lab.md`); слова о шаге целиком нет | 653496d | отчёты `docs/rebuild-step-4.9a-report.md`, `docs/rebuild-step-4.9a-answers.md`; полная палитра добавлена 21-12 (№ 129, ee4c12c) |
| 4.9б переключение из `next/` | шаги 1–4 раздела 6.2 — да (в ветке; на сайте ничего не менялось) | да, со скоростью; настоящие iPhone и iPad — нет | решения Камилы 1–5 по плану записаны 21-12; слова о шаге нет | 59998db, a84e41c, ce6aeaf | замер А сделан, в цели; просмотр на iPhone и слияние — каждое по слову Камилы |
| 4.9в удаление старого кода кейсов | да, 6 групп (в ветке; на сайте ничего не менялось) | да: общий прогон 25 из 26, `lab-compare` после правки инструмента повтор код 0 | слова о шаге нет | bb3b514, e3e0fa1, a7f17f8, 9fb23c1, d8a52f6, 523b851, 4555436, bd8df1c | нет: старые тесты `tests/case/`, `tests/content/` удалены по слову Камилы 22-12 (1db3eb6) |
| 4.9г кривые и шаги движения (№ 118) | нет | — | — | — | видео «до / после» |
| 4.10 приёмка отдельной сессией | да, отчёт `docs/rebuild-step-4.10-report.md` | да: `run-checks` 26 из 26, свои проверки в Chrome и WebKit, скорость с Google Analytics, откат; iPhone — нет, на iPad не проверено | слова нет | см. журнал | сейчас не сливаем (Камила 22-12): список «до слияния» — раздел 5.3 |
| главная страница на новой базе | да, 28-12, по адресам `/home/` и `/en/home/` | да, `docs/home-28-12-report.md` | **ждёт Камилу** | — | этап: в этой же ветке `rebuild/cases`, до слияния (Камила 22-12, раздел 5.3)**; **в начале этапа обновить копию `.impeccable/design.json`** по `DESIGN.md` (решение Камилы 21-12: сейчас не обновляем) |

### 5.3 Выпуск на сайт и список «до слияния» (решение Камилы 22-12)

**Решение:** сейчас не сливаем. Сначала новая главная в этой же ветке `rebuild/cases`, потом один общий выпуск: главная и три кейса вместе. До этого `main` и сайт не меняются. Слияние — только по прямой команде Камилы.

До слияния:

| № | Что | Что нужно | Кто | Состояние |
|---|---|---|---|---|
| 1 | Политика конфиденциальности и Google Analytics: политика обещает согласие через баннер и отсутствие рекламных cookies, на деле Google Analytics включается сразу, баннера нет, `ad_storage` разрешён | выбрать: баннер с согласием, другой текст политики или без Google Analytics; решать сразу для главной и кейсов | решает Камила | открыто |
| 2 | Просмотр на iPhone: кейсы (список — раздел 3 отчёта 4.10) и новая главная, в обычном режиме и с «уменьшить движение» | посмотреть на настоящем телефоне. На iPad не проверено: настоящего iPad нет | Камила | открыто |
| 3 | Метка (тег) старой версии сайта | поставить на `main` перед слиянием; потом не двигать и не удалять | исполнитель, по слову Камилы | открыто |
| 4 | Порядок выхода | **решено Камилой 22-12: всё вместе**, одним слиянием. Заменяет правило «4.9в хотя бы через день после 4.9б» (план 4.9б, раздел 2.2) | — | решено |
| 5 | Полный прогон заново | после новой главной и последней правки кода, перед словом «вливай в main». Прогон 22-12 (26 из 26) для выпуска не засчитывается: код ещё изменится | исполнитель | открыто |

---

## 6. Проверки лабы как тесты сайта

| Проверка лабы | Тест сайта | Как |
|---|---|---|
| `__spec`, `__audit` | расстояния против таблицы каталога; внутри меньше, чем снаружи | браузер, все кейсы, 7 ширин |
| `__gaps` P1–P7 | иерархия отступов (большой отступ только перед заголовком, родитель ближе к детям, P6: фото ≤ 85 % окна, P7: 64/48 после вступления) | браузер |
| `__self`, `roles-check` | размеры только из шкалы, одна роль = один размер и одна высота строки, «заголовок крупнее текста под ним» | браузер |
| `__labels` | метка → свой текст 16 | браузер |
| `__lines` | линии только в разрешённых местах | браузер |
| `__hang` | висящие слова 1–2 буквы, рваные строки < 66 % | браузер, FR/EN |
| `__tokens` | (а) в CSS базы нет чисел и цветов вне `tokens.css`, нет `!important`; (б) в собранных страницах нет `style=`; (в) вычисленные цвета и отступы на странице только из токенов | файлы + браузер |
| `__dup`, `__ph` | повторы, плейсхолдеры, прямые апострофы, запрещённые слова | по JSON, без браузера |
| `__snap` / `__diff` | снимок раскладки 3 кейсов из лабы как эталон, сравнение с новыми страницами | браузер; эталон записывается один раз с одобрения Камилы |
| новое | JSON кейса не содержит полей вида (`span`, `ratio`, `scale`, `tone`, `side`, `layout` …) | схема данных |
| новое | «правка базы»: временно меняем шрифт, цвет, радиус и ширину фото в базе, собираем, проверяем, что 3 кейса изменились именно в этом, а остальная раскладка совпала со снимком | сборка + браузер |
| новое | `case:build:check` (до 4.9б `next:build:check`): две сборки подряд дают одинаковые файлы | без браузера |

Проверки идут с выключенным движением (иначе меряют середину анимации). Каждый отчёт — с настоящим кодом выхода и числами (правило 17).

---

## 7. Приёмка этапа 4 (делает отдельная сессия)

1. Правка шрифта, цвета, радиуса или ширины фото в одном файле базы меняет все 3 кейса; остальная раскладка не сдвигается (тест «правка базы» + глазами на одной сводной странице).
2. В JSON кейсов нет размеров, цветов сайта, колонок (тест схемы).
3. Нет `support.js`, `x-dc`, `style=`, `!important`, кода лабы (поиск по ветке).
4. С включённым движением: LCP ≤ 2,5 с, CLS ≤ 0,1 (Lighthouse, медиана 3 прогонов, телефон), INP ≤ 200 мс (замер событий). Это лабораторные цифры, не данные реальных посетителей.
5. Совпадение с лабой: 3 кейса × FR/EN × 1440, 1920, 1180-тач, 1366-тач, 744, 600, 390.
6. Камила смотрит на настоящих iPhone и iPad; системное «уменьшить движение» включено — всё видно сразу, ничего не двигается.
7. Проверки нового сайта зелёные: проверка данных, `case:build:check`, тесты раздела 6. Полный прогон — один раз после одобрения Камилы, перед словом «вливай в main».

Старые тесты (230 хэшей, матрица 492, главная, Lighthouse старых страниц) в приёмку этапа 4 не входят; что с ними делать — вопрос этапа 7.

---

# Приложение: тексты и содержание из лабы

Источник: `artifacts/responsive-lab/index.html` (ветка `lab-archive`, a74be87), сверено с кодом лабы и `content/cases/*.json` на `main` (13-12). Переносится как в лабе (общее правило Камилы).

## А. Дословные замены абзацев (словарь TEXTS лабы): 47, FR 23 + EN 24
Замена по полному совпадению абзаца.

### FR · greenly · 8 замен
**1. было:** Le design system décrivait la marque, mais pas comment composer une slide. Je l’ai écrit : tailles de texte, palette et icônes fermées, aucun filet décoratif, slides trop denses découpées, texte d’origine intact, lignes alignées dans les comparatifs. Avec ces règles, j’ai ensuite construit les blocs récurrents, de la couverture à la clôture.

**стало:** J’ai donc écrit ces règles en six points, puis construit les blocs récurrents.

**2. было:** Voici le workflow, du design system jusqu’à l’export, avec une relecture humaine au milieu. Claude produit, je relis chaque slide et je corrige avant l’export. Quand une erreur revient, j’en fais une nouvelle règle écrite, comme ça je ne corrige pas deux fois la même chose.

**стало:** Voici le workflow, du design system jusqu’à l’export, avec une relecture humaine au milieu. Une erreur qui revient devient une règle écrite : je ne corrige jamais deux fois la même chose.

**3. было:** Claude Design produit, je relis chaque slide et je corrige, puis chaque erreur récurrente devient une nouvelle règle.

**стало:** Claude Design produit, je relis chaque slide et je corrige.

**4. было:** Claude exécute et propose, je contrôle et je décide. Chaque tâche a un responsable clair et la décision finale reste toujours humaine. Claude applique les règles et recompose les contenus dans les blocs ; moi, je relis chaque slide, je place les photos et je valide les découpages.

**стало:** Claude exécute et propose, je contrôle et je décide : la décision finale reste toujours humaine.

**5. было:** Voici ce qui a coincé, ce que j’ai changé dans les règles et ce qui reste ouvert. Chaque blocage est devenu une règle ou une vérification, pour ne pas retomber dans le même piège. Les plus parlants : les slides trop denses, les colonnes mal alignées, un graphique « propre » mais faux et l’export vers Google Slides.

**стало:** Voici ce qui a coincé, ce que j’ai changé dans les règles et ce qui reste ouvert. Chaque blocage est devenu une règle ou une vérification, pour ne pas retomber dans le même piège.

**6. было:** Les icônes absentes de Google Slides sont intégrées en PNG. Les icônes et les ligatures altérées sont à contrôler après chaque export. Le semi-bold altéré est corrigé par un script Apps Script écrit avec Claude.

**стало:** Les icônes manquantes sont intégrées en PNG. Après chaque export, je contrôle les icônes et les ligatures altérées. Le semi-bold est corrigé par un script Apps Script écrit avec Claude.

**7. было:** La validation créative et la validation réglementaire restent toujours humaines : l’IA prépare et propose, l’équipe décide.

**стало:** Les deux restent toujours humaines : l’IA prépare et propose, l’équipe décide.

**8. было:** Le résultat était prometteur, mais pas livrable : tailles de texte mélangées, titres qui changeaient de place, slides trop vides ou trop pleines.

**стало:** Le résultat était prometteur, mais pas livrable.

### FR · jane · 6 замен
**1. было:** Les lianes se tordent et se croisent sans aucun plan. J’en ai tiré le principe du sac : des anses tubulaires en cuir, portées parallèles ou entrelacées, et un corps aux plis asymétriques. Les images suivent ce passage de la liane à l’anse, puis au sac complet.

**стало:** Les lianes se tordent et se croisent sans aucun plan. J’en ai tiré le principe du sac : des anses tubulaires en cuir, portées parallèles ou entrelacées, et un corps aux plis asymétriques.

**2. было:** Générer une belle image, c’est facile. Garder la même direction artistique sur toute une série, c’est beaucoup plus dur, et ça demande une méthode. La mienne a quatre étapes : fixer les références, décider de l’image, guider le générateur, puis corriger un seul élément à la fois.

**стало:** Générer une belle image, c’est facile. Garder la même direction artistique sur toute une série, c’est beaucoup plus dur, et ça demande une méthode en quatre étapes.

**3. было:** Pour la lumière, j’ai testé quatre géométries sur la même pièce : le portail, la faille, l’ombre découpée et l’impact. Le sac et la matière restent identiques, seule la lumière change, et c’est elle qui décide du relief des plis du cuir et de l’ambiance de l’image.

**стало:** Pour la lumière, j’ai testé quatre géométries sur la même pièce. Le sac et la matière restent identiques, seule la lumière change, et c’est elle qui décide du relief des plis du cuir et de l’ambiance de l’image.

**4. было:** A Le portail · B La faille · C L’ombre découpée · D L’impact. Une pièce, quatre géométries de lumière.

**стало:** A Le portail · B La faille · C L’ombre découpée · D L’impact.

**5. было:** Une série générée par l’IA ne sort jamais propre du premier coup. Voici quatre erreurs de cette série : ce qui n’allait pas, comment je l’ai corrigé et le prompt utilisé. À chaque fois, je corrige un seul élément à partir de l’image validée, pour ne pas casser le reste.

**стало:** Une série générée par l’IA ne sort jamais propre du premier coup. Voici ce qui n’allait pas dans celle-ci et comment je l’ai corrigé.

**6. было:** Une marque complète : l’identité, le produit, l’image et le packaging viennent du même univers et peuvent accueillir les prochaines pièces. Sur 90 générations, j’ai gardé 24 images, et le même visage, le même sac et la même lumière tiennent sur toute la série.

**стало:** Une marque complète, qui peut accueillir les prochaines pièces. Sur 90 générations, j’ai gardé 24 images.

### FR · motion · 9 замен
**1. было:** Deux pièces où l'animation porte le récit. Inside out est une campagne de sensibilisation à la santé mentale, racontée en collage animé ; Rise est une pièce de typographie cinétique, conçue de l'idée à l'animation finale en une journée de brief. Les deux sont réalisées sous After Effects.

**стало:** Deux pièces où l'animation porte le récit.

**2. было:** Campagne de sensibilisation à la santé mentale sur l'anxiété sociale et le débordement d'émotions. Scénario, direction visuelle et animation sont les miens, en collage : yeux et lèvres découpés, papier froissé. Réalisée sous After Effects pour un concours motion entre les écoles du réseau My Digital School, où elle a obtenu la 2e place du jury.

**стало:** Campagne de sensibilisation à la santé mentale sur l'anxiété sociale et le débordement d'émotions. Scénario, direction visuelle et animation sont les miens, en collage : yeux et lèvres découpés, papier froissé. Réalisée pour un concours motion entre les écoles du réseau My Digital School, où elle a obtenu la 2e place du jury.

**3. было:** Typographie cinétique de 40 secondes, réalisée sous After Effects dans le cadre d'un brief imposé de 7 heures : il fallait imaginer l'univers visuel, écrire le scénario, dessiner le logo et animer l'ensemble dans le temps imparti.

**стало:** Typographie cinétique de 40 secondes, dans le cadre d'un brief imposé de 7 heures : il fallait imaginer l'univers visuel, écrire le scénario, dessiner le logo et animer l'ensemble dans le temps imparti.

**4. было:** Animation de 27 secondes pour l'Atelier Gargantua, qui réunit cuisine et céramique à Paris. Le personnage-logo, dessiné d'abord en croquis puis à la main, change d'accessoires selon les activités : atelier, bistrot, boutique. Storyboard, illustrations et animation sous After Effects, de ma main.

**стало:** Animation de 27 secondes pour l'Atelier Gargantua, qui réunit cuisine et céramique à Paris. Le personnage-logo, dessiné d'abord en croquis puis à la main, change d'accessoires selon les activités : atelier, bistrot, boutique. Storyboard, illustrations et animation, de ma main.

**5. было:** Deux pièces pensées pour l'écran du téléphone. L'animation de Tour de parole montre le parcours de l'utilisateur et les transitions entre les écrans, pour guider l'attention sans ralentir la lecture ; le promo Surf tient en seize secondes, en plein format vertical, avec du son.

**стало:** Deux pièces pensées pour l'écran du téléphone.

**6. было:** Promo en plein format vertical, avec du son, conçue pour le téléphone : une idée, seize secondes.

**стало:** Promo en plein format vertical, avec du son : une idée, seize secondes.

**7. было:** Deux boucles carrées de dix secondes pour D-Lab et Mon marché : un produit, une idée, comprise dès les premières secondes. Les deux tournent en boucle et sans son, pour se lire d'un coup d'œil dans un flux ou sur une page produit. Réalisées sous After Effects.

**стало:** Deux boucles carrées : un produit, une idée, comprise dès les premières secondes. Elles tournent sans son, pour se lire d'un coup d'œil dans un flux ou sur une page produit.

**8. было:** D-Lab : promo produit, 10 s, After Effects

**стало:** D-Lab · 10 s

**9. было:** Mon marché : promo produits locaux, 10 s, After Effects

**стало:** Mon marché · 10 s

### EN · greenly · 8 замен
**1. было:** The design system described the brand, but not how to compose a slide. I wrote that down: fixed text sizes, palette and icons, no decorative lines, dense slides split, original text left intact, rows aligned in comparisons. With these rules I then built the recurring blocks, from the cover to the closing slide.

**стало:** So I wrote these rules in six points, then built the recurring blocks.

**2. было:** Here is the workflow, from the design system to the export, with a human review in the middle. Claude produces, I read through each slide and fix it before the export. When an error comes back, I turn it into a new written rule, so I never fix the same thing twice.

**стало:** Here is the workflow, from the design system to the export, with a human review in the middle. An error that comes back becomes a written rule: I never fix the same thing twice.

**3. было:** Claude Design produces, I read each slide and fix it, then every recurring mistake becomes a new rule.

**стало:** Claude Design produces, I read each slide and fix it.

**4. было:** Claude carries out and proposes, I check and decide. Every task has a clear owner and the final decision is always human. Claude applies the rules and recomposes the content in the blocks; I read every slide, place the photos and approve the splits.

**стало:** Claude carries out and proposes, I check and decide: the final decision always stays human.

**5. было:** Here is what got stuck, what I changed in the rules and what is still open. Every blocker became a rule or a check, so I would not fall into the same trap again. The most telling: slides that were too dense, misaligned columns, a “clean” but wrong chart and the export to Google Slides.

**стало:** Here is what got stuck, what I changed in the rules and what is still open. Every blocker became a rule or a check, so I would not fall into the same trap again.

**6. было:** Icons missing from Google Slides are embedded as PNG. Altered icons and ligatures need checking after each export. The altered semi-bold is fixed by an Apps Script written with Claude.

**стало:** Missing icons are embedded as PNG. After each export, I check for altered icons and ligatures. The semi-bold is fixed by an Apps Script written with Claude.

**7. было:** Creative and regulatory approval always stay human: the AI prepares and proposes, the team decides.

**стало:** Both always stay human: the AI prepares and proposes, the team decides.

**8. было:** The result was promising but not deliverable: mixed text sizes, titles that moved around, slides that were too empty or too full.

**стало:** The result was promising, but not deliverable.

### EN · jane · 7 замен
**1. было:** Lianas twist and cross without any plan. I took the principle of the bag from them: tubular leather handles, worn parallel or intertwined, and a body with asymmetric folds. The images follow this move from the liana to the handle, then to the whole bag.

**стало:** Lianas twist and cross without any plan. I took the principle of the bag from them: tubular leather handles, worn parallel or intertwined, and a body with asymmetric folds.

**2. было:** Generating a good image is easy. Keeping the same art direction across a whole series is much harder and takes a method. Mine has four steps: fix the references, decide the image, guide the generator, then correct one element at a time.

**стало:** Generating a good image is easy. Keeping the same art direction across a whole series is much harder, and it takes a method in four steps.

**3. было:** For the light, I tested four geometries on the same piece: the portal, the crack, the cut-out shadow and the impact. The bag and the material stay identical, only the light changes, and it is the light that decides the relief of the leather folds and the mood of the image.

**стало:** For the light, I tested four geometries on the same piece. The bag and the material stay identical, only the light changes, and it is the light that decides the relief of the leather folds and the mood of the image.

**4. было:** A The portal · B The fissure · C Shadow cut · D The impact. One piece, four geometries of light.

**стало:** A The portal · B The fissure · C Shadow cut · D The impact.

**5. было:** A series generated by AI never comes out clean the first time. Here are four errors from this series: what went wrong, how I fixed it and the prompt I used. Each time I correct one element only, starting from the validated image, so that I do not break the rest.

**стало:** A series generated by AI never comes out clean the first time. Here is what went wrong in this one and how I fixed it.

**6. было:** A complete brand: identity, product, image and packaging come from the same world and can welcome the next pieces. Out of 90 generations I kept 24 images, and the same face, the same bag and the same light hold across the whole series.

**стало:** A complete brand that can welcome the next pieces. Out of 90 generations I kept 24 images.

**7. было:** A campaign in natural settings and in the studio, product shots and a light study. The bag, the face and the jewellery stay the same.

**стало:** A campaign in natural settings and in studio, product shots and a light study. The bag, the face and the jewellery stay the same.

### EN · motion · 9 замен
**1. было:** Two pieces where animation carries the story. Inside out is an awareness campaign about mental health, told as an animated collage; Rise is a kinetic typography piece, conceived from the idea to the final animation within a one-day brief. Both were made in After Effects.

**стало:** Two pieces where animation carries the story.

**2. было:** Awareness campaign about mental health, focusing on social anxiety and overflowing emotions. Script, art direction and animation are all mine, done as a collage: cut-out eyes and lips, crumpled paper. Made in After Effects for a motion contest between My Digital School network schools, where it won the jury's 2nd place.

**стало:** Awareness campaign about mental health, focusing on social anxiety and overflowing emotions. Script, art direction and animation are all mine, done as a collage: cut-out eyes and lips, crumpled paper. Made for a motion contest between My Digital School network schools, where it won the jury's 2nd place.

**3. было:** A 40-second kinetic typography piece, made in After Effects for a set 7-hour brief: I had to invent the visual world, write the script, draw the logo and animate everything within the time limit.

**стало:** A 40-second kinetic typography piece, for a set 7-hour brief: I had to invent the visual world, write the script, draw the logo and animate everything within the time limit.

**4. было:** 27-second animation for Atelier Gargantua, which brings together cooking and ceramics in Paris. The logo character, drawn first as sketches and then by hand, changes accessories according to the activity: workshop, bistro, shop. Storyboard, illustrations and animation in After Effects, all by me.

**стало:** 27-second animation for Atelier Gargantua, which brings together cooking and ceramics in Paris. The logo character, drawn first as sketches and then by hand, changes accessories according to the activity: workshop, bistro, shop. Storyboard, illustrations and animation, all by me.

**5. было:** Two pieces designed for the phone screen. The Tour de parole animation shows the user journey and the transitions between screens, guiding attention without slowing down reading; the Surf promo runs sixteen seconds, in full vertical format, with sound.

**стало:** Two pieces designed for the phone screen.

**6. было:** Promo in full vertical format, with sound, designed for the phone: one idea, sixteen seconds.

**стало:** Promo in full vertical format, with sound: one idea, sixteen seconds.

**7. было:** Two square ten-second loops for D-Lab and Mon marché: one product, one idea, understood within the first seconds. Both loop without sound, so they read at a glance in a feed or on a product page. Made in After Effects.

**стало:** Two square loops: one product, one idea, understood within the first seconds. They run without sound, so they read at a glance in a feed or on a product page.

**8. было:** D-Lab: product promo, 10 s, After Effects

**стало:** D-Lab · 10 s

**9. было:** Mon marché: local products promo, 10 s, After Effects

**стало:** Mon marché · 10 s


## Б. Правки обложек и списков (словари V2 лабы)
| Кейс | Что | FR | EN |
|---|---|---|---|
| Jane | вторая строка названия (курсив) | une marque et son sac | a brand and its bag |
| Jane | описание обложки | Logo, identité et visuels, imaginés de zéro avec l’IA générative. La marque explore la féminité au-delà des définitions figées. | Logo, identity and visuals, imagined from scratch with generative AI. The brand explores femininity beyond fixed definitions. |
| Jane | первый тег | IA générative (было «IA générative & prompting») | Generative AI |
| Jane | вступление «Anatomie d’un prompt» | Voici le prompt complet du plan C : le sac suspendu entre deux rochers, « La douceur sous pression ». | Here is the full prompt of shot C: the bag hanging between two rocks, “Softness under pressure”. |
| Jane | цитата: жирным только ключевые слова, остальное курсив | subtle but unmistakable. · two rock-contact zones. (текст цитаты английский в обоих языках) | то же |
| Greenly | вторая строка названия | «pour Google Slides» уже есть в JSON второй строкой; лаба ставит её курсивом | for Google Slides |
| Greenly | описание обложки | Refondre ou créer une présentation en suivant un process documenté : règles de marque, blocs réutilisables, relecture humaine et limites claires. | Rework or create a presentation by following a documented process: brand rules, reusable blocks, human review and clear limits. |
| Greenly | теги | 5, как в лабе (решение Камилы 13-12) | 5 |
| Greenly | пункт «Graphiques dans Google Docs» | Un modèle réutilisable et un skill qui repère dans un document les chiffres à visualiser, déjà utilisé par une autre équipe. | A reusable template and a skill that spots the figures to visualise in a document, already used by another team. |
| Greenly | вступление «Premiers tests» | J’ai testé en trois étapes pour voir où Claude était utile et où il ne suffisait pas. | I tested in three steps to see where Claude was useful and where it was not enough. |
| Greenly | вступление «Autres initiatives» | J’ai aussi utilisé Claude en dehors de ce workflow, pour automatiser des tâches de design qui se répètent. | I also used Claude outside this workflow, to automate design tasks that keep coming back. |
| Greenly | вступление «Limites et suite» | Voici ce que le workflow ne fait pas encore, et ce que je proposerais ensuite. | Here is what the workflow does not do yet, and what I would suggest next. |
| Motion | вторая строка названия | une sélection d’animations | a selection of animations |
| Motion | описание обложки | Animations narratives, mobiles et web, illustration animée et promos courtes. | Narrative, mobile and web animations, animated illustration and short promos. |

## В. Что лаба делает кодом, а не словарём
1. **Паспорт проекта под главным кадром** (не больше 4 строк). В новом JSON — поле обложки `passport`; список в главе 0 удаляется.
   - Jane (лаба берёт строки из списка главы 0 и пропускает «Rôle» длиннее 40 знаков): Type «Projet personnel, concept de marque» · Année «Novembre 2026, 3 semaines» · Livrables «Logo, palette, sac, campagne, packaging» · Outils «ChatGPT, Nano Banana, Photoshop». EN: Personal project, brand concept · November 2026, 3 weeks · Logo, palette, bag, campaign, packaging · ChatGPT, Nano Banana, Photoshop.
   - Greenly (в JSON паспорта нет, данные из лабы): Type «Projet en entreprise, Greenly» · Année «2026, 2 à 3 semaines» · Rôle «Brand Designer» · Livrables «Workflow Claude, règles, blocs de mise en page, mode d’emploi». EN: In-house project, Greenly · 2026, 2 to 3 weeks · Brand Designer · Claude workflow, written rules, layout blocks, user guide. (Пятая строка «Outils» есть в данных лабы, но не показывается из-за лимита 4.)
   - Motion: Type «Sélection d’animations» · Année «2024–2026» · Rôle «Motion designer, direction créative» · Outils «After Effects, Readymag, Midjourney, Photoshop». EN: Selection of animations · 2024–2026 · Motion designer, creative direction · After Effects, Readymag, Midjourney, Photoshop. Список главы 0 лаба прячет.
   - У обложек Jane и Greenly в JSON есть поле `facts` (Disciplines, Mon rôle). Переносится как в лабе: автосверка видимого текста в 4.1 покажет, видно ли его там.
2. **Выноска из последнего пункта.** Jane, Bilan: пункт «Prochaines étapes» убирается из списка и ставится выноской сразу после него: «**Prochaines étapes :** Prototyper le sac pour vérifier les volumes et le confort des anses, puis développer les deux pièces suivantes de la collection.» EN «**Next steps:** Prototype the bag…». Там же убран пункт «Compétences / Skills», список 2×2.
3. **Подпись кода** (Greenly). У двух блоков кода после подзаголовков («Extrait des règles», «Exemple de prompt de refonte») метка над кодом убирается. У блока в «Blocages» (перед ним список) метка и заметка сливаются в одну подпись под плашкой: «Extrait du script d’export. Le style appliqué pour retrouver le semi-bold.» / «Excerpt of the export script. The style applied to get the semi-bold back.»
4. **Большой текст (lead).** Jane: убран (его роль у цитаты). Greenly: перенесён в конец главы «Blocs»; первая фраза («Une présentation simple de 20 slides : 6 h à la main…») убрана; остаётся «J’ai transformé des années de Google Slides hétérogènes en un workflow Claude documenté : règles de marque, blocs de mise en page réutilisables, relecture humaine, limites claires.» Жирным только «années de Google Slides hétérogènes» и «workflow Claude documenté», остальное курсив. EN: «years of mismatched Google Slides», «documented Claude workflow».
5. **Название обложки** в две строки: имя жирным, вторая строка курсивом. В новом JSON два поля, без кода.
6. **Фото в сетке результатов Greenly** лаба убирает; переносится как в лабе, в отчёте 4.1 будет названо, какое фото.

## Г. Картинки
- Кулон и печать: пропорция 3:4. Кулон 1145×1374 обрезается по 5 % с боков; печать 895×1200 без обрезки.
- «Étude de lumière»: файл `Jane/final images/light study/jane-light-study-4-schemes-3x2.jpg`, **2528×1696** (измерено 13-12), пропорция 1,49 — как в лабе, до ровно 3:2 не обрезать (решение Камилы 13-12). В лабе лежит уменьшенная копия 1920×1288 той же пропорции; в сайт берём исходник 2528×1696, меньшие размеры делает генератор. На 1440 кадр 960×644.
- Фото «Anatomie»: кадрируется в 4:5.

## Д. Типографика (правило сборки, в JSON не пишется)
- Неразрывный пробел после слов 1–2 букв и после les, des, une, aux, par, sur, qui, que, ces, ses, mes, nos, vos, son, est, pas, un, the, and, but, for (в том числе в начале предложения и перед жирным словом).
- Число + единица (6 h, 10 s, 40 %); неразрывный дефис между буквами (rock-contact), всегда. Переносимый дефис у длинных составных проверен 13-12 и отменён Камилой: «rock- / contact», «personnage- / logo» некрасиво, выигрыша нет (`docs/catalog-vs-lab.md`, № 17).
- Апостроф ’ в FR и EN; прямой ' только в промптах и коде (в Motion 34 прямых апострофа).
- Неразрывный пробел перед `: ; ? ! »` и после `«`.
- Последнее слово приклеивается к предыдущему (и в заголовках), если от этого не появляется рваная строка.
- Если склейка даёт рваную строку (< 66 % ширины), цепочка может разорваться — только после слова от 3 букв, никогда после 1–2 букв. Слова от 4 букв (pour, dans, mais, avec) могут висеть.

---

## Журнал шагов
| Дата | Шаг | Коммит | Проверки |
|---|---|---|---|
| 13-12 | 4.0, первая половина: ветка `rebuild/cases` от `main` (dc8f932), план с приложением записан | 84c2235 | `content:check` код 0, `content:build:check` код 0 (изменён только этот документ) |
| 13-12 | 4.0, вторая половина: новый короткий `AGENTS.md` | ed01cd6 | `content:check` код 0, `content:build:check` код 0 (изменён только AGENTS.md) |
| 13-12 | 4.1, содержание: новые JSON Jane, Greenly, Motion в `next/content/cases/` (+ `*.sources.json`, инструменты `next/tools/`, снимки текста лабы `next/lab-text/`) | Jane a6cffbd, Greenly a8500da, Motion e78ce17 | сверка с лабой код 0, расхождений 0 (6 пар FR/EN); схема JSON код 0; `content:check` код 0; `content:build:check` код 0; тест каталога 90 из 90, код 0; 230 хэшей код 0 |
| 13-12 | 4.1, каталог новой базы, имена в `docs/case-components.md`, отчёт `docs/rebuild-step-4.1-report.md` | 7ed570f | те же проверки, что строкой выше |
| 13-12 | 4.1, дополнение: фото Greenly удалено, правило чистоты в `AGENTS.md`, аудит невидимого, замер карточек, предложения (`docs/rebuild-step-4.1-followup.md`) | fdd6663 | сверка с лабой код 0 (расхождений 0), схема JSON код 0, `content:check` код 0, `content:build:check` код 0, 230 хэшей код 0 |
| 13-12 | 4.1, ответы Камилы: паспорт из 4 строк у всех, короткое описание Greenly, удалены `approval`, `unused`, `note`, правила карточек в каталоге; список согласованных отличий от лабы в `docs/rebuild-step-4.1-followup.md` (раздел 5) | 86ef92e | сверка с лабой код 0 (расхождений 0, согласованных отличий 10 строк); схема JSON код 0; `content:check` код 0; `content:build:check` код 0; тест каталога 90 из 90; 230 хэшей код 0 |
| 13-12 | 4.2: `tokens.json` (примитивы и роли из каталога 12-12) → `tokens.css` скриптом; свои шрифты Figtree и Inter (woff2, OFL 1.1); сетка; сводная страница токенов `next/showcase/tokens/`; отчёт `docs/rebuild-step-4.2-report.md` | 4.2а ad241d0, 4.2б 92ba0d5, 4.2в f9f123d, 4.2г d09cb09 | сверка с каталогом код 0 (164 из 164); `build-tokens --check` код 0; `css-check` код 0 (0 ошибок; проверка ловит 13 из 13 подложенных нарушений, код 1); `build-tokens-page --check` код 0; `case-json-check` код 0; сверка с лабой код 0 (0 расхождений); `content:check` код 0; `content:build:check` код 0; сетка в браузере совпала с каталогом на 1920, 1440, 1366, 1180, 1080, 744, 600, 499, 390 |
| 13-12 | 4.2, ответы Камилы: 11 неиспользуемых токенов удалены (`next/tools/catalog-deviations.json`), проверка `token-usage-check.mjs`; 96 и 4 оставлены (лаба их использует), расхождение 96 в `docs/catalog-vs-lab.md`; стрелка «→» в своих шрифтах (`subset-fonts.py`, проверка `font-glyphs.mjs`) | 673537e, 5071856 | сверка с каталогом код 0 (153 равны + 11 согласованных удалений); `css-check` код 0; `token-usage-check` код 0 (ждут блока 118 ролей, 40 примитивов); `font-glyphs --check` код 0 (0 недостающих); `build-tokens --check` и `build-tokens-page --check` код 0; `case-json-check` код 0; сверка с лабой код 0; `content:check` код 0; `content:build:check` код 0; стрелка шрифтом проверена в Chromium и WebKit (iPhone) |
| 13-12 | 4.2 **принят Камилой**. Расхождение «каталог против лабы» № 1 решено: 96 нужен (верна лаба), токен остаётся; роли для 96 и 4 предложить на 4.3 до записи (`docs/catalog-vs-lab.md`) | d4dc393 | `build-tokens --check` код 0, `build-tokens-page --check` код 0, `css-check` код 0, `token-usage-check` код 0, `font-glyphs --check` код 0, сверка с каталогом код 0 (153 + 11 согласованных), `case-json-check` код 0, сверка с лабой код 0, `content:check` код 0, `content:build:check` код 0 |
| 13-12 | 4.3а: замеры лабы и предложения без кода (`docs/rebuild-step-4.3a-proposals.md`, 26 снимков с обведёнными местами): роли для 96 и 4, `follows` (8 из 8 мест в лабе стоят как пары без него; рекомендация убрать), список «ждёт блока» с токенами движения «ждёт 4.7»; **ждёт решений Камилы, код не начат** | dfe841b | `content:check` код 0, `content:build:check` код 0, `token-usage-check` код 0, `case-json-check` код 0 (изменены только документы) |
| 13-12 | 4.3а, решения Камилы: примитив 72 и роль `nav-space`, роли `gap-inner` / `gap-inner-x`, примитив 96 удалён, над «Continuer» шаг главы, карточки на телефоне 48, `follows` убран из JSON (база по типам, 12 правил), правило записи отличий (`AGENTS.md`, `docs/catalog-vs-lab.md`, `usage` в `tokens.json`); ждёт «да» на 4.3б | токены db85da0, `follows` f2a6b05, документы 19ed824 | сверка с каталогом код 0 (152 равны, 12 согласованных удалений, 4 согласованных добавления); `build-tokens --check` 0; `build-tokens-page --check` 0; `css-check` 0; `token-usage-check` 0; `font-glyphs --check` 0; `case-json-check` 0; сверка текста с лабой 0; `content:check` 0; `content:build:check` 0; правила пар по типам против лабы: 424 пары, 0 расхождений; проверки краснеют, где должны: токен не в `added` и устаревшая запись → код 1, вернувшийся `follows` → код 1, без правила 8 → 4 расхождения |
| 13-12 | 4.3б: решения Камилы 10–13 (balance как в лабе, один вид неразрывного пробела, пробелы убраны из данных, список рваных строк); новый генератор `next/scripts/`, типографика приложения Д, расстояния по таблице пар, 7 текстовых блоков, Jane FR/EN в `next/out/`; отчёт `docs/rebuild-step-4.3b-report.md`; расхождения 14–16 ждут решения | 4.3б-1 c3c2cff, 4.3б-2 5d556b4, документы 0cb153e | `next:build:check` 0; `lab-compare` 1 (текст 0 расхождений на 7 ширинах × FR/EN, расстояния 0, размеры 0, кроме цитаты на ≥1080: 8 строк, № 15); `ragged-check` 15 строк (список Камиле); `case-json-check` 0; `lab-text-check` 0; `css-check` 0; `token-usage-check` 0 (ждут 65); сверка с каталогом 0; `build-tokens --check` 0; `build-tokens-page --check` 0; `font-glyphs --check` 0; `content:check` 0; `content:build:check` 0; 5 проверок краснеют, где должны |
| 13-12 | 4.3б, доводка по решениям Камилы: короткий список без линий ниже 1080 (№ 14, ошибка лабы); дефис неразрывный только у части 1–3 буквы (№ 17; цитату не чинит: причина № 15 — пробелы лабы на 0,5 px уже, строке 2 не хватает 0,25 px); «самый крупный» 48 на 630–1079, примитив 40 удалён (№ 18); сверка с лабой сравнивает размер шрифта и линию над пунктом, записанные отличия в `next/tools/lab-layout-deviations.json`; отчёт `docs/rebuild-step-4.3b-polish.md` (таблица ролей, варианты 1080–1366, кандидаты правил рваных строк); № 15, 16 и правило рваных строк ждут Камилу | база и проверки b6a5831, отчёт 023584c | `next:build:check` 0; `case-json-check` 0; `lab-text-check` 0; `css-check` 0; `token-usage-check` 0; сверка с каталогом 0 (151 равны, 1 одобренное изменение); `build-tokens --check` 0; `build-tokens-page --check` 0; `font-glyphs --check` 0; `content:check` 0; `content:build:check` 0; `lab-compare` 1 (текст 0; записано 14; 12 красных — цитата на ≥1080, № 15 и 16, ждут решения); `ragged-check` 5 строк; 3 проверки краснеют, где должны |
| 13-12 | 4.3б, решения Камилы (вторая часть): дефис снова всегда неразрывный (проба № 17 отменена); цитата на ≥1080 4 строки — принятое отличие № 15; на 1080–1366 с касанием все крупные роли 48 (точка `touch-wide`, `pointer: coarse`, статический CSS; № 16; строка 19 отчёта 4.2 поправлена); склейка последнего слова — правило А (№ 19, таблица сравнения); высота строки «Continuer» 1.2 (№ 20, снимок на 4.3е); сверка с лабой проверяет 1180 и 1366 с касанием и с мышью и зелёная | база и проверки 9eba4b0, отчёт 6ccd41e | `next:build:check` 0; `case-json-check` 0; `lab-text-check` 0; `css-check` 0; `token-usage-check` 0; сверка с каталогом 0 (151 равны, 1 изменение, 5 добавлений); `build-tokens --check` 0; `build-tokens-page --check` 0; `font-glyphs --check` 0; `content:check` 0; `content:build:check` 0; `lab-compare` **0** (красных 0, записано 22: № 14 — 10, № 15 — 8, № 18 — 4; касание 1180 и 1366 совпадает с лабой); `ragged-check` 9 строк (список); без правила касания сверка краснеет (код 1) |
| 14-12 | 4.3в: фото, логотипы и палитра на Jane FR/EN — 6 блоков (одно фото, пара, ряд из трёх, серия, логотипы, палитра), правила кадров по экранам в одном месте (`next/scripts/media.mjs`, `next/base/layout/media.json`), нарезка WebP из исходников (`next/scripts/images.mjs`, 50 кадров, 132 файла, 7,4 МБ), у каждой картинки ширина и высота, ленивая загрузка; решения: кулон и печать 3:4, световые схемы целиком 1,49, фото ↔ фото 24, подпись 8; `size` удалён; alt FR/EN проверяются; отличия 21–28 в `docs/catalog-vs-lab.md`, № 21 (фото на горизонтальном iPad) и № 22 (кулон на телефоне) ждут Камилу; список неиспользуемых полей кадров ждёт Камилу; видео — в 4.3г; отчёт `docs/rebuild-step-4.3v-report.md` | база, данные, нарезка ef0f595, отчёт 8a72992 | `next:build:check` 0; `images.mjs --check` 0 (нарезка дважды побайтно одинакова, 133 файла); `lab-compare` **0** (9 ширин × FR/EN, 102 элемента и 98 расстояний; записано 48: № 14 — 10, № 15 — 8, № 18 — 4, № 21 — 24, № 22 — 2); `ragged-check` 9 строк (те же); `case-json-check` 0; `lab-text-check` 0; `css-check` 0; `token-usage-check` 0 (ждут 52); сверка с каталогом 0 (151 равны, 12 добавлений); `build-tokens --check` 0; `build-tokens-page --check` 0; `font-glyphs --check` 0; `content:check` 0; `content:build:check` 0; замер: CLS ≤ 0,0131, при открытии 4 файла; проверки краснеют, где должны (alt, подписи, `size`, лишний и пропавший файл → код 1) |
| 14-12 | 4.3в, решения Камилы: № 22 кулон 3:4 — решение Камилы; № 21 широкое фото на горизонтальном iPad как на компьютере (594, срез) — принятое отличие от лабы, правило касания только для шрифта; из `jane.sources.json` удалены 20 полей кадров, которые не читает ни одно правило (9 кадров из отчёта и `ratio` второго кадра 5 пар), `next/out` и `next/content/media` побайтно те же (273 файла); новое правило `case-json-check`: у кадра нет нечитаемых полей; каталог базы исправлен по лабе для № 23–28 (`next/base/catalog.md`, `usage` токенов); отчёт `docs/rebuild-step-4.3v-decisions.md`; файл «каталог блоков и токены 12-12.md» на Маке не тронут (ждёт Камилу) | база dd4e611, документы d482c0e | хэши до/после 0 отличий; `next:build:check` 0; `images.mjs --check` 0; `case-json-check` 0 (с подложенными полями 1, 2 проблемы); `lab-compare` **0** (записано 48: № 14 — 10, № 15 — 8, № 18 — 4, № 21 — 24, № 22 — 2); `ragged-check` 9; `lab-text-check` 0; `css-check` 0; `token-usage-check` 0; сверка с каталогом 0; `build-tokens --check` 0; `build-tokens-page --check` 0; `font-glyphs --check` 0; `content:check` 0; `content:build:check` 0 |
| 14-12 | 4.3г, первая часть: обложка Jane FR/EN (`hero-reveal`: теги в одну строку, название в две строки, описание, видеопетля поверх постера — один файл по ширине 500, только на экране, при «уменьшить движение» фото; паспорт 4 строки); роли обложки (№ 29); отличия № 16 (обложка 48 на касании), 30–33 в `lab-layout-deviations.json`; **анатомия и эпизоды ИИ не начаты**: в лабе колонки анатомии 6/6 → 7/5 → 8/4 меняются по высоте окна, в задании — по ширине, ждёт решения Камилы; № 32 и «Rôle» ждут Камилу; отчёт `docs/rebuild-step-4.3g-report.md` | база и данные c1893d8, блок 888c588, отчёт 1b972a0 | `next:build:check` 0; `images.mjs --check` 0 (54 кадра, 141 файл); `case-json-check` 0; `lab-compare` **0** (18 проверок × 117 элементов, 0 красных, записано 218); `ragged-check` 9 (новых нет); `lab-text-check` 0; `css-check` 0; `token-usage-check` 0 (ждут 52 → 28); сверка с каталогом 0 (17 добавлений); `build-tokens --check` 0; `build-tokens-page --check` 0; `font-glyphs --check` 0; `content:check` 0; `content:build:check` 0; видео и CLS 7 из 7, CLS 0; проверки краснеют, где должны (паспорт 3 строки, лишнее видео и поле кадра, описание > 130, сверка без № 31 → код 1) |
| 14-12 | 4.3г, вторая часть (решения Камилы 14-12): анатомия промпта (колонки 6/6 → 7/5 → 8/4 → 9/3 **по высоте окна**, правило каталога; статический CSS, точки `anatomy-5/4/3`; таблица, плашка, окно «Prompt complet») и 4 эпизода ИИ (вкладки, «до / после», ниже 500 шторка, окно «Prompt» с промптом и референсами) на Jane FR/EN; общая часть `next/base/parts/drawer`; № 32 принято (причина найдена частично); отличия № 34–38; «Rôle» не тронут; отчёт `docs/rebuild-step-4.3g-report.md`, раздел «Вторая часть» | база и данные 2bbc5be, блоки bc3d670 (скрипт эпизодов сломан), исправление, снимки и отчёт 501a31a | `lab-compare` **0** (18 × 151 элемент, 120 расстояний, записано 425); колонки по высоте против лабы 12 из 12; окно, вкладки, шторка, ошибки, CLS 21 из 21 (CLS 0); видео обложки 7 из 7; `next:build:check` 0; `images.mjs --check` 0 (74 кадра, 182 файла); `case-json-check` 0; `lab-text-check` 0; `css-check` 0; `token-usage-check` 0 (ждут 28 → 6); сверка с каталогом 0 (38 добавлений); `build-tokens --check` 0; `build-tokens-page --check` 0; `font-glyphs --check` 0; `content:check` 0; `content:build:check` 0; `ragged-check` 11 (новая: значение «Format 4:5…» на 744/600, как в лабе); проверки краснеют, где должны (поле кадра, поле вида, эпизод без «after», сломанный скрипт → код 1) |
| 14-12 | 4.3д (решения Камилы 14-12): доводки 4.3г — одна роль линии `line-width` 1 px (выноска, шторка, вкладки; № 40), рамки у референсов нет и правило обводки только у белых картинок (№ 38), текст эпизода выше кадров везде (№ 37), № 34/39 разведены, № 35 по каталогу; навбар-пилюля и док «6» одним общим компонентом `next/base/chrome/` (тексты `next/content/site.json`, Sommaire с 01, Esc, 240 мс), отличия № 41–50; ждут Камилы № 43, 44, 45, 47, 50. Проверки: chrome-check 73/73, lab-compare 18 × 151 0 красных, css-check 0, token-usage 0, tokens-catalog 151 равны / 62 добавления, next:build:check, case-json, lab-text, font-glyphs, images, content:check, content:build:check — все коды 0; ragged 11 (без новых). Отчёт `docs/rebuild-step-4.3d-report.md` | b6465fb |
| 14-12 | 4.3е (решения Камилы 14-12): № 43, 44, 45, 47 приняты; кольцо фокуса — своя роль базы (`focus-width` 2, `focus-offset` 2, `focus-ring`; только `:focus-visible`, одно правило в `page.css`, у шторки вокруг ручки; № 50); карточки «Continuer à explorer» — блок базы `next-cards` из `next` кейса (название, описание, до 3 тегов и картинка с обложки цели; `next/content/projects.json` для Tour de parole; 3 × 4 колонки от 1080, 6 + 6 ниже с третьей скрытой, одна ниже 500; название роль `card` 24/1.2, описание body 14/21; заголовок роль display 1.2, 48 на касании 1080–1366; внизу 80); док прячется у «Continuer» (№ 49); в `next` Greenly и Motion `trouve-ta-jane` → `jane`; отличия № 3, 6, 16, 18, 20, 51, 52 в `lab-layout-deviations.json`, записи № 51–56. Проверки: lab-compare 18 прогонов 0 красных (594 записанных), chrome-check 89/89, css-check 0, token-usage 0, tokens-catalog 151 равны / 67 добавлений, next:build:check 199 файлов, case-json (и projects.json), lab-text, font-glyphs, images 77 кадров, content:check, content:build:check — все коды 0; ragged 11 (без новых). Ждут Камилу: № 55 (видео на карточке), № 54 (картинки до 4.5/4.6). Отчёт `docs/rebuild-step-4.3e-report.md` | 0077e78 |
| 14-12 | 4.3ж: решения Камилы по 4.3е записаны (видео карточек → 4.7, решение 16; страница без файлов старого сайта, решение 17; 4.9в начинается с `old-site-check`). Независимость: петля обложки Jane кодируется из исходников (`media.json` «video»; MP4 байт в байт как на сайте), картинки карточек из исходников обложек Greenly и Motion и `next/content/projects.sources.json` (Tour de parole: оригинала нет, файл сайта 1000×749 скопирован в «Cases and Jane/Tour de parole/»); плейсхолдеров нет. Новые проверки: `old-site-check` (0), `keyboard-check` (**1**: навбар в разметке после `<main>`, № 59 ждёт Камилу). Остальные коды 0: lab-compare 18 прогонов 0 красных, chrome-check 89/89, next:build:check 199 файлов, css-check, token-usage (3 ждут блока, все Greenly 4.5), tokens-catalog 151/151, build-tokens и страница --check, case-json, lab-text, font-glyphs, images 77 кадров, ragged 11, content:check, content:build:check. Снимки всей страницы (FR 1440, 1180 касание, 744, 390; EN 744). Ждут Камилу: № 29, 33, 46, 48, 57, 59, 60. Отчёт `docs/rebuild-step-4.3zh-report.md` | de7b173 |
| 14-12 | 4.4 и решения Камилы по 4.3ж: навбар первым в разметке, навбар и док над страницей слоем базы `media-layer` 520 (№ 59); язычок дока — остановка Tab сразу после навбара, док показывается по фокусу, для мыши без изменений (№ 60); «Continuer à explorer.» — пара роли display, ключевые слова в `site.json` (№ 57), склейка короткого слова в конце ключевых слов; № 29, 46, 48 приняты; полоска дока измерена (есть, 1 px, серая часть почти не видна на белом). Замер раздела 4 без движения (лабораторные цифры на Маке): компьютер LCP 0,62–0,64 с, телефон LCP **8,25 с** (цель 2,5; постер обложки ждёт видео 913 КБ; без видео 3,6 с), CLS 0, INP 56–80 мс, 13 запросов (старая 46), 1,45 МБ на телефоне; 5 предложений ждут Камилу (`docs/rebuild-step-4.4-report.md`) | 035ee4c, отчёт eaae3c5 | `keyboard-check` код 0 (30/30), `inp-check` код 0, `lab-compare jane` код 0 (0 отличий, 594 записанных), `chrome-check` код 0 (89/89), `old-site-check` код 0, `next:build:check` код 0, `css-check` код 0, `token-usage-check` код 0, `tokens-catalog-check` код 0 (151/151, 68 добавлений), `build-tokens --check` код 0, `build-tokens-page --check` код 0, `case-json-check` код 0, `lab-text-check` код 0, `font-glyphs --check` код 0, `images.mjs --check` код 0, `ragged-check` код 0 (11, приняты), `content:check` код 0, `content:build:check` код 0 |
| 14-12 | 4.4б (решения Камилы 14-12 по отчёту 4.4): первый экран первым — одно правило базы (`next/base/load/behavior.js`, сборка; токен `media-defer-ahead`, № 61); вертикальная петля обложки VP9 crf 36 по правилу `video.tall` (913 → 661 КБ, № 64); навбар не прячется при фокусе клавиатуры — причина красного `keyboard-check` (№ 63), срок проверки 120 с; полоска дока — индикатор 2 px, токен `line.indicator`, его же берёт кольцо фокуса (№ 62); LCP телефона 8,25 → 3,08 с (со сжатием 2,2–2,3 с); отчёт `docs/rebuild-step-4.4b-report.md` | c76f59a, 96484a8 | все проверки базы код 0 (keyboard 32/0, lab-compare 0 отличий, chrome 89/0, build:check, css, token-usage, tokens-catalog 151/151, build-tokens, tokens-page, case-json, lab-text, font-glyphs, images, ragged 11, content:check, content:build:check), speed-check 0, inp-check 0 (64–88 мс) |
| 14-12 | 4.5 (Greenly FR/EN на новой базе; решения Камилы по 4.4б): полоска дока 3 px (`line.indicator`), кольцо фокуса 2 px отдельным `focus.width` (№ 65); новые блоки `lead`, `numbered-rows`, `title-table`, `two-columns`, `track`, `stat-bars`, `stat-grid`, `code-box`, шторка — общая часть `parts/compare` (эпизод Jane и `image-pair` `slider`); серия с подписями, процесс > 3 = summary; токены полос, плашек и трека; удалены жирный/курсив текста (№ 71) и ошибочный `line-group`; записи № 65–78; фото Greenly 31 кадр, 76 файлов, 7,0 МБ. Отчёт `docs/rebuild-step-4.5-report.md`, снимки `docs/rebuild-step-4.5/` | `d7bbc6e`, `052171a`, `74a2dea` | все быстрые проверки код 0: lab-compare greenly 0 отличий (731 записанных), jane 0 (594), lab-text 0, css, token-usage 269/269, tokens-catalog 151/151, build-tokens, tokens-page, case-json, images, build:check, old-site, font-glyphs, chrome 89/0, keyboard 32/0, content:check, content:build:check; ragged 30 (список); красные там, где должны (поле вида, неизвестный вариант, число в CSS, токен без записи) |
| 15-12 | 4.6 (Motion FR/EN на новой базе; решения Камилы по 4.5 и 4.6): блок `video` (`link`, `inline`, `loop`; пара вертикальных на одной высоте; петли грузятся только у окна после постера, при «уменьшить движение» — нет; вертикальные — по нажатию); тон картинки и светлый край меряет `images.mjs` (№ 69: кнопка, линия, плашки шторки по яркости; вариант Б плашек — один токен `media.plate-soft`; № 78: рамка 1 px, Greenly 7 как в лабе); «Avant/Après» из данных удалены; 7 подписей постеров FR/EN без «Image» (решение 15-12); текст → вертикальное видео 32 везде (`gap-stack`; `gap-clip-media` и `space-5` удалены, № 82); видео crf 29, по весу как старые (№ 87); глава обложки без номера; записи № 79–87; медиа Motion 19 кадров, 43 файла, 7,5 МБ. Добавлены шаги 4.6б и 4.6в. Отчёт `docs/rebuild-step-4.6-report.md`, снимки `docs/rebuild-step-4.6/` | `fcbab09`, `335ee92`, `27b3f66` | все быстрые проверки код 0: lab-compare jane greenly motion 0 отличий (1 662 записанных), lab-text 0, case-json 0, css, token-usage 283/283, tokens-catalog 151/151, build-tokens, tokens-page, images (Motion 7,5 МБ), next:build:check 330 файлов, old-site, font-glyphs, chrome 89/0, keyboard 32/0, content:check, content:build:check; ragged motion 1; красные там, где должны (подпись «Avant», петля без файла, поле `tone`, число в CSS, токен без записи, ссылка на старый сайт, нет видеофайла); Lighthouse телефон 81 / компьютер 100, 0,72 МБ и 10 запросов (старая 1,09 МБ, 41) |
| 15-12 | 4.6б (расстояния; решения Камилы по 4.6): одна таблица всех 48 ролей расстояний и полей базы (значение на 390/500/630/744/1080+, блоки, места на трёх кейсах; `next/tools/spacing-inventory.mjs`); 9 предложений объединить по шкале со снимками «до / после» на одной странице `docs/rebuild-step-4.6b/compare.html` (`next/tools/spacing-compare.mjs`, 53 места, 12 ролей меньше) и 2 объединения без сдвига (6 ролей меньше), **пиксели базы не менялись**, ждёт Камилу; alt обложки Motion FR/EN и 3 alt Jane FR без «Image/Photo»; `case-json-check` проверяет все картинки всех блоков (73) и alt собранных страниц (286) — раньше пропускал обложку, анатомию и эпизоды ИИ; `lab-compare` больше не зависает (предел 15 с на картинку); решения 15-12 записаны (№ 79, 84, 86, новые № 88, 89). Отчёт `docs/rebuild-step-4.6b-report.md` | `74f174b`, `6ef79cc` | все быстрые проверки код 0: case-json 0 (на старых данных 13, код 1), lab-compare jane greenly motion 0 отличий (54 прогона, 1 680 записанных), lab-text 0, css, token-usage, tokens-catalog 151/151, build-tokens, tokens-page, next:build:check 330 файлов, old-site, font-glyphs, chrome 89/0, keyboard 32/0, content:check, content:build:check; spacing-inventory 0, spacing-compare 0 |
| 15-12 | 4.6б, применение (решения Камилы 15-12): П1–П9 и Н1–Н2 в базе, **48 → 30 ролей** расстояний (19 удалены, `inset-control` новая, `inset-panel` 16 / 24); анатомия столбиком текст → фото 32; `pairs.json` без правила 8, правило 9 даёт гаттер; три кейса пересобраны; записи № 90–101 в `docs/catalog-vs-lab.md`, № 91–98 в `lab-layout-deviations.json`; alt референса руки Jane без безымянного пальца (FR), EN выровнен; `case-json-check` проверяет запрещённые слова в `next/content` (раньше только старый `content/`; «vine» в Jane); пункт 3б — `next/tools/spacing-groups.mjs`, 3 места ждут Камилу (`docs/rebuild-step-4.6b-apply/findings.html`). Облачная сессия. Отчёт `docs/rebuild-step-4.6b-apply-report.md` | `fa7068a`, `ddf9bef` | lab-compare jane greenly motion код 0 (54 прогона, 0 отличий, 2 080 записанных), lab-text 0, case-json 0 (красная на «the vine» / «alternance», код 1), css, token-usage, build-tokens, tokens-page, next:build:check 330 файлов, old-site, font-glyphs, chrome 89/0, keyboard 32/0, ragged 42 = 42, spacing-inventory 0, spacing-groups 0, speed-check 0 (Jane телефон 92, облако), inp-check 0 (80 / 24 мс, облако), content:check, content:build:check — все код 0; **tokens-catalog-check не проверен** (файл каталога только на Маке) |
| 15-12 | 4.6в, переносы и неразрывные пробелы (только предложения, база не менялась) и часть А на Маке: 22 рваные строки на 390 / 744 / 1440 с причиной (16 — склеенный конец абзаца), 3 абзаца длиннее лабы (Tour de parole 390 FR — обычный пробел вместо узкого перед « : »); наборы A, B, C и найденные D, L с числами и 11 картинками до / после (`next/tools/glue-sets.mjs`, `glue-sets-pictures.mjs`, отчёт `docs/rebuild-step-4.6v-report.md`); решения Камилы 15-12 по 3б: № 102 (ячейка пары видео ниже 500 — блок с подзаголовком, внешнее), № 103 (32 / 24 / 16 и высота строки 1,1 оставлены, сравнение 32 / 24 картинкой), № 104 (два отношения метка → название); **ждёт решения Камилы: набор склейки и узкий пробел** | 7b11045, 9466030 | Мак: `tokens-catalog-check` код 0 (148 из 148), `lab-compare` код 0 (54 прогона, 0 отличий, 2 128 записанных), `lab-text-check` 0, `keyboard-check` 0 (32/0), `chrome-check` 0 (89/0), `case-json-check` 0, `css-check` 0, `token-usage-check` 0, `build-tokens --check` 0, `build-tokens-page --check` 0, `font-glyphs` 0, `old-site-check` 0, `next:build:check` 0, `content:check` 0, `content:build:check` 0, `spacing-inventory` 0, `spacing-groups` 0 (не проходит 3 из 40, было 9; все — № 103), `ragged-check` 0 (42), `glue-sets` 0 |
| 16-12 | 4.6в, применение (решения Камилы 16-12 по 3б и 4.6в): набор A остаётся; узкий пробел U+202F не вводится, Tour de parole 390 FR 3 строки — принятое отличие (№ 105); обложка «название → описание» 24 на ≥630, 16 ниже (№ 103, высота строки 1,1 та же), в `spacing-groups` своё отношение, не проходит 0; дефис у слов длиннее 10 знаков переносится (№ 106), последнее слово — вариант F (№ 107), цепочка коротких слов до трёх (№ 108); правило переносов в три уровня в каталоге (№ 110), «переносы: принято Камилой 16-12, дальше не оптимизируем». Было → стало: дыр 22 → 8, висящих из 1–2 букв 0 → 4 (показано, не откатывалось), одно слово в конце 2 → 2. Правило сроков в `AGENTS.md`, `next/tools/run-checks.mjs`: 19 проверок, все код 0, 328 с. Отчёт `docs/rebuild-step-4.6v-apply-report.md` | cdc53c3, d2ee5be | Мак, один прогон `node next/tools/run-checks.mjs` (срок 15 мин): 19 из 19 код 0, 328 с — `tokens-catalog-check` 0 (147 из 147, изменений 2), `lab-compare` 0 (0 отличий, 2 152 записанных), `lab-text-check` 0, `keyboard-check` 0 (32/0), `chrome-check` 0 (89/0), `case-json-check` 0, `css-check` 0, `token-usage-check` 0, `build-tokens --check` 0, `build-tokens-page --check` 0, `font-glyphs` 0, `old-site-check` 0, `next:build:check` 0, `content:check` 0, `content:build:check` 0, `spacing-inventory` 0, `spacing-groups` 0 (не проходит 0 из 45), `ragged-check` 0 (10), `glue-sets now` 0 |
| 19-12 | 4.6г, переносы по решению Камилы 19-12 (№ 111): в `typography.mjs` только то, что нельзя разрывать (пробел перед `: ; ? ! »` и после `«`, число + единица, апостроф внутри слова, неразрывный дефис коротких слов, терминов и имён; перенос после дефиса у слов длиннее 10 знаков как был); склейка коротких слов, цепочка и последнее слово (F) убраны; дыра — строка короче соседней на 15 % ширины (`ragged-check`, `glue-sets`: наборы before, now, minF). Было → стало (3 кейса, FR/EN, 390 / 744 / 1440): дыр 86 → 35, одно слово в конце 2 → **100** (91 текст), разрывов по дефису 8 → 5; «минимум + F» только цифрами: дыр 50, одно слово 1. 34 блока на строку короче лабы и 2 сдвига записаны № 111 в `lab-layout-deviations.json`, № 76 закрыт. 11 правок текста проверены на трёх ширинах, не внесены. Отчёт `docs/rebuild-step-4.6g-report.md`; **ждёт решения Камилы: цена 100 строк из одного слова (текст или F) и 11 правок** | 6f7e669, cbde10a | Мак, `node next/tools/run-checks.mjs` (срок 15 мин): 18 из 19 код 0, 327 с; `lab-compare` код 1 (35 отличий, следствие № 111) → после записи № 111 повтор `run-checks --only lab-compare` код 0 (322 с, 2 186 записанных, 0 новых); `ragged-check` 0 (47 дыр на 7 ширинах), `glue-sets now` 0, `next:build:check` 0 (330 файлов), `tokens-catalog-check` 0 (147 из 147), `lab-text-check` 0, `keyboard-check` 0, `chrome-check` 0, `spacing-groups` 0 |
| 19-12 | 4.6г, решение Камилы (№ 112): склейка последнего слова F не возвращается, остаётся «минимум» (№ 111); строки из одного слова в конце абзаца приняты как есть; из 11 правок текста не применена ни одна, тексты кейсов не менялись. Повторный замер после решения: дыр 35 (390 / 744 / 1440: 20 / 9 / 6), строк из одного слова 100 (30 / 28 / 42). Каталог базы, `docs/catalog-vs-lab.md` (№ 111 решено, № 112), отчёт `docs/rebuild-step-4.6g-report.md` обновлены | c7d7722 | Мак: `glue-sets.mjs --sets now --timeout 300` код 0 (36 страниц); `run-checks --only` 12 быстрых проверок: 12 из 12 код 0, 1 с (браузерные проверки не перезапускались: страницы не менялись после прогона 4.6г) |
| 19-12 | 4.7, движение (вариант D, как в лабе a74be87): одно правило базы `next/base/motion/` для Jane, Greenly, Motion — маска, отъезд, по очереди, заполнение, выскакивание, крупный текст за скроллом в обе стороны, качание первой шторки, наведение (карточки, фото, круг play), проявление эпизода ИИ; появление один раз, первый экран не прячется, CLS прокрутки 0; при «уменьшить движение», печати и без скрипта всё видно сразу. 47 токенов движения (`--motion-*`), таймеры навбара тоже токены. Где двигается — по типу блока и словом `accent` в данных (8 мест). Видео карточек «Continuer» — петля обложки кейса (решено Камилой 16-12, № 55, решение 18), у Tour de parole картинка. Новая проверка `motion-check`, 4 видео экрана `docs/rebuild-step-4.7/`, отличия № 113–118. Отчёт `docs/rebuild-step-4.7-report.md`; **ждёт Камилу:** `accent` у списков (№ 114), кривые и шаги (№ 118), сдвиг шрифта при загрузке (№ 117, в 4.8). Вес и LCP не мерялись (4.8) | 4743d00, d4d4475 | облако, `run-checks.mjs`: 18 проверок код 0 (14 в первом прогоне; 5 браузерных упали за 0 с без Playwright в `node_modules` — ошибка среды, после исправления повтор 5 из 5 код 0: `lab-compare` 0 (320 с, 2 138 записанных, 0 новых), `spacing-inventory` 0, `spacing-groups` 0, `ragged-check` 0 (47), `glue-sets now` 0); `motion-check` 0 (30 страниц, 79 с); `next:build:check` 0 (330 файлов), `css-check` 0, `token-usage-check` 0, `case-json-check` 0, `keyboard-check` 0, `chrome-check` 0, `lab-text-check` 0; `tokens-catalog-check` не запускалась: нет файла на Маке |
| 19-12 | 4.7б, баг движения в Safari (№ 119): при первом открытии Safari иногда запускал `script.js` раньше `style.css`, скрипт движения читал линию 75 % пустой (`NaN`) — элементы (Greenly: «Refondre / Créer», ряд скриншотов) появлялись только уехав выше экрана; плюс верх сравнивался у сдвинутой на время ожидания рамки. Исправлено в базе: `window.kcStyled` (`load`), движение стартует после стилей и меряет верх без сдвига, навбар читает длительности в момент использования. Доказано в настоящем Safari 18.4 (стили на 1 с позже: старый скрипт 3 из 3 с дырами, новый 0 из 3). Новая проверка `motion-latency` в `run-checks.mjs`; видео ДО/ПОСЛЕ `docs/rebuild-step-4.7b/`; отчёт `docs/rebuild-step-4.7b-report.md`. `motion-check` теперь запускает установленный Chrome (встроенного Chromium Playwright больше нет в кэше) | ae42f4a, 161bbcc | Мак: `motion-latency` 0 (8 прогонов, 0 опозданий, самое долгое 1,45 с; на скрипте 6c35dcb код 1, 86 опозданий), `motion-check` 0 (30 страниц, 93 с; первый запуск код 1 за 0,2 с — нет браузера, ошибка среды), `keyboard-check` 0, `chrome-check` 0 (89/89; 1 раз 88/89 под нагрузкой, потом 3 из 3 89/89), `next:build:check` 0 (330 файлов), `css-check` 0 |
| 20-12 | 4.8, повторный замер с движением (Jane, Greenly, Motion; лабораторные цифры на Маке, Lighthouse 13.5, 117 прогонов пакетами по 9, медиана 3): компьютер LCP 0,56–0,66 с, CLS 0, оценка 100; телефон FR 2,70–3,08 с, EN 3,08 / 7,50 / 5,03 с — **красный**; до движения (сборка 315b8fb) те же цифры, движение добавило ~0,3 с к FCP (CSS +12 КБ, скрипт +13 КБ без сжатия) и 0–0,15 с к LCP; прыжки 5–7,5 с — петля обложки становится «самым крупным» (площадь постера на 0,4 px меньше), а тестовый сервер отдаёт `.webm` как `application/octet-stream` (GitHub Pages — `video/webm`) и без сжатия; **как GitHub Pages — 2,18–2,33 с на 3 кейсах FR/EN, в цели** (диагностика, страницы не менялись); старые страницы 3,76–5,21 с, 40–46 запросов. INP 24–88 мс (вкладки, шторка, Prompt, док, навбар, play Motion). «Уменьшить движение» — всё видно сразу. № 117 исправлен в базе (№ 120): запасной шрифт Figtree той же ширины (Arial + size-adjust, `fontFallbacks`), сдвиг при загрузке Motion FR 390 0,026 → 0, первый экран с запасным = свой в 71 из 72 (было 67). Вес и загрузку не чинила: варианты А–Г ждут Камилу (рекомендация А — тестовый сервер как GitHub Pages). Отчёт `docs/rebuild-step-4.8-report.md` | 6adbd32, отчёт 89d6cdf | `run-checks.mjs` 514 с: 18 из 22 код 0; красные разобраны: `token-usage-check` 1 (ошибка проверки с 4.7б, не видела `ms('--x')`; после исправления 0, 312/312), `lab-compare` предел 480 с в параллели (отдельно 0, 394 с, 2 186 записанных, новых 0), `keyboard-check` 1 и `chrome-check` 1 — мигание навбара в параллели, было и до 4.8 (HEAD: keyboard красный 3 из 4 в параллели), отдельно 0 (3/3 и 4/4); `motion-check` 0 (30 страниц; без правки шрифта 1), `font-fallback-widths --check` 0 (новая), `tokens-catalog-check` 0 (146/146, без записи 1), `motion-latency` 0, `next:build:check` 0 (330 файлов), `inp-check` 0, `speed-check` 13 пакетов код 0 |
| 20-12 | 4.8б (решения Камилы 20-12 по 4.8, № 121): замеры скорости на сервере как GitHub Pages — `tests/runtime/pages-server.mjs` (`npm run test:serve:pages`): `.webm` = `video/webm`, gzip html/css/js/json/svg, `max-age=600`, `expires`, `etag`, 304, Range 206, 301, 404 — заголовки сняты с kamilacomme.github.io 20-12, сверка 13 файлов (отличается только размер gzip, 0,1–7 %); `server.mjs` не менялся (его хэш в замороженных эталонах старого сайта, `verify-lab`), `speed-check` не мерит на сервере не как Pages; **LCP телефона 2,11–2,33 с, 3 кейса FR и EN — в цели** (4.8: 2,70–7,50 с; контроль на старом сервере в облаке повторил 4.8), варианты Б–Г не нужны; `keyboard-check` и `chrome-check` ждут состояния навбара и дока вместо пауз (на 390 фокус был на скрытой ссылке); `run-checks`: тяжёлые проверки по одной, `lab-compare` 591 с, весь прогон 20 мин (24 с `--with-speed`); № 120 не меняется. Отчёт `docs/rebuild-step-4.8b-report.md`; копия в «Cases and Jane» не сделана (облако, Мак не отдаёт папки) | afbd829, отчёт b36d2eb | облако: `speed-check` 4 вызова код 0 (36 прогонов); старые проверки (ff1515d) с задержкой прокрутки 300 мс — `keyboard-check` 1 × 5, `chrome-check` 1 × 5; новые — 0 × 10 каждая (5 с задержкой, 5 без; 34/34 и 89/89); `run-checks --with-speed` 548 с, 21 из 24 код 0, красные от среды: `tokens-catalog-check` (нет файла каталога), `motion-check` (нет Arial, Motion FR 1440 0,0172), `motion-latency` (нет WebKit) — прогнать на Маке; `lab-compare` 0 (308 с, 2 138 записанных, новых 0), `next:build:check` 0, `content:build:check` 0, `glue-sets now` 0 |
| 21-12 | 4.7в (задание 4.7в): курсор «Scroll» над обложкой и «Voir / View» над карточками «Continuer» в общей базе движения (`next/base/motion/`, только мышь и тачпад, aria-hidden, как в лабе a74be87; подписи из `site.json`; роли `media-cursor` = `space.10`, `motion-cursor` = примитив 120 мс; № 123); этапы (`track`) в лабе не двигались — ничего не добавлено, варианты Камиле; полосы `stat-bars` в два цвета: поле `min` удалено из данных Greenly, рендера, стиля и каталога, токены `bar-accent-soft` и `pink-300` удалены (№ 122); новая проверка `cursor-check` в `run-checks`; `inp-check`: `--origin`, CLS визита, режим `--cursor`. Отчёт `docs/rebuild-step-4.7v-report.md` | c3b061d, 536394b | базовая линия `run-checks` на Маке: 21 из 22 (`glue-sets` мигнул на загрузке лабы, повтор код 0); после правок `run-checks` **код 0, 23 из 23, 720 с**; `cursor-check` код 0 (24 шага); `inp-check --cursor` на сервере как GitHub Pages код 0: INP 0–48 мс, CLS 0; `inp-check` полный FR код 0: INP 24–80 мс (4.8: 24–88) |
| 21-12 | 4.7в, дополнение по ответу Камилы 21-12: этапы (`track`) загораются по очереди за прокруткой, как на сайте сейчас и в лабе a74be87 (`scripts/case/track.js`; в первом отчёте ошибочно «не двигались»), в общей базе движения (`data-motion="track"`, `data-motion-live`; примитивы 80 %, 30 %, 0,82; № 124); `pink-300` возвращён в палитру, `token-usage-check` перечисляет неиспользуемые цвета палитры, а не падает; новая `track-check` | dbf78c3, b0c0b53 | `run-checks` 24 проверки: 22 из 24 (`motion-check`, `motion-latency`: этапы носили метку «ждёт появления»), после исправления повтор 6 проверок код 0 (`motion-check`, `motion-latency`, `track-check`, `css-check`, `token-usage-check`, `next:build:check`) |
| 21-12 | 4.7в: **движения приняты Камилой** (курсор № 123, этапы № 124), после просмотра на локальном сервере; открытыми остаются серый линии этапов, шесть цветов палитры, «Scroll» во FR, 40 и 160 | 3a284ef | проверки не запускались (меняются только docs); последние: `run-checks` 22 из 24 и повтор 6 из 6 код 0 (запись выше) |
| 21-12 | 4.7в, решения Камилы: полосы в два цвета приняты (№ 122), серый линии этапов из каталога `line-subtle` принят (№ 124), «Scroll» во FR остаётся (№ 123); открыты: шесть цветов палитры, 40 и 160 у курсора | 15b4fff | проверки не запускались (меняются только docs) |
| 21-12 | 4.7в, решения Камилы: вся палитра каталога в `tokens.json` без ролей (№ 125); 40 и 160 курсора — общие правила с Sommaire: `space.5` → `motion-scroll-away`, новый `space.20` → `media-sommaire-max` и `media-window-reserve` (№ 126); правила «Палитра и роли» и «Одни правила, без костылей» в `AGENTS.md` | 2d69f9c, bf57897 | быстрые проверки код 0 (`tokens-catalog-check` 153 из 153); `run-checks --only` код 0, 6 из 6: `motion-check`, `lab-compare` 420 с, `chrome-check`, `keyboard-check`, `track-check`, `cursor-check` |
| 21-12 | 4.7г: числа навбара и дока — токены (№ 127): 4, 8, 80 из шкалы (`space.half`, `space.1`, `space.10`), новые только `space.25` 200 и `motion.dock-show` 45 %; замер до и после 18 страниц × 21 значение, расхождений 0 | 473203f, d27529f | быстрые код 0 (`tokens-catalog-check` 153 из 153); `run-checks.mjs` код 0, 24 из 24 |
| 21-12 | 4.9а: документы приведены к коду `next/` после 4.7г — `DESIGN.md` переписан (токены и роли, палитра 16 цветов с ролями только у используемых, движение вместо «только карусель», курсор, пороги навбара и дока; таблицы собирает скрипт из `tokens.css`); каталог: части каждой страницы, `accent`, движение блоков, исправления (`line-indicator-width`, заголовок «Continuer» парой, видео карточек, `chapter-menu` не рисуется); план: раздел 5.2 статусов; `catalog-vs-lab.md`: шапки двух таблиц, пометки «позже» у № 9, 29, 32, 51, 55, 62. Новая проверка `next/tools/docs-check.mjs`: до 43 расхождений, после 0; 7 из 7 подложенных ошибок пойманы. Ждут Камилу: `case-components.md` до 4.9в, язык `DESIGN.md`, `chapter-menu`, `docs-check` в `run-checks`, какие шаги принять. Отчёт `docs/rebuild-step-4.9a-report.md` | 653496d | быстрые 9 из 9 код 0 (`tokens-catalog-check` 153 из 153, `docs-check` 0); `run-checks.mjs` код 0, 24 из 24, 671 с |
| 21-12 | 4.9а, ответы Камилы 21-12: `DESIGN.md` на английском (имена токенов те же, таблицы пишет `docs-check` по-английски), правило языка в `AGENTS.md`; «Rôle» Jane «Logo, direction artistique, design produit» / «Logo, art direction, product design» (№ 33, одна строка на 393, 768, 1440); решения Камилы № 33, 77, 114, 119 («Safari закрыт»), 127 и № 128 (имена вариантов) в `docs/catalog-vs-lab.md`; шаг 4.9г (№ 118); список удаления 4.9в (`chapter-menu` только после правки сборки: без него у Motion пропадает скрытый заголовок первой главы, удаление откачено); `docs-check` в `run-checks`; полная палитра (24 оттенка нет в токенах) — ждёт решения Камилы; отчёт `docs/rebuild-step-4.9a-answers.md` | b3ddde4 | `run-checks` 24 из 25 код 0 (красная `build-tokens-page --check`: страница токенов со старым словом), после пересборки повтор 4 из 4 код 0; `docs-check` 0 |
| 21-12 | 4.9б, план готов (`docs/rebuild-step-4.9b-plan.md`, отчёт `docs/rebuild-step-4.9b-plan-report.md`); решения Камилы 21-12: (1) видео отложено — MP4 после просмотра кадров ×3 телефонных петель Jane и Motion (`docs/rebuild-step-4.9b/phone-*.jpg`), рекомендация «только MP4» остаётся; (2) строки шапки (`robots`, `canonical`, `hreflang`, `og:locale`, значок, `theme-color`) — да, до выхода, в одном месте для трёх кейсов, значения точно со старых страниц; (3) `hreflang="x-default"` — да, сразу; `sitemap.xml` — отдельным шагом после выхода; (4) общие файлы кейсов (`projects.json`, `site.json`, `projects.sources.json`) — в `content/cases-base/`; `next/lab-text`, `next/showcase`, `next/reports` — в `docs/`; (5) порядок и стоп-точки раздела 6.2 — да, слияние в `main` только по отдельному слову Камилы. Просмотр с iPhone до слияния — Мак по Wi-Fi (раздел 7 плана 4.9б); превью ветки у GitHub Pages нет | f89c58b | `docs-check` (код в отчёте); код, адреса и настройки Pages не менялись |
| 21-12 | 4.9а, хвост: 24 цвета полной палитры бренда в `tokens.json` без ролей (№ 129; значения точно из `_ds`, `docs-check` сверяет все 39); `AGENTS.md` на английском, правило языка уточнено (план и журнал решений — по-русски), новое правило: перед копированием в «Cases and Jane» сравнить и сохранить старую версию с суффиксом даты. Проверка потери: все версии `AGENTS.md`, `DESIGN.md`, `rebuild-plan.md`, `catalog-vs-lab.md` в истории «Cases and Jane» равны версиям репозитория, ничего не потеряно | ee4c12c | быстрые код 0 (`tokens-catalog-check` 153 из 153, `token-usage-check`, `css-check`, `case-json-check`, `docs-check` 0, `build-tokens --check`, `build-tokens-page --check`, `next:build:check`); подложенная роль без применения поймана (код 1); страницы: HTML, скрипты, картинки байт в байт, в `style.css` только 24 новые строки палитры |
| 21-12 | 4.9б, шаги 1–4 раздела 6.2 (отчёт `docs/rebuild-step-4.9b-report.md`): петли только MP4 (№ 130); строки шапки и `head-check` (№ 131); переключение одним коммитом — новые страницы в `cases/<id>/` и `en/cases/<id>/`, `next/` нет; лаба на своём сервере со старыми страницами (№ 132). Исправлен `old-site-check` (не проверял `srcset` и `url()`). Удалены три разовых инструмента переноса | 59998db, a84e41c, ce6aeaf | общий прогон: 25 из 26 код 0, 727 с; `lab-compare` код 1 (лаба взяла новые страницы вместо старых), после № 132 повтор 5 из 5 код 0; WebKit iPad 8 из 8 (эмуляция; на настоящем iPad не проверено); откат одной командой проверен; `test:case-format` 79 из 90 — старые тесты старых страниц, уходят в 4.9в |
| 21-12 | 4.9б, замер А (слово Камилы 21-12; отчёт `docs/rebuild-step-4.9b-speed-report.md`, цифры `docs/rebuild-step-4.9b/speed-a/`); 18 замечаний дизайн-хука — № 133; код не менялся. Измерены страницы коммита ce6aeaf | 3eaf7f7 | телефон LCP 2,10–2,33 с (было 2,11–2,33), компьютер 0,44–0,52 с, INP до 80 мс, CLS до 0,0003: в цели; петли MP4 Jane и Motion LCP не сдвинули; 108 прогонов, 717 с, код 0 |
| 22-12 | Общий футер кейсов по слову Камилы (№ 134; отчёт `docs/rebuild-step-4.9b-footer-report.md`): компонент `base/footer/`, данные `content/cases-base/footer.json`, 6 страниц. Проверки: стыки 40 видов 0 ошибок; 25 из 26 код 0 за 678 с, `spacing-groups` после внесения отступов футера в таблицу код 0; LCP телефона Jane 2.40 → 2.40 с, CLS 0. Ждёт Камилу: К13, отступ карточки → футер (№ 135); 4 замечания к текстам | 279121d |
| 22-12 | Футер кейсов: старый вид со шторой до новой главной (№ 136), отступ карточки → футер 48 / 64 (№ 135), К13 закрыт (решения Камилы 22-12; раздел 6 отчёта `docs/rebuild-step-4.9b-footer-report.md`). Стыки 48 видов 0 ошибок; 24 из 26 код 0, `css-check` и `glue-sets` исправлены, повтор код 0; LCP телефона Jane 2.33 → 2.48 с, CLS 0. Ждёт Камилу: просмотр на iPhone, 4 замечания к текстам | 9353263 |
| 22-12 | 4.9в и слова Камилы 22-12 (отчёт `docs/rebuild-step-4.9c-report.md`): тексты футера кейсов (№ 137, 138); старый код кейсов удалён шестью группами; Google Analytics на новых кейсах (№ 139); разбор замечаний Impeccable (№ 133, № 140, картинка `docs/rebuild-step-4.9c/impeccable.png`) и LCP Jane (№ 141), в коде по ним ничего не менялось | 0c64b1f, bb3b514, e3e0fa1, a7f17f8, 9fb23c1, d8a52f6, 523b851, 4555436, ae868ea, bd8df1c | общий прогон: 25 из 26 код 0, 792 с; `lab-compare` код 1 (инструмент искал `chapter-menu` в данных), после правки инструмента полный повтор код 0 за 332 с; стыки футера 48 видов 0 ошибок; GA 6 из 6 страниц; LCP телефона Jane с GA медиана 2,33 с |
| 22-12 | Ответы Камилы по отчёту 4.9в: удалён 21 старый тест кейсов, два их вызова в `tests/gate.mjs` и команда `test:case-format`; тема письма «Hire me» на EN (№ 143); длина строк остаётся как в лабе, вернуться после запуска (№ 142); политика конфиденциальности не тронута, остаётся в списке «до слияния» | 1db3eb6, 32c2795 | общий прогон 26 из 26 код 0, 795 с; `artifact-lock` код 0 |
| 22-12 | 4.10, приёмка отдельной сессией на b7b4876 (отчёт `docs/rebuild-step-4.10-report.md`); код не менялся. Мешающих слиянию ошибок в коде нет; ждут: Google Analytics и политика, iPhone, метка старой версии, порядок выхода 4.9б и 4.9в | 241f499 | общий прогон 26 из 26 код 0, 670 с; `lab-compare` 54 из 54; 48 видов; 824 проверки действий, 21 замечание перепроверено, ошибок страниц 0; LCP телефона с Google Analytics 2,18–2,33 с, компьютера 0,44–0,53 с, INP до 104 мс, CLS до 0,0003; `git revert -m 1` слияния возвращает `main` байт в байт |
| 22-12 | Решение Камилы после приёмки 4.10: сейчас не сливаем; сначала новая главная в этой же ветке, потом один общий выпуск; порядок выхода — вместе. Список «до слияния» — раздел 5.3. Код не менялся | bd9f716 | `docs-check` код 0 |
| 27-12 | Общие числа, шрифты и теги для главной и кейсов (№ 144; отчёт `docs/shared-tokens-27-12-report.md`); работа в облачной ветке `claude/wizardly-planck-z2cmkq` от `rebuild/cases`; главная не тронута, это следующее задание. **Принято Камилой 27-12** | c307edf | 23 проверки код 0; не запускались `tokens-catalog-check` (каталог на Маке) и `motion-latency` (нужен Safari) |
| 27-12 | Ответы Камилы: «Continuer à explorer.» одним начертанием, длинные фразы по правилу «Главная: финал» (№ 145); теги пилюлями везде. **Принято Камилой 27-12** | e264b19 | 23 проверки код 0 (`font-fallback-widths` после правки пути к числу в самой проверке); изменились 3 блока: lead, цитата, карточки |
| 27-12 | Правка курсива (№ 146): Newsreader 114 %, запасной шрифт пересчитан, один курсив на предложение с проверкой. **Принято Камилой 27-12** | 4e2f85c | 23 проверки код 0; обложки и фразы просмотрены на 1440, 834, 390, 320; переносы и соприкосновение букв у Motion EN показаны Камиле |
| 27-12 | Обложка: вторая строка на базовой линии, высота строки 1,2; lead и цитата `pretty`; новые тексты цитаты Jane и lead Greenly EN (№ 147). **Принято Камилой 27-12** | 650bd71 | 16 быстрых проверок код 0; обложки, lead и цитата замерены и просмотрены на 1440, 1024, 834, 430, 390, 320, FR и EN; прыжки при загрузке шрифта: Jane на 320 и 390 FR, Greenly EN на 320 |
| 28-12 | Новая главная перенесена из макета (№ 148–150; отчёт `docs/home-28-12-report.md`): блоки `base/home/`, данные `content/home/`, временные `/home/` и `/en/home/` с `noindex`; старая главная и кейсы не тронуты. **Ждёт приёмки Камилы** | c134467, 37dd7ed, 759aeef, 5b192de, 13ae9ae, a62add6, 64e3113, 5e75422 | сравнение с макетом код 0; `case:changed` 0 блоков; общий прогон 24 из 26 код 0 (`glue-sets now` со второго раза, после загрузки архива лабы); `tokens-catalog-check` и `motion-latency` код 1: нужны каталог на Маке и Safari |
| 29-12 | «Задание 3», часть 1: одна система у главной и кейсов (№ 151–153). Три патча Камилы, потом двойники чисел сведены: роли текста `large`, `medium`, `body`, `small`, одна сетка, тег одной деталью, новая проверка `scale-check`. **Ждёт приёмки Камилы** | 1c242ac, bcf3fb8, 9953e63, 3b35dd0 | полный прогон: 24 из 27 код 0; `spacing-groups` дополнен новыми ролями и прошёл; `motion-check` — сдвиг при загрузке обложки Greenly 0,00115 при норме 0,001 (правится в части 2); `motion-latency` не запускается без Safari; `tokens-catalog-check` сверен с каталогом, восстановленным из 8361a9d, на Маке повторить с настоящим |
| 29-12 | «Задание 3», части 2 и 3 (№ 154–160; отчёт `docs/zadanie-3-report.md`): навбар, футер и юридические окна одни на весь сайт, место при смене языка, аналитика на главной; описания, картинки для соцсетей, 404, политика, скорость, главная на `/` и `/en/`, порядок выпуска. **Ждёт Камилу** | 780f324…6724502 | 27 из 28 код 0; `motion-latency` требует WebKit |
| 29-12 | «Задание 4» на Маке (№ 161–170; отчёт `docs/zadanie-4-report.md`): навбар одним правилом, переносы, плашки как теги, фото до 2496, Safari, каталог 12-12 сверен с настоящим файлом, картинки для соцсетей, старая главная сохранена, файлы старых страниц кейсов удалены. **Ждёт приёмки Камилы** | 6b64774, 43b44b8, 11368a6, 922c49b, 46aeeac, 7240639, 33291bd | полный прогон 30 проверок: 27 код 0 сразу; `motion-check` и `keyboard-check` зависли на запуске, повтор код 0; `chrome-check` код 0 после исправления одного пункта самой проверки (197 из 197); `motion-latency` код 0 в Chrome и WebKit |
| 29-12 | «Задание 5» на Маке (№ 171–174; отчёт `docs/zadanie-5-report.md`): контакты в футере вразнобой, каплю можно взять рукой, 14 чётких картинок Greenly, картинки для соцсетей режутся снизу. **Ждёт приёмки Камилы** | 7279d23, c5eb1bd | 29 проверок код 0 (`spacing-inventory` с повтора); `chrome-check` 2 запуска из 4 код 0: место при смене языка изредка теряется, так и на 48bbf24, ждёт решения Камилы; скорость телефона: Greenly 94, Jane 94, Motion 94 |
| 29-12 | «Задание 6» на Маке (№ 175–176; отчёт `docs/zadanie-6-report.md`): язык открывает то же место без адреса главы, новая 404 по центру с рисунком Камилы. **Ждёт приёмки Камилы** | 1886fb9 | 28 проверок код 0 (`chrome-check` 197 из 197); язык 64 переключения, 404 24 вида в Chrome и WebKit: ошибок 0; скорость главной на телефоне: FR 98, EN 93 |
| 29-12 | «Задание 7» в облаке (№ 177; отчёт `docs/zadanie-7-report.md`): слово кнопки меняется под мышкой, ссылки навбара и нижней строки футера сереют. **Ждёт приёмки Камилы** | 456a615 | 26 проверок из 28 код 0; `tokens-catalog-check` (файл на Маке) и `motion-latency` (Safari) прогнать на Маке |
| 30-12 | «Задание 8» в облаке (№ 178; отчёт `docs/zadanie-8-report.md`): палитра — две полные шкалы и пять цветов по три, лимонный и старый голубой убраны, опорная полоса Greenly берёт «небо». **Ждёт приёмки Камилы** | 1590220 | 26 проверок из 28 код 0; `tokens-catalog-check` (файл на Маке) и `motion-latency` (Safari) прогнать на Маке |
| 30-12 | «Задание 9» на Маке (отчёт `docs/zadanie-9-report.md`): последние проверки перед выпуском состояния b0649ac, код не менялся. Выпуск только по слову Камилы | ba6fc27 | `case:build:check` код 0; `case:checks -- --with-speed` 30 из 30 код 0, 502 с, с `motion-latency` в Chrome и WebKit; скорость главной на телефоне: FR 97, EN 100 |
