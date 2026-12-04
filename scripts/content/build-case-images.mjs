// Generates WebP images for one case from its source frames (read only).
// Only frames used in content/cases/<id>.json are converted; the source of each
// frame is listed in content/cases/<id>.sources.json.
//
// Usage: npm run case:images -- <case-id> [--source=<folder>] [--check]
//   --source  folder with the original frames (default: "sourceFolder" in <id>.sources.json, else ~/Downloads/Jane for jane)
//   --check   list what would be written and the expected total, write nothing
//
// Output: assets/cases/<id>/<name>-<width>.webp for each width in IMAGE_WIDTHS
// that is not wider than the source, plus the source width itself when it is
// more than 10% wider than the largest step reached (never upscaled), and assets/cases/<id>/images.json
// with the widths and intrinsic size of every image (used by the page builder).
import { readFile, writeFile, mkdir, readdir, rm, stat, copyFile } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import sharp from 'sharp';
import { root } from './case-data.mjs';
import { toneOf } from './case-image-tone.mjs';
import { IMAGE_WIDTHS, imageNames, validateCaseFormat } from './validate-case-data.mjs';

const QUALITY = 80;
const args = process.argv.slice(2);
const id = args.find(arg => !arg.startsWith('--'));
const sourceArg = args.find(arg => arg.startsWith('--source='));
const checkOnly = args.includes('--check');
if (!id) { console.error('Usage: npm run case:images -- <case-id> [--source=<folder>] [--check]'); process.exit(2); }

const data = JSON.parse(await readFile(path.join(root, 'content/cases', `${id}.json`), 'utf8'));
const structural = validateCaseFormat(data, { id });
if (structural.length) throw new Error(`Case file is invalid:\n- ${structural.join('\n- ')}`);
const sourcesFile = JSON.parse(await readFile(path.join(root, 'content/cases', `${id}.sources.json`), 'utf8'));
const sources = sourcesFile.images;
// Source folder: --source, else "sourceFolder" of the sources file (e.g. the example page reads the Jane frames), else ~/Downloads/<id>.
const home = folder => path.resolve(folder.replace(/^~/, os.homedir()));
const sourceRoot = sourceArg ? home(sourceArg.slice('--source='.length))
  : sourcesFile.sourceFolder ? home(sourcesFile.sourceFolder)
  : path.join(os.homedir(), 'Downloads', id === 'jane' ? 'Jane' : id);

const formats = new Map(imageNames(data).map(([name, , format]) => [name, format]));
const used = [...formats.keys()].sort();
// A source is a path, or {file, crop: {x, y, w, h}} (fractions of the oriented frame): a cropped copy, the original stays untouched.
const fileOf = name => (typeof sources[name] === 'string' ? sources[name] : sources[name]?.file);
const cropOf = name => (typeof sources[name] === 'object' ? sources[name].crop : undefined);
const missing = used.filter(name => !fileOf(name));
if (missing.length) throw new Error(`No source frame listed in ${id}.sources.json for: ${missing.join(', ')}`);
const unused = Object.keys(sources).filter(name => !used.includes(name));
if (unused.length) throw new Error(`Listed in ${id}.sources.json but not used in the case (not converted): ${unused.join(', ')}`);

export function widthsFor(sourceWidth) {
  const steps = IMAGE_WIDTHS.filter(width => width <= sourceWidth);
  const largest = Math.max(...IMAGE_WIDTHS);
  if (sourceWidth < IMAGE_WIDTHS[0]) return [sourceWidth];
  // Keep the full source width when it is clearly (over 10%) wider than the largest step it reached.
  if (sourceWidth > steps.at(-1) * 1.1 && sourceWidth < largest) steps.push(sourceWidth);
  return steps;
}

const outDir = path.join(root, 'assets/cases', id);
if (!checkOnly) await mkdir(outDir, { recursive: true });
const manifest = {};
const written = new Set(['images.json']);
let total = 0;
for (const name of used) {
  const file = path.join(sourceRoot, fileOf(name));
  if (formats.get(name) === 'svg') {
    // Logos and other vector art are copied unchanged; readable text stays in the case data, not in the file.
    if (!file.toLowerCase().endsWith('.svg')) throw new Error(`${name}: format "svg" needs an .svg source, got ${fileOf(name)}`);
    const out = `${name}.svg`;
    written.add(out);
    manifest[name] = { format: 'svg' };
    if (!checkOnly) { await copyFile(file, path.join(outDir, out)); total += (await stat(path.join(outDir, out))).size; }
    continue;
  }
  let input = file;
  const crop = cropOf(name);
  if (crop) {
    const oriented = await sharp(file).rotate().toBuffer();
    const full = await sharp(oriented).metadata();
    const left = Math.round(crop.x * full.width), top = Math.round(crop.y * full.height);
    input = await sharp(oriented).extract({ left, top, width: Math.min(full.width - left, Math.round(crop.w * full.width)), height: Math.min(full.height - top, Math.round(crop.h * full.height)) }).png().toBuffer();
  }
  const meta = await sharp(input).rotate().metadata();
  const width = meta.autoOrient?.width ?? meta.width, height = meta.autoOrient?.height ?? meta.height;
  const widths = widthsFor(width);
  manifest[name] = { width, height, widths, ...await toneOf(input) };
  for (const w of widths) {
    const out = `${name}-${w}.webp`;
    written.add(out);
    if (checkOnly) continue;
    const info = await sharp(input).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: QUALITY, effort: 6 }).toFile(path.join(outDir, out));
    total += info.size;
  }
}
if (checkOnly) {
  console.log(`${used.length} frames, ${written.size - 1} files would be written to assets/cases/${id}/ (sources: ${sourceRoot}).`);
  process.exit(0);
}
await writeFile(path.join(outDir, 'images.json'), `${JSON.stringify({ schemaVersion: 1, quality: QUALITY, images: manifest }, null, 2)}\n`);
// Remove generated files of frames that are no longer assigned (only generated files in this folder). A frame listed
// under "unused" in the sources file is off the page but kept in the repository.
const kept = Object.keys(sourcesFile.unused ?? {});
const isKept = entry => kept.includes(entry.replace(/(-\d+)?\.(webp|svg)$/, ''));
for (const entry of await readdir(outDir)) if (/\.(webp|svg)$/.test(entry) && !written.has(entry) && !isKept(entry)) await rm(path.join(outDir, entry));
total += (await stat(path.join(outDir, 'images.json'))).size;
console.log(`${used.length} frames → ${written.size - 1} files in assets/cases/${id}/, ${(total / 1024 / 1024).toFixed(2)} MB.`);
