#!/usr/bin/env node
// Speed of a page (step 4.4, plan section 4; step 4.8 with motion): Lighthouse 13.5 (in the project), phone profile (its
// default: Moto G Power, slow 4G and 4× slower processor, simulated) and computer profile (its desktop preset), 3 runs each,
// the median. Lab figures on this Mac, not data of real visitors.
// Usage: node scripts/cases/tools/speed-check.mjs [out.json] [--case jane] [--targets new-fr:phone,new-fr:computer,...]
//                                        [--origin http://localhost:8000] [--label text] [--timeout 600]
//   --case     one case or several, comma separated (default jane); «home» is the home page
//   --targets  page:profile pairs; pages new-fr, new-en, lab-fr (the old pages left these addresses at step 4.9б); profiles phone, computer
//              (default new-fr and new-en, phone and computer)
//   --origin   the server (default :8000, where tests/runtime/pages-server.mjs should run); step 4.8 served the build before motion on :8001
//   --block    diagnosis only: URL patterns Lighthouse does not load, comma separated (e.g. '*.mp4'); the page is not changed
//   --plain-server  allow a server that does not answer like GitHub Pages (to compare with the figures of 4.8, made on
//              tests/runtime/server.mjs without gzip); by default the call checks the server first and stops (exit 2) when the
//              page is not gzipped or .mp4 is not video/mp4: measure on tests/runtime/pages-server.mjs (step 4.8b, decision A)
// Deadlines (rule of Kamila 16-12): at most 12 Lighthouse runs per call (more is refused, split the call); the whole call
// --timeout seconds (default 600; exit 1 when over); each run waits for the load and the first paint 15 s at most and is
// cut at 90 s; «done N of M» every 30 s.
import fs from 'node:fs';
import os from 'node:os';
import lighthouse from 'lighthouse';
import desktop from 'lighthouse/core/config/desktop-config.js';
import * as launcher from 'chrome-launcher';
import { homeDir, pageDir } from '../paths.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i > -1 ? args[i + 1] : d; };
const ORIGIN = opt('--origin', 'http://localhost:8000');
const CASES = opt('--case', 'jane').split(',');
const TARGETS = opt('--targets', 'new-fr:phone,new-fr:computer,new-en:phone,new-en:computer').split(',').map((t) => t.split(':'));
const LABEL = opt('--label', '');
const BLOCK = opt('--block', '') ? opt('--block', '').split(',') : [];
const TOTAL = Number(opt('--timeout', 600)) * 1000;
const address = (c, lang) => { const d = c === 'home' ? homeDir(lang) : pageDir(c, lang); return d ? `/${d}/` : '/'; };
const ROUTES = {
  'new-fr': (c) => address(c, 'fr'),
  'new-en': (c) => address(c, 'en'),
  'lab-fr': (c) => `/artifacts/responsive-lab/?device&case=${c}&lang=fr`,
};
const RUNS = 3, MAX_RUNS = 12, RUN_CUT = 90000;
const out = args[0] && !args[0].startsWith('--') ? args[0] : 'speed.json';
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
for (const [p, prof] of TARGETS) if (!ROUTES[p] || !['phone', 'computer'].includes(prof)) { console.error(`unknown target ${p}:${prof}`); process.exit(2); }
// How the server answers (step 4.8b): the figures mean «as GitHub Pages» only when the page is gzipped and the video is video/mp4
const probe = async (url, head) => { const r = await fetch(ORIGIN + url, { method: head ? 'HEAD' : 'GET', headers: { 'Accept-Encoding': 'gzip' } }); return { status: r.status, type: r.headers.get('content-type'), encoding: r.headers.get('content-encoding'), cache: r.headers.get('cache-control') }; };
const mp4 = fs.readdirSync(new URL('../../../media/', import.meta.url), { recursive: true }).find((f) => f.endsWith('.mp4'));
const SERVER = { page: await probe(ROUTES['new-fr'](CASES[0])), mp4: await probe('/media/' + mp4, true) };
SERVER.asPages = SERVER.page.encoding === 'gzip' && SERVER.mp4.type === 'video/mp4' && SERVER.page.cache === 'max-age=600';
console.log(`server ${ORIGIN}: page ${SERVER.page.encoding || 'not compressed'}, ${SERVER.page.cache}; .mp4 ${SERVER.mp4.type} → ${SERVER.asPages ? 'as GitHub Pages' : 'NOT as GitHub Pages'}`);
if (!SERVER.asPages && !args.includes('--plain-server')) { console.error('the server does not answer like GitHub Pages: start tests/runtime/pages-server.mjs (npm run test:serve:pages) or pass --plain-server'); process.exit(2); }
const planned = CASES.length * TARGETS.length * RUNS;
if (planned > MAX_RUNS) { console.error(`${planned} Lighthouse runs planned, at most ${MAX_RUNS} per call: split the call`); process.exit(2); }

