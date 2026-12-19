#!/usr/bin/env node
// Image files of the cases (step 4.3в). Reads the sources (read only, outside the repository) and writes the files the
// pages use to next/content/media/<id>/, with images.json (the size and widths of every file). The build reads only these.
//   node next/scripts/images.mjs [jane]            make the files (needs the source folder)
//   node next/scripts/images.mjs --check [jane]    images.json lists exactly the files the blocks need, every file is
//                                                  there, and no other file is (rule of cleanliness); no sources needed
// Videos of the block video (step 4.6): «videos» of sources.json, key = the «file» of the data; one MP4 each (media.json «clip»).
// Videos (the loop of the cover): «videos» of <id>.sources.json names the source file of each loop; it is encoded to WebM and
// MP4 with the rule «video» of next/base/layout/media.json (ffmpeg; step 4.3ж: no file of the old site), its size read with ffprobe.
// Cards «Continuer à explorer»: the source of the cover of the target case (its own sources.json and folder), or of a project
// in next/content/projects.sources.json.
// Source folder: $CASE_SOURCES/<folder of SOURCE_DIRS>, default «~/Downloads/AI files and projects (do not delete)/Cases and Jane».
// Only blocks the base writes count (next/base/blocks/); the files of later steps are made with them.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { NEXT, rules, entry, variantsOf, svgsOf, videosOf, clipsOf, VIDEO_TYPES, widthsFor, cut, cardsOf, CARD, CARD_FOCUS } from './media.mjs';

const PROJECT = { jane: 'Jane', greenly: 'Greenly', motion: 'Motion' };   // the cases whose files are made (step 4.5: Greenly; 4.6: Motion)
// the folder of the sources of every owner a page reads from (a case, or «projects»); Motion keeps its sources in ~/Downloads/motion
const SOURCE_DIRS = { jane: 'Jane', greenly: 'Greenly AI case (CoinShares)/visuels', motion: path.join(os.homedir(), 'Downloads', 'motion'), projects: '.' };
const args = process.argv.slice(2);
const check = args.includes('--check');
const ids = args.filter((a) => !a.startsWith('-'));
const blocks = new Set(fs.readdirSync(path.join(NEXT, 'base', 'blocks')));
const sourceRoot = (id) => { if (!SOURCE_DIRS[id]) throw new Error(`no folder of sources for ${id}`); return path.resolve(process.env.CASE_SOURCES || path.join(os.homedir(), 'Downloads', 'AI files and projects (do not delete)', 'Cases and Jane'), SOURCE_DIRS[id]); };
const sourcesOf = (owner) => read(path.join(NEXT, 'content', owner === 'projects' ? 'projects.sources.json' : `cases/${owner}.sources.json`));
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
sharp.cache(false);

async function own(id, sources, src) {            // the oriented source after its crop, and its size
  const e = entry(sources, id);
  let img = sharp(path.join(src, e.file)).rotate();
  const buf = await img.toBuffer({ resolveWithObject: true });
  let { width, height } = buf.info;
  let input = buf.data;
  if (e.crop) {
    const c = { left: Math.round(e.crop.x * width), top: Math.round(e.crop.y * height), width: Math.round(e.crop.w * width), height: Math.round(e.crop.h * height) };
    input = await sharp(buf.data).extract(c).toBuffer();
    ({ width, height } = c);
  }
  return { input, width, height };
}
// Tone and edge of a picture (step 4.6, Kamila 14-12, No 69 and 78; rules «look» of next/base/layout/media.json):
// the mean relative luminance of the source after its crop, and the share of light pixels in a thin ring round it.
async function lookOf(input) {
  const { data, info } = await sharp(input).resize({ width: 400, withoutEnlargement: true }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const L = new Float64Array(256).map((_, i) => lin(i));
  const { width: w, height: h } = info, ring = Math.max(2, Math.round(w * rules.look.edgeRing));
  let sum = 0, edge = 0, light = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 3, l = 0.2126 * L[data[i]] + 0.7152 * L[data[i + 1]] + 0.0722 * L[data[i + 2]];
    sum += l;
    if (x < ring || y < ring || x >= w - ring || y >= h - ring) { edge++; if (l > rules.look.edgeLight) light++; }
  }
  const luminance = sum / (w * h);
  return { luminance: Math.round(luminance * 1000) / 1000, tone: luminance > rules.look.toneLight ? 'light' : 'dark', edge: light / edge >= rules.look.edgeShare };
}
const svgSize = (file) => {
  const t = fs.readFileSync(file, 'utf8');
  const vb = /viewBox="\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*"/.exec(t);
  if (!vb) throw new Error(`${file}: no viewBox`);
  return { width: Math.round(Number(vb[1])), height: Math.round(Number(vb[2])) };
};

