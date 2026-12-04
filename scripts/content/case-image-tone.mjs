// Brightness of a case image, written to assets/cases/<id>/images.json (used by the page builder; Greenly case, 2026-12-04).
//   edge  true when the ring of the picture is nearly white (> 0.9): on the white page it gets a 1px outline (styles/case-greenly.css).
//   top   brightness of the top rows (0..1): over 0.75 the plate "Avant"/"Après" on it is grey instead of white.
//   mid   brightness of the middle columns: over 0.75 (on average over a pair) the slider's handle is grey and its line darker.
// The numbers are measured on a 24 x 24 copy, as the lab did (luma of the sRGB values, Rec. 709 weights).
// Called by build-case-images.mjs for every converted frame; `node scripts/content/case-image-tone.mjs <case-id>` fills them in
// for a case whose files already exist (reads the smallest generated file of each image).
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const N = 24;
export async function toneOf(input) {
  const { data } = await sharp(input).rotate().resize(N, N, { fit: 'fill' }).removeAlpha().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
  const luma = (x, y) => { const k = (y * N + x) * 3; return (0.2126 * data[k] + 0.7152 * data[k + 1] + 0.0722 * data[k + 2]) / 255; };
  const mean = test => { let sum = 0, n = 0; for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) if (test(x, y)) { sum += luma(x, y); n += 1; } return sum / n; };
  const ring = mean((x, y) => x === 0 || y === 0 || x === N - 1 || y === N - 1);
  const out = { top: +mean((x, y) => y < 6).toFixed(2), mid: +mean(x => x > 8 && x < 15).toFixed(2) };
  if (ring > 0.9) out.edge = true;
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const id = process.argv[2];
  if (!id) { console.error('Usage: node scripts/content/case-image-tone.mjs <case-id>'); process.exit(2); }
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../assets/cases', id);
  const file = path.join(dir, 'images.json');
  const manifest = JSON.parse(await readFile(file, 'utf8'));
  for (const [name, entry] of Object.entries(manifest.images)) {
    if (entry.format === 'svg' || !entry.widths?.length) continue;
    delete entry.edge;
    Object.assign(entry, await toneOf(path.join(dir, `${name}-${entry.widths[0]}.webp`)));
  }
  await writeFile(file, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Tone written for ${Object.keys(manifest.images).length} images of ${id}.`);
}
