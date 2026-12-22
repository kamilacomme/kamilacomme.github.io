# 4.9в: весь старый код кейсов по группам (22-12)

Составлен до удаления, на коммите 0c64b1f. `old-site-check`: код 0, 1426 ссылок на файлы, новые страницы не берут ни одного файла старого сайта (кроме значка `/assets/favicon.png`, он общий). Зависимости искались по именам файлов во всём репозитории: код, данные, сборка, собранные страницы, `package.json`, тесты.

| № | Группа | Что в ней | Кто от неё зависит | Решение |
|---|---|---|---|---|
| 1 | `chapter-menu` | пустой блок в данных трёх кейсов | скрытый заголовок первой главы Motion (сборка ставила его перед этим блоком) | сначала правка сборки, потом удалить |
| 2 | Картинки и видео старых кейсов | `assets/cases/jane`, `greenly`, `motion`: 234 файла, 29,1 МБ | **5 файлов берёт главная** (список ниже); остальные никто | удалить всё, кроме этих 5 |
| 3 | Страница `example` | `cases/example/`, `en/cases/example/`, её данные, 99 картинок: 5,5 МБ | никто на сайте; старые тесты | удалить |
| 4 | Стили и скрипты старых кейсов | `styles/case-*.css`, `styles/reserve/`, `scripts/case/*`: 27 файлов, 227 КБ | только `example`; старые тесты; новая база упоминает их в комментариях, но не читает | удалить после группы 3 |
| 5 | Старая сборка кейсов | части `scripts/content/` (блоки, раскладка, проверки, картинки) | `scripts/content/build.mjs` (собирает главную) и `content:check`; старые тесты | разделить: часть главной остаётся, остальное удалить |
| 6 | Старые описания | `docs/case-format.md`, `docs/case-components.md` | `AGENTS.md` ссылается на два правила Камилы (длина текста, обрезка фото) | правила перенести, файлы удалить |
| 7 | Старые тесты кейсов | `tests/case/`, `tests/content/`: 21 файл | `tests/gate.mjs` (два теста), `package.json` | **не трогать**: удаление тестов решает Камила |
| 8 | Техническая страница `_foundation` | `cases/_foundation/` FR и EN, `templates/case.html`, `styles/case.css`, `scripts/static-page/` | матрица 492 (`tests/responsive-matrix-492.cjs`) | **не удалять** |

## Не удаляется никогда на этом шаге
- **Футер** (кейсы и главная): `templates/partials/footer.html`, `scripts/footer/site-footer.js`, `curtain-cloth.js`, `assets/about/footer-curtain.webp`.
- **Google Analytics и баннер cookies**: `scripts/analytics/*`, `styles/hire-cookie-overrides.css` (строка, которая прячет баннер), разметка баннера в `templates/page.html`, код согласия в `portfolio-controller.js`.
- **Главная из `assets/cases/`**, 5 файлов и 2 файла `tour-de-parole`: `jane/jane-hero-wide.mp4`, `jane/jane-reveal-photo-model-behind-bag-horizontal-1024.webp`, `greenly/greenly-hero-wide.mp4`, `motion/hero-loop-wide.mp4`, `motion/motion-reveal-photo-inside-out-horizontal-1024.webp`, `tour-de-parole/` (2 файла, названы в данных главной `content/projects.json`).
- `assets/favicon.png`, `_ds/`, `support.js`, `portfolio-controller.js`, остальные `styles/` и `assets/`: главная и 404.
- Замороженные эталоны `tests/baseline/`, `tests/qa/references/`.

## Как откатить
Каждая группа — отдельный коммит: `git revert <коммит группы>`, в обратном порядке (последняя группа первой). Все файлы есть в истории git: старые страницы целиком в `main` и в коммите лаборатории a74be87.
