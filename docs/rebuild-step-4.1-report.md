# Шаг 4.1: новые JSON кейсов Jane, Greenly, Motion (ветка `rebuild/cases`)

Дата: 13-12-2026. План: `docs/rebuild-plan.md`, шаг 4.1. Всё новое лежит в `next/`; старые `content/cases/*.json`, `cases/*/` и старый генератор не тронуты.
Копия отчёта: папка «Cases and Jane» на Маке.

## Для Камилы простыми словами

**Что сделано.** Для каждого из трёх кейсов собран новый файл с содержанием (`next/content/cases/jane.json`, `greenly.json`, `motion.json`) и файл с картинками (`*.sources.json`). Тексты (французский и английский) взяты из лабы такими, какими вы их приняли: 47 замен абзацев, новые описания и вторые строки названий, паспорт проекта на обложке, выноска «Prochaines étapes» у Jane, подписи кода у Greenly, большой текст Greenly перенесён. Всё, что описывало вид (колонки, пропорции, масштабы логотипов, цвета плашек, «влево/вправо»), из этих файлов убрано. Пропорции и точки кадрирования не потеряны: они записаны рядом с картинкой в `*.sources.json`.

**Что проверено.** Видимый текст лабы я снял в браузере (6 снимков: 3 кейса × FR/EN) и сравнил с текстом нового JSON в обе стороны. Расхождений 0. Чтобы убедиться, что сверка вообще что-то ловит, я нарочно испортил одно слово и добавил одно поле вида: сверка сразу показала обе ошибки. Старые проверки сайта остались зелёными. Картинки не обрабатывались.

**Коммиты и пуши.** Jane `a6cffbd`, Greenly `a8500da`, Motion `e78ce17`, каталог и отчёт: в журнале плана. Пуш только ветки `rebuild/cases`. `main` не тронут. Автор коммитов теперь «Kamila Comme» (так вы просили; настроено только в этом репозитории).

**Что ждёт вашего решения.** Вопросы 1–8 в конце отчёта. Главные: возвращать ли убранные в лабе поля `facts` и фото в сетке результатов Greenly; подтвердить названия вариантов блоков; поправить ли карточку Motion «sous After Effects» в блоке «Continuer à explorer».

## Что именно сделано

1. **Новая схема содержания** (`schemaVersion` 2). Тексты `{"fr": …, "en": …}`; поля вида убраны; названия типов новые (`text-6` → `text`, `columns-3` → `principles-list` с вариантом `process`); вариант блока записывается словом.
2. **Тексты как в лабе.** Словарь лабы (a74be87) лежит в `next/tools/lab-replacements.json` (47 замен: FR 23, EN 24). Нашлись все 47: Jane FR 6 / EN 7, Greenly 8 / 8, Motion 9 / 9.
3. **Картинки только прописаны, не обработаны.** Фото световых схем: исходник `jane-light-study-4-schemes-3x2.jpg`, 2528×1696 (измерено `sips`), как есть, без обрезки до 3:2. Кулон: обрезка по 5 % с боков (1145×1374 → 3:4); печать 895×1200 без обрезки, 3:4. «Anatomie»: пропорция 4:5.
4. **Каталог:** `next/base/catalog.md` (новый, список блоков и вариантов). **`docs/case-components.md`:** добавлен раздел «new names»; старая таблица осталась, потому что по ней ещё работают старые страницы и их тест.
5. **Инструменты** (`next/tools/`): `migrate-case.mjs` (перенос), `lab-text-check.mjs` (сверка с лабой), `case-json-check.mjs` (схема: нет полей вида, нет старых имён, нет прямых апострофов), `text-delta.mjs`, `inventory.mjs`, `report-4-1.mjs`.

### Поля вида, которые убраны (сколько раз было в старом JSON)

| Поле | Jane | Greenly | Motion | Куда ушло |
| --- | --- | --- | --- | --- |
| `span` (колонки) | 20 | 12 | 3 | правило блока в базе |
| `ratio`, `ratioMobile` | 5 + 1 | 0 | 8 | рядом с картинкой, `*.sources.json`, ключ `frame` (у видео пропорцию задаёт вариант) |
| `focus`, `focusMobile`, `headTop`, `minVisible` | 15, 2, 6, 5 | 0 | 0 | туда же |
| `scale` (логотипы) | 3 | 0 | 0 | слово `shape` (vertical / horizontal / symbol): размер задаёт база |
| `tone` (плашки) | 0 | 4 | 0 | база |
| `side`, `mobile`, `grid`, `layout`, `mode`, `plates`, `slider`, `format` | side 6, mobile 1, format 3 | grid 1, layout 1, mode 2, plates 2, slider 3 | mode 6 | вариант блока словом, либо база |
| `facts` (на обложке) | 1 | 1 | 0 | лаба не показывает, убрано (вопрос 1) |

Прямых апострофов в текстах (между буквами): было Jane 17, Greenly 0, Motion 33; стало 1 / 0 / 0 (везде `’`; прямой `'` остался только в коде и промптах, по приложению Д).

## Таблицы «было в JSON → стало (как в лабе)»

Колонка «Было» берётся из старого JSON на `main`, «Стало» из нового. «—» в «было» значит, что в старом JSON этого не было; «—» в «стало» значит, что убрано. Абзацы, которых нет в таблице, не менялись.

### Jane

Замен абзацев по словарю лабы: FR 6, EN 7. Полей вида в старом JSON: `facts` 1, `span` 20, `side` 6, `focus` 15, `headTop` 6, `ratio` 5, `minVisible` 5, `format` 3, `scale` 3, `mobile` 1, `ratioMobile` 1, `focusMobile` 2; в новом JSON их 0.

**FR**

