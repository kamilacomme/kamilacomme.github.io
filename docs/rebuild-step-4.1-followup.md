# Шаг 4.1, дополнение по ответам Камилы (13-12)

Что сделано сразу: фото `greenly-resultats-photo-small-case` удалено совсем (из `images` и из `unused` в `greenly.sources.json`, скрипт переноса больше его не пишет); правило чистоты записано в `AGENTS.md`. Ниже: список невидимого (ничего не удалено сверх фото), замер карточек, предложения по паспорту и карточкам **на одобрение** (в JSON не записаны).

## 1. Что в новых данных не показывается на странице в лабе

Команда: `node next/tools/audit-invisible.mjs` (плюс проверка в браузере: все картинки и тексты ищутся в странице лабы, в том числе то, что открывается по клику).

| № | Что | Где | Показывается ли в лабе | Предложение |
| --- | --- | --- | --- | --- |
| 1 | `unused`: 8 картинок | `jane.sources.json`: логотип с линиями построения, 2 фото «мох» (плохой/хороший), сумка с пыльником, 3 эскиза конфигураций (basic, folded, backpack), печать на бумаге macro | нет, ни одна не стоит ни в одном блоке | удалить целиком, как фото Greenly (жду «да») |
| 2 | `size` у 3 картинок, `note` у 1 | `jane.sources.json`: кулон (`size`), печать (`size`), фото световых схем (`size`, `note`) | это справка для меня (замеренные пиксели и пометка), на странице её нет | удалить `note`; `size` оставить, пока не напишем обработку картинок (шаг 4.3), потом убрать |
| 3 | `alt` у всех картинок | все JSON | не видно, но читает скринридер | оставить (часть страницы) |
| 4 | `label` у видео (Motion) | `motion.json` | не видно, подпись для скринридера | оставить |
| 5 | `meta.title`, `meta.pageTitle` | все JSON | заголовок вкладки браузера | оставить |
| 6 | `approval`, `numbering`, `unnumbered`, `schemaVersion`, `id`, `next` | все JSON | служебное: `next` = список карточек «Continuer à explorer», `numbering` = цифры у глав; сами по себе не видны | оставить (структура страницы); `approval` (утверждены ли FR/EN) обсудим: на странице не виден |
| 7 | `hero.loop.tall` (вертикальное видео обложки) | все три кейса | в лабе на 1440 грузится только `wide`; `tall` выбирается на узком экране (приложение: выбор по ширине 500) | оставить |
| 8 | `steps.prompt`, `prompt.text` (полные промпты Jane) | `jane.json` | видны после клика «Prompt» / «Prompt complet» (текст есть в странице лабы) | оставить |
| 9 | Всё остальное: тексты, картинки (кроме перечисленных выше), `art.vertical` и `art.horizontal`, постеры видео, референсы эпизодов ИИ | | есть в странице лабы | |
| 10 | Поля `frame` (пропорция, фокус) и `crop` у картинок | `*.sources.json` | не видны, но нужны для обрезки картинок | оставить |

Картинка `jane-designing-with-ai-photo-light-study-4-schemes` в лабе подменена на файл 3×2 (в лабе другое имя файла), в данных она стоит под тем же id: это то же фото.

Отдельно: 0 текстов в JSON, которых нет в лабе (сверка текста: 0 расхождений), 0 картинок, которых нет в странице.

## 2. Паспорт: предложение (на одобрение)

Выбрано: **один набор строк у всех трёх кейсов: Type, Année, Rôle, Outils** (EN: Type, Year, Role, Tools); «Livrables» убрана. В базе паспорт обязателен, ровно четыре строки с фиксированными подписями (проверка схемы будет это требовать).

| Кейс | Type | Année | Rôle | Outils |
| --- | --- | --- | --- | --- |
| Jane FR | Projet personnel, concept de marque | Novembre 2026, 3 semaines | **Direction artistique, design produit** (36 знаков) | ChatGPT, Nano Banana, Photoshop |
| Jane EN | Personal project, brand concept | November 2026, 3 weeks | **Art direction, product design** (29) | ChatGPT, Nano Banana, Photoshop |
| Greenly FR | Projet en entreprise, Greenly | 2026, 2 à 3 semaines | Brand Designer | **Claude Design, Google Slides, Apps Script, Notion** |
| Greenly EN | In-house project, Greenly | 2026, 2 to 3 weeks | Brand Designer | **Claude Design, Google Slides, Apps Script, Notion** |
| Motion FR | Sélection d’animations | 2024–2026 | Motion designer, direction créative | After Effects, Readymag, Midjourney, Photoshop |
| Motion EN | Selection of animations | 2024–2026 | Motion designer, creative direction | After Effects, Readymag, Midjourney, Photoshop |

Жирным новое. Откуда: Jane «Rôle» сокращено из полной строки «Concept, identité, design produit, direction artistique, retouche» (в тексте кейса это главные роли; запасной вариант: «Concept et direction artistique» / «Concept and art direction»). Greenly «Outils»: все четыре названия есть в тексте кейса (Claude Design 10 раз, Google Slides 26, Apps Script 4, Notion: «page Notion pour l’équipe»); это ровно строка из данных лабы.
Из-за этой правки паспорт перестанет совпадать с лабой (в лабе у Jane 4 строки с «Livrables» без «Rôle», у Greenly «Livrables» вместо «Outils»). Это будет записано в `next/tools/lab-ui.json` как согласованное отличие от лабы, чтобы сверка осталась честной.

