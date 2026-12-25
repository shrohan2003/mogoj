import { useInk } from './ink'
import { strokes } from './lettering'
import { Raised } from './Package'
import { box, circle, cutBox, dots, grid, mm, polygon, range, strokesAcross, strokesDown, type Point } from './path'
import { Vias } from './Smd'

/** Silkscreen lines and texts. */
export function Silk({ d, width = 0.16, strength = 0.72 }: { d: string; width?: number; strength?: number }) {
  return <path d={d} fill="none" stroke={useInk().silk} strokeOpacity={strength} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" />
}

/** A mounting hole: bare metal ring with small holes around it. */
export function Hole({ at: [x, y], r = 1.98, ring = 3.9 }: { at: Point; r?: number; ring?: number }) {
  const ink = useInk()
  const small = range(8).map((i): Point => [x + Math.cos((i * Math.PI) / 4) * (r + ring) * 0.5, y + Math.sin((i * Math.PI) / 4) * (r + ring) * 0.5])
  return (
    <g>
      <circle cx={x} cy={y} r={ring + 0.5} fill={ink.gap} />
      <circle cx={x} cy={y} r={ring} fill="url(#tin-slant)" />
      <path d={dots(small)} stroke={ink.tin.dark} strokeWidth=".75" strokeLinecap="round" />
      <circle cx={x} cy={y} r={r + 0.25} fill={ink.tin.dark} />
      <circle cx={x} cy={y} r={r} fill={ink.mode === 'night' ? '#020302' : '#c9cec8'} />
      <path d={`M${mm(x - r)} ${y}a${r} ${r} 0 0 1 ${mm(r * 2)} 0`} fill="none" stroke="#000" strokeOpacity=".45" strokeWidth=".5" />
    </g>
  )
}

/** A screw with a cross slot, seen from above. */
export function Screw({ at: [x, y], r = 2.9, brass = false }: { at: Point; r?: number; brass?: boolean }) {
  const ink = useInk()
  const metal = brass ? 'gold' : 'steel'
  const of = brass ? ink.gold : ink.steel
  const arm = r * 0.52
  const w = r * 0.2
  return (
    <g>
      <circle cx={x + r * 0.16} cy={y + r * 0.2} r={r * 1.12} fill="#000" fillOpacity={ink.shadow * 0.8} />
      <circle cx={x} cy={y} r={r} fill={`url(#${metal}-slant)`} />
      <circle cx={x} cy={y} r={r * 0.8} fill="none" stroke={of.light} strokeOpacity=".55" strokeWidth={mm(r * 0.07)} />
      <g transform={`rotate(28 ${x} ${y})`}>
        <path d={polygon([[x - w, y - arm], [x + w, y - arm], [x + w, y - w], [x + arm, y - w], [x + arm, y + w], [x + w, y + w], [x + w, y + arm], [x - w, y + arm], [x - w, y + w], [x - arm, y + w], [x - arm, y - w], [x - w, y - w]])} fill={ink.mode === 'night' ? '#0c0e0d' : '#3a403c'} stroke={of.dark} strokeWidth={mm(r * 0.06)} />
      </g>
    </g>
  )
}

