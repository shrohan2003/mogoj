"""Makes the two small web fonts in public/fonts from the fontsource packages (both SIL Open Font License).

Saira keeps the axes the site uses: width 75 to 125 and weight 400 to 700.
Anek Bangla keeps only the letters of the few Bangla words and the taka sign.

  python scripts/fonts.py        needs: fonttools, brotli, uharfbuzz
"""
import io
import re
from pathlib import Path

import uharfbuzz as hb
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/fonts'
OUT.mkdir(parents=True, exist_ok=True)


def write(font, name, features, closure=True, **wanted):
    options = subset.Options()
    options.flavor = 'woff2'
    options.layout_features = features
    options.layout_closure = closure
    options.hinting = False
    options.glyph_names = True
    worker = subset.Subsetter(options)
    worker.populate(**wanted)
    worker.subset(font)
    subset.save_font(font, str(OUT / name), options)
    print(name, round((OUT / name).stat().st_size / 1024, 1), 'KB')


def shape(data, word):
    """Names of the glyphs that a word turns into."""
    font = hb.Font(hb.Face(data))
    run = hb.Buffer()
    run.add_str(word)
    run.guess_segment_properties()
    hb.shape(font, run)
    return [font.glyph_to_string(info.codepoint) for info in run.glyph_infos], [place.x_advance for place in run.glyph_positions]


def unpacked(font):
    font.flavor = None
    buffer = io.BytesIO()
    font.save(buffer)
    return buffer.getvalue()


latin = ''.join(chr(code) for code in range(32, 127)) + '\u00a0×°·’‘“”…→'
saira = instancer.instantiateVariableFont(TTFont(ROOT / 'node_modules/@fontsource-variable/saira/files/saira-latin-wdth-normal.woff2'), {'wdth': (75, 125), 'wght': (400, 700)})
write(saira, 'saira.woff2', ['kern', 'mark', 'ccmp', 'tnum'], text=latin)

# Bangla letters join into new shapes. Only the shapes that really appear on the pages are kept.
pages = ''.join(path.read_text() for folder in ('data', 'pages', 'components') for path in (ROOT / 'src' / folder).glob('*.ts*'))
words = sorted(set(re.findall('[\u0980-\u09ff\u200c\u200d]+', pages)) | {'৳', 'মগজ'})
bangla = instancer.instantiateVariableFont(TTFont(ROOT / 'node_modules/@fontsource-variable/anek-bangla/files/anek-bangla-bengali-wght-normal.woff2'), {'wght': 600})
whole = unpacked(bangla)
before = {word: shape(whole, word) for word in words}
glyphs = {name for names, _ in before.values() for name in names}


def broken():
    font = TTFont(io.BytesIO(whole))
    write(font, 'bangla.woff2', ['*'], closure=False, text=''.join(words) + ' ', glyphs=glyphs)
    after = unpacked(TTFont(OUT / 'bangla.woff2'))
    return [word for word in words if shape(after, word) != before[word]]


# Some letters need a step in between before they join. Those words get every shape their letters can take.
for word in broken():
    options = subset.Options()
    options.layout_features = ['*']
    options.glyph_names = True
    worker = subset.Subsetter(options)
    worker.populate(text=word)
    font = TTFont(io.BytesIO(whole))
    worker.subset(font)
    glyphs |= set(font.getGlyphOrder())
wrong = broken()
if wrong:
    raise SystemExit(f'{wrong} look different in the small font')
print(len(words), 'Bangla words checked')
