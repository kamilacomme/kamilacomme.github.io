# Шаг 4.6г: переносы по решению Камилы 19-12 (№ 111)

Ветка `rebuild/cases`, 19-12, на Маке. Замер: три кейса (Jane, Greenly, Motion), FR и EN, ширины 390 / 744 / 1440, те же блоки, что в отчёте 4.6в. Тексты кейсов не менялись. Изменились только правила сборки (`next/scripts/typography.mjs`) и проверки.

## Решение Камилы 19-12 (№ 112)

- Склейку последнего слова F **не возвращаем**. Остаётся «минимум» (№ 111).
- Строки из одного слова в конце абзаца **принимаем как есть**.
- Правки текста из раздела 4: **ни одна не применяется**. Тексты кейсов не менялись. Раздел 4 остаётся в отчёте только для истории.
- Повторный замер после решения, один раз (`node next/tools/glue-sets.mjs --sets now --timeout 300`, код 0, 36 страниц):

| ширина | дыр | строк из одного слова |
|---|---:|---:|
| 390 | 20 | 30 |
| 744 | 9 | 28 |
| 1440 | 6 | 42 |
| всего | **35** | **100** |

Цифры те же, что в таблице «после» ниже: страницы не менялись.

## Для Камилы простыми словами

**Что сделано.**
- В сборке остались **только неразрывные места**:
  - пробел перед `: ; ? ! »` и после `«`;
  - число и его единица (40 %, 6 h, 7 heures);
  - апостроф внутри слова: l’, d’, j’ не отрываются от своего слова;
  - неразрывный дефис у коротких слов, терминов и имён;
  - у длинных слов с дефисом (больше 10 знаков) перенос после дефиса разрешён, как раньше.
- **Убрано:**
  - склейка слов из 1–2 букв и списка les, des, une…;
  - цепочка из трёх склеек подряд;
  - склейка последнего слова (вариант F).
- Других изменений в разметке нет. Новая сборка отличается от прежней только тем, что **убраны 2 643 неразрывных пробела**. Других отличий в файлах 0, это проверено сравнением.
- **Ваши два примера теперь как вы хотели** (Jane FR 1440, картинки k‑1 и k‑2):
  - «…la marque reste reconnaissable d’un / support à l’autre.»
  - «…il a quatre anses et se porte de / trois façons…»
- **Дыр стало в 2,5 раза меньше: 86 → 35.** Дыра — это строка (не последняя), которая короче соседней на 15 % ширины и больше. Это ваше новое правило.
- **Цена: строк из одного слова на последней строке стало 100, было 2.** Это 91 разный текст: один и тот же абзац может давать одно слово в конце на двух ширинах. Вы сказали лечить это текстом. Для 11 самых заметных мест я подобрал правки и проверил их на всех трёх ширинах (раздел 4). Полный список из 100 строк — в разделе 5.
- **Вариант «минимум + склейка последнего слова F» посчитан только цифрами, не применён:**
  - строк из одного слова: 1 (вместо 100);
  - дыр: 50 (вместо 35).

  То есть F убирает 99 одиночных слов, но добавляет 15 дыр.

**Было → стало (три кейса, FR и EN, 390 / 744 / 1440):**

| что | до (правила 16-12) | **после (№ 111)** | минимум + F (только цифры) |
|---|---:|---:|---:|
| дыр (строка короче соседней на 15 % ширины и больше) | 86 | **35** | 50 |
| дыр по старой мерке лабы (строка заполнена меньше чем на 66 %) | 8 | 3 | 5 |
| строк из одного слова на последней строке | 2 | **100** | 1 |
| висящих коротких слов (1–2 буквы, les, des, une) — больше не ошибка | 4 | 346 | 343 |
| переносов после дефиса | 8 | 5 | 7 |
| всего строк | 3 213 | 3 190 | 3 190 |
| блоков длиннее, чем в лабе | 3 | 3 | 3 |

По ширинам (дыры / одно слово в конце):

| ширина | до | после | минимум + F |
|---|---|---|---|
| 390 | 41 / 0 | 20 / 30 | 23 / 0 |
| 744 | 17 / 2 | 9 / 28 | 12 / 1 |
| 1440 | 28 / 0 | 6 / 42 | 15 / 0 |

По кейсам (дыры / одно слово в конце):

