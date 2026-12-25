/**
 * Writes every drawing as an .svg file, once for night and once for day, and a list of their sizes for the pages.
 * Run by `npm run draw`. Add the start of a name to draw only those: `npm run draw -- dimm`.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { DRAWINGS, type Drawing } from './files'
import { DAY, Defs, InkProvider, NIGHT, type Ink } from './kit/ink'
import { shrink } from './shrink'

function draw({ w, h, margin, art }: Drawing, ink: Ink) {
  return shrink(
    renderToStaticMarkup(
      <svg xmlns="http://www.w3.org/2000/svg" viewBox={`${-margin} ${-margin} ${w + 2 * margin} ${h + 2 * margin}`} width={w + 2 * margin} height={h + 2 * margin}>
        <InkProvider value={ink}>
          <Defs />
          {art}
        </InkProvider>
      </svg>,
    ),
  )
}

const wanted = process.argv.slice(2)
const chosen = DRAWINGS.filter(({ name }) => !wanted.length || wanted.some((start) => name.startsWith(start)))
const out = 'public/parts'
if (!wanted.length) rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
for (const drawing of chosen) for (const ink of [NIGHT, DAY]) writeFileSync(`${out}/${drawing.name}-${ink.mode}.svg`, draw(drawing, ink))

const sizes = DRAWINGS.map(({ name, w, h, margin, origin }) => `  '${name}': [${[w, h, margin, ...(origin ?? [])].join(', ')}],`)
writeFileSync(
  'src/data/pictures.ts',
  `// Written by src/drawings/render.tsx. Width, height and margin of every drawing in millimetres, and where its own 0, 0 lies.\nexport const PICTURES = {\n${sizes.join('\n')}\n} as const satisfies Record<string, readonly number[]>\nexport type PictureName = keyof typeof PICTURES\n`,
)
console.log(`Drew ${chosen.length} parts, night and day`)