/** Polymer capacitors from above: a silver lid with a dark segment on the minus side. */
export function Cans({ at, r = 3.2, mark = '561', side = 180, gold = false }: { at: readonly Point[]; r?: number; mark?: string; side?: 0 | 90 | 180 | 270; gold?: boolean }) {
  const ink = useInk()
  const inner = r * 0.86
  const [cos, sin] = side === 0 ? [1, 0] : side === 90 ? [0, 1] : side === 180 ? [-1, 0] : [0, -1]
  const segment = at.map(([x, y]) => {
    const along = inner * 0.34
    const half = Math.sqrt(inner ** 2 - along ** 2)
    const from: Point = [x + cos * along - sin * half, y + sin * along + cos * half]
    const to: Point = [x + cos * along + sin * half, y + sin * along - cos * half]
    return `M${mm(from[0])} ${mm(from[1])}A${mm(inner)} ${mm(inner)} 0 0 0 ${mm(to[0])} ${mm(to[1])}Z`
  })
  return (
    <g>
      <path d={at.map(([x, y]) => circle(x + r * 0.32, y + r * 0.36, r * 1.16)).join('')} fill="#000" fillOpacity={ink.shadow * 0.55} />
      <path d={at.map(([x, y]) => circle(x + r * 0.14, y + r * 0.16, r * 1.06)).join('')} fill="#000" fillOpacity={ink.shadow * 0.9} />
      <path d={at.map(([x, y]) => circle(x, y, r)).join('')} fill={gold ? ink.gold.dark : ink.tin.dark} />
      {at.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r={mm(inner)} fill={gold ? 'url(#gold-slant)' : 'url(#can)'} />)}
      <path d={segment.join('')} fill={gold ? '#5b4316' : ink.mode === 'night' ? '#23292a' : '#3b4344'} />
      <path d={at.map(([x, y]) => `M${mm(x - inner * 0.62)} ${mm(y - inner * 0.62)}A${mm(inner * 0.9)} ${mm(inner * 0.9)} 0 0 1 ${mm(x + inner * 0.2)} ${mm(y - inner * 0.86)}`).join('')} fill="none" stroke="#fff" strokeOpacity=".65" strokeWidth={mm(r * 0.1)} />
      {r > 2.4 && <path d={at.map(([x, y]) => strokes(mark, x - cos * r * 0.22, y - r * 0.2 - sin * r * 0.22, r * 0.4, { anchor: 'middle' })).join('')} fill="none" stroke={ink.print} strokeOpacity=".75" strokeWidth={mm(r * 0.06)} />}
    </g>
  )
}

/** A square power coil: grey pressed iron with a soft bevel and its value on top. */
export function Coil({ x, y, size = 4, height = 3.4, mark = '1R0' }: { x: number; y: number; size?: number; height?: number; mark?: string }) {
  const ink = useInk()
  const bevel = size * 0.09
  return (
    <g>
      <path d={`M${mm(x - size * 0.07)} ${mm(y + height * 0.2)}h${mm(size * 1.14)}v${mm(height * 0.6)}h${mm(-size * 1.14)}Z`} fill={ink.tin.base} />
      <Raised x={x} y={y} w={size} h={height} up={size * 0.34} radius={size * 0.08} of={ink.ferrite} fill="url(#ferrite-slant)">
        <path d={box(x + bevel, y + bevel, size - 2 * bevel, height - 2 * bevel, size * 0.05)} fill={ink.ferrite.light} fillOpacity=".35" />
        <path d={box(x, y, size, height, size * 0.08)} fill="url(#grain)" />
        <path d={strokes(mark, x + size / 2, y + height / 2 - size * 0.12, size * 0.24, { anchor: 'middle' })} fill="none" stroke="#0d0f0e" strokeOpacity=".7" strokeWidth={mm(size * 0.045)} />
      </Raised>
    </g>
  )
}

/** Quartz crystal in its oval metal can. */
export function Crystal({ x, y, w = 11, h = 4.6, down = false }: { x: number; y: number; w?: number; h?: number; down?: boolean }) {
  const ink = useInk()
  const [a, b] = down ? [h, w] : [w, h]
  const r = h / 2
  return (
    <g>
      <path d={box(x + 0.5, y + 0.6, a, b, r)} fill="#000" fillOpacity={ink.shadow * 0.8} />
      <path d={box(x, y, a, b, r)} fill={ink.tin.dark} />
      <path d={box(x + 0.4, y + 0.4, a - 0.8, b - 0.8, r - 0.4)} fill="url(#tin-slant)" />
      <path d={strokes('25.000', x + a / 2 + (down ? 0.5 : 0), y + b / 2 - (down ? 0 : 0.5), 1, { anchor: 'middle', turn: down ? 90 : 0 })} fill="none" stroke={ink.print} strokeOpacity=".6" strokeWidth=".14" />
    </g>
  )
}

