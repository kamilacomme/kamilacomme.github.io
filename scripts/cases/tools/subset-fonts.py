"""Builds the own woff2 of the base (base/fonts/) from the full OFL fonts of github.com/google/fonts.

Why: the @fontsource-variable packages ship the Google "latin" subset, which has no → (U+2192, used in
Greenly "48 → 60+"); none of their subsets has it, the full fonts do. Same fonts and versions as the
packages (Figtree 2.002, Inter 4.001). Each file gets exactly the characters and the OpenType features of the package
file ("latin-wght") + U+2192; the variable weight axis is kept, Inter's optical size is pinned at its default 14
(as in the @fontsource-variable "wght" files).

Run (needs fonttools and brotli, e.g. in a venv outside the repository):
  python3 -I scripts/cases/tools/subset-fonts.py <folder with Figtree[wght].ttf, Figtree-Italic[wght].ttf,
      Inter[opsz,wght].ttf, Inter-Italic[opsz,wght].ttf> <folder with the package files
      figtree-latin-wght-normal.woff2 … inter-latin-wght-italic.woff2> base/fonts
Then: node scripts/cases/tools/font-glyphs.mjs --check (every character of the case texts is in every file).
"""
import io
import os
import sys

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

EXTRA = {0x2192}

# full font, package file (character set), own file
FILES = [
    ("Figtree[wght].ttf", "figtree-latin-wght-normal.woff2", "figtree-wght-normal.woff2"),
    ("Figtree-Italic[wght].ttf", "figtree-latin-wght-italic.woff2", "figtree-wght-italic.woff2"),
    ("Inter[opsz,wght].ttf", "inter-latin-wght-normal.woff2", "inter-wght-normal.woff2"),
    ("Inter-Italic[opsz,wght].ttf", "inter-latin-wght-italic.woff2", "inter-wght-italic.woff2"),
]


def main(src, ref, dst):
    for name, package, out in FILES:
        reference = TTFont(os.path.join(ref, package))
        wanted = set(reference.getBestCmap()) | EXTRA
        # The same OpenType features as the package file (ligatures, kerning…), no more.
        features = sorted({r.FeatureTag for t in ("GSUB", "GPOS") if t in reference for r in reference[t].table.FeatureList.FeatureRecord})
        font = TTFont(os.path.join(src, name))
        axes = [a.axisTag for a in font["fvar"].axes]
        if "opsz" in axes:
            font = instantiateVariableFont(font, {"opsz": 14})
            buf = io.BytesIO()
            font.save(buf)
            buf.seek(0)
            font = TTFont(buf)
        opts = Options()
        opts.flavor = "woff2"
        opts.layout_features = features
        opts.name_IDs = ["*"]
        opts.notdef_outline = True
        sub = Subsetter(options=opts)
        sub.populate(unicodes=wanted)
        sub.subset(font)
        font.flavor = "woff2"
        font.save(os.path.join(dst, out))
        print(out, len(font.getBestCmap()), "characters", os.path.getsize(os.path.join(dst, out)), "bytes, features", " ".join(features))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3])
