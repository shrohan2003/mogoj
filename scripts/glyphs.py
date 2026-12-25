"""Writes src/drawings/kit/glyphs.ts: letter outlines of the typefaces Saira and Anek Bangla (SIL Open Font License).

A drawing that is used as a picture (<img src="ram.svg">) cannot load web fonts,
so the words on the parts are stored as outlines. Needs: fonttools, brotli, uharfbuzz.

  python scripts/glyphs.py
"""
import io
import json
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / 'node_modules/@fontsource-variable/saira/files/saira-latin-wdth-normal.woff2'
BANGLA_FONT = ROOT / 'node_modules/@fontsource-variable/anek-bangla/files/anek-bangla-bengali-standard-normal.woff2'
BANGLA_WORDS = ['মগজ']
CUTS = {'wide': (125, 700), 'bold': (100, 700), 'text': (100, 500), 'narrow': (75, 500)}
LETTERS = [chr(code) for code in range(33, 127)] + ['×', '°', '·']

out = {}
for cut, (width, weight) in CUTS.items():
    font = instancer.instantiateVariableFont(TTFont(FONT), {'wdth': width, 'wght': weight})
    font.flavor = None
    buffer = io.BytesIO()
    font.save(buffer)
    shaper = hb.Font(hb.Face(buffer.getvalue()))
    scale = 1000 / font['head'].unitsPerEm
    glyphs, names = font.getGlyphSet(), font.getBestCmap()

    def advance(text):
        run = hb.Buffer()
        run.add_str(text)
        run.guess_segment_properties()
        hb.shape(shaper, run, {'kern': True, 'liga': False})
        return sum(p.x_advance for p in run.glyph_positions) * scale

    shapes, widths = {}, {}
    for letter in LETTERS:
        if ord(letter) not in names:
            continue
        pen = SVGPathPen(glyphs, lambda n: str(round(n)))
        # The y axis of a font points up, the one of an SVG points down.
        glyphs[names[ord(letter)]].draw(TransformPen(pen, (scale, 0, 0, -scale, 0, 0)))
        shapes[letter] = pen.getCommands()
        widths[letter] = round(advance(letter))
    pairs = {}
    for a in shapes:
        for b in shapes:
            kern = round(advance(a + b)) - widths[a] - widths[b]
            if abs(kern) > 3:
                pairs[a + b] = kern
    out[cut] = {'space': round(advance(' ')), 'width': widths, 'kern': pairs, 'shape': shapes}
    print(cut, len(shapes), 'letters', len(pairs), 'pairs, cap height', font['OS/2'].sCapHeight * scale)

# Bangla letters change their shape beside each other, so whole words are stored.
font = instancer.instantiateVariableFont(TTFont(BANGLA_FONT), {'wdth': 125, 'wght': 700})
font.flavor = None
buffer = io.BytesIO()
font.save(buffer)
shaper, glyphs, order = hb.Font(hb.Face(buffer.getvalue())), font.getGlyphSet(), font.getGlyphOrder()
scale = 1000 / font['head'].unitsPerEm
words = {}
for word in BANGLA_WORDS:
    run = hb.Buffer()
    run.add_str(word)
    run.guess_segment_properties()
    hb.shape(shaper, run)
    pen, x = SVGPathPen(glyphs, lambda n: str(round(n))), 0
    for info, place in zip(run.glyph_infos, run.glyph_positions):
        glyphs[order[info.codepoint]].draw(TransformPen(pen, (scale, 0, 0, -scale, (x + place.x_offset) * scale, -place.y_offset * scale)))
        x += place.x_advance
    words[word] = {'width': round(x * scale), 'shape': pen.getCommands()}

lines = [
    '// Written by scripts/glyphs.py. Outlines of the typeface Saira, SIL Open Font License 1.1.',
    '// 1000 units are one em, y points down, 0 is the baseline.',
    'export interface Cut { space: number; width: Record<string, number>; kern: Record<string, number>; shape: Record<string, string> }',
    f'export const CUTS: Record<{" | ".join(repr(c) for c in CUTS)}, Cut> = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')),
    '// Whole words from Anek Bangla, SIL Open Font License 1.1.',
    'export const BANGLA: Record<string, { width: number; shape: string }> = ' + json.dumps(words, ensure_ascii=False, separators=(',', ':')),
]
(ROOT / 'src/drawings/kit/glyphs.ts').write_text('\n'.join(lines) + '\n')
