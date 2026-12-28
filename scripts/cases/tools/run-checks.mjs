#!/usr/bin/env node
// All the checks of the branch rebuild/cases in one run, with hard deadlines (rule of Kamila 16-12, AGENTS.md «Правило сроков»):
// the whole run 20 minutes (24 with --with-speed), every check its own deadline, «done N of M» in the console every 30 seconds, a table «check, code, seconds».
//   node scripts/cases/tools/run-checks.mjs [--only name,name] [--with-speed] [--with-lab] [--logs dir] [--md table.md] [--catalog <tokens каталог 12-12.json>]
// Order (step 4.8b, decision of Kamila 20-12): the fast checks four side by side, then the light browser checks two side by side,
// then the heavy browser checks (lab-compare with --with-lab, motion-latency, chrome-check, keyboard-check and, with --with-speed, Lighthouse)
// one at a time with nothing else running: side by side they slowed each other (4.8: lab-compare past 480 s, the navbar of
// keyboard-check and chrome-check late). --with-speed adds the Lighthouse phone figures of the 3 cases, FR and EN (speed-check,
// two calls: at most 12 runs per call) on tests/runtime/pages-server.mjs, which this script starts on :8003 and stops.
// The code of each check is its own exit code (no pipe hides it); a check that passes its deadline is stopped and gets the code «timeout».
// The browser checks need the local server on :8000 (tests/runtime/server.mjs); the lab with its old pages is started by the checks themselves (lab-server.mjs, No 132).
// Exit 0 only when every check gave 0.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const WITH_SPEED = args.includes('--with-speed');
const WITH_LAB = args.includes('--with-lab');   // the look compared with the lab: since 27-12 the lab is not the reference of the look (No 144), so only on request; its texts are still checked (lab-text-check)
// seconds, the whole run, set by the facts (step 4.8b, docs/rebuild-step-4.8b-report.md): in the cloud the run took 431 s (548 s
// with Lighthouse); the Mac is 1.28 times slower (lab-compare 394 s there, 308 s in the cloud) → about 552 s, plus motion-latency
// (needs WebKit, not in the cloud) up to its 260 s → at most about 812 s; × 1.5 → 20 minutes. Lighthouse 117 s × 1.28 × 1.5 → 4 more
const TOTAL = 20 * 60 + (WITH_SPEED ? 4 * 60 : 0);
const CATALOG = opt('--catalog', path.join(os.homedir(), 'Downloads/AI files and projects (do not delete)/Cases and Jane/tokens каталог 12-12.json'));
const LOGS = opt('--logs', fs.mkdtempSync(path.join(os.tmpdir(), 'run-checks-')));
fs.mkdirSync(LOGS, { recursive: true });

// [name, command, deadline in seconds, group]; «fast» four at a time, «browser» two at a time, «heavy» one at a time and alone
const T = 'scripts/cases/tools/';
const CHECKS = [
  ['tokens-catalog-check', ['node', T + 'tokens-catalog-check.mjs', CATALOG], 60, 'fast'],
  ['build-tokens --check', ['node', T + 'build-tokens.mjs', '--check'], 60, 'fast'],
  ['build-tokens-page --check', ['node', T + 'build-tokens-page.mjs', '--check'], 60, 'fast'],
  ['case-json-check', ['node', T + 'case-json-check.mjs'], 60, 'fast'],
  ['css-check', ['node', T + 'css-check.mjs'], 60, 'fast'],
  ['scale-check', ['node', T + 'scale-check.mjs'], 60, 'fast'],   // No 151–153: the home page and the cases take one number for one role
  ['token-usage-check', ['node', T + 'token-usage-check.mjs'], 60, 'fast'],
  ['font-glyphs --check', ['node', T + 'font-glyphs.mjs', '--check'], 60, 'fast'],
  ['old-site-check', ['node', T + 'old-site-check.mjs'], 60, 'fast'],
  ['head-check', ['node', T + 'head-check.mjs'], 60, 'fast'],   // step 4.9б: canonical, hreflang, robots, icon of the 6 pages
  ['case:build:check', ['node', 'scripts/cases/build.mjs', '--check'], 120, 'fast'],
  ['docs-check', ['node', T + 'docs-check.mjs'], 60, 'fast'],   // step 4.9а, decision of Kamila 21-12: documents against the code (DESIGN.md, catalog, catalog-vs-lab, plan 5.2)
  ['content:check', ['node', 'scripts/content/validate-project-data.mjs'], 60, 'fast'],
  ['content:build:check', ['node', 'scripts/content/build.mjs', '--check'], 120, 'fast'],
  ['lab-text-check', ['node', T + 'lab-text-check.mjs'], 120, 'browser'],

  ['spacing-inventory', ['node', T + 'spacing-inventory.mjs'], 180, 'browser'],
  ['spacing-groups', ['node', T + 'spacing-groups.mjs'], 180, 'browser'],
  ['ragged-check', ['node', T + 'ragged-check.mjs', 'jane', 'greenly', 'motion'], 300, 'browser'],
  ['glue-sets now', ['node', T + 'glue-sets.mjs', '--sets', 'now', '--timeout', '280'], 300, 'browser'],
  ['motion-check', ['node', T + 'motion-check.mjs', '--timeout', '240'], 260, 'browser'],   // step 4.7: «reduce motion», print, no scripts, CLS of the scroll, no duration outside tokens
  ['font-fallback-widths --check', ['node', T + 'font-fallback-widths.mjs', '--check'], 100, 'browser'],   // No 120: the fallback fonts keep the width of our own
  ...(WITH_LAB ? [['lab-compare', ['node', T + 'lab-compare.mjs', 'jane', 'greenly', 'motion'], 591, 'heavy']] : []),   // alone it took 394 s on the Mac (4.8); 394 × 1.5
  ['motion-latency', ['node', T + 'motion-latency-check.mjs', '--timeout', '240'], 260, 'heavy'],   // No 119: every held element is seen within 1.5 s of the line (Chrome and WebKit, style.css late too)
  ['chrome-check', ['node', T + 'chrome-check.mjs'], 180, 'heavy'],
  ['keyboard-check', ['node', T + 'keyboard-check.mjs'], 180, 'heavy'],
  ['lost-check', ['node', T + 'lost-check.mjs'], 60, 'browser'],   // No 157: the page 404 at any address, FR and EN
  ['home-check', ['node', T + 'home-check.mjs'], 180, 'heavy'],   // the new home page (28-12, No 149): texts without scripts, nothing sideways, keyboard, motion, «reduce motion»; its own server, 45 s in the cloud
  ['track-check', ['node', T + 'track-check.mjs'], 180, 'browser'],   // step 4.7в: the stages of a track follow the scroll, as on the site now (20 s alone on the Mac)
  ['cursor-check', ['node', T + 'cursor-check.mjs'], 240, 'heavy'],   // step 4.7в: the round cursor of the cover and the cards (mouse only), 32–35 s alone on the Mac
  ...(WITH_SPEED ? [
    ['speed jane, greenly', ['node', T + 'speed-check.mjs', path.join(LOGS, 'speed-jane-greenly.json'), '--case', 'jane,greenly', '--targets', 'new-fr:phone,new-en:phone', '--origin', 'http://localhost:8003', '--timeout', '230'], 240, 'heavy'],   // 12 Lighthouse runs, 80 s in the cloud (4.8b)
    ['speed motion', ['node', T + 'speed-check.mjs', path.join(LOGS, 'speed-motion.json'), '--case', 'motion', '--targets', 'new-fr:phone,new-en:phone', '--origin', 'http://localhost:8003', '--timeout', '110'], 120, 'heavy'],   // 6 runs, 36 s
  ] : []),
];
const only = opt('--only') ? opt('--only').split(',') : null;
const list = CHECKS.filter(([n]) => !only || only.includes(n));
const rows = [];
const started = Date.now();
const secs = () => Math.round((Date.now() - started) / 1000);
const running = new Map();