| № | Где | Было в JSON | Стало (как в лабе) |
| --- | --- | --- | --- |
| 1 | глава 0: список «Type, Année, Rôle, Livrables, Outils» (заменён паспортом) | Type : Projet personnel, concept de marque \| Année : Novembre 2026, 3 semaines \| Rôle : Concept, identité, design produit, direction artistique, retouche \| Livrables : Logo, palette, sac, campagne, packaging \| Outils : ChatGPT, Nano Banana, Photoshop | — (паспорт на обложке; строка «Rôle» длиннее 40 знаков не показывается) |
| 2 | обложка: вторая строка названия (курсив) | — | une marque et son sac |
| 3 | обложка: описание под названием | Une marque d’accessoires et son premier sac, imaginés de zéro avec l’IA générative. | Logo, identité et visuels, imaginés de zéro avec l’IA générative. La marque explore la féminité au-delà des définitions figées. |
| 4 | обложка: первый тег | IA générative & prompting | IA générative |
| 5 | обложка: паспорт, строка «Type» | строка списка главы 0 | Type : Projet personnel, concept de marque |
| 6 | обложка: паспорт, строка «Année» | строка списка главы 0 | Année : Novembre 2026, 3 semaines |
| 7 | обложка: паспорт, строка «Livrables» | строка списка главы 0 | Livrables : Logo, palette, sac, campagne, packaging |
| 8 | обложка: паспорт, строка «Outils» | строка списка главы 0 | Outils : ChatGPT, Nano Banana, Photoshop |
| 9 | обложка: поле facts (в лабе не видно, убрано из JSON) | Disciplines : IA générative & prompting · Direction artistique · Identité de marque · Design produit \| Mon rôle : Concept, identité, design produit, direction artistique, retouche | — |
| 10 | большой текст (lead) главы 0 | La jungle ne suit pas les règles. Jane non plus. Trouve ta Jane est une marque d’accessoires qui explore la féminité au-delà des définitions figées. Sa première pièce est un sac sculptural inspiré des lianes. | — (убран, его роль у цитаты) |
| 11 | цитата: жирным только ключевые слова, остальное курсив | — | ключевые слова: subtle but unmistakable. · two rock-contact zones. (текст цитаты английский в обоих языках) |
| 12 | вступление «Anatomie d’un prompt» | Voici le prompt complet d’un autre plan de la série : le sac suspendu entre deux rochers, « La douceur sous pression ». Chaque ligne a un rôle : les références fixent construction, composition et lumière, les verrous protègent le sac, la caméra décrit la photo et les interdits écartent le reste. | Voici le prompt complet du plan C : le sac suspendu entre deux rochers, « La douceur sous pression ». |
| 13 | Bilan: пункт «Compétences» убран | Compétences : Direction artistique, identité de marque, design produit, prompting, contrôle qualité et retouche : chaque étape du projet est passée entre mes mains. | — |
| 14 | Bilan: пункт «Prochaines étapes» из списка → выноска под списком; список из 4 пунктов (2×2) | Prochaines étapes : Prototyper le sac pour vérifier les volumes et le confort des anses, puis développer les deux pièces suivantes de la collection. | выноска «Prochaines étapes :» Prototyper le sac pour vérifier les volumes et le confort des anses, puis développer les deux pièces suivantes de la collection. |
| 15 | абзац лабы (nature-to-form / chapter-intro) | Les lianes se tordent et se croisent sans aucun plan. J’en ai tiré le principe du sac : des anses tubulaires en cuir, portées parallèles ou entrelacées, et un corps aux plis asymétriques. Les images suivent ce passage de la liane à l’anse, puis au sac complet. | Les lianes se tordent et se croisent sans aucun plan. J’en ai tiré le principe du sac : des anses tubulaires en cuir, portées parallèles ou entrelacées, et un corps aux plis asymétriques. |
| 16 | абзац лабы (designing-with-ai / chapter-intro) | Générer une belle image, c’est facile. Garder la même direction artistique sur toute une série, c’est beaucoup plus dur, et ça demande une méthode. La mienne a quatre étapes : fixer les références, décider de l’image, guider le générateur, puis corriger un seul élément à la fois. | Générer une belle image, c’est facile. Garder la même direction artistique sur toute une série, c’est beaucoup plus dur, et ça demande une méthode en quatre étapes. |
| 17 | абзац лабы (designing-with-ai / text) | Pour la lumière, j’ai testé quatre géométries sur la même pièce : le portail, la faille, l’ombre découpée et l’impact. Le sac et la matière restent identiques, seule la lumière change, et c’est elle qui décide du relief des plis du cuir et de l’ambiance de l’image. | Pour la lumière, j’ai testé quatre géométries sur la même pièce. Le sac et la matière restent identiques, seule la lumière change, et c’est elle qui décide du relief des plis du cuir et de l’ambiance de l’image. |
| 18 | абзац лабы (designing-with-ai / image-full) | A Le portail · B La faille · C L’ombre découpée · D L’impact. Une pièce, quatre géométries de lumière. | A Le portail · B La faille · C L’ombre découpée · D L’impact. |
| 19 | абзац лабы (designing-with-ai / text) | Une série générée par l’IA ne sort jamais propre du premier coup. Voici quatre erreurs de cette série : ce qui n’allait pas, comment je l’ai corrigé et le prompt utilisé. À chaque fois, je corrige un seul élément à partir de l’image validée, pour ne pas casser le reste. | Une série générée par l’IA ne sort jamais propre du premier coup. Voici ce qui n’allait pas dans celle-ci et comment je l’ai corrigé. |
| 20 | абзац лабы (outcome / chapter-intro) | Une marque complète : l’identité, le produit, l’image et le packaging viennent du même univers et peuvent accueillir les prochaines pièces. Sur 90 générations, j’ai gardé 24 images, et le même visage, le même sac et la même lumière tiennent sur toute la série. | Une marque complète, qui peut accueillir les prochaines pièces. Sur 90 générations, j’ai gardé 24 images. |

