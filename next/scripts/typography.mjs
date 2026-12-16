// Typography of the build (plan, appendix D; catalogue of the base, section «Typography of the build»).
// The data holds plain spaces; this module sets every non-breaking space, hyphen and apostrophe, in FR and EN.
// It follows the rules of the lab (a74be87) as a static build step; ragged lines are listed by next/tools/ragged-check.mjs.
const SHORT = String.raw`[A-Za-zÀ-ÿ]{1,2}|[Ll]es|[Dd]es|[Uu]ne|[Aa]ux|[Pp]ar|[Ss]ur|[Qq]ui|[Qq]ue|[Cc]es|[Ss]es|[Mm]es|[Nn]os|[Vv]os|[Ss]on|[Ee]st|[Pp]as|[Tt]he|[Aa]nd|[Bb]ut|[Ff]or|[Uu]n`;
const K0 = '';      // start of a key word (bold) inside the string while the rules run
const K1 = '';      // end of a key word
const NB = ' ';
const SHORT_RE = new RegExp(`(?<=^|[\\s\\u00a0(\\u00ab\\u2019'${K0}${K1}])(${SHORT})(${K1}?) (?=\\S)`, 'g');   // a short word that ends a key word is glued too (No 57: «Continuer à» + explorer)
const LAST_MAX = 26;      // the last word is glued when it and the word before have at most 26 signs together (lab)
const CHAIN_MAX = 3;      // at most 3 glued spaces of short words in a row (Kamila 16-12, point 6): «C’est·ce·que·j’ai dû·écrire.», not the whole phrase
const HYPHEN_LONG = 10;   // a word with a hyphen longer than 10 signs may break after its hyphen (Kamila 16-12, point 4): rock-|contact, contre-|plongée, page-|layout
// terms that stay whole however long (Kamila 16-12, point 4: short words, terms, names and numbers keep the non-breaking hyphen)
const HYPHEN_KEEP = new Set(['pro-collagène', 'pro-collagen', 'brûle-graisses', 'avant-garde']);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const bare = (s) => s.replace(/[]/g, '');

// text: plain text of the data. keys: substrings shown in bold (in order). raw: prompt or code (straight apostrophe kept).
// last: glue the last word (paragraphs and titles; not the titles of list items, as in the lab).
// keyClass: class of the <strong> of a key word. Returns HTML.
export function typeset(text, { keys = [], raw = false, last = true, keyClass = '' } = {}) {
  if (typeof text !== 'string') throw new Error(`typeset: not a string: ${JSON.stringify(text)}`);
  let v = text.replace(/[   ]/g, ' ');
  let from = 0;
  for (const k of keys) {
    const i = v.indexOf(k, from);
    if (i < 0) throw new Error(`typeset: key "${k}" not found in "${text.slice(0, 60)}"`);
    v = v.slice(0, i) + K0 + k + K1 + v.slice(i + k.length);
    from = i + k.length + 2;
  }
  // a short word is glued to the next one; a chain of short words holds at most CHAIN_MAX glued spaces (point 6), the next short word starts a new chain
  let chain = 0, end = -1;
  v = v.replace(SHORT_RE, (all, w, k1, at, str) => {
    chain = end > -1 && !/[\s\u00a0]/.test(str.slice(end, at)) ? chain + 1 : 1;
    end = at + all.length;
    if (chain > CHAIN_MAX) { chain = 0; return all; }
    return `${w}${k1}${NB}`;
  });
  v = v.replace(/(\d) (?=[A-Za-zÀ-ÿ%€])/g, `$1${NB}`);
  // hyphen between letters: non-breaking in words of up to 10 signs (e-mail, kick-off, D-Lab), in terms (HYPHEN_KEEP) and names (every part
  // capitalised); a longer word may break after its hyphen (Kamila 16-12, point 4; before: always non-breaking, 13-12, deviation 17)
  v = v.replace(/[\p{L}’]+(?:-[\p{L}’]+)+/gu, (w) => {
    const keep = [...bare(w)].length <= HYPHEN_LONG || HYPHEN_KEEP.has(bare(w).toLowerCase()) || w.split('-').every((x) => /^\p{Lu}/u.test(x));
    return keep ? w.replace(/(\p{L})-(?=\p{L})/gu, '$1‑') : w;
  });
  if (!raw) v = v.replace(/(\p{L})'(?=\p{L})/gu, '$1’');
  v = v.replace(/ ([:;?!»])/g, `${NB}$1`).replace(/« /g, `«${NB}`);
  if (last) {
    const k = v.lastIndexOf(' ');
    if (k > -1) {
      const k0 = v.lastIndexOf(' ', k - 1);
      const prev = bare(v.slice(k0 + 1, k));
      const tail = bare(v.slice(k + 1));
      // variant F (Kamila 16-12, point 5): only a last word that stands alone (no non-breaking space in the tail) is glued
      if (/\S/.test(prev) && !tail.includes(NB) && prev.length + tail.length + 1 <= LAST_MAX) v = v.slice(0, k) + NB + v.slice(k + 1);
    }
  }
  const cls = keyClass ? ` class="${keyClass}"` : '';
  return esc(v).replaceAll(K0, `<strong${cls}>`).replaceAll(K1, '</strong>');
}

export { esc };