/** A small light. `lit` ones are drawn by the page on top, so here they are off. */
export function Led({ at, label, below = false }: { at: Point; label?: string; below?: boolean }) {
  const ink = useInk()
  const [x, y] = at
  return (
    <g>
      <path d={`M${mm(x - 1)} ${y}h2`} stroke={ink.tin.base} strokeWidth=".9" />
      <path d={`M${mm(x - 0.62)} ${y}h1.24`} stroke={ink.mode === 'night' ? '#d9d6bd' : '#fffbe0'} strokeWidth=".92" />
      {label && <Silk d={strokes(label, below ? x : x + 1.8, below ? y + 1.2 : y - 0.55, 1.1, { anchor: below ? 'middle' : 'start' })} />}
    </g>
  )
}

interface HeaderProps {
  x: number
  y: number
  columns: number
  rows: number
  pitch?: number
  /** Missing pins, as column and row: they stop you from plugging the wrong way round. */
  missing?: readonly Point[]
  label?: string
  shroud?: boolean
}

/** Pin rows for front panel, USB and fans. */
export function PinHeader({ x, y, columns, rows, pitch = 2.54, missing = [], label, shroud = false }: HeaderProps) {
  const ink = useInk()
  const w = columns * pitch
  const h = rows * pitch
  const pins = grid(columns, rows, pitch, pitch, x + pitch / 2, y + pitch / 2).filter((_, i) => !missing.some(([column, row]) => row * columns + column === i))
  return (
    <g>
      {shroud ? (
        <Raised x={x - 2.4} y={y - 2} w={w + 4.8} h={h + 4} up={2.4} radius={0.4} of={ink.plastic}>
          <path d={box(x - 1, y - 0.7, w + 2, h + 1.4, 0.2)} fill={ink.plastic.dark} />
          <path d={`M${mm(x + w / 2 - 2.4)} ${mm(y + h + 0.6)}h4.8v1.4h-4.8Z`} fill={ink.plastic.dark} />
        </Raised>
      ) : (
        <>
          <Silk d={box(x - 0.6, y - 0.6, w + 1.2, h + 1.2)} width={0.14} strength={0.5} />
          <Raised x={x} y={y} w={w} h={h} up={0.9} radius={0.1} of={ink.plastic} />
        </>
      )}
      <path d={dots(pins.map(([px, py]): Point => [px + 0.34, py + 0.4]))} stroke="#000" strokeOpacity=".6" strokeWidth="1" strokeLinecap="square" />
      <path d={dots(pins)} stroke={ink.gold.base} strokeWidth=".84" strokeLinecap="square" />
      <path d={dots(pins.map(([px, py]): Point => [px - 0.15, py - 0.15]))} stroke={ink.gold.light} strokeWidth=".34" strokeLinecap="square" />
      {label && <Silk d={strokes(label, x, y - 2.6 - (shroud ? 1.6 : 0), 1.3)} />}
    </g>
  )
}

/** Four pins for a fan, with the plastic guide behind them. */
export function FanHeader({ x, y, label, down = false }: { x: number; y: number; label: string; down?: boolean }) {
  const ink = useInk()
  const [w, h] = down ? [5.4, 10.4] : [10.4, 5.4]
  const pins = range(4, 2.54, 1.4).map((v): Point => (down ? [x + 2, y + v] : [x + v, y + 2]))
  const guide = down ? box(x + 3.8, y + 1.2, 1.6, 6.2) : box(x + 1.2, y + 3.8, 6.2, 1.6)
  return (
    <g>
      <Silk d={box(x - 0.5, y - 0.5, w + 1, h + 1)} width={0.14} strength={0.5} />
      <Raised x={x} y={y} w={w} h={h} up={1.6} radius={0.2} of={ink.plastic}>
        <path d={guide} fill={ink.plastic.light} />
      </Raised>
      <path d={dots(pins)} stroke={ink.tin.base} strokeWidth=".84" strokeLinecap="square" />
      <path d={dots(pins.map(([px, py]): Point => [px - 0.15, py - 0.15]))} stroke={ink.tin.light} strokeWidth=".34" strokeLinecap="square" />
      <Silk d={strokes(label, x, y - 2.4, 1.3)} />
    </g>
  )
}