**EN**

| № | Где | Было в JSON | Стало (как в лабе) |
| --- | --- | --- | --- |
| 1 | глава 0: список «Type, Année, Rôle, Livrables, Outils» (заменён паспортом) | Type: Personal project, brand concept \| Year: November 2026, 3 weeks \| Role: Concept, identity, product design, art direction, retouching \| Deliverables: Logo, palette, bag, campaign, packaging \| Tools: ChatGPT, Nano Banana, Photoshop | — (паспорт на обложке; строка «Rôle» длиннее 40 знаков не показывается) |
| 2 | обложка: вторая строка названия (курсив) | — | a brand and its bag |
| 3 | обложка: описание под названием | An accessories brand and its first bag, imagined from scratch with generative AI. | Logo, identity and visuals, imagined from scratch with generative AI. The brand explores femininity beyond fixed definitions. |
| 4 | обложка: первый тег | Generative AI & prompting | Generative AI |
| 5 | обложка: паспорт, строка «Type» | row of the list of chapter 0 | Type: Personal project, brand concept |
| 6 | обложка: паспорт, строка «Année» | row of the list of chapter 0 | Year: November 2026, 3 weeks |
| 7 | обложка: паспорт, строка «Livrables» | row of the list of chapter 0 | Deliverables: Logo, palette, bag, campaign, packaging |
| 8 | обложка: паспорт, строка «Outils» | row of the list of chapter 0 | Tools: ChatGPT, Nano Banana, Photoshop |
| 9 | обложка: поле facts (в лабе не видно, убрано из JSON) | Disciplines: Generative AI & prompting · Art direction · Brand identity · Product design \| My role: Concept, identity, product design, art direction, retouching | — |
| 10 | большой текст (lead) главы 0 | The jungle doesn’t follow rules. Neither does Jane. Trouve ta Jane is an accessories brand exploring femininity beyond fixed definitions. Its first piece is a sculptural bag inspired by lianas. | — (убран, его роль у цитаты) |
| 11 | цитата: жирным только ключевые слова, остальное курсив | — | key words: subtle but unmistakable. · two rock-contact zones. (the quote is English in both languages) |
| 12 | вступление «Anatomie d’un prompt» | This is the full prompt of another shot in the series: the bag hanging between two rocks, “Softness under pressure”. Every line has a job: the references fix construction, composition and light, the locks protect the bag, the camera describes the photo and the bans rule out the rest. | Here is the full prompt of shot C: the bag hanging between two rocks, “Softness under pressure”. |
| 13 | Bilan: пункт «Compétences» убран | Skills: Art direction, brand identity, product design, prompting, quality control and retouching: every stage of the project went through my hands. | — |
| 14 | Bilan: пункт «Prochaines étapes» из списка → выноска под списком; список из 4 пунктов (2×2) | Next steps: Prototype the bag to check its volumes and the comfort of the straps, then develop the next two pieces of the collection. | callout «Next steps:» Prototype the bag to check its volumes and the comfort of the straps, then develop the next two pieces of the collection. |
| 15 | абзац лабы (nature-to-form / chapter-intro) | Lianas twist and cross without any plan. I took the principle of the bag from them: tubular leather handles, worn parallel or intertwined, and a body with asymmetric folds. The images follow this move from the liana to the handle, then to the whole bag. | Lianas twist and cross without any plan. I took the principle of the bag from them: tubular leather handles, worn parallel or intertwined, and a body with asymmetric folds. |
| 16 | абзац лабы (designing-with-ai / chapter-intro) | Generating a good image is easy. Keeping the same art direction across a whole series is much harder and takes a method. Mine has four steps: fix the references, decide the image, guide the generator, then correct one element at a time. | Generating a good image is easy. Keeping the same art direction across a whole series is much harder, and it takes a method in four steps. |
| 17 | абзац лабы (designing-with-ai / text) | For the light, I tested four geometries on the same piece: the portal, the crack, the cut-out shadow and the impact. The bag and the material stay identical, only the light changes, and it is the light that decides the relief of the leather folds and the mood of the image. | For the light, I tested four geometries on the same piece. The bag and the material stay identical, only the light changes, and it is the light that decides the relief of the leather folds and the mood of the image. |
| 18 | абзац лабы (designing-with-ai / image-full) | A The portal · B The fissure · C Shadow cut · D The impact. One piece, four geometries of light. | A The portal · B The fissure · C Shadow cut · D The impact. |
| 19 | абзац лабы (designing-with-ai / text) | A series generated by AI never comes out clean the first time. Here are four errors from this series: what went wrong, how I fixed it and the prompt I used. Each time I correct one element only, starting from the validated image, so that I do not break the rest. | A series generated by AI never comes out clean the first time. Here is what went wrong in this one and how I fixed it. |
| 20 | абзац лабы (outcome / chapter-intro) | A complete brand: identity, product, image and packaging come from the same world and can welcome the next pieces. Out of 90 generations I kept 24 images, and the same face, the same bag and the same light hold across the whole series. | A complete brand that can welcome the next pieces. Out of 90 generations I kept 24 images. |
| 21 | абзац лабы (outcome / principles-list) | A campaign in natural settings and in the studio, product shots and a light study. The bag, the face and the jewellery stay the same. | A campaign in natural settings and in studio, product shots and a light study. The bag, the face and the jewellery stay the same. |

### Greenly (Workflow Claude)

Замен абзацев по словарю лабы: FR 8, EN 8. Полей вида в старом JSON: `facts` 1, `slider` 3, `span` 12, `grid` 1, `layout` 1, `mode` 2, `plates` 2, `tone` 4; в новом JSON их 0.

**FR**