const started = Date.now();
let done = 0;
const tick = setInterval(() => console.log(`… done ${done} of ${planned} runs, ${Math.round((Date.now() - started) / 1000)} s`), 30000);
const overall = setTimeout(() => { console.error(`STOP: over the limit of ${TOTAL / 1000} s, done ${done} of ${planned}`); process.exit(1); }, TOTAL);
const cut = (pr, ms, what) => Promise.race([pr, new Promise((_, rej) => setTimeout(() => rej(new Error(`${what}: over ${ms / 1000} s`)), ms))]);

const chrome = await launcher.launch({ chromeFlags: ['--headless=new', ...(process.getuid?.() === 0 ? ['--no-sandbox'] : [])] });   // as root (a cloud machine) Chrome starts only without its sandbox
const results = [];
try {
  for (const c of CASES) for (const [page, profile] of TARGETS) {
    const route = ROUTES[page](c), name = `${c} ${page}`;
    const runs = [];
    for (let i = 1; i <= RUNS; i++) {
      let r;
      try {
        const flags = { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance'], maxWaitForLoad: 15000, maxWaitForFcp: 15000, ...(BLOCK.length ? { blockedUrlPatterns: BLOCK } : {}) };
        r = await cut(lighthouse(ORIGIN + route, flags, profile === 'computer' ? desktop : undefined), RUN_CUT, `${name} ${profile} run ${i}`);
      } catch (e) { runs.push({ failed: 'cut', message: e.message }); console.log(`${name} ${profile} run ${i}: FAILED ${e.message}`); done++; continue; }
      done++;
      const lhr = r.lhr, a = lhr.audits;
      if (lhr.runtimeError || !a['network-requests']?.details) {   // a run Lighthouse could not finish: recorded with its reason, left out of the median
        runs.push({ failed: lhr.runtimeError?.code || 'no network data', message: lhr.runtimeError?.message || '' });
        console.log(`${name} ${profile} run ${i}: FAILED in Lighthouse: ${lhr.runtimeError?.code || 'no network data'}`);
        continue;
      }
      const all = a['network-requests'].details.items;
      const reqs = all.filter((q) => !q.url.startsWith('data:'));   // placeholders of images below the first screen (step 4.4б) are in the page, not on the network
      const byType = {};
      for (const q of reqs) { const t = q.resourceType || 'Other'; byType[t] ??= { n: 0, bytes: 0 }; byType[t].n++; byType[t].bytes += q.transferSize || 0; }
      const heavy = [...reqs].sort((x, y) => (y.transferSize || 0) - (x.transferSize || 0)).slice(0, 6).map((q) => ({ url: q.url.replace(ORIGIN, ''), type: q.resourceType, kb: Math.round((q.transferSize || 0) / 1024) }));
      const lcpIns = a['lcp-breakdown-insight']?.details?.items || [];   // Lighthouse 13: the element and its parts are in the insight
      const lcpNode = lcpIns.find((x) => x.type === 'node');
      const lcpEl = lcpNode ? { nodeLabel: lcpNode.nodeLabel, selector: lcpNode.selector, src: (lcpNode.snippet.match(/src="([^"]+)"/) || [])[1] || null } : null;
      const lcpPhases = lcpIns.find((x) => x.type === 'table')?.items?.map((x) => [x.subpart, Math.round(x.duration)]) || null;
      const observed = a.metrics?.details?.items?.[0] || {};
      const shifts = (a['layout-shifts']?.details?.items || []).map((x) => ({ score: x.score, node: x.node?.selector || x.node?.nodeLabel || null, causes: (x.subItems?.items || []).map((s) => s.extra?.value || s.cause) }));
      const run = {
        score: Math.round(lhr.categories.performance.score * 100),
        fcp: a['first-contentful-paint'].numericValue, lcp: a['largest-contentful-paint'].numericValue,
        cls: a['cumulative-layout-shift'].numericValue, tbt: a['total-blocking-time'].numericValue, si: a['speed-index'].numericValue,
        bytes: a['total-byte-weight'].numericValue, requests: reqs.length, placeholders: all.length - reqs.length, byType, heavy,
        lcpElement: lcpEl ? `${lcpEl.selector}${lcpEl.src ? ' ' + lcpEl.src : ''}` : null, lcpPhases, shifts,
        observedLcp: observed.observedLargestContentfulPaint, observedLoad: observed.observedLoad, observedFcp: observed.observedFirstContentfulPaint,
        runtimeError: lhr.runtimeError?.code || null, warnings: lhr.runWarnings,
      };
      runs.push(run);
      console.log(`${name} ${profile} run ${i}: score ${run.score}, LCP ${(run.lcp / 1000).toFixed(2)} s, CLS ${run.cls.toFixed(4)}, TBT ${Math.round(run.tbt)} ms, ${(run.bytes / 1048576).toFixed(2)} MB, ${run.requests} requests; LCP element ${run.lcpElement ? run.lcpElement.split(' ').pop().split('/').pop() : '?'} (seen at ${Math.round(run.observedLcp)} ms)${run.runtimeError ? ' ERROR ' + run.runtimeError : ''}`);
    }
    const ok = runs.filter((r) => !r.failed);
    const m = (k) => ok.length ? median(ok.map((r) => r[k])) : NaN;
    results.push({ case: c, page, route, profile, failedRuns: runs.length - ok.length, median: { score: m('score'), fcp: m('fcp'), lcp: m('lcp'), cls: m('cls'), tbt: m('tbt'), si: m('si'), bytes: m('bytes'), requests: m('requests') }, runs });
  }
} finally { clearInterval(tick); clearTimeout(overall); await chrome.kill(); }
fs.writeFileSync(out, JSON.stringify({ label: LABEL, cases: CASES, origin: ORIGIN, blocked: BLOCK, tool: 'lighthouse 13.5.0', chrome: `${process.env.CHROME_PATH || 'installed Google Chrome'}, headless`, host: `${os.platform()} ${os.arch()}, ${os.cpus().length} cores (${os.cpus()[0]?.model || '?'})`, server: SERVER, date: new Date().toISOString(), seconds: Math.round((Date.now() - started) / 1000), runsPerTarget: RUNS, note: 'lab figures, not data of real visitors', results }, null, 1));
console.log(`\nmedians of 3 runs (${Math.round((Date.now() - started) / 1000)} s):`);
for (const r of results) console.log(`${(r.case + ' ' + r.page).padEnd(15)} ${r.profile.padEnd(8)} score ${r.median.score}  LCP ${(r.median.lcp / 1000).toFixed(2)} s  CLS ${r.median.cls.toFixed(4)}  TBT ${Math.round(r.median.tbt)} ms  ${(r.median.bytes / 1048576).toFixed(2)} MB  ${r.median.requests} req${r.failedRuns ? `  (${r.failedRuns} failed)` : ''}`);
process.exit(results.some((r) => r.failedRuns === RUNS) ? 1 : 0);
