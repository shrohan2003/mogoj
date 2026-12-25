import { createContext, use } from 'react'
import { dice, mm, range } from './path'

/** Every material has a lit side, a middle and a side in the shade. The light always comes from the top left. */
export interface Material { light: string; base: string; dark: string }

export interface Ink {
  mode: 'night' | 'day'
  /** Copper under the solder mask, the bare gaps between it, and the traces. */
  mask: string
  maskLit: string
  gap: string
  trace: string
  laminate: string
  silk: string
  gold: Material
  tin: Material
  plastic: Material
  chip: Material & { print: string }
  aluminium: Material
  /** Heat sinks: black anodised at night, plain aluminium by day, with the colour of the lettering on them. */
  sink: Material & { print: string; accent: string }
  /** The gold lines while no current runs in them. */
  nerve: string
  steel: Material
  copper: Material
  ferrite: Material
  ceramic: Material
  paper: string
  print: string
  shadow: number
}

/** Matt black boards, gold and dim light. */
export const NIGHT: Ink = {
  mode: 'night',
  mask: '#161a18', maskLit: '#1f2522', gap: '#0b0e0c', trace: '#2a322d', laminate: '#57523a', silk: '#e9ece4',
  gold: { light: '#f8dfa0', base: '#d8ab4e', dark: '#84601f' },
  tin: { light: '#f3f5f1', base: '#b4bab5', dark: '#666d68' },
  plastic: { light: '#3a403c', base: '#1d211f', dark: '#0a0c0b' },
  chip: { light: '#3a4042', base: '#262b2d', dark: '#181c1d', print: '#a9b1ae' },
  aluminium: { light: '#d3d8d5', base: '#8f9692', dark: '#4d534f' },
  sink: { light: '#4a514d', base: '#272c29', dark: '#0f1211', print: '#e6e9e1', accent: '#d8ab4e' },
  nerve: '#7d622c',
  steel: { light: '#dde1de', base: '#9aa19d', dark: '#4a504d' },
  copper: { light: '#f3ba90', base: '#bd7446', dark: '#673a1e' },
  ferrite: { light: '#7d827c', base: '#5f645f', dark: '#3b3f3b' },
  ceramic: { light: '#d8bb8c', base: '#ac8a5c', dark: '#6f5636' },
  paper: '#e8ebe4', print: '#171a18', shadow: 0.55,
}

/** The same boards in classic green under a bright bench lamp. */
export const DAY: Ink = {
  mode: 'day',
  mask: '#2b8752', maskLit: '#3f9f66', gap: '#14613d', trace: '#5ab47c', laminate: '#cdbd74', silk: '#fbfdf8',
  gold: { light: '#fff0b8', base: '#e0ad3f', dark: '#94681a' },
  tin: { light: '#ffffff', base: '#ced3cf', dark: '#838a85' },
  plastic: { light: '#565d59', base: '#2c312e', dark: '#141716' },
  chip: { light: '#4d5456', base: '#33393b', dark: '#212627', print: '#c9d0cd' },
  aluminium: { light: '#ffffff', base: '#ccd2ce', dark: '#8a918d' },
  sink: { light: '#fbfcfa', base: '#c6ccc8', dark: '#858d88', print: '#2b312e', accent: '#86590c' },
  nerve: '#d6a33a',
  steel: { light: '#ffffff', base: '#c3c9c5', dark: '#6e7571' },
  copper: { light: '#ffcfa8', base: '#d1824f', dark: '#7f4722' },
  ferrite: { light: '#a3a8a1', base: '#7f857e', dark: '#535852' },
  ceramic: { light: '#edd3a6', base: '#c49f6c', dark: '#836641' },
  paper: '#ffffff', print: '#191c1a', shadow: 0.3,
}

const InkContext = createContext<Ink>(NIGHT)
export const InkProvider = InkContext.Provider
export const useInk = () => use(InkContext)

type Direction = 'down' | 'across' | 'slant'
const VECTORS: Record<Direction, { x1: number; y1: number; x2: number; y2: number }> = {
  down: { x1: 0, y1: 0, x2: 0, y2: 1 },
  across: { x1: 0, y1: 0, x2: 1, y2: 0 },
  slant: { x1: 0, y1: 0, x2: 1, y2: 1 },
}

function Fade({ id, of, way, middle = 0.45 }: { id: string; of: Material; way: Direction; middle?: number }) {
  return (
    <linearGradient id={id} {...VECTORS[way]}>
      <stop offset="0" stopColor={of.light} />
      <stop offset={middle} stopColor={of.base} />
      <stop offset="1" stopColor={of.dark} />
    </linearGradient>
  )
}