| № | Где | Было в JSON | Стало (как в лабе) |
| --- | --- | --- | --- |
| 1 | обложка: вторая строка названия (курсив) | Workflow Claude / pour Google Slides | pour Google Slides |
| 2 | обложка: описание под названием | Du Google Slides hétérogène à un workflow Claude documenté, que toute l’équipe peut reprendre. | Refondre ou créer une présentation en suivant un process documenté : règles de marque, blocs réutilisables, relecture humaine et limites claires. |
| 3 | обложка: паспорт, строка «Type» | — | Type : Projet en entreprise, Greenly |
| 4 | обложка: паспорт, строка «Année» | — | Année : 2026, 2 à 3 semaines |
| 5 | обложка: паспорт, строка «Rôle» | — | Rôle : Brand Designer |
| 6 | обложка: паспорт, строка «Livrables» | — | Livrables : Workflow Claude, règles, blocs de mise en page, mode d’emploi |
| 7 | обложка: поле facts (в лабе не видно, убрано из JSON) | Rôle : Brand Designer chez Greenly | — |
| 8 | большой текст (lead): из главы «Le projet» в конец главы «Règles et blocs», первая фраза убрана, жирным только ключевые слова | Une présentation simple de 20 slides : 6 h à la main, 1 h à 1 h 30 avec le workflow. J’ai transformé des années de Google Slides hétérogènes en un workflow Claude documenté : règles de marque, blocs de mise en page réutilisables, relecture humaine, limites claires. | J’ai transformé des années de Google Slides hétérogènes en un workflow Claude documenté : règles de marque, blocs de mise en page réutilisables, relecture humaine, limites claires. |
| 9 | пункт «Graphiques dans Google Docs» | Des documents ne contenaient que du texte et des captures de graphiques. J’ai amélioré la mise en forme (couverture, séparateurs, numéros de chapitre) et créé un modèle réutilisable. J’ai ensuite proposé un skill : d’abord lui apprendre nos types de graphiques, puis lui faire repérer dans un document les chiffres à visualiser. Les erreurs concernaient surtout le design, par exemple les annotations de parts trop étroites. La vérification des chiffres restait visuelle : c’est le premier point que je renforcerais. Une personne d’une autre équipe l’a utilisé. | Un modèle réutilisable et un skill qui repère dans un document les chiffres à visualiser, déjà utilisé par une autre équipe. |
| 10 | вступление под заголовком «Premiers tests» | J’ai testé en trois étapes pour voir où Claude était utile et où il ne suffisait pas. D’abord le chat avec des artefacts : utile pour réfléchir, mais pas pour produire de vraies présentations. Ensuite Claude Design avec le design system existant : nettement mieux. Enfin un premier cas réel, avec une ancienne présentation et une demande simple. | J’ai testé en trois étapes pour voir où Claude était utile et où il ne suffisait pas. |
| 11 | вступление под заголовком «Autres initiatives» | J’ai aussi utilisé Claude en dehors de ce workflow, pour automatiser des tâches de design qui se répètent : la mise en forme de graphiques dans des documents Google Docs, avec un modèle réutilisable et un skill que j’ai proposé, et la refonte de la roadmap design, utilisée ensuite par l’équipe design et d’autres équipes. | J’ai aussi utilisé Claude en dehors de ce workflow, pour automatiser des tâches de design qui se répètent. |
| 12 | вступление главы «Limites et suite» | Voici ce que le workflow ne fait pas encore, et ce que je proposerais ensuite. Trois limites : les photos placées à la main, le verrouillage absent de Claude et une cohérence testée sur un petit échantillon seulement. Pour chacune, j’ai une étape concrète à tester. | Voici ce que le workflow ne fait pas encore, et ce que je proposerais ensuite. |
| 13 | блок кода: метка над кодом убрана (подзаголовок над ним уже называет блок) | Prompt de refonte | — |
| 14 | блок кода: метка и заметка → одна подпись под плашкой | Extrait du script d’export / Le style appliqué pour retrouver le semi-bold. | Extrait du script d’export. Le style appliqué pour retrouver le semi-bold. |
| 15 | сетка результатов: фото убрано (как в лабе) | файл greenly-resultats-photo-small-case | — |
| 16 | абзац лабы (probleme / text) | Le résultat était prometteur, mais pas livrable : tailles de texte mélangées, titres qui changeaient de place, slides trop vides ou trop pleines. | Le résultat était prometteur, mais pas livrable. |
| 17 | абзац лабы (blocs / chapter-intro) | Le design system décrivait la marque, mais pas comment composer une slide. Je l’ai écrit : tailles de texte, palette et icônes fermées, aucun filet décoratif, slides trop denses découpées, texte d’origine intact, lignes alignées dans les comparatifs. Avec ces règles, j’ai ensuite construit les blocs récurrents, de la couverture à la clôture. | J’ai donc écrit ces règles en six points, puis construit les blocs récurrents. |
| 18 | абзац лабы (workflow / chapter-intro) | Voici le workflow, du design system jusqu’à l’export, avec une relecture humaine au milieu. Claude produit, je relis chaque slide et je corrige avant l’export. Quand une erreur revient, j’en fais une nouvelle règle écrite, comme ça je ne corrige pas deux fois la même chose. | Voici le workflow, du design system jusqu’à l’export, avec une relecture humaine au milieu. Une erreur qui revient devient une règle écrite : je ne corrige jamais deux fois la même chose. |
| 19 | абзац лабы (workflow / track) | Claude Design produit, je relis chaque slide et je corrige, puis chaque erreur récurrente devient une nouvelle règle. | Claude Design produit, je relis chaque slide et je corrige. |
| 20 | абзац лабы (qui-fait-quoi / chapter-intro) | Claude exécute et propose, je contrôle et je décide. Chaque tâche a un responsable clair et la décision finale reste toujours humaine. Claude applique les règles et recompose les contenus dans les blocs ; moi, je relis chaque slide, je place les photos et je valide les découpages. | Claude exécute et propose, je contrôle et je décide : la décision finale reste toujours humaine. |
| 21 | абзац лабы (blocages / chapter-intro) | Voici ce qui a coincé, ce que j’ai changé dans les règles et ce qui reste ouvert. Chaque blocage est devenu une règle ou une vérification, pour ne pas retomber dans le même piège. Les plus parlants : les slides trop denses, les colonnes mal alignées, un graphique « propre » mais faux et l’export vers Google Slides. | Voici ce qui a coincé, ce que j’ai changé dans les règles et ce qui reste ouvert. Chaque blocage est devenu une règle ou une vérification, pour ne pas retomber dans le même piège. |
| 22 | абзац лабы (blocages / principles-list) | Les icônes absentes de Google Slides sont intégrées en PNG. Les icônes et les ligatures altérées sont à contrôler après chaque export. Le semi-bold altéré est corrigé par un script Apps Script écrit avec Claude. | Les icônes manquantes sont intégrées en PNG. Après chaque export, je contrôle les icônes et les ligatures altérées. Le semi-bold est corrigé par un script Apps Script écrit avec Claude. |
| 23 | абзац лабы (suite / principles-list) | La validation créative et la validation réglementaire restent toujours humaines : l’IA prépare et propose, l’équipe décide. | Les deux restent toujours humaines : l’IA prépare et propose, l’équipe décide. |

