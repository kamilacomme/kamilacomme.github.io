#!/usr/bin/env node
// The lab on its own server, with the old pages it was made for (step 4.9б, No 132).
// The lab is a frame around the page at /cases/<id>/: it loads that page and patches it. Since the switch the new pages stand at that
// address, so the lab opened from this branch patches the wrong pages. Here it is served from the commit of the reference, a74be87
// (branch lab-archive): the lab and the old pages of the cases together, unpacked once into the temporary folder; the repository is not touched.
//   npm run lab:serve            → http://localhost:8001/artifacts/responsive-lab/ (stop: Ctrl+C)
//   import { startLab } …        → for the checks: a free port, stopped with the check
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const LAB_COMMIT = 'a74be87066a5fa171b2976bb4f6f787dfe518517';

function unpack() {
  const dir = path.join(os.tmpdir(), `kc-lab-${LAB_COMMIT.slice(0, 7)}`);
  if (fs.existsSync(path.join(dir, '.whole'))) return dir;
  const tmp = fs.mkdtempSync(dir + '-');
  const tar = path.join(tmp, 'lab.tar');
  execFileSync('git', ['archive', '--format=tar', '-o', tar, LAB_COMMIT], { cwd: ROOT, timeout: 60000 });
  execFileSync('tar', ['-xf', tar, '-C', tmp], { timeout: 60000 });
  fs.rmSync(tar);
  fs.writeFileSync(path.join(tmp, '.whole'), LAB_COMMIT + '\n');   // written last: a half unpacked folder is never used
  try { fs.renameSync(tmp, dir); return dir; } catch { return tmp; }   // another check unpacked it at the same moment: use our own copy
}
const freePort = () => new Promise((resolve, reject) => {
  const s = net.createServer().once('error', reject).listen(0, () => { const { port } = s.address(); s.close(() => resolve(port)); });
});

export async function startLab(port) {
  const dir = unpack();
  port = port || await freePort();
  const p = spawn('node', ['tests/runtime/server.mjs'], { cwd: dir, env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
  let gone = false;
  p.on('exit', () => { gone = true; });
  process.on('exit', () => { try { p.kill(); } catch {} });
  const host = `http://localhost:${port}`;
  for (let i = 0; i < 100; i++) {
    if (gone) throw new Error(`the server of the lab stopped (is port ${port} taken?)`);
    try { if ((await fetch(host + '/artifacts/responsive-lab/')).ok) { p.unref(); return { host, stop: () => p.kill() }; } } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  p.kill();
  throw new Error('the server of the lab did not answer in 10 s');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { host, stop } = await startLab(Number(process.env.PORT || 8001));
  console.log(`Lab with its old pages (${LAB_COMMIT.slice(0, 7)}): ${host}/artifacts/responsive-lab/`);
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { stop(); process.exit(0); });
  setInterval(() => {}, 1 << 30);
}
