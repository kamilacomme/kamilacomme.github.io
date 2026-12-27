#!/usr/bin/env node
// Reads the character map (cmap) of woff2 files and says which characters they draw.
//   node scripts/cases/tools/font-glyphs.mjs <file.woff2> [...]          list each file: glyph count and whether it has →
//   node scripts/cases/tools/font-glyphs.mjs --check                        every character of the case texts (content/cases/*.json) and of the footer (content/cases-base/footer.json)
//                                                                  must be in every own font of tokens.json (all the files of one family and style together; a font with
//                                                                  «only»: the texts of those fields, e.g. the second line of the cover); exit 1 names the missing ones
// No dependency: woff2 = header + table directory + one Brotli stream (node:zlib); the cmap table is never transformed.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const TAGS = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar', 'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill'];

function base128(buf, pos) {
  let v = 0;
  for (let i = 0; i < 5; i++) { const b = buf[pos.i++]; v = (v << 7) | (b & 0x7f); if (!(b & 0x80)) return v >>> 0; }
  throw new Error('bad UIntBase128');
}

export function codepoints(file) {
  const buf = fs.readFileSync(file);
  if (buf.toString('latin1', 0, 4) !== 'wOF2') throw new Error(`${file}: not woff2`);
  const numTables = buf.readUInt16BE(12);
  const pos = {i: 48};
  const tables = [];
  for (let t = 0; t < numTables; t++) {
    const flags = buf[pos.i++];
    const tag = (flags & 0x3f) === 0x3f ? buf.toString('latin1', pos.i, (pos.i += 4)) : TAGS[flags & 0x3f];
    const origLength = base128(buf, pos);
    const version = flags >> 6;
    const transformed = (tag === 'glyf' || tag === 'loca') ? version !== 3 : version !== 0;
    const length = transformed ? base128(buf, pos) : origLength;
    tables.push({tag, length});
  }
  const data = zlib.brotliDecompressSync(buf.subarray(pos.i));
  let off = 0;
  const cmapEntry = tables.find((t) => { if (t.tag === 'cmap') return true; off += t.length; return false; });
  const cmap = data.subarray(off, off + cmapEntry.length);
  const cps = new Set();
  const n = cmap.readUInt16BE(2);
  for (let k = 0; k < n; k++) {
    const so = cmap.readUInt32BE(4 + k * 8 + 4);
    const fmt = cmap.readUInt16BE(so);
    if (fmt === 4) {
      const segX2 = cmap.readUInt16BE(so + 6);
      const ends = so + 14, starts = ends + segX2 + 2, deltas = starts + segX2, ranges = deltas + segX2;
      for (let s = 0; s < segX2 / 2; s++) {
        const end = cmap.readUInt16BE(ends + s * 2), start = cmap.readUInt16BE(starts + s * 2);
        const delta = cmap.readInt16BE(deltas + s * 2), ro = cmap.readUInt16BE(ranges + s * 2);
        for (let c = start; c <= end && c !== 0xffff; c++) {
          let g;
          if (ro === 0) g = (c + delta) & 0xffff;
          else { const gi = ranges + s * 2 + ro + (c - start) * 2; g = cmap.readUInt16BE(gi); if (g) g = (g + delta) & 0xffff; }
          if (g) cps.add(c);
        }
      }
    } else if (fmt === 12) {
      const groups = cmap.readUInt32BE(so + 12);
      for (let g = 0; g < groups; g++) {
        const st = cmap.readUInt32BE(so + 16 + g * 12), en = cmap.readUInt32BE(so + 20 + g * 12), gid = cmap.readUInt32BE(so + 24 + g * 12);
        for (let c = st; c <= en; c++) if (gid + (c - st)) cps.add(c);
      }
    }
  }
  return cps;
}

const hex = (c) => 'U+' + c.toString(16).toUpperCase().padStart(4, '0');

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  if (args[0] !== '--check') {
    for (const f of args) { const cps = codepoints(f); console.log(`${path.basename(f)}: ${cps.size} characters, → ${cps.has(0x2192) ? 'yes' : 'no'}`); }
  } else {
    const tokens = JSON.parse(fs.readFileSync(path.join(repo, 'base', 'tokens.json'), 'utf8'));
    const text = new Set(), byField = {};   // byField: the same characters by the field of the data they stand in
    for (const f of [...fs.readdirSync(path.join(repo, 'content', 'cases')).filter((f) => /^[a-z]+\.json$/.test(f)).map((f) => 'cases/' + f), 'cases-base/footer.json']) {
      const walk = (v, key, field = '') => {
        if (typeof v === 'string') { if (!['src', 'file', 'poster', 'href', 'id', 'type', 'variant', 'hex', 'code'].includes(key)) for (const ch of v) { text.add(ch.codePointAt(0)); (byField[field] ||= new Set()).add(ch.codePointAt(0)); } }
        else if (Array.isArray(v)) v.forEach((x) => walk(x, key, field));
        else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, k, /^(fr|en)$/.test(k) ? field : k);
      };
      walk(JSON.parse(fs.readFileSync(path.join(repo, 'content', f), 'utf8')), '');
    }
    for (const c of [...text]) if (c < 0x20 || c === 0x7f) text.delete(c);
    let missing = 0;
    const fonts = {};
    for (const f of tokens.fontFiles.faces) (fonts[`${f.family} ${f.style}`] ||= []).push(f);
    for (const [name, faces] of Object.entries(fonts)) {
      const { only } = faces[0];
      for (const k of only || []) if (!byField[k]) throw new Error(`fontFiles: ${name} is for the field «${k}», which no case has`);
      const want = only ? new Set(only.flatMap((k) => [...byField[k]])) : text;
      const cps = new Set(faces.flatMap((f) => [...codepoints(path.join(repo, 'base', f.file))]));
      const lack = [...want].filter((c) => !cps.has(c)).sort((a, b) => a - b);
      missing += lack.length;
      console.log(`${name}: ${faces.length} file(s), ${cps.size} characters; ${only ? `the fields ${only.join(', ')} use` : 'case texts use'} ${want.size}; missing ${lack.length}${lack.length ? ': ' + lack.map((c) => `${String.fromCodePoint(c)} ${hex(c)}`).join(', ') : ''}`);
    }
    if (missing) { console.error(`font-glyphs: ${missing} missing character(s)`); process.exit(1); }
    console.log('font-glyphs: every character of the case texts is in its own font');
  }
}
