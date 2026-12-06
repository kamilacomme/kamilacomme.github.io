// case:shared-check (task 19, Kamila 2026-12-06: one base for every case).
// A stylesheet of one case (styles/case-<id>.css, <id> a case of content/cases.json) may hold only selectors of blocks that no other case has:
// every selector must name at least one class that does not occur in the built pages of the other cases. Anything else is a rule of the shared files
// (styles/case-split.css, case-blocks.css, case-content.css, case-conclusions.css, case-tokens.css) and is moved there.
// "Other cases": the published cases of content/cases.json except this one and except the `example` page (a showcase of all blocks, not a case).
// Usage: npm run case:shared-check   (reads the built pages: run content:build first)
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const index = JSON.parse(await readFile(path.join(root, 'content/cases.json'), 'utf8'));
const cases = index.cases.filter(c => c.file && c.status !== 'preview' && !String(c.id).startsWith('_'));
const classesOf = html => new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap(m => m[1].split(/\s+/)).filter(Boolean));

const pageClasses = {};
for (const c of cases) {
  const set = new Set();
  for (const file of [`cases/${c.id}/index.html`, `en/cases/${c.id}/index.html`]) {
    try { for (const cls of classesOf(await readFile(path.join(root, file), 'utf8'))) set.add(cls); } catch { /* not built */ }
  }
  pageClasses[c.id] = set;
}

/** The selectors of a stylesheet (comments and declarations removed; at-rule preludes skipped, their blocks read). */
export function selectorsOf(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const out = [];
  let prelude = '', depth = 0;
  const stack = [];
  for (const ch of clean) {
    if (ch === '{') {
      const text = prelude.trim();
      stack.push(text.startsWith('@') ? 'at' : 'rule');
      if (!text.startsWith('@') && !stack.slice(0, -1).includes('rule')) out.push(...text.split(',').map(s => s.trim()).filter(Boolean));
      prelude = ''; depth += 1;
    } else if (ch === '}') { stack.pop(); depth -= 1; prelude = ''; }
    else if (ch === ';' && stack[stack.length - 1] !== 'rule') prelude = '';
    else if (stack[stack.length - 1] !== 'rule') prelude += ch;
  }
  return out;
}

export async function sharedCheck() {
  const errors = [];
  const files = (await readdir(path.join(root, 'styles'))).filter(f => /^case-.+\.css$/.test(f));
  for (const c of cases) {
    const file = `case-${c.id}.css`;
    if (!files.includes(file)) continue;
    const others = new Set(cases.filter(o => o.id !== c.id && o.id !== 'example').flatMap(o => [...pageClasses[o.id]]));
    for (const selector of selectorsOf(await readFile(path.join(root, 'styles', file), 'utf8'))) {
      const classes = [...selector.matchAll(/\.(kc-[a-z0-9_-]+)/g)].map(m => m[1]);
      if (!classes.some(cls => !others.has(cls))) errors.push(`${file}: "${selector}" names no block that only this case has; move it to the shared files`);
    }
  }
  return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const errors = await sharedCheck();
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log('case:shared-check (styles) passed: every case stylesheet holds only selectors of blocks that no other case has.');
  // Part 2 (task 20): the distance between neighbouring blocks, measured in the browser on jane, greenly and example at 390, 768 and 1440 (FR and EN),
  // against the pair table of docs/case-components.md. Needs the test server (npm run test:serve) and Chrome; `--no-browser` skips it.
  if (!process.argv.includes('--no-browser')) {
    const { gapMismatches } = await import('./case-gaps.mjs');
    let found;
    try { found = await gapMismatches(); } catch (error) { console.error(`case:shared-check (gaps) could not measure: ${error.message.split('\n')[0]}\nStart npm run test:serve, or pass --no-browser.`); process.exit(1); }
    const real = found;
    const line = r => `${r.page} | ${r.profile} ${r.width} | ${r.chapter} | ${r.prev} > ${r.next} | was ${r.gap} | should be ${r.should}`;
    if (real.length) { console.error(`gap differences (${real.length}):\n${real.map(line).join('\n')}`); process.exit(1); }
    console.log('case:shared-check (gaps) passed: every distance between neighbouring blocks is the one of the pair table.');
  }
}
