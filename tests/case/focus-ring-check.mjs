// Keyboard focus ring (Kamila 2026-12-05): no `#fdb4f5` and no `var(--primary)` in a rule whose selector has :focus-visible (or :focus) in styles/*.css.
// The ring takes --focus-ring (Ink) or --focus-ring-on-dark (white) from styles/base-and-accessibility.css. Usage: node tests/case/focus-ring-check.mjs
import fs from 'node:fs';
import path from 'node:path';
const dir = new URL('../../styles/', import.meta.url).pathname;
const bad = [];
let rules = 0;
for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.css'))) {
  const css = fs.readFileSync(path.join(dir, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/:focus(-visible)?\b/.test(m[1])) continue;
    rules += 1;
    if (/#fdb4f5|#7c4ff6|rgb\(202, ?229, ?108\)/i.test(m[2] + m[1]) || /var\(--primary\)/.test(m[2])) bad.push(`${file}: ${m[1].trim().replace(/\s+/g, ' ').slice(-90)}`);
  }
}
console.log(`focus-ring-check: ${rules} :focus / :focus-visible rules in styles/*.css`);
bad.forEach(b => console.log(`  PINK RING: ${b}`));
console.log(bad.length ? `FAIL: ${bad.length} rule(s) still use the pink ring` : 'OK: no pink ring in any focus rule');
process.exit(bad.length ? 1 : 0);