**EN**

| № | Где | Было в JSON | Стало (как в лабе) |
| --- | --- | --- | --- |
| 1 | обложка: вторая строка названия (курсив) | Workflow Claude / for Google Slides | for Google Slides |
| 2 | обложка: описание под названием | From messy Google Slides to a documented Claude workflow the whole team can take over. | Rework or create a presentation by following a documented process: brand rules, reusable blocks, human review and clear limits. |
| 3 | обложка: паспорт, строка «Type» | — | Type: In-house project, Greenly |
| 4 | обложка: паспорт, строка «Année» | — | Year: 2026, 2 to 3 weeks |
| 5 | обложка: паспорт, строка «Rôle» | — | Role: Brand Designer |
| 6 | обложка: паспорт, строка «Livrables» | — | Deliverables: Claude workflow, written rules, layout blocks, user guide |
| 7 | обложка: поле facts (в лабе не видно, убрано из JSON) | Role: Brand Designer at Greenly | — |
| 8 | большой текст (lead): из главы «Le projet» в конец главы «Règles et blocs», первая фраза убрана, жирным только ключевые слова | A simple 20-slide presentation takes 6 hours by hand and 1 to 1.5 hours with the workflow. I turned years of mismatched Google Slides into one documented Claude workflow: brand rules, reusable page-layout blocks, human review and clear limits. | I turned years of mismatched Google Slides into one documented Claude workflow: brand rules, reusable page-layout blocks, human review and clear limits. |
| 9 | пункт «Graphiques dans Google Docs» | Some documents contained only text and screenshots of charts. I improved the layout (cover, dividers, chapter numbers) and created a reusable template. I then proposed a skill: first teach it our chart types, then have it spot the figures worth visualising in a document. The mistakes were mostly about design, for example share annotations that were too narrow. Checking the figures was still done visually: that is the first point I would strengthen. Someone from another team used it. | A reusable template and a skill that spots the figures to visualise in a document, already used by another team. |
| 10 | вступление под заголовком «Premiers tests» | I tested in three steps to see where Claude was useful and where it was not enough. First the chat with artifacts: useful for thinking, but not for producing real presentations. Then Claude Design with the existing design system: clearly better. Finally a first real case, with an old presentation and a simple request. | I tested in three steps to see where Claude was useful and where it was not enough. |
| 11 | вступление под заголовком «Autres initiatives» | I also used Claude outside this workflow, to automate design tasks that keep coming back: chart formatting in Google Docs documents, with a reusable template and a skill that I proposed, and the redesign of the design roadmap, later used by the design team and other teams. | I also used Claude outside this workflow, to automate design tasks that keep coming back. |
| 12 | вступление главы «Limites et suite» | Here is what the workflow does not do yet, and what I would suggest next. Three limits: photos placed by hand, locking that is missing in Claude and consistency tested on a small sample only. For each one, I have a concrete step to test. | Here is what the workflow does not do yet, and what I would suggest next. |
| 13 | блок кода: метка над кодом убрана (подзаголовок над ним уже называет блок) | Redesign prompt | — |
| 14 | блок кода: метка и заметка → одна подпись под плашкой | Excerpt of the export script / The style applied to get the semi-bold back. | Excerpt of the export script. The style applied to get the semi-bold back. |
| 15 | сетка результатов: фото убрано (как в лабе) | файл greenly-resultats-photo-small-case | — |
| 16 | абзац лабы (probleme / text) | The result was promising but not deliverable: mixed text sizes, titles that moved around, slides that were too empty or too full. | The result was promising, but not deliverable. |
| 17 | абзац лабы (blocs / chapter-intro) | The design system described the brand, but not how to compose a slide. I wrote that down: fixed text sizes, palette and icons, no decorative lines, dense slides split, original text left intact, rows aligned in comparisons. With these rules I then built the recurring blocks, from the cover to the closing slide. | So I wrote these rules in six points, then built the recurring blocks. |
| 18 | абзац лабы (workflow / chapter-intro) | Here is the workflow, from the design system to the export, with a human review in the middle. Claude produces, I read through each slide and fix it before the export. When an error comes back, I turn it into a new written rule, so I never fix the same thing twice. | Here is the workflow, from the design system to the export, with a human review in the middle. An error that comes back becomes a written rule: I never fix the same thing twice. |
| 19 | абзац лабы (workflow / track) | Claude Design produces, I read each slide and fix it, then every recurring mistake becomes a new rule. | Claude Design produces, I read each slide and fix it. |
| 20 | абзац лабы (qui-fait-quoi / chapter-intro) | Claude carries out and proposes, I check and decide. Every task has a clear owner and the final decision is always human. Claude applies the rules and recomposes the content in the blocks; I read every slide, place the photos and approve the splits. | Claude carries out and proposes, I check and decide: the final decision always stays human. |
| 21 | абзац лабы (blocages / chapter-intro) | Here is what got stuck, what I changed in the rules and what is still open. Every blocker became a rule or a check, so I would not fall into the same trap again. The most telling: slides that were too dense, misaligned columns, a “clean” but wrong chart and the export to Google Slides. | Here is what got stuck, what I changed in the rules and what is still open. Every blocker became a rule or a check, so I would not fall into the same trap again. |
| 22 | абзац лабы (blocages / principles-list) | Icons missing from Google Slides are embedded as PNG. Altered icons and ligatures need checking after each export. The altered semi-bold is fixed by an Apps Script written with Claude. | Missing icons are embedded as PNG. After each export, I check for altered icons and ligatures. The semi-bold is fixed by an Apps Script written with Claude. |
| 23 | абзац лабы (suite / principles-list) | Creative and regulatory approval always stay human: the AI prepares and proposes, the team decides. | Both always stay human: the AI prepares and proposes, the team decides. |

