// Frames of the photo blocks (step 4.3в): which file, in which proportion, on which screen. One place for the rules,
// read by scripts/cases/images.mjs (makes the files) and by the blocks through scripts/cases/build.mjs (writes <picture>).
// The data never names a proportion by screen: <id>.sources.json holds the file, its crop, the intended ratio and the focus;
// the block decides the rest (base/catalog.md, «Photos»; measured in the lab a74be87 13-12):
//   image-full    from 1080: its own proportion made wider by the rule «wide» of base/layout/media.json, unless the frame
//                 has its own ratio; 500–1079: own proportion; below 500: the vertical file (art), ratioMobile, or own.
//   image-pair    from 500: side by side, both in the proportion of the first frame (its ratio, or its own); below 500: each in its own.
//                 Variant slider (step 4.5): both in the proportion of the first on every screen (one frame with the curtain).
//   image-row-3   from 500: one height, set by the first frame (the third frame is cut on the page, it changes with the width);
//                 below 500: each in its own proportion.
//   sequence      from 500: all in the proportion of the first frame; below 500: each in its own, two per row at one height.
//   hero-reveal   the poster of the cover loop: below 500 the vertical file (art) in 4:5, from 500 the horizontal one in 16:9 (role media-cover).
//   video         the poster of every video in the proportion of its variant on every screen (roles media-video-link 16:9,
//                 media-video-inline 9:16, media-video-loop 1:1; step 4.6).
// A variant is the own frame (key '') or the frame cut to a ratio at the focus (key '-c<ratio × 1000>', 'm' with focusMobile).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, '../..');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
export const rules = read(path.join(ROOT, 'base', 'layout', 'media.json'));
const tokens = read(path.join(ROOT, 'base', 'tokens.json'));
export const PHOTO_BLOCKS = ['hero-reveal', 'image-full', 'image-pair', 'image-row-3', 'sequence', 'prompt-anatomy', 'ai-episode', 'video'];

// ---- numbers of the grid, from tokens.json (the same values tokens.css gives the page) ----
const prim = (v) => { const m = /^\{([a-z-]+)\.([a-z0-9-]+)\}$/.exec(v); return m ? tokens.primitive[m[1]][m[2]].value : v; };
const px = (v) => parseFloat(prim(v));
const G = tokens.role.grid;
const lane = (v) => { const [a, b] = v.split('/').map(Number); return b - a; };   // «2 / 12» → 10 columns
export const grid = {
  desktop: px(tokens.breakpoints.desktop.value), phone: px(tokens.breakpoints.phone.value),
  page: px('{grid.content}'), side: px('{grid.margin-wide}'), media: lane(G['lane-media'].value.desktop),   // from 1080: the widest content, the margin before it, columns of the photo lane
  gutter: { base: px(G.gutter.value.base), phone: px(G.gutter.value.phone), desktop: px(G.gutter.value.desktop) },
  margin: { base: px(G.margin.value.base), phone: px(G.margin.value.phone) },
  columns: px(G.columns.value),   // 12 on every screen (Kamila 27-12, No 144)
};
// From 1080 a single wide photo is cut: this much wider than its own proportion (base/layout/media.json, «wide»).
export const WIDE = rules.wide.width / rules.wide.height;
const [fx, fy] = tokens.role.media.focus.value.split(' ').map((s) => parseFloat(s) / 100);
export const DEFAULT_FOCUS = { x: fx, y: fy };
// The frame of the cover (step 4.3г): role media-cover, «w / h» below 500 (base) and from 500 (phone).
const slash = (r) => { const [w, h] = r.split('/').map(Number); return w / h; };
export const EPISODE_PHONE = slash(tokens.role.media['episode-phone'].value);
export const COVER = { base: slash(tokens.role.media.cover.value.base), phone: slash(tokens.role.media.cover.value.phone) };
// The frame of a video by its variant (step 4.6): roles media-video-link, -inline, -loop.
export const VIDEO = Object.fromEntries(['link', 'inline', 'loop'].map((k) => [k, slash(tokens.role.media[`video-${k}`].value)]));

// ---- data of a source ----
export function parseRatio(r) {
  if (r == null) return null;
  const m = /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(String(r));
  if (!m) throw new Error(`bad ratio ${r} (write w:h)`);
  return Number(m[1]) / Number(m[2]);
}
export const entry = (sources, id) => {
  const e = sources.images[id];
  if (!e) throw new Error(`image ${id} is not in sources.json`);
  return typeof e === 'string' ? { file: e } : e;
};
export const frameOf = (sources, id) => entry(sources, id).frame || {};