| кейс | до | после | минимум + F |
|---|---|---|---|
| Jane FR | 16 / 1 | 4 / 10 | 6 / 1 |
| Jane EN | 12 / 0 | 5 / 14 | 7 / 0 |
| Greenly FR | 29 / 1 | 11 / 41 | 19 / 0 |
| Greenly EN | 21 / 0 | 14 / 29 | 18 / 0 |
| Motion FR | 3 / 0 | 0 / 5 | 0 / 0 |
| Motion EN | 5 / 0 | 1 / 1 | 0 / 0 |

**Коммиты и пуши:** в `rebuild/cases`. Хэши — в разделе 7 и в журнале плана.

**Что проверено:** все 19 проверок ветки одним запуском `node next/tools/run-checks.mjs` со сроками, весь прогон 327 с. 18 дали код 0. Сверка с лабой (lab-compare) дала код 1: 34 блока теперь на одну строку короче, чем в лабе, и 2 расстояния под ними сдвинулись. Это прямое следствие № 111, потому что лаба склеивает слова в браузере. Я записал эти места как отличие № 111 с точными текстами и ширинами. Повторная сверка дала код 0 (раздел 6). Посмотрите, пожалуйста, на этот список: если какое-то место должно быть как в лабе, это решается правкой текста.

**Что ждёт вашего решения.**
1. **Принять ли цену «100 строк из одного слова»** и править их текстом, или вернуть только склейку последнего слова F. С F будет 1 такая строка, но дыр 50 вместо 35. Это ваше решение: правило я не возвращал.
2. **11 правок текста из раздела 4:** да или нет по каждой. Правки вношу только после вашего слова. Остальные 89 строк — после того, как вы выберете путь в пункте 1.
3. **Цитата промпта Jane «…rock‑contact / zones.»** (1440, FR и EN) — одно слово в конце. Она была такой и до этого шага. Это цитата промпта, поэтому текст я не правлю.
4. **34 места, где блок теперь на строку короче, чем в лабе** (список в разделе 6). Они записаны как № 111. Если какое-то из них должно быть как в лабе, это решается правкой текста.

## 1. Что поменялось в коде

- `next/scripts/typography.mjs`. Остались четыре правила «нельзя разрывать». Убраны: список коротких слов `SHORT`, цепочка `CHAIN_MAX`, склейка последнего слова `LAST_MAX` и параметр `last`.
- `next/scripts/build.mjs`. У заголовка вкладки убран `{ last: false }`: этого параметра больше нет. Заголовок вкладки не изменился.
- `next/out/` (6 страниц кейсов) пересобрана.
- `next/tools/ragged-check.mjs`. Дыра теперь считается по новой мерке: строка короче соседней на 15 % ширины и больше.
- `next/tools/glue-sets.mjs`:
  - новая мерка дыры (`HOLE = 15`), переносы после дефиса;
  - висящие короткие слова только считаются, это больше не ошибка;
  - новые наборы: `before` — модуль коммита b0a70c9, то есть правила 16-12; `now` — база; `minF` — база плюс склейка последнего слова F;
  - старые наборы 15-12 и 16-12 строятся из модуля b0a70c9, на котором их описали.
- `next/tools/glue-sets-pictures.mjs`. Примеры для 4.6г выбираются по цифрам, а не руками:
  - по два самых заметных одиночных слова на каждый кейс и язык (сначала крупный шрифт, потом самая широкая страница);
  - пять самых глубоких бывших дыр;
  - ваши два примера.

  Розовая полоса на картинке — дыра.

## 2. Картинки: строки из одного слова на последней строке (до / после / минимум + F)

Папка `docs/rebuild-step-4.6g/`. В каждой картинке три столбца: «до (правила 16-12)», «после (№ 111)» и «минимум + F, не применено».

