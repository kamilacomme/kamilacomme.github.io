// Where the case pages live (step 4.9б, 21-12: the switch from the temporary folder of the rebuild to the real addresses).
// Sources: base/, content/cases/<id>.json and <id>.sources.json, content/cases-base/, content/media/<id>/.
// Built:   cases/<id>/, en/cases/<id>/ (index.html, style.css, script.js) and media/<id>/. The fonts are not copied: the pages
//          read them from base/fonts/, the same folder the base keeps them in.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const CASES = ['jane', 'greenly', 'motion'];   // cases built (4.3: Jane; 4.5: Greenly; 4.6: Motion)
export const LANGS = ['fr', 'en'];
export const pageDir = (id, lang) => (lang === 'fr' ? path.join('cases', id) : path.join(lang, 'cases', id));
export const PAGE_DIRS = LANGS.flatMap((lang) => CASES.map((id) => pageDir(id, lang)));
// The home page: / and /en/ (29-12, docs/catalog-vs-lab.md No 160). Its folder is the root of the site, with everything else in it: so the
// built home page is a list of files, never a folder to empty or to walk through.
export const homeDir = (lang) => (lang === 'fr' ? '' : lang);
export const HOME_FILES = LANGS.flatMap((lang) => ['index.html', 'style.css', 'script.js'].map((f) => path.join(homeDir(lang), f)));
// a folder as the end of an address («en/cases/jane/», '' for the root) and the way from it back to the root («../../../»)
export const hrefOf = (dir) => (dir ? `${dir.split(path.sep).join('/')}/` : '');
export const upFrom = (dir) => (dir ? '../'.repeat(dir.split(path.sep).length) : '');