### Motion

Замен абзацев по словарю лабы: FR 9, EN 9. Полей вида в старом JSON: `span` 3, `mode` 6, `ratio` 8; в новом JSON их 0.

**FR**

| № | Где | Было в JSON | Стало (как в лабе) |
| --- | --- | --- | --- |
| 1 | глава 0: список с данными проекта (лаба прячет, паспорт взят из данных лабы) | Type : Motion design \| Rôle : Motion designer, direction créative | — |
| 2 | обложка: вторая строка названия (курсив) | — | une sélection d’animations |
| 3 | обложка: описание под названием | Sélection de mes animations : narration, interface, typographie cinétique et promos courtes. | Animations narratives, mobiles et web, illustration animée et promos courtes. |
| 4 | обложка: паспорт, строка «Type» | — | Type : Sélection d’animations |
| 5 | обложка: паспорт, строка «Année» | — | Année : 2024–2026 |
| 6 | обложка: паспорт, строка «Rôle» | — | Rôle : Motion designer, direction créative |
| 7 | обложка: паспорт, строка «Outils» | — | Outils : After Effects, Readymag, Midjourney, Photoshop |
| 8 | абзац лабы (narratif / chapter-intro) | Deux pièces où l'animation porte le récit. Inside out est une campagne de sensibilisation à la santé mentale, racontée en collage animé ; Rise est une pièce de typographie cinétique, conçue de l'idée à l'animation finale en une journée de brief. Les deux sont réalisées sous After Effects. | Deux pièces où l'animation porte le récit. |
| 9 | абзац лабы (narratif / text) | Campagne de sensibilisation à la santé mentale sur l'anxiété sociale et le débordement d'émotions. Scénario, direction visuelle et animation sont les miens, en collage : yeux et lèvres découpés, papier froissé. Réalisée sous After Effects pour un concours motion entre les écoles du réseau My Digital School, où elle a obtenu la 2e place du jury. | Campagne de sensibilisation à la santé mentale sur l'anxiété sociale et le débordement d'émotions. Scénario, direction visuelle et animation sont les miens, en collage : yeux et lèvres découpés, papier froissé. Réalisée pour un concours motion entre les écoles du réseau My Digital School, où elle a obtenu la 2e place du jury. |
| 10 | абзац лабы (narratif / text) | Typographie cinétique de 40 secondes, réalisée sous After Effects dans le cadre d'un brief imposé de 7 heures : il fallait imaginer l'univers visuel, écrire le scénario, dessiner le logo et animer l'ensemble dans le temps imparti. | Typographie cinétique de 40 secondes, dans le cadre d'un brief imposé de 7 heures : il fallait imaginer l'univers visuel, écrire le scénario, dessiner le logo et animer l'ensemble dans le temps imparti. |
| 11 | абзац лабы (mobile / chapter-intro) | Deux pièces pensées pour l'écran du téléphone. L'animation de Tour de parole montre le parcours de l'utilisateur et les transitions entre les écrans, pour guider l'attention sans ralentir la lecture ; le promo Surf tient en seize secondes, en plein format vertical, avec du son. | Deux pièces pensées pour l'écran du téléphone. |
| 12 | абзац лабы (mobile / video) | Promo en plein format vertical, avec du son, conçue pour le téléphone : une idée, seize secondes. | Promo en plein format vertical, avec du son : une idée, seize secondes. |
| 13 | абзац лабы (illustration / text) | Animation de 27 secondes pour l'Atelier Gargantua, qui réunit cuisine et céramique à Paris. Le personnage-logo, dessiné d'abord en croquis puis à la main, change d'accessoires selon les activités : atelier, bistrot, boutique. Storyboard, illustrations et animation sous After Effects, de ma main. | Animation de 27 secondes pour l'Atelier Gargantua, qui réunit cuisine et céramique à Paris. Le personnage-logo, dessiné d'abord en croquis puis à la main, change d'accessoires selon les activités : atelier, bistrot, boutique. Storyboard, illustrations et animation, de ma main. |
| 14 | абзац лабы (promos / chapter-intro) | Deux boucles carrées de dix secondes pour D-Lab et Mon marché : un produit, une idée, comprise dès les premières secondes. Les deux tournent en boucle et sans son, pour se lire d'un coup d'œil dans un flux ou sur une page produit. Réalisées sous After Effects. | Deux boucles carrées : un produit, une idée, comprise dès les premières secondes. Elles tournent sans son, pour se lire d'un coup d'œil dans un flux ou sur une page produit. |
| 15 | абзац лабы (promos / video) | D-Lab : promo produit, 10 s, After Effects | D-Lab · 10 s |
| 16 | абзац лабы (promos / video) | Mon marché : promo produits locaux, 10 s, After Effects | Mon marché · 10 s |

