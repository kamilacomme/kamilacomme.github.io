// Lines of <head> for search and social networks, one rule for every page (28-12, docs/catalog-vs-lab.md No 155), and the two files for
// search engines in the root of the site: sitemap.xml and robots.txt. The texts come from the data of the page, nothing is written here.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, CASES, LANGS, homeDir, pageDir } from './paths.mjs';

export const SITE = 'https://kamilacomme.github.io';
const ICON = '/assets/favicon.png';   // the icon of the whole site
const LOCALE = { fr: 'fr_FR', en: 'en_US' };
const name = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'cases-base', 'site.json'), 'utf8')).name;
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const addressOf = (dir) => `${SITE}/${dir ? `${dir.split(path.sep).join('/')}/` : ''}`;

// dirOf(lang): the folder of the page; theme: the colour of the browser bar; index: false = not for search
export function headLines({ lang, dirOf, title, description, theme, index = true }) {
  const og = (k, v) => `<meta property="og:${k}" content="${attr(v)}">`;
  return [
    `<title>${attr(title)}</title>`,
    `<meta name="description" content="${attr(description)}">`,
    `<meta name="robots" content="${index ? 'index, follow' : 'noindex'}">`,
    `<link rel="canonical" href="${addressOf(dirOf(lang))}">`,
    ...LANGS.map((x) => `<link rel="alternate" hreflang="${x}" href="${addressOf(dirOf(x))}">`),
    `<link rel="alternate" hreflang="x-default" href="${addressOf(dirOf('fr'))}">`,
    og('type', 'website'), og('site_name', name), og('locale', LOCALE[lang]), og('title', title), og('description', description), og('url', addressOf(dirOf(lang))),
    `<meta name="theme-color" content="${theme}">`,
    `<link rel="icon" type="image/png" href="${ICON}">`,
    `<link rel="apple-touch-icon" href="${ICON}">`,
  ].join('\n');
}

export const SEARCH_FILES = ['sitemap.xml', 'robots.txt'];
export function searchFiles(outDir) {
  const pages = [homeDir, ...CASES.map((id) => (lang) => pageDir(id, lang))];
  const url = (dirOf, lang) => `<url>
<loc>${addressOf(dirOf(lang))}</loc>
${LANGS.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${addressOf(dirOf(x))}"/>`).join('\n')}
</url>`;
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.flatMap((p) => LANGS.map((lang) => url(p, lang))).join('\n')}
</urlset>
`);
  fs.writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
}