| картинка | кейс, ширина | после: конец текста |
|---|---|---|
| `w-jane-fr-390-generer-une-belle.jpg` | Jane FR 390, вступление | «…une méthode en quatre / **étapes.**» |
| `w-jane-fr-1440-make-the-physical.jpg` | Jane FR 1440, цитата промпта | «…the two rock‑contact / **zones.**» (так было и до шага) |
| `w-jane-en-1440-jane-is-a.jpg` | Jane EN 1440, текст | «…the choice of images and the final / **retouching.**» |
| `w-jane-en-744-generating-a-good.jpg` | Jane EN 744, вступление | «…it takes a method in four / **steps.**» |
| `w-greenly-fr-390-comment-je-peux.jpg` | Greenly FR 390, подзаголовок | «Comment je peux automatiser vos / **processus**» |
| `w-greenly-fr-390-jai-transforme-des.jpg` | Greenly FR 390, лид | «…relecture humaine, limites / **claires.**» |
| `w-greenly-en-1440-i-turned-years.jpg` | Greenly EN 1440, лид | «…human review and clear / **limits.**» |
| `w-greenly-en-1440-this-was-the.jpg` | Greenly EN 1440, вступление | «…instructions for the whole / **team.**» |
| `w-motion-fr-1440-animations-narratives-mobiles.jpg` | Motion FR 1440, описание обложки | «…illustration animée et promos / **courtes.**» |
| `w-motion-fr-1440-typographie-cinetique-de.jpg` | Motion FR 1440, текст | «…animer l’ensemble dans le temps / **imparti.**» |
| `w-motion-en-390-a-40second-kinetic.jpg` | Motion EN 390, текст | «…animate everything within the time / **limit.**» |

## 3. Картинки: где раньше была дыра

| картинка | кейс, ширина | до → после |
|---|---|---|
| `h-greenly-fr-744-jai-transforme-des.jpg` | Greenly FR 744, лид | 7 строк, 2 дыры → 6 строк, 0 дыр |
| `h-jane-fr-390-une-serif-elegante.jpg` | Jane FR 390, логотип | 2 дыры → 0: «…un « ta » manuscrit et un / interlettrage…» |
| `h-motion-en-390-two-square-loops.jpg` | Motion EN 390 | 4 строки, 1 дыра → 3 строки, 0 дыр (в лабе 4 строки) |
| `h-greenly-en-744-the-presentation-comes.jpg` | Greenly EN 744 | дыра ушла, но в конце осталось одно слово «weight.» (правка в разделе 4) |
| `w-jane-fr-390-generer-une-belle.jpg` (то же место, что в разделе 2) | Jane FR 390 | дыра ушла, в конце осталось одно слово «étapes.» |
| `k-1-dun-support-fr-1440.jpg`, `k-2-se-porte-de-fr-1440.jpg` | Jane FR 1440, ваши примеры | «d’un» и «de» стоят на конце строки |

## 4. Предложения правки текста (только для строк из одного слова; смысл и факты те же)

Каждый вариант проверен в браузере на 390, 744 и 1440. Критерии: нигде нет одного слова в конце, нет новых дыр, строк не больше, чем сейчас. Тексты в данных пока не меняю, жду вашего да или нет.

| № | где | сейчас | предлагаю | 390 / 744 / 1440 |
|---|---|---|---|---|
| 1 | Jane FR, вступление | …c’est beaucoup plus dur, et ça demande une méthode en quatre étapes. | …c’est beaucoup plus dur : il faut une méthode en quatre étapes. | 3 / 3 / 2 строки, без одиночных слов (на 390 строк 4 → 3) |
| 2 | Jane EN, вступление | …is much harder, and it takes a method in four steps. | …is much harder, and it calls for a method in four steps. | без одиночных слов на всех трёх |
| 3 | Jane EN, текст «Jane is a personal project…» | …the choice of images and the final retouching. | …the choice of images and the retouching. | на 1440 строк 4 → 3; на 390 / 744 как было |
| 4 | Greenly FR, подзаголовок | Comment je peux automatiser vos processus | Comment automatiser vos processus | одна строка на всех трёх. Уходит «je peux»: решите, не меняет ли это голос |
| 5 | Greenly FR, лид | …relecture humaine, limites claires. | …relecture humaine et limites claires. | без одиночных слов; дыр на 390 столько же (4) |
| 6 | Greenly EN, лид | …human review and clear limits. | …human review, clear limits. | на 1440 строк 5 → 4; дыр на 390 3 → 2, на 744 2 → 1 |
| 7 | Greenly EN, вступление | …documented instructions for the whole team. | …documented instructions for the team. | на 1440 строк 4 → 3 |
| 8 | Motion FR, описание обложки | Animations narratives, mobiles et web, illustration animée et promos courtes. | Animations narratives pour mobile et web, illustration animée et promos courtes. | на 1440 в конце «promos courtes.»; на 390 / 744 как было |
| 9 | Motion FR, текст | …dessiner le logo et animer l’ensemble dans le temps imparti. | …dessiner le logo et tout animer dans le temps imparti. | на 744 строк 4 → 3, на 1440 3 → 2 |
| 10 | Motion EN, текст | …draw the logo and animate everything within the time limit. | …draw the logo and animate it all within the time limit. | на 390 строк 4 → 3 |
| 11 | Greenly EN, «The presentation comes out…» | …a correction script for the icons and the font weight. | …a correction script for the icons and font weight. | на 744 строк 3 → 2; **на 390 «weight.» остаётся один**: лучшего варианта без смены смысла не нашёл |