/** The holes of the power sockets: S is square, C has two cut corners. First the row beside the clip, then the other one. */
const HOLES = {
  board: ['CSSCCSSCCSSC', 'SCCSSCCSSCCS'],
  cpu: ['CSSC', 'SCCS'],
  card: ['CSCC', 'SCCC'],
} as const

/** A power socket from above. Only the plug with the same pattern goes in, and the cut corners always look away from the clip. */
export function PowerSocket({ x, y, of, clip }: { x: number; y: number; of: keyof typeof HOLES; clip: 'above' | 'right' | 'below' }) {
  const ink = useInk()
  const pitch = 4.2
  const [long, short] = [HOLES[of][0].length * pitch + 1.2, 2 * pitch + 1.2]
  const [w, h] = clip === 'right' ? [short, long] : [long, short]
  // `along` runs beside the clip, `away` leads from the clip to the other side.
  const place = (along: number, away: number): Point => {
    if (clip === 'right') return [x + w - away, y + h - along]
    return clip === 'above' ? [x + w - along, y + away] : [x + along, y + h - away]
  }
  const cells = HOLES[of].flatMap((row, j) => [...row].map((key, i) => ({ square: key === 'S', along: 2.7 + i * pitch, away: 2.7 + j * pitch })))
  const middles = cells.map(({ along, away }) => place(along, away))
  const [r, cut] = [1.72, 1.15]
  const holes = cells.map(({ square, along, away }, i) => {
    const [cx, cy] = middles[i]!
    if (square) return box(cx - r, cy - r, 2 * r, 2 * r)
    const corners: Point[] = [[along - r, away - r], [along + r, away - r], [along + r, away + r - cut], [along + r - cut, away + r], [along - r + cut, away + r], [along - r, away + r - cut]]
    return polygon(corners.map(([u, v]) => place(u, v)))
  })
  return (
    <g>
      <Raised x={x} y={y} w={w} h={h} up={4} radius={0.5} of={ink.plastic}>
        <path d={middles.map(([cx, cy]) => box(cx - 2, cy - 2, 4, 4, 0.2)).join('')} fill={ink.plastic.light} fillOpacity=".6" />
        <path d={holes.join('')} fill={ink.mode === 'night' ? '#050606' : '#0c0e0d'} />
        <path d={middles.map(([cx, cy]) => `M${mm(cx - r)} ${mm(cy + 1)}V${mm(cy - r)}H${mm(cx + 1)}`).join('')} fill="none" stroke="#000" strokeWidth=".3" />
      </Raised>
      <path d={dots(middles)} stroke={ink.gold.dark} strokeWidth="1.15" strokeLinecap="square" />
      <path d={dots(middles.map(([cx, cy]): Point => [cx - 0.2, cy - 0.2]))} stroke={ink.gold.light} strokeWidth=".5" strokeLinecap="square" />
      {clip === 'right' && <Raised x={x + w} y={y + h / 2 - 3.9} w={1.7} h={7.8} up={2} radius={0.2} of={ink.plastic} />}
      {clip === 'above' && <Raised x={x + w / 2 - 3.9} y={y - 1.7} w={7.8} h={1.7} up={2} radius={0.2} of={ink.plastic} />}
      {clip === 'below' && <Raised x={x + w / 2 - 3.9} y={y + h} w={7.8} h={1.7} up={2} radius={0.2} of={ink.plastic} />}
    </g>
  )
}