// ---- frames of one block: one slot per image, each with its variant by screen (desktop ≥1080, phone ≥500, base) ----
// ownRatio(id) gives the proportion of the file after its crop. read(id, field), if given, is told every frame field that
// changes a frame (case-json-check: a frame field no rule reads is not data of the page, Kamila 14-12).
export function slotsOf(b, sources, ownRatio, read = () => {}) {
  const v = (file, ratio, focusKind = 'focus') => {
    const own = ownRatio(file);
    if (ratio == null || Math.abs(ratio / own - 1) < rules.equalRatio) return { file, ratio: own, key: '' };
    const fr = frameOf(sources, file);
    const mobile = focusKind === 'focusMobile' && fr.focusMobile;
    const focus = (mobile ? fr.focusMobile : fr.focus) || DEFAULT_FOCUS;
    read(file, mobile ? 'focusMobile' : 'focus');
    return { file, ratio, key: `-c${Math.round(ratio * 1000)}${mobile ? 'm' : ''}`, focus };
  };
  const firstRatio = (img) => { read(img.src, 'ratio'); return parseRatio(frameOf(sources, img.src).ratio) ?? ownRatio(img.src); };
  if (b.type === 'hero-reveal') {
    // the cover: below 500 the vertical file in 4:5, from 500 the horizontal one in 16:9 (as in the lab), cut at the focus
    const img = b.image;
    return [{ img, by: { phone: v(img.art.horizontal, COVER.phone), base: v(img.art.vertical, COVER.base) } }];
  }
  // Anatomy of a prompt (step 4.3г): the photo in the frame of its sources (4:5, Kamila 11-12) on every screen.
  if (b.type === 'prompt-anatomy') return [{ img: b.image, by: { base: v(b.image.src, firstRatio(b.image)) } }];
  // Episode of AI (step 4.3г): «before» and «after» in the size of «before» from 500, 3:4 below (the curtain of the lab);
  // the references of every step in their own size, in the window «Prompt».
  // «after» takes the proportion of «before» from 500 (as in the lab: both frames as high as each other).
  if (b.type === 'ai-episode') return [
    ...[b.before, b.after].map((img) => ({ img, by: { phone: v(img.src, ownRatio(b.before.src)), base: v(img.src, EPISODE_PHONE) } })),
    ...b.steps.flatMap((st) => (st.refs || []).map((img) => ({ img, by: { base: v(img.src, null) } }))),
  ];
  // Video (step 4.6): the poster in the proportion of the variant, cut at the focus when the source differs.
  if (b.type === 'video') {
    if (!VIDEO[b.variant]) throw new Error(`video: unknown variant ${b.variant}`);
    return (b.variant === 'link' ? [b.poster] : b.items.map((it) => it.poster)).map((img) => ({ img, by: { base: v(img.src, VIDEO[b.variant]) } }));
  }
  if (b.type === 'image-full') {
    const img = b.image;
    const main = img.src || img.art.horizontal;
    const fr = frameOf(sources, main);
    read(main, 'ratio'); read(main, 'ratioMobile');
    const fixed = parseRatio(fr.ratio);
    const own = ownRatio(main);
    const base = img.art ? v(img.art.vertical, null) : fr.ratioMobile ? v(main, parseRatio(fr.ratioMobile), 'focusMobile') : v(main, fixed);
    return [{ img, by: { desktop: v(main, fixed ?? own * WIDE), phone: v(main, fixed), base } }];
  }
  if (b.type === 'image-pair') {
    const R = firstRatio(b.images[0]);
    // variant slider (step 4.5): one frame with the curtain on every screen, both in the proportion of the first
    if (b.variant === 'slider') return b.images.map((img) => ({ img, by: { base: v(img.src, R) } }));
    return b.images.map((img) => ({ img, by: { phone: v(img.src, R), base: v(img.src, null) } }));
  }
  if (b.type === 'image-row-3') {
    const R = firstRatio(b.images[0]);
    return b.images.map((img, i) => ({ img, by: { phone: v(img.src, i < 2 ? R : null), base: v(img.src, null) }, cover: i === 2 }));
  }
  if (b.type === 'sequence') {
    const R = firstRatio(b.images[0]);
    return b.images.map((img) => ({ img, by: { phone: v(img.src, R), base: v(img.src, null) } }));
  }
  return [];
}

// Every variant a case needs (for the blocks the base writes), keyed by file name without width.
export function variantsOf(c, sources, ownRatio, blocks) {
  const out = new Map();
  for (const ch of c.chapters) for (const b of ch.blocks) {
    if (!blocks.has(b.type)) continue;
    for (const s of slotsOf(b, sources, ownRatio)) for (const x of Object.values(s.by)) out.set(x.file + x.key, x);
  }
  return out;
}
export function svgsOf(c, blocks) {
  const out = [];
  for (const ch of c.chapters) for (const b of ch.blocks) if (b.type === 'logo-showcase' && blocks.has(b.type)) for (const img of b.images) out.push(img.src);
  return out;
}