Не предлагаю: цитата промпта Jane «…rock‑contact zones.» — это настоящий текст промпта. FR-пары у пунктов 2, 3, 6, 7, 10 менять не нужно: там одного слова в конце нет.

## 5. Все 100 строк из одного слова на последней строке (после № 111)

Показан конец предпоследней строки и **слово, которое осталось одно**.

| № | страница | блок | конец |
|---|---|---|---|
| 1 | jane FR 390 | вступление | …plus dur, et ça demande une méthode en quatre / **étapes.** |
| 2 | jane FR 390 | текст пункта | … génération et garde la même Jane d’un plan à / **l’autre.** |
| 3 | jane FR 390 | значение анатомии | …ges, trois rôles : construction, composition, / **lumière** |
| 4 | jane FR 390 | текст пункта | …ons de le porter : épaule, bandoulière, sac à / **dos.** |
| 5 | jane FR 744 | значение анатомии | … sac coincé en deux points, incliné d’environ / **20°** |
| 6 | jane FR 744 | значение анатомии | …Format 4:5, objectif 50 mm, légère contre- / **plongée** |
| 7 | jane FR 744 | текст пункта | …. Le sac, le visage et les bijoux restent les / **mêmes.** |
| 8 | jane FR 1440 | цитата | …yields only at the two rock- contact / **zones.** |
| 9 | jane FR 1440 | значение анатомии | …ges, trois rôles : construction, composition, / **lumière** |
| 10 | jane FR 1440 | текст эпизода | …dessinées et en le remplaçant dans l’image / **validée.** |
| 11 | jane EN 390 | подпись | …utfit and the same jewellery across the whole / **series.** |
| 12 | jane EN 390 | значение анатомии | …ages, three roles: construction, composition, / **light** |
| 13 | jane EN 390 | текст эпизода | …nt model, with another construction and other / **handles.** |
| 14 | jane EN 390 | текст пункта | …ag, a hang tag and a wax seal that extend the / **brand.** |
| 15 | jane EN 744 | текст пункта | … and the packaging, with no need for the full / **name.** |
| 16 | jane EN 744 | вступление | …is much harder, and it takes a method in four / **steps.** |
| 17 | jane EN 744 | текст пункта | …ng idea, decided before the generator is even / **opened.** |
| 18 | jane EN 744 | текст пункта | …e approved image. Final retouching is done in / **Photoshop.** |
| 19 | jane EN 744 | текст | …lief of the leather folds and the mood of the / **image.** |
| 20 | jane EN 744 | выделенный абзац | …raps, then develop the next two pieces of the / **collection.** |
| 21 | jane EN 1440 | вступление | …the light, the choice of images and the final / **retouching.** |
| 22 | jane EN 1440 | текст пункта | …idea, decided before the generator is even / **opened.** |
| 23 | jane EN 1440 | цитата | …yields only at the two rock- contact / **zones.** |
| 24 | jane EN 1440 | текст пункта | …three ways to carry it: shoulder, crossbody, / **backpack.** |
| 25 | greenly FR 390 | текст пункта | …gn system et un prompt de départ qui cadre la / **demande.** |
| 26 | greenly FR 390 | текст строки | …nettement meilleur que dans le chat avec des / **artefacts.** |
| 27 | greenly FR 390 | текст пункта | … police, une slide trop vide reçoit une photo / **horizontale.** |
| 28 | greenly FR 390 | текст пункта | …s sont au même niveau pour que l’œil ne saute / **pas.** |
| 29 | greenly FR 390 | лид | …relecture humaine, limites / **claires.** |
| 30 | greenly FR 390 | текст этапа | …complétée pour couvrir les besoins des / **présentations.** |
| 31 | greenly FR 390 | текст этапа | …e Design produit, je relis chaque slide et je / **corrige.** |
| 32 | greenly FR 390 | вступление | …t dans le jeu validé ; en rouge, ce qui reste / **verrouillé.** |
| 33 | greenly FR 390 | текст колонки | … au lieu d’inventer une mise en page à chaque / **fois.** |
| 34 | greenly FR 390 | подпись | …d’export. Le style appliqué pour retrouver le / **semi‑bold.** |
| 35 | greenly FR 390 | текст колонки | …lides, mais il n’est pas encore appliqué dans / **Claude.** |
| 36 | greenly FR 390 | текст колонки | …chantillon seulement, sans grille de contrôle / **commune.** |
| 37 | greenly FR 390 | подзаголовок | …Comment je peux automatiser vos / **processus** |
| 38 | greenly FR 390 | текст пункта | …mis à un outil d’IA, et ce qui doit rester en / **dehors.** |
| 39 | greenly FR 744 | выделенный абзац | …ment composer une slide. C’est ce que j’ai dû / **écrire.** |
| 40 | greenly FR 744 | вступление | …ègles en six points, puis construit les blocs / **récurrents.** |
| 41 | greenly FR 744 | текст этапа | …complétée pour couvrir les besoins des / **présentations.** |
| 42 | greenly FR 744 | текст этапа | …e Design produit, je relis chaque slide et je / **corrige.** |
| 43 | greenly FR 744 | текст колонки | …ses et la palette fermée à chaque slide qu’il / **produit.** |
| 44 | greenly FR 744 | текст колонки | …d’une solution qui ne consomme pas trop de / **tokens.** |
| 45 | greenly FR 744 | текст пункта | …ur égale, des numéros alignés sur la première / **ligne.** |
| 46 | greenly FR 744 | вступление | … ne fait pas encore, et ce que je proposerais / **ensuite.** |
| 47 | greenly FR 744 | текст колонки | …que bloc, pour protéger le design dans Claude / **aussi.** |
| 48 | greenly FR 1440 | текст пункта | …puis je contrôle, je corrige et je place les / **photos.** |
| 49 | greenly FR 1440 | текст пункта | …ont on peut modifier le texte sans toucher au / **design.** |
| 50 | greenly FR 1440 | вступление | …es à la main, ces mises à jour sont lentes et / **répétitives.** |
| 51 | greenly FR 1440 | текст строки | … nettement meilleur que dans le chat avec des / **artefacts.** |
| 52 | greenly FR 1440 | текст строки | …e demande simple : la mettre à jour selon les / **guidelines.** |
| 53 | greenly FR 1440 | текст пункта | …les slides, la mise en page ne garde que / **l’essentiel.** |
| 54 | greenly FR 1440 | текст пункта | …complété, ni coupé : seule la mise en page / **change.** |
| 55 | greenly FR 1440 | текст | …e présentation, il reste surtout à changer le / **texte.** |
| 56 | greenly FR 1440 | текст колонки | …l’ancienne présentation dans la nouvelle / **charte.** |
| 57 | greenly FR 1440 | текст колонки | …une par une, avant de la considérer comme / **prête.** |
| 58 | greenly FR 1440 | текст колонки | …que le sens du contenu reste intact après / **coup.** |
| 59 | greenly FR 1440 | текст колонки | …graphique refaits avec sa source avant de le / **valider.** |
| 60 | greenly FR 1440 | текст пункта | …raphique refait est comparé à sa source avant / **validation.** |
| 61 | greenly FR 1440 | текст цифр | …avec le détail de chaque étape et des limites / **connues.** |
| 62 | greenly FR 1440 | текст колонки | …Claude choisirait les photos à partir de leur / **description.** |
| 63 | greenly FR 1440 | текст колонки | …de contrôle commune pour mesurer la / **cohérence.** |
| 64 | greenly FR 1440 | текст | … pour automatiser des tâches de design qui se / **répètent.** |
| 65 | greenly FR 1440 | текст пункта | …pour que l’équipe puisse le reprendre sans / **moi.** |
| 66 | greenly EN 390 | текст пункта | …presentation from scratch, following the same / **rules.** |
| 67 | greenly EN 390 | текст этапа | …one who completed it to cover the needs of / **presentations.** |
| 68 | greenly EN 390 | текст этапа | … correction script for the icons and the font / **weight.** |
| 69 | greenly EN 390 | текст пункта | …‑bold is fixed by an Apps Script written with / **Claude.** |
| 70 | greenly EN 390 | текст пункта | …. It was used by the design team and by other / **teams.** |
| 71 | greenly EN 390 | текст | …low that keeps human control where it matters / **most.** |
| 72 | greenly EN 390 | текст пункта | …fore approval, like the charts redone in this / **workflow.** |
| 73 | greenly EN 744 | текст пункта | …sentation and bring it in line with the brand / **guidelines.** |
| 74 | greenly EN 744 | текст этапа | …one who completed it to cover the needs of / **presentations.** |
| 75 | greenly EN 744 | текст этапа | …sks for an inventory of the slides before any / **production.** |
| 76 | greenly EN 744 | текст этапа | …de Design produces, I read each slide and fix / **it.** |
| 77 | greenly EN 744 | текст этапа | … correction script for the icons and the font / **weight.** |
| 78 | greenly EN 744 | текст колонки | …blocks instead of inventing a new layout each / **time.** |
| 79 | greenly EN 744 | текст колонки | …ate, but it is not yet enforced inside Claude / **itself.** |
| 80 | greenly EN 744 | текст пункта | …human: the AI prepares and proposes, the team / **decides.** |
| 81 | greenly EN 1440 | вступление | …cks and documented instructions for the whole / **team.** |
| 82 | greenly EN 1440 | текст пункта | …system and a starter prompt that frames the / **request.** |
| 83 | greenly EN 1440 | текст пункта | …whose text can be edited without touching the / **design.** |
| 84 | greenly EN 1440 | текст строки | …he quality wasn’t good enough to produce real / **presentations.** |
| 85 | greenly EN 1440 | текст строки | … a simple request: update it according to the / **guidelines.** |
| 86 | greenly EN 1440 | текст пункта | …set, with no exceptions from one slide to the / **next.** |
| 87 | greenly EN 1440 | лид | …layout blocks, human review and clear / **limits.** |
| 88 | greenly EN 1440 | текст колонки | …and the closed palette to every slide it / **produces.** |
| 89 | greenly EN 1440 | текст колонки | …old presentation in line with the new brand / **guidelines.** |
| 90 | greenly EN 1440 | текст колонки | …of a solution that doesn’t use up too many / **tokens.** |
| 91 | greenly EN 1440 | текст колонки | …meaning of the content stays intact / **afterwards.** |
| 92 | greenly EN 1440 | текст цифр | …, with the detail of every step and the known / **limits.** |
| 93 | greenly EN 1440 | текст | …e prompt for the correction script and export / **recommendations.** |
| 94 | greenly EN 1440 | текст колонки | …Claude would pick the photos based on their / **description.** |
| 95 | motion FR 744 | текст | …er le logo et animer l’ensemble dans le temps / **imparti.** |
| 96 | motion FR 744 | текст | …Storyboard, illustrations et animation, de ma / **main.** |
| 97 | motion FR 1440 | описание обложки | …mobiles et web, illustration animée et promos / **courtes.** |
| 98 | motion FR 1440 | текст | …er le logo et animer l’ensemble dans le temps / **imparti.** |
| 99 | motion FR 1440 | текст | …s sous Photoshop pour un effet avant/après au / **toucher.** |
| 100 | motion EN 390 | текст | …e logo and animate everything within the time / **limit.** |