/** Two SATA sockets on top of each other, seen from above, open towards the edge of the board. */
export function SataPair({ x, y, label }: { x: number; y: number; label: string }) {
  const ink = useInk()
  return (
    <g>
      <Raised x={x} y={y} w={15} h={14.6} up={5} radius={0.5} of={ink.plastic}>
        <path d={box(x + 1.4, y + 1.2, 12, 12.2, 0.4)} fill={ink.plastic.light} fillOpacity=".35" />
        <path d={`M${x + 9.4} ${mm(y + 0.2)}h5.4v14.2h-5.4Z`} fill={ink.plastic.dark} fillOpacity=".7" />
        <path d={strokesAcross(range(5, 1.7, y + 3.9), x + 10.4, 4.4)} stroke={ink.gold.base} strokeWidth=".5" />
        <path d={`M${x + 2.4} ${y + 2.4}h4.4v9.8h-4.4Z`} fill="none" stroke={ink.plastic.dark} strokeWidth=".3" />
      </Raised>
      <path d={strokesAcross(range(7, 1.27, y + 3.5), x - 1.1, 1.3)} stroke={ink.tin.base} strokeWidth=".5" />
      <Silk d={strokes(label, x - 3.4, y + 7.3, 1.2, { turn: -90, anchor: 'middle' })} />
    </g>
  )
}

/** The memory slot. The bar in the groove is the key: its place is all that stops DDR5 from going into a DDR4 slot. */
export function DimmSlot({ x, y, generation }: { x: number; y: number; generation: 'DDR4' | 'DDR5' }) {
  const ink = useInk()
  const from = y + (142 - 133.35) / 2
  const key = from + (generation === 'DDR4' ? 72.25 : 68.1)
  const ticks = range(154, 0.85, from + 1.6).filter((v) => Math.abs(v - key) > 1.8)
  return (
    <g>
      <Raised x={x - 3.3} y={y} w={6.6} h={142} up={3.4} radius={0.4} of={ink.plastic}>
        <path d={box(x - 2.2, y + 3.4, 4.4, 135.2, 0.3)} fill={ink.plastic.light} fillOpacity=".5" />
        <path d={box(x - 1, y + 3.6, 2, 134.8, 0.3)} fill="#000" fillOpacity=".85" />
        <path d={strokesAcross(ticks, x - 1.75, 0.95)} stroke={ink.gold.base} strokeWidth=".34" />
        <path d={strokesAcross(ticks, x + 0.8, 0.95)} stroke={ink.gold.dark} strokeWidth=".34" />
        <path d={box(x - 2.2, key - 1.1, 4.4, 2.2)} fill={ink.plastic.light} />
        <path d={`M${mm(x - 2.2)} ${mm(key - 1.1)}h4.4`} stroke={ink.tin.dark} strokeWidth=".2" />
      </Raised>
      <Latch x={x} y={y} />
      <Latch x={x} y={y + 142} flip />
    </g>
  )
}