const roll = dice(7)
const speck = (count: number, size: number) => range(count).map(() => `M${(roll() * size).toFixed(2)} ${(roll() * size).toFixed(2)}h.01`).join('')
const LIGHT_SPECKS = speck(46, 5)
const DARK_SPECKS = speck(46, 5)
/** Hairs that leave the tile on the right come in again on the left, so no seam shows. */
const hair = (count: number, width: number, height: number) =>
  range(count).map(() => {
    const [x, y, length] = [roll() * width, (roll() * height).toFixed(2), width * (0.25 + roll() * 0.6)]
    return `M${x.toFixed(1)} ${y}h${length.toFixed(1)}` + (x + length > width ? `M${(x - width).toFixed(1)} ${y}h${length.toFixed(1)}` : '')
  }).join('')
const LIGHT_HAIRS = hair(34, 60, 9)
const DARK_HAIRS = hair(34, 60, 9)

/** Gradients and textures. The script that writes the files keeps only the ones a drawing uses. */
export function Defs() {
  const ink = useInk()
  const metals = { gold: ink.gold, tin: ink.tin, steel: ink.steel, copper: ink.copper, plastic: ink.plastic, ferrite: ink.ferrite, ceramic: ink.ceramic, chip: ink.chip, alu: ink.aluminium, sink: ink.sink }
  const { light, base, dark } = ink.aluminium
  return (
    <defs>
      {Object.entries(metals).map(([name, of]) => (
        <g key={name}>
          <Fade id={`${name}-down`} of={of} way="down" />
          <Fade id={`${name}-across`} of={of} way="across" />
          <Fade id={`${name}-slant`} of={of} way="slant" />
        </g>
      ))}
      <linearGradient id="mask" {...VECTORS.slant}>
        <stop offset="0" stopColor={ink.maskLit} />
        <stop offset=".55" stopColor={ink.mask} />
        <stop offset="1" stopColor={ink.mask} />
      </linearGradient>
      {/* A flat aluminium face under a lamp: two soft streaks. */}
      <linearGradient id="sheet" {...VECTORS.slant}>
        <stop offset="0" stopColor={base} />
        <stop offset=".22" stopColor={light} />
        <stop offset=".42" stopColor={base} />
        <stop offset=".68" stopColor={ink.mode === 'night' ? dark : base} />
        <stop offset=".84" stopColor={base} />
        <stop offset="1" stopColor={dark} />
      </linearGradient>
      <linearGradient id="lit" {...VECTORS.slant}>
        <stop offset="0" stopColor="#fff" stopOpacity=".3" />
        <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity=".28" />
      </linearGradient>
      <radialGradient id="can" cx=".38" cy=".34" r=".75">
        <stop offset="0" stopColor={ink.tin.light} />
        <stop offset=".62" stopColor={ink.tin.base} />
        <stop offset="1" stopColor={ink.tin.dark} />
      </radialGradient>
      <pattern id="grain" width="5" height="5" patternUnits="userSpaceOnUse">
        <path d={LIGHT_SPECKS} stroke="#fff" strokeOpacity=".16" strokeWidth=".1" strokeLinecap="round" />
        <path d={DARK_SPECKS} stroke="#000" strokeOpacity=".35" strokeWidth=".12" strokeLinecap="round" />
      </pattern>
      <pattern id="brush" width="60" height="9" patternUnits="userSpaceOnUse">
        <path d={LIGHT_HAIRS} stroke="#fff" strokeOpacity=".15" strokeWidth=".09" />
        <path d={DARK_HAIRS} stroke="#000" strokeOpacity=".15" strokeWidth=".09" />
      </pattern>
      <pattern id="brush-down" width="60" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">
        <path d={LIGHT_HAIRS} stroke="#fff" strokeOpacity=".15" strokeWidth=".09" />
        <path d={DARK_HAIRS} stroke="#000" strokeOpacity=".15" strokeWidth=".09" />
      </pattern>
    </defs>
  )
}

/**
 * The part lies on the page. Five thin layers, each a little wider and fainter, look like a soft shadow.
 * A real blur would be the most expensive thing on the page for a small phone.
 */
export function GroundShadow({ d, up = 1, line = 0 }: { d: string; up?: number; /** For cables and hoses: their thickness. */ line?: number }) {
  const { shadow } = useInk()
  return (
    <g fill={line ? 'none' : '#000'} stroke="#000" strokeLinejoin="round">
      {[0.5, 0.2, 0.14, 0.09, 0.06].map((strength, i) => (
        <path key={i} d={d} transform={`translate(${mm((0.2 + i * 0.14) * up)} ${mm((0.35 + i * 0.27) * up)})`} strokeWidth={mm(line + i * 1.15 * up)} opacity={mm(shadow * strength)} />
      ))}
    </g>
  )
}