## 6. Проверки

Один запуск `node next/tools/run-checks.mjs` (общий срок 15 минут, у каждой проверки свой срок). Коды — настоящие коды выхода каждой проверки.

Первый запуск: 18 из 19 дали код 0, весь прогон 327 с, общий код 1.

| проверка | код | секунды | срок, с |
|---|---:|---:|---:|
| `tokens-catalog-check` | 0 | 0 | 60 |
| `build-tokens --check` | 0 | 0 | 60 |
| `build-tokens-page --check` | 0 | 0 | 60 |
| `case-json-check` | 0 | 0.1 | 60 |
| `css-check` | 0 | 0.1 | 60 |
| `token-usage-check` | 0 | 0.1 | 60 |
| `font-glyphs --check` | 0 | 0.1 | 60 |
| `old-site-check` | 0 | 0.1 | 60 |
| `next:build:check` | 0 | 0.5 | 120 |
| `content:check` | 0 | 0.1 | 60 |
| `content:build:check` | 0 | 0.2 | 120 |
| `lab-text-check` | 0 | 0 | 120 |
| `lab-compare` | 1 | 326.5 | 480 |
| `keyboard-check` | 0 | 9.9 | 180 |
| `chrome-check` | 0 | 32.6 | 180 |
| `spacing-inventory` | 0 | 2.5 | 180 |
| `spacing-groups` | 0 | 3.8 | 180 |
| `ragged-check` | 0 | 43.1 | 300 |
| `glue-sets now` | 0 | 93.1 | 300 |

