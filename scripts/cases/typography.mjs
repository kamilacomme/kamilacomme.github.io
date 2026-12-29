// Typography of the build (plan, appendix D; catalogue of the base, section «Typography of the build»).
// The data holds plain spaces; this module sets every non-breaking space, hyphen and apostrophe, in FR and EN.
// Decision of Kamila 19-12 (docs/catalog-vs-lab.md No 111, replaces the glue of No 107–110): holes at the end of lines bother her more
// than a short word hanging at the end of a line. Only what must never be broken is held; every other space is left to the browser:
// no glue of short words (de, d’un, à, le, les, des, une…), no glue of the last word. A last line of one word is fixed by the text.
// Holes are listed by scripts/cases/tools/ragged-check.mjs and scripts/cases/tools/glue-sets.mjs.
const K0 = '\uE000';      // start of a key word (bold) inside the string while the rules run
const K1 = '\uE001';      // end of a key word
const NB = '\u00a0';
const HYPHEN_LONG = 10;   // a word with a hyphen longer than 10 signs may break after its hyphen (Kamila 16-12, No 106): rock-|contact, contre-|plongée, page-|layout
// terms that stay whole however long (Kamila 16-12, No 106: short words, terms, names and numbers keep the non-breaking hyphen)
const HYPHEN_KEEP = new Set(['pro-collagène', 'pro-collagen', 'brûle-graisses', 'avant-garde']);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const bare = (s) => s.replace(/[\uE000\uE001]/g, '');

// text: plain text of the data. keys: substrings shown in bold (in order). raw: prompt or code (straight apostrophe kept).
// keyClass: class of the <strong> of a key word. Returns HTML.
export function typeset(text, { keys = [], raw = false, keyClass = '' } = {}) {
  if (typeof text !== 'string') throw new Error(`typeset: not a string: ${JSON.stringify(text)}`);
  let v = text.replace(/[\u00a0\u202f\u2007]/g, ' ');
  let from = 0;
  for (const k of keys) {
    const i = v.indexOf(k, from);
    if (i < 0) throw new Error(`typeset: key "${k}" not found in "${text.slice(0, 60)}"`);
    v = v.slice(0, i) + K0 + k + K1 + v.slice(i + k.length);
    from = i + k.length + 2;
  }
  // a number keeps its unit, %, € or the word after it (6 h, 40 %, 12 décembre)
  v = v.replace(/(\d) (?=[A-Za-zÀ-ÿ%€])/g, `$1${NB}`);
  // hyphen between letters: non-breaking in words of up to 10 signs (e-mail, kick-off, D-Lab), in terms (HYPHEN_KEEP) and names (every part
  // capitalised); a longer word may break after its hyphen (Kamila 16-12, No 106)
  v = v.replace(/[\p{L}’]+(?:-[\p{L}’]+)+/gu, (w) => {
    const keep = [...bare(w)].length <= HYPHEN_LONG || HYPHEN_KEEP.has(bare(w).toLowerCase()) || w.split('-').every((x) => /^\p{Lu}/u.test(x));
    return keep ? w.replace(/(\p{L})-(?=\p{L})/gu, '$1\u2011') : w;
  });
  // the apostrophe ’ inside a word (l’autre, d’un, j’ai: no break there); the straight ' stays in prompts and code
  if (!raw) v = v.replace(/(\p{L})'(?=\p{L})/gu, '$1’');
  v = v.replace(/ ([:;?!»–—])/g, `${NB}$1`).replace(/« /g, `«${NB}`);
  const cls = keyClass ? ` class="${keyClass}"` : '';
  return esc(v).replaceAll(K0, `<strong${cls}>`).replaceAll(K1, '</strong>');
}

export { esc };