// Loops of the cover (step 4.3г): the names of the videos a case needs (key of «videos» in <id>.sources.json).
export function videosOf(c, blocks) {
  const out = [];
  for (const ch of c.chapters) for (const b of ch.blocks) if (b.type === 'hero-reveal' && b.loop && blocks.has(b.type)) out.push(b.loop.wide, b.loop.tall);
  return out;
}
export const VIDEO_TYPES = [['mp4', 'video/mp4']];   // loops are MP4 only, no WebM (Kamila 21-12, No 130)
// Videos of the block video (step 4.6): the files the variants inline and loop play (one MP4 each, the rule «clip» of
// media.json), with the kind that decides the sound (inline keeps it, a loop has none). Key = the «file» of the data.
export function clipsOf(c, blocks) {
  const out = [];
  for (const ch of c.chapters) for (const b of ch.blocks) if (b.type === 'video' && b.items && blocks.has(b.type)) for (const it of b.items) out.push({ name: it.file, kind: b.variant });
  return out;
}

// Widths of the files of one variant (same rule as the site now: media.json «files»).
export function widthsFor(w) {
  const W = rules.files.widths;
  if (w < W[0]) return [w];
  const steps = W.filter((x) => x <= w);
  if (w > steps.at(-1) * rules.files.keepSourceOver && w < W.at(-1)) steps.push(w);
  return steps;
}

// The cut of a frame w × h to the ratio r at the focus, like CSS object-fit: cover with object-position.
export function cut(w, h, r, focus) {
  if (w / h > r) { const nw = Math.round(h * r); return { left: Math.round((w - nw) * focus.x), top: 0, width: nw, height: h }; }
  const nh = Math.round(w / r);
  return { left: 0, top: Math.round((h - nh) * focus.y), width: w, height: nh };
}

// sizes="" of an image: its width on the screen. spans = { desktop: of 12, phone (500–1079), base }, each out of 12 columns.
export function sizesFor(spans) {
  const m = grid.margin, g = grid.gutter, N = grid.columns;
  const one = (s, mm, gg) => `calc((100vw - ${2 * mm + (N - 1) * gg}px) * ${s} / ${N} + ${(s - 1) * gg}px)`;
  return `(min-width: ${grid.desktop}px) calc((min(100vw - ${2 * grid.side}px, ${grid.page}px) - ${(N - 1) * g.desktop}px) * ${+(spans.desktop * grid.media / N).toFixed(2)} / ${N} + ${Math.round((spans.desktop * grid.media / N - 1) * g.desktop)}px), (min-width: ${grid.phone}px) ${one(spans.phone, m.phone, g.phone)}, ${one(spans.base, m.base, g.base)}`;
}

// ---- cards «Continuer à explorer» (step 4.3е) ----
// One card per id of «next» of a case. A case of the new base gives its cover (the first line of the title, the description,
// the tags, the horizontal picture); a project without a case page gives the same fields in content/cases-base/projects.json.
// The picture is the source of the cover's horizontal picture (<id>.sources.json of the target case; for a project
// content/cases-base/projects.sources.json), cut to the card frame (role media-card, 4:3) at the centre by scripts/cases/images.mjs
// as «card-<id>». No file of the old site (step 4.3ж, Kamila 14-12).
export const CARD = slash(tokens.role.media.card.value);
export const CARD_FOCUS = { x: 0.5, y: 0.5 };
export function cardsOf(c) {
  const projects = read(path.join(ROOT, 'content', 'cases-base', 'projects.json'));
  return (c.next || []).map((id) => {
    const casePath = path.join(ROOT, 'content', 'cases', `${id}.json`);
    if (fs.existsSync(casePath)) {
      const other = read(casePath);
      const hero = other.chapters.flatMap((ch) => ch.blocks).find((b) => b.type === 'hero-reveal');
      if (!hero) throw new Error(`${c.id}: next ${id} has no cover`);
      // loop: the loop of the cover of that case plays on the card (step 4.7, decision of Kamila 16-12, No 55): the same files, no new weight
      return { id, key: `card-${id}`, source: { owner: id, name: hero.image.art.horizontal }, href: { fr: `../${id}/`, en: `../${id}/` }, external: false, title: hero.title, description: hero.description, tags: hero.tags, loop: hero.loop || null };
    }
    const p = projects[id];
    if (!p || id === '_note') throw new Error(`${c.id}: next ${id} is neither a case of content/cases nor in content/cases-base/projects.json`);
    return { id, key: `card-${id}`, source: { owner: 'projects', name: id }, href: { fr: p.href, en: p.href }, external: true, title: p.title, description: p.description, tags: p.tags };
  });
}