**lab-compare, код 1: 35 отличий от лабы.** Все они — следствие № 111:
- **34 места**: блок на одну строку **короче**, чем в лабе. Лаба склеивает короткие и последние слова в браузере, у нас этой склейки больше нет.
- **2 места**: расстояние под таким блоком сдвинулось на ту же одну строку.
- **1 запись стала лишней**: № 76, Greenly FR 600, вступление «Résultats». Оно теперь 3 строки, как в лабе.

По правилу «запись отличий» я записал эти места как № 111 в `next/tools/lab-layout-deviations.json`. Это 22 записи с точным началом текста, видом блока и ширинами, без общих правил. № 76 убрал и закрыл в `docs/catalog-vs-lab.md`. Список мест:

| страница | блок | лаба → у нас, строк |
|---|---|---|
| Jane FR 744, 600, 390 | текст «Pour la lumière, j’ai testé…» | на 1 меньше |
| Jane FR 390 | вступление «Jane ne pose pas…» | 6 → 5 |
| Jane FR 390, Jane EN 390 | цитата «Make the physical compression…» | на 2 меньше |
| Jane EN 744, 600 | выделенный абзац «The challenge…» | 2 → 1 |
| Jane EN 390 | вступление «The logo carries…» | 6 → 5 |
| Jane EN 390 | текст «For the light…» | 4 → 3 |
| Greenly FR 744, 390 | текст этапа «Je place les photos…» | 2 → 1 (на 744 точка этапа сдвинулась вместе с ним) |
| Greenly FR 744, 600 | текст пункта «Sur la trajectoire Net Zéro…» | 3 → 2 |
| Greenly FR 744, 600 | текст «J’ai conservé mes tests…» | 5 → 4 |
| Greenly FR 390 | текст строки «Une ancienne présentation…» | 2 → 1 |
| Greenly FR 390 | вступление «Sur le deck de référence…» | 5 → 4 |
| Greenly EN 744 | выделенный абзац «The real issue…», текст колонки «I validate…» (заголовок «Tables and charts» поднялся) | 2 → 1 |
| Greenly EN 600, 390 | текст «I spotted the slides…» | на 1 меньше |
| Greenly EN 390 | «Next iteration…», «Consistency between…», «A reusable template…» | 2 → 1 |
| Motion EN 1920–1180 | текст «Interactive longread on Readymag…» | 3 → 2 |
| Motion EN 390 | вступление «Two square loops…» | 3 → 2 (картинка h‑motion) |