**EN**

| № | Где | Было в JSON | Стало (как в лабе) |
| --- | --- | --- | --- |
| 1 | глава 0: список с данными проекта (лаба прячет, паспорт взят из данных лабы) | Type: Motion design \| Role: Motion designer, creative direction | — |
| 2 | обложка: вторая строка названия (курсив) | — | a selection of animations |
| 3 | обложка: описание под названием | A selection of my animations: narrative, interface, kinetic typography and short promos. | Narrative, mobile and web animations, animated illustration and short promos. |
| 4 | обложка: паспорт, строка «Type» | — | Type: Selection of animations |
| 5 | обложка: паспорт, строка «Année» | — | Year: 2024–2026 |
| 6 | обложка: паспорт, строка «Rôle» | — | Role: Motion designer, creative direction |
| 7 | обложка: паспорт, строка «Outils» | — | Tools: After Effects, Readymag, Midjourney, Photoshop |
| 8 | абзац лабы (narratif / chapter-intro) | Two pieces where animation carries the story. Inside out is an awareness campaign about mental health, told as an animated collage; Rise is a kinetic typography piece, conceived from the idea to the final animation within a one-day brief. Both were made in After Effects. | Two pieces where animation carries the story. |
| 9 | абзац лабы (narratif / text) | Awareness campaign about mental health, focusing on social anxiety and overflowing emotions. Script, art direction and animation are all mine, done as a collage: cut-out eyes and lips, crumpled paper. Made in After Effects for a motion contest between My Digital School network schools, where it won the jury's 2nd place. | Awareness campaign about mental health, focusing on social anxiety and overflowing emotions. Script, art direction and animation are all mine, done as a collage: cut-out eyes and lips, crumpled paper. Made for a motion contest between My Digital School network schools, where it won the jury's 2nd place. |
| 10 | абзац лабы (narratif / text) | A 40-second kinetic typography piece, made in After Effects for a set 7-hour brief: I had to invent the visual world, write the script, draw the logo and animate everything within the time limit. | A 40-second kinetic typography piece, for a set 7-hour brief: I had to invent the visual world, write the script, draw the logo and animate everything within the time limit. |
| 11 | абзац лабы (mobile / chapter-intro) | Two pieces designed for the phone screen. The Tour de parole animation shows the user journey and the transitions between screens, guiding attention without slowing down reading; the Surf promo runs sixteen seconds, in full vertical format, with sound. | Two pieces designed for the phone screen. |
| 12 | абзац лабы (mobile / video) | Promo in full vertical format, with sound, designed for the phone: one idea, sixteen seconds. | Promo in full vertical format, with sound: one idea, sixteen seconds. |
| 13 | абзац лабы (illustration / text) | 27-second animation for Atelier Gargantua, which brings together cooking and ceramics in Paris. The logo character, drawn first as sketches and then by hand, changes accessories according to the activity: workshop, bistro, shop. Storyboard, illustrations and animation in After Effects, all by me. | 27-second animation for Atelier Gargantua, which brings together cooking and ceramics in Paris. The logo character, drawn first as sketches and then by hand, changes accessories according to the activity: workshop, bistro, shop. Storyboard, illustrations and animation, all by me. |
| 14 | абзац лабы (promos / chapter-intro) | Two square ten-second loops for D-Lab and Mon marché: one product, one idea, understood within the first seconds. Both loop without sound, so they read at a glance in a feed or on a product page. Made in After Effects. | Two square loops: one product, one idea, understood within the first seconds. They run without sound, so they read at a glance in a feed or on a product page. |
| 15 | абзац лабы (promos / video) | D-Lab: product promo, 10 s, After Effects | D-Lab · 10 s |
| 16 | абзац лабы (promos / video) | Mon marché: local products promo, 10 s, After Effects | Mon marché · 10 s |

## Картинки в `*.sources.json`

| Картинка | Что записано | Основание |
| --- | --- | --- |
| `jane-designing-with-ai-photo-light-study-4-schemes` | файл `final images/light study/jane-light-study-4-schemes-3x2.jpg`, размер 2528×1696, без обрезки | приложение, часть Г; решение Камилы 13-12 |
| `jane-identity-detail-charm` (кулон) | `frame.ratio` 3:4, `crop` x 0,05 / w 0,9 (по 5 % с боков), размер 1145×1374 | часть Г (1374 × 0,75 = 1030,5 = 90 % от 1145) |
| `jane-identity-detail-paper-wax-seal` (печать) | `frame.ratio` 3:4, размер 895×1200 | часть Г |
| `jane-designing-with-ai-photo-light-study-c-shadow-cut` («Anatomie») | `frame.ratio` 4:5 | часть Г |
| `greenly-resultats-photo-small-case` | перенесено в `unused` (файл записан, на странице не стоит) | как в лабе; вопрос 2 |
| все остальные | `ratio`, `ratioMobile`, `focus`, `focusMobile`, `headTop`, `minVisible` из старого JSON: ключ `frame` | перенос без потерь; пиксельную обрезку считаю в шаге 4.3 |

Конфликтов (одна картинка с разными пропорциями в двух блоках): 0.

## Автосверка видимого текста: лаба (a74be87) и новый JSON

Снимки лабы: `next/lab-text/` (сняты в браузере с включёнными патчами лабы; вкладки эпизодов ИИ у Jane открыты все, чтобы видеть весь текст). Команда: `node next/tools/lab-text-check.mjs`.
Пробелы, неразрывные пробелы, типографские кавычки и знаки `: ; ? ! « » ·` не сравниваются (их ставит генератор, приложение Д). Интерфейс страницы (навбар, номера глав, «Avant/Après», «Problème/Méthode», «Fait.», блок «Continuer à explorer», подвал) вынесен в `next/tools/lab-ui.json`.

