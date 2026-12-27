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
// The new home page (28-12, No 149): a temporary address until Kamila accepts it; the page of the site (index.html, en/index.html) is not touched.
export const homeDir = (lang) => (lang === 'fr' ? 'home' : path.join(lang, 'home'));
export const HOME_DIRS = LANGS.map(homeDir);
