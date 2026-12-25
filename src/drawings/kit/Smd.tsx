import { useInk } from './ink'
import { box, dots, mm, strokesAcross, strokesDown, type Point } from './path'

/** Length and width of the usual chip sizes. The names are in hundredths of an inch, as printed on every reel. */
const SIZES = { '0201': [0.6, 0.32], '0402': [1.05, 0.55], '0603': [1.6, 0.82], '0805': [2, 1.25], '1206': [3.2, 1.6] } as const
export type Size = keyof typeof SIZES

interface SmallProps {
  /** Centres. */
  at: readonly Point[]
  size?: Size
  /** Standing instead of lying. */
  down?: boolean
  kind?: 'capacitor' | 'resistor' | 'coil'
}

/** Rows of tiny capacitors and resistors. All parts of one kind share a handful of paths, so hundreds of them cost almost nothing. */
export function Small({ at, size = '0402', down = false, kind = 'capacitor' }: SmallProps) {
  const ink = useInk()
  if (!at.length) return null
  const [length, width] = SIZES[size]
  const run = (long: number, side = 0, along = 0) =>
    at.map(([x, y]) => (down ? `M${mm(x + side)} ${mm(y - long / 2 + along)}v${mm(long)}` : `M${mm(x - long / 2 + along)} ${mm(y + side)}h${mm(long)}`)).join('')
  const body = kind === 'capacitor' ? ink.ceramic : kind === 'coil' ? ink.ferrite : { light: '#3c4244', base: '#15181a', dark: '#000' }
  const share = kind === 'coil' ? 0.72 : 0.52
  return (
    <g fill="none">
      <path d={run(length + 0.12, width * 0.24, 0.1)} stroke="#000" strokeOpacity={ink.shadow * 0.8} strokeWidth={mm(width * 1.08)} />
      <path d={run(length)} stroke={ink.tin.base} strokeWidth={width} />
      <path d={run(length, -width * 0.24)} stroke={ink.tin.light} strokeWidth={mm(width * 0.34)} />
      <path d={run(length * share)} stroke={body.base} strokeWidth={mm(width * 1.04)} />
      <path d={run(length * share, -width * 0.3)} stroke={body.light} strokeWidth={mm(width * 0.26)} />
    </g>
  )
}

/** White resistor arrays with contacts on two sides. `ways` is the number of resistors inside. */
export function ResistorArrays({ at, ways = 2, down = false }: { at: readonly Point[]; ways?: 2 | 4; down?: boolean }) {
  const ink = useInk()
  const pitch = 0.5
  const long = ways * pitch + 0.08
  const feet = at.flatMap(([x, y]) => Array.from({ length: ways }, (_, i): Point => (down ? [x, y + (i - (ways - 1) / 2) * pitch] : [x + (i - (ways - 1) / 2) * pitch, y])))
  const bars = (reach: number, off = 0) => (down ? strokesRow(feet, reach, off) : strokesColumn(feet, reach, off))
  const bodies = (grow: number, dx = 0, dy = 0) => at.map(([x, y]) => (down ? box(x - 0.36 - grow + dx, y - long / 2 - grow + dy, 0.72 + 2 * grow, long + 2 * grow, 0.06) : box(x - long / 2 - grow + dx, y - 0.36 - grow + dy, long + 2 * grow, 0.72 + 2 * grow, 0.06))).join('')
  return (
    <g>
      <path d={bodies(0.14, 0.14, 0.16)} fill="#000" fillOpacity={ink.shadow * 0.7} />
      <path d={bars(1.16)} stroke={ink.tin.base} strokeWidth=".28" />
      <path d={bars(1.16, -0.07)} stroke={ink.tin.light} strokeWidth=".1" />
      <path d={bodies(0)} fill={ink.mode === 'night' ? '#cfd0c6' : '#f1f1ea'} />
      <path d={bodies(-0.18)} fill={ink.mode === 'night' ? '#b9baaf' : '#dedfd6'} />
    </g>
  )
}
const strokesRow = (feet: readonly Point[], reach: number, off: number) => feet.map(([x, y]) => `M${mm(x - reach / 2)} ${mm(y + off)}h${mm(reach)}`).join('')
const strokesColumn = (feet: readonly Point[], reach: number, off: number) => feet.map(([x, y]) => `M${mm(x + off)} ${mm(y - reach / 2)}v${mm(reach)}`).join('')

/** Plated holes. `clear` draws the ring that keeps a hole away from the copper around it. */
export function Vias({ at, clear = false, size = 0.5 }: { at: readonly Point[]; clear?: boolean; size?: number }) {
  const ink = useInk()
  if (!at.length) return null
  const d = dots(at)
  return (
    <g fill="none" strokeLinecap="round">
      {clear && <path d={d} stroke={ink.gap} strokeWidth={mm(size * 1.75)} />}
      <path d={d} stroke={ink.mode === 'night' ? '#94713a' : '#eab277'} strokeWidth={size} />
      <path d={d} stroke={ink.mode === 'night' ? '#050605' : '#4a2f1a'} strokeWidth={mm(size * 0.46)} />
    </g>
  )
}

/** Copper traces under the solder mask: first the gap around them, then the line itself. */
export function Traces({ d, width = 0.24, gap = 0.2, bright = false }: { d: string; width?: number; gap?: number; bright?: boolean }) {
  const ink = useInk()
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={d} stroke={ink.gap} strokeWidth={mm(width + 2 * gap)} />
      <path d={d} stroke={bright ? ink.trace : ink.maskLit} strokeWidth={width} />
    </g>
  )
}

/** A row of gold contacts on a card edge, each with a lit and a shaded side. */
export function Contacts({ xs, y, length, width }: { xs: readonly number[]; y: number; length: number; width: number }) {
  const ink = useInk()
  const side = width * 0.36
  return (
    <g fill="none">
      <path d={strokesDown(xs, y, length)} stroke={ink.gold.base} strokeWidth={width} />
      <path d={strokesDown(xs.map((x) => x - side), y, length)} stroke={ink.gold.light} strokeWidth={mm(width * 0.24)} />
      <path d={strokesDown(xs.map((x) => x + side), y, length)} stroke={ink.gold.dark} strokeWidth={mm(width * 0.2)} />
    </g>
  )
}

export { strokesAcross, strokesDown }