| Кейс | Язык | Строк JSON | Элементов в лабе | Только в JSON | Только в лабе |
| --- | --- | --- | --- | --- | --- |
| Jane | FR | 117 | 174 | 0 | 0 |
| Jane | EN | 117 | 174 | 0 | 0 |
| Greenly | FR | 204 | 248 | 0 | 0 |
| Greenly | EN | 204 | 248 | 0 | 0 |
| Motion | FR | 37 | 73 | 0 | 0 |
| Motion | EN | 37 | 73 | 0 | 0 |

Расхождений 0. Проверка на чувствительность: слово «personnel» заменено на «professionnel» и добавлено поле `span`; сверка нашла обе ошибки (по одному в «только в JSON» и «только в лабе» для слова, одно поле вида); после возврата снова 0.
Слабое место сверки (для честности): она проверяет, что каждая строка есть с обеих сторон, но не порядок строк. Порядок блоков повторяет старый JSON; перестановки только заявленные (большой текст Greenly, выноска Jane).

## Расхождения: список для Камилы (ничего не исправлено)

1. **`facts` на обложках.** В старом JSON у Jane («Disciplines», «Mon rôle») и Greenly («Rôle : Brand Designer chez Greenly») есть поле `facts`. Лаба его не показывает. Перенесено «как в лабе»: из нового JSON убрано; значения лежат в таблице выше и в старом JSON на `main`.
2. **Jane: строка паспорта «Rôle».** Лаба пропускает её, потому что она длиннее 40 знаков («Concept, identité, design produit, direction artistique, retouche»). В паспорте 4 строки: Type, Année, Livrables, Outils.
3. **Greenly: пятая строка паспорта «Outils».** В данных лабы есть («Claude Design, Google Slides, Apps Script, Notion»), но из-за лимита 4 строк не показывается. В JSON не записана.
4. **Greenly: фото в сетке результатов** (`greenly-resultats-photo-small-case`) лаба убирает. Убрано со страницы, файл записан в `unused`.
5. **Блок «Continuer à explorer» на странице Jane показывает карточку Motion с описанием «…promos courtes, sous After Effects.»** Это текст карточки из данных сайта (не из JSON кейса); правило лабы «убрать sous After Effects» его не касалось. Новое описание самого кейса Motion уже без «sous After Effects», так что два текста не совпадают.
6. **Подвал.** Лаба показывает подвал (почта, телефон, юридические ссылки); по решению 1 на страницах кейсов подвала нет. В JSON его никогда не было, на сверку не влияет.
7. **Jane EN, замена 7:** «A campaign in natural settings and in studio» (было «in the studio»). Перенесено дословно из лабы; возможно, пропущен артикль. Показываю, не меняю.
8. **`follows: true`** осталось в 8 местах (Jane 1, Greenly 7): это смысл («блок относится к верхнему»), а не расстояние; в списке плана 1.6 его нет. Расстояние считает база.
9. **Переименования, которых нет в плане:** `subtitle` → `description` (в лабе это «описание обложки»); `title` + новое `titleLine2` (вторая строка названия); у каждого логотипа слово `shape`; у `lead` и `quote` список `keys` (слова жирным).

## Вопросы Камиле

1. **`facts` у Jane и Greenly** (расхождение 1): оставить убранными, как в лабе, или вернуть в JSON (они там были, но не показывались)?
2. **Фото в сетке результатов Greenly** (расхождение 4): удалить совсем (как в лабе) или вернуть на страницу?
3. **Паспорт:** устраивает ли без строки «Rôle» у Jane и без «Outils» у Greenly (расхождения 2 и 3)? Если нужны, придётся сделать паспорт из 5 строк или сократить текст «Rôle».
4. **Названия вариантов блоков** (мои, из старых чисел и режимов): `process`, `summary` (Bilan 2×2), `slider`, `wide`, `compare`, `grid`, `link`, `inline`, `loop`. Подтвердить или переименовать.
5. **Карточка Motion «sous After Effects»** в блоке «Continuer à explorer» (расхождение 5): править в данных сайта (это за пределами `next/`, жду вашего слова) или оставить?
6. **`follows`** (расхождение 8): оставить как смысловую связь?
7. **Снимки текста лабы** лежат в `next/lab-text/` в репозитории. Это справка для сверки текста, не снимок раскладки; хранить там?
8. **Старый `content/cases/*.json` на `main`** остаётся источником для старых страниц до шага 4.9б; новый JSON с ним не связан и ничего в нём не меняет.

## Проверки (настоящие коды выхода)

| Проверка | Команда | Код | Числа |
| --- | --- | --- | --- |
| Сверка с лабой | `node next/tools/lab-text-check.mjs` | 0 | 6 из 6 пар, расхождений 0 |
| Схема JSON | `node next/tools/case-json-check.mjs` | 0 | 3 кейса, проблем 0 |
| Старые данные | `npm run content:check` | 0 | 7 проектов, 3 кейса к публикации |
| Детерминизм старой сборки | `npm run content:build:check` | 0 | страницы совпадают |
| Тест каталога | `node --test tests/content/case-format.test.mjs` | 0 | 90 из 90 |
| 230 хэшей (на всякий случай) | `npm run test:baseline-integrity` | 0 | 230 из 230 |

Полный `npm test` и матрица 492 по плану не запускались и для этой ветки не нужны.

## Коммиты шага 4.1

| Что | Коммит |
| --- | --- |
| Jane + инструменты | `a6cffbd` |
| Greenly | `a8500da` |
| Motion | `e78ce17` |
| Каталог, `docs/case-components.md`, отчёт | см. журнал плана |