let bad = 0;
for (const id of ids.length ? ids : Object.keys(PROJECT)) {
  const c = read(path.join(NEXT, 'content', 'cases', `${id}.json`));
  const sources = read(path.join(NEXT, 'content', 'cases', `${id}.sources.json`));
  const dir = path.join(NEXT, 'content', 'media', id);
  const manPath = path.join(dir, 'images.json');
  if (check) {
    const man = fs.existsSync(manPath) ? read(manPath) : { images: {} };
    const ownRatio = (f) => { const x = (man.own || {})[f]; if (!x) throw new Error(`${id}: images.json has no own frame of ${f}`); return x.width / x.height; };
    const need = [...variantsOf(c, sources, ownRatio, blocks).keys(), ...svgsOf(c, blocks), ...videosOf(c, blocks), ...clipsOf(c, blocks).map((x) => x.name), ...cardsOf(c).map((x) => x.key)];
    const errs = [];
    for (const k of need) if (!man.images[k]) errs.push(`needed, not in images.json: ${k}`);
    for (const k of Object.keys(man.images)) if (!need.includes(k)) errs.push(`in images.json, not used by any block: ${k}`);
    const files = new Set(Object.entries(man.images).flatMap(([k, x]) => x.format === 'svg' ? [`${k}.svg`] : x.format === 'clip' ? [k] : x.format === 'video' ? VIDEO_TYPES.map(([e]) => `${k}.${e}`) : x.widths.map((w) => `${k}-${w}.webp`)));
    const disk = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f !== 'images.json') : [];
    for (const f of files) if (!disk.includes(f)) errs.push(`missing file ${f}`);
    for (const f of disk) if (!files.has(f)) errs.push(`file not in images.json: ${f}`);
    const bytes = disk.reduce((s, f) => s + fs.statSync(path.join(dir, f)).size, 0);
    console.log(`${id}: ${need.length} frames, ${disk.length} files, ${(bytes / 1048576).toFixed(1)} MB; ${errs.length ? 'ERRORS' : 'OK'}`);
    errs.forEach((e) => console.log('  ✗ ' + e));
    bad += errs.length;
    continue;
  }
  const src = sourceRoot(id);
  if (!fs.existsSync(src)) throw new Error(`source folder not found: ${src} (set CASE_SOURCES)`);
  const cache = new Map();
  const ownOf = async (f) => { if (!cache.has(f)) cache.set(f, await own(f, sources, src)); return cache.get(f); };
  // the own frames of every image the blocks use, to know their proportions
  const used = new Set();
  for (const ch of c.chapters) for (const b of ch.blocks) if (blocks.has(b.type)) {
    const episode = b.type === 'ai-episode' ? [b.before, b.after, ...b.steps.flatMap((st) => st.refs || [])] : [];   // step 4.3г
    const posters = b.type === 'video' ? [b.poster, ...(b.items || []).map((it) => it.poster)] : [];   // step 4.6
    for (const img of [b.image, ...(b.images || []), ...episode, ...posters].filter(Boolean)) {
      if (b.type === 'logo-showcase') continue;
      for (const f of img.art ? Object.values(img.art) : [img.src]) used.add(f);
    }
  }
  for (const f of used) await ownOf(f);
  const variants = variantsOf(c, sources, (f) => { const o = cache.get(f); return o.width / o.height; }, blocks);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const man = { _note: 'GENERATED by next/scripts/images.mjs from <id>.sources.json and the source folder. own: the size of every source after its crop (its proportion decides the cuts; the cover uses only cut frames, step 4.3г), its mean luminance, its tone (light or dark) and whether its edge is light (step 4.6, media.json «look»). images: the size of every frame (after its crop and cut) and the widths of its WebP files; videos copied as they are.', own: {}, images: {} };
  for (const f of [...used].sort()) { const o = cache.get(f); man.own[f] = { width: o.width, height: o.height, ...(await lookOf(o.input)) }; }
  let n = 0, bytes = 0;
  for (const [k, x] of [...variants].sort(([a], [b]) => a.localeCompare(b))) {
    const o = await ownOf(x.file);
    let input = o.input, width = o.width, height = o.height;
    if (x.key) {
      const r = cut(width, height, x.ratio, x.focus);
      input = await sharp(o.input).extract(r).toBuffer();
      ({ width, height } = r);
    }
    const widths = widthsFor(width);
    man.images[k] = { width, height, widths };
    for (const w of widths) {
      const out = path.join(dir, `${k}-${w}.webp`);
      const info = await sharp(input).resize({ width: w }).webp({ quality: rules.files.quality, effort: rules.files.effort }).toFile(out);
      n++; bytes += info.size;
    }
  }
  for (const f of svgsOf(c, blocks)) {
    const file = path.join(src, entry(sources, f).file);
    fs.copyFileSync(file, path.join(dir, `${f}.svg`));
    man.images[f] = { format: 'svg', ...svgSize(file) };
    n++; bytes += fs.statSync(file).size;
  }
  const tall = new Set(c.chapters.flatMap((ch) => ch.blocks).filter((b) => b.type === 'hero-reveal' && b.loop).map((b) => b.loop.tall));   // the loop of the phone (step 4.4б)
  for (const name of videosOf(c, blocks)) {
    const v = (sources.videos || {})[name];
    if (!v || !v.file) throw new Error(`${id}: video ${name} has no source file in «videos» of ${id}.sources.json`);
    const file = path.join(src, v.file);
    // never wider than the files of the site (media.json «video.width», step 4.5); a source of that width or narrower: no filter
    const [sw] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width', '-of', 'csv=p=0', file], { encoding: 'utf8' }).trim().split(',').map(Number);
    const maxW = rules.video.width[tall.has(name) ? 'tall' : 'wide'];
    const scale = sw > maxW ? ['-vf', `scale=${maxW}:-2`] : [];
    for (const [e] of VIDEO_TYPES) {
      const out = path.join(dir, `${name}.${e}`);
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', file, ...scale, ...((tall.has(name) && rules.video.tall?.[e]) || rules.video[e]), out]);
      n++; bytes += fs.statSync(out).size;
    }
    const [width, height] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', path.join(dir, `${name}.mp4`)], { encoding: 'utf8' }).trim().split(',').map(Number);
    man.images[name] = { format: 'video', width, height };
  }
  // videos of the block video (step 4.6): one MP4 each, rule «clip» of media.json; inline keeps its sound, a loop has none
  for (const { name, kind } of clipsOf(c, blocks)) {
    const v = (sources.videos || {})[name];
    if (!v || !v.file) throw new Error(`${id}: video ${name} has no source file in «videos» of ${id}.sources.json`);
    const file = path.join(src, v.file);
    const [sw] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width', '-of', 'csv=p=0', file], { encoding: 'utf8' }).trim().split(',').map(Number);
    const scale = sw > rules.clip.width ? ['-vf', `scale=${rules.clip.width}:-2`] : [];
    const out = path.join(dir, name);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', file, ...scale, ...rules.clip.mp4, ...(kind === 'inline' ? rules.clip.audio : ['-an']), out]);
    n++; bytes += fs.statSync(out).size;
    const [width, height] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', out], { encoding: 'utf8' }).trim().split(',').map(Number);
    man.images[name] = { format: 'clip', width, height };
  }
  // cards «Continuer à explorer» (steps 4.3е, 4.3ж): the source of the target cover after its crop, cut to 4:3 at the centre
  for (const card of cardsOf(c)) {
    const o = await own(card.source.name, sourcesOf(card.source.owner), sourceRoot(card.source.owner));
    const r = cut(o.width, o.height, CARD, CARD_FOCUS);
    const input = await sharp(o.input).extract(r).toBuffer();
    const widths = widthsFor(r.width);
    man.images[card.key] = { width: r.width, height: r.height, widths };
    for (const w of widths) {
      const info = await sharp(input).resize({ width: w }).webp({ quality: rules.files.quality, effort: rules.files.effort }).toFile(path.join(dir, `${card.key}-${w}.webp`));
      n++; bytes += info.size;
    }
  }
  fs.writeFileSync(manPath, JSON.stringify(man, null, 2) + '\n');
  console.log(`${id}: ${Object.keys(man.images).length} frames, ${n} files, ${(bytes / 1048576).toFixed(1)} MB → ${path.relative(process.cwd(), dir)}`);
}
process.exit(bad ? 1 : 0);