Повторный запуск только lab-compare после записи:

| проверка | код | секунды | срок, с |
|---|---:|---:|---:|
| `lab-compare` | 0 | 321.7 | 480 |

Записанных отличий 2 186, новых 0. В остальных 18 проверках запись не участвует, их коды из первого запуска остаются.

Что ещё видно в логах:
- `ragged-check` (7 ширин): 47 дыр по новой мерке. Это список для вас, не ошибка.
- `glue-sets now`: цифры те же, что в таблице выше (35 дыр, 100 строк из одного слова).

При записи отчёта я по ошибке ещё раз запустил `run-checks.mjs` целиком (ошибка в моей команде оболочки). Через 2 минуты я сам его остановил. Он ничего не менял и в цифры отчёта не входит.

Замеры шага, отдельно от run-checks, все с общим сроком и выводом «сделано N из M» каждые 30 секунд:
- `node next/tools/glue-sets.mjs --sets before,now,minF --timeout 600`. Код 0, 72 страницы. Сделано два раза, цифры совпали.
- Снимки: 18 блоков × 3 набора = 51 снимок (лимит 100). Одно место повторялось, поэтому снимков меньше 54.
- Проверка правок текста (временный скрипт, вне репозитория): 15 текстов × 3 ширины, срок на страницу 15 с, общий срок 300 с. Код 0.

## 7. Коммиты

- `6f7e669`: правила переносов (№ 111), пересборка шести страниц, проверки (`ragged-check`, `glue-sets`, `glue-sets-pictures`), записи № 111 и закрытие № 76, каталог базы.
- Этот отчёт и картинки `docs/rebuild-step-4.6g/` — следующий коммит. Хэши обоих записаны в журнале `docs/rebuild-plan.md`.
