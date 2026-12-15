#!/usr/bin/env node
// Speed of a page (step 4.4, plan section 4): Lighthouse 13.5 (in the project), phone profile (its default: Moto G Power,
// slow 4G and 4× slower processor, simulated) and computer profile (its desktop preset), 3 runs each, the median.
// Lab figures on this Mac, not data of real visitors. No motion: the new page has none yet (step 4.7).
// Usage: node next/tools/speed-check.mjs [out.json] [--case jane]      (the server of tests/runtime/server.mjs on :8000)
// --case: the case measured, new page against the old page of the site and the lab (default jane; step 4.6: motion).
import fs from 'node:fs';
import lighthouse from 'lighthouse';
import desktop from 'lighthouse/core/config/desktop-config.js';
import * as launcher from 'chrome-launcher';

const ORIGIN = 'http://localhost:8000';
const ci = process.argv.indexOf('--case');
const CASE = ci > -1 ? process.argv[ci + 1] : 'jane';
const PAGES = {
  'new FR': `/next/out/cases/${CASE}/`,
  'new EN': `/next/out/en/cases/${CASE}/`,
  'old FR': `/cases/${CASE}/`,
  'old EN': `/en/cases/${CASE}/`,
  'lab FR': `/artifacts/responsive-lab/?device&case=${CASE}&lang=fr`,
};
const RUNS = 3;
const out = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'speed.json';
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

const chrome = await launcher.launch({ chromeFlags: ['--headless=new'] });
const results = [];
try {
  for (const [name, route] of Object.entries(PAGES)) for (const profile of ['phone', 'computer']) {
    const runs = [];
    for (let i = 1; i <= RUNS; i++) {
      const r = await lighthouse(ORIGIN + route, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance'] }, profile === 'computer' ? desktop : undefined);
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
      const lcpEl = a['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node;
      const run = {
        score: Math.round(lhr.categories.performance.score * 100),
        fcp: a['first-contentful-paint'].numericValue, lcp: a['largest-contentful-paint'].numericValue,
        cls: a['cumulative-layout-shift'].numericValue, tbt: a['total-blocking-time'].numericValue, si: a['speed-index'].numericValue,
        bytes: a['total-byte-weight'].numericValue, requests: reqs.length, placeholders: all.length - reqs.length, byType, heavy,
        lcpElement: lcpEl ? `${lcpEl.nodeLabel} | ${lcpEl.selector}` : null,
        runtimeError: lhr.runtimeError?.code || null, warnings: lhr.runWarnings,
      };
      runs.push(run);
      console.log(`${name} ${profile} run ${i}: score ${run.score}, LCP ${(run.lcp / 1000).toFixed(2)} s, CLS ${run.cls.toFixed(3)}, TBT ${Math.round(run.tbt)} ms, ${(run.bytes / 1048576).toFixed(2)} MB, ${run.requests} requests${run.runtimeError ? ' ERROR ' + run.runtimeError : ''}`);
    }
    const ok = runs.filter((r) => !r.failed);
    const m = (k) => ok.length ? median(ok.map((r) => r[k])) : NaN;
    results.push({ page: name, route, profile, failedRuns: runs.length - ok.length, median: { score: m('score'), fcp: m('fcp'), lcp: m('lcp'), cls: m('cls'), tbt: m('tbt'), si: m('si'), bytes: m('bytes'), requests: m('requests') }, runs });
  }
} finally { await chrome.kill(); }
fs.writeFileSync(out, JSON.stringify({ case: CASE, tool: 'lighthouse 13.5.0', chrome: 'installed Google Chrome, headless', host: 'Mac (this machine), local server tests/runtime/server.mjs', date: new Date().toISOString(), runsPerTarget: RUNS, note: 'lab figures, not data of real visitors', results }, null, 1));
console.log('\nmedians of 3 runs:');
for (const r of results) console.log(`${r.page.padEnd(7)} ${r.profile.padEnd(8)} score ${r.median.score}  LCP ${(r.median.lcp / 1000).toFixed(2)} s  CLS ${r.median.cls.toFixed(3)}  TBT ${Math.round(r.median.tbt)} ms  ${(r.median.bytes / 1048576).toFixed(2)} MB  ${r.median.requests} req`);
