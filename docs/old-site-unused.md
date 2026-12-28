# Файлы старого сайта, которые больше не нужны страницам

Составлено 29-12 (задание 3, пункт 16). Ничего не удалено: удаление только по решению Камилы и лучше после выпуска, когда новый сайт проверен.
Проверено поиском: главная, три кейса и страница 404 не берут ни одного из этих файлов (`old-site-check`: 0 ошибок). От старого сайта им нужен один файл, `assets/favicon.png`.

| что | файлы | кто ещё пользуется |
|---|---|---|
| картинки и видео старой главной | `assets/` целиком, кроме `favicon.png` (8,8 МБ) | проверка `content:check` сверяет их со списком |
| скрипты старой главной | `support.js`, `portfolio-controller.js`, `scripts/projects/`, `scripts/analytics/` | никто |
| старая вёрстка проектов | `desktop-project-embedded.html`, `en/desktop-project-embedded.html` | старый сборщик |
| стили только старой главной и старой 404 | `styles/404.css`, `layered-ticket.css`, `nav-scrim.css`, `project-layouts.css`, `tablet-landscape.css` | старый сборщик (`layered-ticket.css`) |
| старый футер с занавесом и старый навбар | `curtain-cloth.js`, `scripts/footer/`, `scripts/shared/`, `scripts/static-page/`, остальные `styles/` | закрытая страница `cases/_foundation/` |
| закрытая страница-образец | `cases/_foundation/`, `en/cases/_foundation/` | никто, ссылок на неё нет |
| старый сборщик и его данные | `scripts/content/`, `templates/`, `content/projects.json`, `about.json`, `ui.en.json`, `site.en.json`, `cases.json` | проверки `content:check` и `content:build:check` |
| токены старой дизайн-системы | `_ds/` | проверка `docs-check` сверяет по ним палитру бренда: её надо сначала перевести на другой источник |
| проверки старой главной | `tests/`, кроме `tests/runtime/` | `tests/runtime/` нужны новому сайту |

**Не трогать:** `reference-library-privacy.html` (отдельная страница, не часть старой главной), `scripts/dev/` (сетка поверх страницы, `npm run dev:grid`), `.nojekyll`, `assets/favicon.png`.

Старая главная целиком остаётся в истории: последнее сохранение, где она стояла на `/`, — `99d17db`.