function run([name, cmd, limit]) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const log = fs.openSync(path.join(LOGS, name.replace(/[^\w.-]+/g, '_') + '.log'), 'w');
    const p = spawn(cmd[0], cmd.slice(1), { cwd: ROOT, stdio: ['ignore', log, log], detached: true });
    running.set(name, p);
    let timedOut = false;
    const stop = setTimeout(() => { timedOut = true; try { process.kill(-p.pid, 'SIGTERM'); } catch {} setTimeout(() => { try { process.kill(-p.pid, 'SIGKILL'); } catch {} }, 5000).unref(); }, limit * 1000);
    p.on('exit', (code, signal) => {
      clearTimeout(stop); running.delete(name); fs.closeSync(log);
      const s = Math.round((Date.now() - t0) / 100) / 10;
      rows.push({ name, code: timedOut ? 'timeout' : code ?? signal, seconds: s, limit });
      resolve();
    });
  });
}
async function pool(items, n) {
  const q = [...items];
  await Promise.all(Array.from({ length: n }, async () => { while (q.length) await run(q.shift()); }));
}
const tick = setInterval(() => console.log(`run-checks: done ${rows.length} of ${list.length}, ${secs()} s; running: ${[...running.keys()].join(', ') || '—'}`), 30000);
const killer = setTimeout(() => {
  console.error(`run-checks: the whole deadline ${TOTAL} s passed; stopping ${[...running.keys()].join(', ')}`);
  for (const [name, p] of running) { try { process.kill(-p.pid, 'SIGKILL'); } catch {} rows.push({ name, code: 'timeout (whole run)', seconds: secs(), limit: TOTAL }); }
  finish(2);
}, TOTAL * 1000);

let pages = null;   // the server as GitHub Pages for Lighthouse (--with-speed)
function finish(forced) {
  clearInterval(tick); clearTimeout(killer);
  if (pages) try { pages.kill(); } catch {}
  const order = new Map(list.map(([n], i) => [n, i]));
  rows.sort((a, b) => order.get(a.name) - order.get(b.name));
  const md = ['| проверка | код | секунды | срок, с |', '|---|---:|---:|---:|', ...rows.map((r) => `| \`${r.name}\` | ${r.code} | ${r.seconds} | ${r.limit} |`)].join('\n');
  console.log(md);
  console.log(`run-checks: ${rows.filter((r) => r.code === 0).length} of ${list.length} gave 0, whole run ${secs()} s; logs: ${LOGS}`);
  if (opt('--md')) fs.writeFileSync(opt('--md'), md + '\n');
  process.exit(forced || (rows.length === list.length && rows.every((r) => r.code === 0) ? 0 : 1));
}

console.log(`run-checks: ${list.length} checks, whole deadline ${TOTAL} s, logs in ${LOGS}`);
await pool(list.filter((c) => c[3] === 'fast'), 4);
await pool(list.filter((c) => c[3] === 'browser'), 2);
if (list.some((c) => c[1].includes('--origin'))) {
  pages = spawn('node', ['tests/runtime/pages-server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: '8003' }, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { try { await fetch('http://localhost:8003/'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }   // up within 5 s
}
await pool(list.filter((c) => c[3] === 'heavy'), 1);
finish(0);