/** The lever at the end of a memory slot, folded open. */
function Latch({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  const ink = useInk()
  return (
    <g transform={flip ? `matrix(1 0 0 -1 0 ${mm(2 * y)})` : undefined}>
      <path d={box(x - 2, y - 5.4, 5.4, 9.6, 0.5)} fill="#000" fillOpacity={ink.shadow * 0.8} />
      <path d={box(x - 2.5, y - 6, 5, 9.4, [0.7, 0.7, 0.2, 0.2])} fill={ink.plastic.base} />
      <path d={box(x - 2.5, y - 6, 5, 3, [0.7, 0.7, 0, 0])} fill={ink.plastic.light} />
      <path d={strokesAcross([y - 5.1, y - 4.3, y - 3.5], x - 1.8, 3.6)} stroke={ink.plastic.dark} strokeWidth=".32" />
      <path d={box(x - 1, y - 1.8, 2, 4.6, 0.2)} fill={ink.plastic.dark} />
    </g>
  )
}

/** PCIe slots. The first long one often has a steel sleeve, because graphics cards are heavy. */
export function CardSlot({ x = 38, y, lanes, steel = false }: { x?: number; y: number; lanes: 1 | 16; steel?: boolean }) {
  const ink = useInk()
  const length = lanes === 16 ? 89 : 25
  const key = x + 13.6
  const pins = range(Math.floor((length - 4) / 1), 1, x + 2.6).filter((v) => Math.abs(v - key) > 1.2)
  return (
    <g>
      {steel && <path d={box(x - 0.9, y - 4.5, length + 1.8, 9, 0.6)} fill="#000" fillOpacity={ink.shadow} transform="translate(1.2 1.6)" />}
      {steel && <path d={box(x - 0.9, y - 4.5, length + 1.8, 9, 0.6)} fill="url(#steel-down)" />}
      <Raised x={x} y={y - 3.75} w={length} h={7.5} up={steel ? 0.4 : 3.4} radius={0.4} of={ink.plastic}>
        <path d={box(x + 1.2, y - 1.9, length - 2.4, 3.8, 0.2)} fill={ink.plastic.light} fillOpacity=".5" />
        <path d={box(x + 1.4, y - 0.95, length - 2.8, 1.9, 0.2)} fill="#000" fillOpacity=".85" />
        <path d={strokesDown(pins, y - 1.6, 0.9)} stroke={ink.gold.base} strokeWidth=".4" />
        <path d={strokesDown(pins, y + 0.72, 0.9)} stroke={ink.gold.dark} strokeWidth=".4" />
        <path d={box(key - 0.9, y - 1.9, 1.8, 3.8)} fill={ink.plastic.light} />
      </Raised>
      {lanes === 16 && (
        <g>
          <path d={box(x + length + 0.6, y - 2.2, 11, 6, 0.4)} fill="#000" fillOpacity={ink.shadow} />
          <path d={box(x + length, y - 1.8, 6, 3.6, 0.2)} fill={ink.plastic.dark} />
          <path d={cutBox(x + length + 4.4, y - 3.4, 7.2, 6.8, 1)} fill="url(#plastic-slant)" />
          <path d={strokesDown([x + length + 6.2, x + length + 7.6, x + length + 9], y - 2.2, 4.4)} stroke={ink.plastic.dark} strokeWidth=".45" />
        </g>
      )}
    </g>
  )
}

/** The narrow socket for M.2 drives and the threaded posts for the one little screw. */
export function M2Slot({ at: [x, y], label, post = true }: { at: Point; label: string; post?: boolean }) {
  const ink = useInk()
  const plug = x + 40 - 3.6
  const teeth = range(38, 0.5, y - 9.4).filter((v) => Math.abs(v - (y + 6.125)) > 1.1)
  return (
    <g>
      <Silk d={box(x - 40, y - 11, 76.4, 22) + [2230, 2242, 2260].map((size) => `M${mm(plug - (size - 2200) + 3.6)} ${mm(y - 11)}v2.4M${mm(plug - (size - 2200) + 3.6)} ${mm(y + 11)}v-2.4`).join('')} width={0.14} strength={0.5} />
      <Silk d={[2230, 2242, 2260].map((size) => strokes(String(size), plug - (size - 2200) + 4.6, y - 10.2, 1.1)).join('') + strokes(label, x - 38, y + 8.6, 1.3) + strokes('ONE SCREW, DO NOT LOSE IT', x - 29, y + 8.6, 1.2)} strength={0.6} />
      <Raised x={plug} y={y - 11} w={7.4} h={22} up={2.6} radius={0.4} of={ink.plastic}>
        <path d={box(plug + 0.3, y - 10, 2.2, 20)} fill="#000" fillOpacity=".8" />
        <path d={strokesAcross(teeth, plug + 0.4, 1.7)} stroke={ink.gold.base} strokeWidth=".26" />
        <path d={box(plug + 0.3, y + 5.5, 2.2, 1.25)} fill={ink.plastic.light} />
        <path d={strokes('M KEY', plug + 4.4, y, 1.1, { turn: 90, anchor: 'middle' })} fill="none" stroke={ink.plastic.light} strokeWidth=".16" />
      </Raised>
      {post && (
        <g>
          <circle cx={x - 40} cy={y} r="3.4" fill={ink.gap} />
          <circle cx={x - 40} cy={y} r="2.8" fill="url(#gold-slant)" />
          <circle cx={x - 40} cy={y} r="1.5" fill={ink.gold.dark} />
          <circle cx={x - 40} cy={y} r="1.1" fill="#090a09" />
        </g>
      )}
      {[x - 20, x - 2].map((px) => (
        <g key={px}>
          <circle cx={px} cy={y} r="2.8" fill={ink.gap} />
          <circle cx={px} cy={y} r="2.3" fill="url(#tin-slant)" />
          <circle cx={px} cy={y} r="1.25" fill={ink.mode === 'night' ? '#070807' : '#0d2b1b'} />
        </g>
      ))}
    </g>
  )
}

/** The coin cell that remembers the time while the PC is unplugged. */
export function CoinCell({ at: [x, y] }: { at: Point }) {
  const ink = useInk()
  return (
    <g>
      <path d={circle(x + 1.4, y + 1.7, 11.6)} fill="#000" fillOpacity={ink.shadow * 0.8} />
      <path d={`${circle(x, y, 11.4)}M${x - 14.2} ${y - 3.4}h6v6.8h-6ZM${x + 8} ${y - 2.6}h5.6v5.2h-5.6Z`} fill="url(#plastic-slant)" />
      <circle cx={x} cy={y} r="10" fill={ink.tin.dark} />
      <circle cx={x} cy={y} r="9.8" fill="url(#can)" />
      <circle cx={x} cy={y} r="8.6" fill="none" stroke={ink.tin.light} strokeWidth=".3" strokeOpacity=".8" />
      <circle cx={x} cy={y} r="8.9" fill="none" stroke={ink.tin.dark} strokeWidth=".18" strokeOpacity=".6" />
      <path d={strokes('+', x, y - 6.6, 3, { anchor: 'middle' }) + strokes('3V', x, y - 1.6, 3.2, { anchor: 'middle' }) + strokes('CR2032', x, y + 3.4, 1.7, { anchor: 'middle' })} fill="none" stroke={ink.print} strokeOpacity=".62" strokeWidth=".3" strokeLinejoin="round" />
      <path d={`M${x - 14.6} ${y - 2}h6.6v4h-6.6Z`} fill="url(#steel-down)" />
      <path d={`M${x + 8.4} ${y - 1.4}h4.4v2.8h-4.4Z`} fill={ink.steel.base} />
    </g>
  )
}

/** The same cell on its edge, for boards without room. From above you see its rim between two springs. */
export function CoinCellUpright({ at: [x, y] }: { at: Point }) {
  const ink = useInk()
  return (
    <Raised x={x - 11.6} y={y - 3.3} w={23.2} h={6.6} up={4} radius={0.8} of={ink.plastic}>
      <path d={box(x - 10.6, y - 2.4, 21.2, 4.8, 0.5)} fill={ink.plastic.dark} />
      <path d={box(x - 10, y - 1.6, 20, 3.2, 0.7)} fill="url(#steel-down)" stroke={ink.steel.dark} strokeWidth=".2" />
      <path d={`M${mm(x - 9.8)} ${mm(y + 0.5)}h19.6`} stroke={ink.steel.dark} strokeWidth=".35" />
      <path d={box(x - 5.4, y - 2.6, 2.4, 1.3, 0.3) + box(x + 3, y - 2.6, 2.4, 1.3, 0.3)} fill="url(#gold-down)" />
      <Silk d={strokes('CR2032, 3V', x, y + 5, 1.25, { anchor: 'middle' })} />
    </Raised>
  )
}

export { Vias }