## 3. Карточки «Continuer à explorer»: сколько строк занимает описание обложки

Замер в лабе (a74be87), реальная карточка (`.kc-case-next-desc`), высота блока / высота строки 21 px; ширина текста карточки 304 px на 1440 и 358 px на 390.

| Описание обложки | Знаков FR / EN | 1440 FR | 1440 EN | 390 FR | 390 EN |
| --- | --- | --- | --- | --- | --- |
| Jane | 127 / 125 | 3 | 3 | 3 | 3 |
| Greenly | 145 / 127 | **4** | 3 | 3 | 3 |
| Motion | 77 / 77 | 2 | 2 | 2 | 2 |

Вывод: Jane и Motion умещаются (2–3 строки). **Greenly FR на 1440 даёт 4 строки**, больше трёх. Текст не режу. Предлагаю короткое поле карточки `cardDescription` только у Greenly (одна фраза), рядом с описанием обложки:

| Язык | Строка для карточки Greenly | Знаков | Строк (1440 / 390) |
| --- | --- | --- | --- |
| FR | Un process documenté pour refondre ou créer une présentation, avec relecture humaine. | 85 | 3 / 2 |
| EN | A documented process to rework or create a presentation, with human review. | 75 | 2 / 2 |

(Сейчас в карточке Greenly стоит «Un workflow Claude documenté pour refondre ou créer des présentations Google Slides.», 3 строки.) Поле необязательное: у кого его нет, карточка берёт описание обложки.
Название и теги карточки тоже предлагаю брать с обложки. Что при этом изменится (не измерено, показываю для решения): теги обложки Jane 4, Greenly 5, Motion 3, а карточка сейчас показывает 3 тега; название на обложке двустрочное («Workflow Claude» + «pour Google Slides»), карточка сейчас показывает «Workflow Claude». Нужно решить: все теги или первые три; название с второй строкой или только первая.

## 4. Вопросы

1. Удалить ли 8 картинок из `unused` у Jane и `note` у светового фото (пункты 1–2)?
2. Паспорт: подходит ли набор Type, Année, Rôle, Outils и тексты выше (Jane «Direction artistique, design produit», Greenly Outils с Notion)?
3. Карточки: одобряете ли поле `cardDescription` у Greenly (FR и EN выше)?
4. Теги карточки: все теги обложки или первые три? Название карточки: с второй строкой или без?
5. `approval` (утверждены FR/EN): оставить в данных?


## 5. Решения Камилы 13-12 (второй круг) и что внесено

Внесено в `next/content/cases/` и `next/tools/`:
- удалены 8 картинок `unused` у Jane и `note` у светового фото (`size` остался до 4.3); списка `unused` в данных больше нет, проверка схемы падает, если он появится;
- паспорт у всех трёх кейсов: ровно четыре строки Type, Année, Rôle, Outils (EN: Type, Year, Role, Tools), обязателен в схеме; «Livrables» убрана; Jane «Rôle»: «Direction artistique, design produit» / «Art direction, product design»; Greenly «Outils»: «Claude Design, Google Slides, Apps Script, Notion»;
- описание обложки Greenly сокращено (поле `cardDescription` не вводилось): FR «Un process documenté pour refondre ou créer une présentation, avec relecture humaine.» EN «A documented process to rework or create a presentation, with human review.»; проверка схемы: описание обложки не длиннее 130 знаков (порог чуть выше Jane FR 127, иначе упала бы сама Jane);
- `approval` удалён из данных всех трёх кейсов;
- правила карточек «Continuer à explorer» записаны в `next/base/catalog.md` и в `docs/case-components.md`: название (первая строка), описание и теги берутся с обложки; на карточке максимум 3 тега в порядке данных, лишние прячутся с конца.

Порядок тегов (главный первым), записан в данных как есть:

| Кейс | Теги обложки по порядку | На карточке |
| --- | --- | --- |
| Jane | IA générative, Direction artistique, Identité de marque, Design produit | первые 3 |
| Greenly | Claude, Design system, Google Slides, Claude Design, Apps Script | первые 3 |
| Motion | Motion design, Direction créative, After Effects | все 3 |

### Согласованные отличия от лабы (внесены в `next/tools/lab-deviations.json`)

Сверка текста разрешает ровно эти различия, любое другое остаётся ошибкой, а запись, которая больше не встречается, тоже ошибка.

| Кейс | В лабе | В новых данных | Решение |
| --- | --- | --- | --- |
| Jane (FR, EN) | паспорт: Type, Année, **Livrables**, Outils (без Rôle) | Type, Année, **Rôle**, Outils | паспорт из четырёх одинаковых строк |
| Greenly (FR, EN) | паспорт: Type, Année, Rôle, **Livrables** | Type, Année, Rôle, **Outils** | то же |
| Greenly (FR, EN) | описание обложки: длинное («Refondre ou créer … limites claires.») | короткое («Un process documenté … relecture humaine.») | вариант сокращения, ответ 3 |
| Motion | — | — | отличий нет (паспорт в лабе уже Type, Année, Rôle, Outils) |

Не из лабы, а общие правила данных (не отличия текста): нет `approval`, нет `unused`, нет `note`.
Карточки: лаба показывает карточки со старыми текстами из данных сайта; правило «карточка берёт данные обложки» относится к новому генератору (шаг 4.3). В `next/` ни одного поля карточки нет.
