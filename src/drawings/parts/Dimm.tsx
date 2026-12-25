import { Coil } from '../kit/Hardware'
import { GroundShadow, useInk } from '../kit/ink'
import { letters, strokes } from '../kit/lettering'
import { codeSquare, Ic, MemoryChip } from '../kit/Package'
import { box, bundle, dice, grid, meander, mm, polylines, range, scatter, type Area, type Point } from '../kit/path'
import { Contacts, ResistorArrays, Small, Traces, Vias } from '../kit/Smd'

const LENGTH = 133.35
const HEIGHT = 31.25
const PITCH = 0.85

/** From the module drawings of both standards. The notch is the difference that matters: 72.25 mm against 68.10 mm. */
const STANDARDS = {
  DDR4: { notch: 72.25, contacts: [77, 67], stepFrom: 32.68, stepTo: 106.63 },
  DDR5: { notch: 68.1, contacts: [75, 69], stepFrom: 36.08, stepTo: 110.87 },
} as const
const SLOPE = 9.35

export interface DimmProps {
  generation: keyof typeof STANDARDS
  chips: 4 | 8
  label: { size: string; speed: string; timing: string }
}

export function dimmOutline(generation: keyof typeof STANDARDS) {
  const { notch, stepFrom, stepTo } = STANDARDS[generation]
  const bite = (x: number, y: number, way: 1 | -1) =>
    way > 0
      ? `V${y}h${-1.45}a.75 .75 0 0 0 -.75 .75v1.5a.75 .75 0 0 0 .75 .75H${x}`
      : `V${y}h${1.45}a.75 .75 0 0 0 .75 -.75v-1.5a.75 .75 0 0 0 -.75 -.75H${x}`
  return (
    `M.8 0H${LENGTH - 0.8}a.8 .8 0 0 1 .8 .8${bite(LENGTH, 13.65, 1)}${bite(LENGTH, 20.25, 1)}V30.3l-.45 .45` +
    `H${stepTo}L${mm(stepTo - SLOPE)} ${HEIGHT}H${notch + 0.75}V28.1a.75 .75 0 0 0 -1.5 0V${HEIGHT}H${mm(stepFrom + SLOPE)}L${stepFrom} 30.75H.45L0 30.3` +
    `${bite(0, 23.25, -1)}${bite(0, 16.65, -1)}V.8A.8 .8 0 0 1 .8 0Z`
  )
}

const contactColumns = (generation: keyof typeof STANDARDS) => {
  const [left, right] = STANDARDS[generation].contacts
  return { left: range(left, PITCH, 3.35), right: range(right, PITCH, LENGTH - 3.35 - (right - 1) * PITCH) }
}

/** Chips stand in two groups with a gap in the middle for the address lines (DDR4) or the power chip (DDR5). */
const chipPlaces = (generation: keyof typeof STANDARDS, chips: 4 | 8): Area[] => {
  if (chips === 4) return [13, 33, 86, 106].map((x) => ({ x, y: 10.4, w: 7.5, h: 13 }))
  const start = generation === 'DDR4' ? [9.4, 82.8] : [8.2, 80.6]
  const pitch = generation === 'DDR4' ? 9.94 : 11.3
  const w = generation === 'DDR4' ? 7.5 : 8.2
  return start.flatMap((from) => range(4, pitch, from).map((x) => ({ x, y: 11.2, w, h: 11.1 })))
}

export function Dimm({ generation, chips, label }: DimmProps) {
  const ink = useInk()
  const { notch } = STANDARDS[generation]
  const outline = dimmOutline(generation)
  const columns = contactColumns(generation)
  const places = chipPlaces(generation, chips)
  const middle = notch - 6.6
  return (
    <>
      <GroundShadow d={outline} />
      <path d={outline} fill="url(#mask)" />
      <clipPath id="board"><path d={outline} /></clipPath>
      <g clipPath="url(#board)">
        {/* The strip above the contacts has no copper, only the lines that lead to them. */}
        <path d={`M0 27.6H${LENGTH}V${HEIGHT}H0Z`} fill={ink.gap} />
        {generation === 'DDR4' ? <AddressLines middle={middle} /> : <PowerCentre x={notch} />}
        <PowerIslands places={places} />
        <DataLines generation={generation} places={places} columns={[...columns.left, ...columns.right]} />
        <Stitching places={places} middle={generation === 'DDR4' ? middle : notch} />
        <Contacts xs={[...columns.left, ...columns.right]} y={28.35} length={2.95} width={0.62} />
        {/* The card edge is ground at an angle, so it slides into the slot. */}
        <path d={`M0 30.55H${LENGTH}V32H0Z`} fill={ink.gold.dark} fillOpacity=".5" />
        <path d={outline} fill="none" stroke={ink.laminate} strokeWidth=".34" />
        <path d={`M.8 .16H${LENGTH - 0.8}M.16 .8V13`} fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth=".14" />
      </g>
      <Marks />
      {generation === 'DDR5' && <PowerChips x={notch} />}
      {generation === 'DDR4' && <Ic x={76.2} y={11.4} w={3} h={2} legs="ends" pitch={0.65} reach={0.32} lines={['SPD']} textSize={0.72} />}
      <NearChips places={places} arrays={generation === 'DDR4'} />
      {places.map((place, i) => (
        <MemoryChip key={place.x} {...place} seed={40 + i} lines={['MOGOJ', generation === 'DDR4' ? (chips === 8 ? '2G8-32' : '1G16-32') : '2G8-56', `26${41 + (i % 2)}`, `K7${String.fromCharCode(65 + i)}`]} />
      ))}
      <Sticker {...label} />
      <path d={outline} fill="url(#lit)" fillOpacity={ink.mode === 'night' ? 0.35 : 0.5} />
    </>
  )
}

/** The fan of address lines that comes together above the notch, with its length-matching folds. Every line ends on a contact. */
function AddressLines({ middle }: { middle: number }) {
  const ink = useInk()
  const m = middle
  const column = (index: number) => (index < 77 ? 3.35 + index * PITCH : 73.9 + (index - 77) * PITCH)
  const [a, b] = [(column(57) + column(64)) / 2, (column(78) + column(84)) / 2]
  const left: Point[] = [[a + 8.2, 6.2], [a + 8.2, 14], [a, 22.2], [a, 28.5]]
  const right: Point[] = [[b - 7.6, 5.4], [b - 7.6, 14.6], [b - 5.8, 16.4], [b - 5.8, 19.4], [b, 25.2], [b, 28.5]]
  const fold = (x: number, from: number, to: number, turns: number, height: number, end: number): Point[] => {
    const slide = Math.abs(end - x)
    return [[x, from], ...meander([x, from + 0.5], [x, to], turns, height, 0.98), [x, to + 0.4], [end, to + 0.4 + slide], [end, 28.5]]
  }
  const folds = [
    fold(m - 2.7, 20.3, 24.5, 3, 2, column(67)),
    fold(m - 1.6, 18, 24.7, 4, -2.1, column(70)),
    fold(m + 2.8, 17.6, 24.5, 4, 1.6, column(74)),
  ]
  const bundles = [...bundle(left, 8, PITCH * 0.85), ...bundle(right, 7, PITCH * 0.85)].map((line, i): Point[] => {
    // Every second hole sits a little higher, and the lines spread to the wider pitch of the contacts at the end.
    const [x, y] = line[0]!
    const end = column(i < 8 ? 64 - i : 84 - (i - 8))
    const last = line.at(-1)![0]
    return [[x, y - (i % 2) * 0.95], ...line.slice(1, -1), [last, 27.2], [end, 27.2 + Math.abs(end - last)], [end, 28.5]]
  })
  const lines = [...bundles, ...folds]
  return (
    <g>
      <path d={`M${m - 6.6} 4.6H${m + 7.4}V14L${m + 9.4} 16V18.8L${m + 15.8} 25.2V27.7H${m - 14.6}V20.8L${m - 6.6} 12.8Z`} fill={ink.gap} />
      <Traces d={polylines(lines)} width={0.27} gap={0.16} bright />
      <Vias at={lines.map((line): Point => line[0]!)} />
      <Vias at={grid(13, 2, 1.02, 0.95, m - 6, 2)} clear />
    </g>
  )
}

/** Below every chip: short lines through the small white resistor packs down to the contacts. */
function DataLines({ generation, places, columns }: { generation: DimmProps['generation']; places: readonly Area[]; columns: readonly number[] }) {
  const nearest = (x: number) => columns.reduce((best, column) => (Math.abs(column - x) < Math.abs(best - x) ? column : best), columns[0]!)
  const lines: Point[][] = []
  const holes: Point[] = []
  for (const { x, y, w, h } of places) {
    const foot = y + h
    for (const off of packOffsets(w)) {
      const centre = x + w / 2 + off
      for (const side of [-1, 1]) {
        const top: Point = [centre + side * 0.25, foot + 1.1 + (side + 1) * 0.35]
        const column = nearest(centre + side * 0.62)
        if (generation === 'DDR4') lines.push([top, [centre + side * 0.25, 26.7], [column, 26.7 + Math.abs(column - centre - side * 0.25)], [column, 28.5]])
        else lines.push([[column, foot + 2.2 + (side + 1) * 0.5], [column, 28.5]])
        holes.push(generation === 'DDR4' ? top : [column, foot + 2.2 + (side + 1) * 0.5])
      }
    }
  }
  return (
    <g>
      <Traces d={polylines(lines)} width={0.24} gap={0.22} bright />
      <Vias at={holes} clear />
    </g>
  )
}
const packOffsets = (chipWidth: number) => (chipWidth > 8 ? [-3.6, -1.2, 1.2, 3.6] : [-3.25, 0, 3.05])

/** Small copper islands that bring power to each chip, outlined by a hair-thin gap. */
function PowerIslands({ places }: { places: readonly Area[] }) {
  const ink = useInk()
  const outlines = places.map(({ x, y, w }) => {
    const c = x + w + 1.2
    return `M${mm(c - 0.6)} ${y + 0.6}V${y - 1.4}L${mm(c - 1.05)} ${y - 1.9}V${y - 3.9}l.4 -.4h1.3l.4 .4v2l-.45 .5V${y + 0.6}`
  })
  const holes = places.flatMap(({ x, y, w }) => grid(2, 3, 0.7, 0.7, x + w + 0.85, y - 3.7))
  return (
    <g>
      <path d={outlines.join('')} fill="none" stroke={ink.gap} strokeWidth=".16" />
      <Vias at={holes} size={0.4} />
    </g>
  )
}

/** Holes that tie the copper layers together: spread loosely over the free copper, dense around the chips. */
function Stitching({ places, middle }: { places: readonly Area[]; middle: number }) {
  const free: Area[] = [...places, { x: 5, y: 0, w: 56, h: 10.4 }, { x: middle - 17, y: 3, w: 34, h: 28 }, { x: 0, y: 23.4, w: LENGTH, h: 9 }]
  const loose = scatter({ x: 1.4, y: 1.4, w: LENGTH - 2.8, h: 22 }, 1.9, 1500, 11, free, 1)
  const roll = dice(5)
  const above = places.flatMap(({ x, y, w }) => range(Math.floor(w / 0.8), 0.8, x + 0.5).filter(() => roll() > 0.35).map((v): Point => [v, y - 0.55]))
  return (
    <g>
      <Vias at={loose.filter((_, i) => i % 5 < 3)} size={0.42} />
      <Vias at={loose.filter((_, i) => i % 5 >= 3)} clear />
      <Vias at={above} size={0.42} />
    </g>
  )
}

/** Capacitors left and right of each chip, and the row of resistor packs below. */
function NearChips({ places, arrays }: { places: readonly Area[]; arrays: boolean }) {
  const right = places.flatMap(({ x, y, w, h }) => [0.18, 0.4, 0.68, 0.9].map((part): Point => [x + w + 0.72, y + h * part]))
  const left = places.flatMap(({ x, y, h }) => [0.18, 0.68].map((part): Point => [x - 0.72, y + h * part]))
  const packs = places.flatMap(({ x, y, w, h }) => packOffsets(w).map((off): Point => [x + w / 2 + off, y + h + 3.4]))
  return (
    <g>
      <Small at={right} down />
      <Small at={left} down />
      {arrays ? <ResistorArrays at={packs} /> : <Small at={packs.filter((_, i) => i % 2 === 0).map(([x, y]): Point => [x, y - 0.9])} />}
      {arrays && <ResistorArrays at={[11.6, 14.3, 17, 19.7].map((y): Point => [126.6, y])} ways={4} down />}
      <Small at={[11.6, 14.3, 17, 19.7].map((y): Point => [128.5, y])} down />
      <Small at={[[47.4, 26], [81, 26]]} size="0603" />
    </g>
  )
}

/** DDR5 modules make their own voltages: a power chip with three coils sits in the middle. */
function PowerCentre({ x }: { x: number }) {
  const ink = useInk()
  return (
    <g>
      <path d={`M${x - 8.6} 2.2h17.2v18.4l-3 3h-11.2l-3 -3Z`} fill={ink.gap} />
      <path d={`M${x - 7.8} 3h6.6v5h-6.6ZM${x + 1.2} 3h6.6v5h-6.6ZM${x - 7.8} 15h5v4.6h-5ZM${x + 2.8} 15h5v4.6h-5Z`} fill={ink.maskLit} />
      <Vias at={[...grid(6, 2, 0.8, 0.8, x - 7.2, 8.8), ...grid(5, 2, 0.8, 0.8, x + 3.6, 20.4), ...grid(5, 2, 0.8, 0.8, x - 7, 20.4)]} />
    </g>
  )
}
function PowerChips({ x }: { x: number }) {
  return (
    <g>
      <Coil x={x - 6.4} y={3.6} />
      <Coil x={x + 2.4} y={3.6} />
      <Coil x={x + 3.4} y={14.6} />
      <Ic x={x - 2.5} y={9.6} w={5} h={5} legs="all" pitch={0.5} reach={0.25} lines={['MOGOJ', 'PMIC', '2641']} textSize={0.72} />
      <Ic x={x - 6.6} y={15.4} w={3} h={3} legs="ends" pitch={0.5} reach={0.25} lines={['HUB']} textSize={0.7} />
      <Small at={[[x - 4.6, 10.6], [x - 4.6, 11.8], [x - 4.6, 13], [x + 4.6, 10.6], [x + 4.6, 11.8], [x + 4.6, 13]]} size="0603" />
      <Small at={range(4, 1.3, x - 1.9).map((v): Point => [v, 16.6])} down size="0603" />
    </g>
  )
}
function Marks() {
  const ink = useInk()
  return (
    <g>
      {[[1.75, 18.45], [LENGTH - 1.75, 11.3]].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="1.05" fill={ink.gap} />
          <circle cx={x} cy={y} r=".52" fill={ink.gold.base} />
        </g>
      ))}
      {[1.75, LENGTH - 1.75].map((x) => (
        <g key={x}>
          <circle cx={x} cy="28.7" r=".98" fill={ink.laminate} />
          <circle cx={x} cy="28.7" r=".76" fill={ink.mode === 'night' ? '#000' : '#0d2b1b'} />
        </g>
      ))}
      <path d={strokes('1', 0.9, 25.6, 0.8) + strokes('144', LENGTH - 2.9, 25.6, 0.8) + strokes('94V-0', 104, 2.2, 0.95) + strokes('MGJ-26 REV B', 112.6, 2.2, 0.95) + strokes('MADE TO SCALE', 104, 4.4, 0.95)} fill="none" stroke={ink.silk} strokeOpacity=".8" strokeWidth=".13" strokeLinejoin="round" />
    </g>
  )
}

function Sticker({ size, speed, timing }: DimmProps['label']) {
  const ink = useInk()
  const [x, y, w, h] = [6.4, 1.3, 54, 8.7]
  const roll = dice(size.length * 31 + speed.length)
  let pen = x + 41.4
  const bars = range(26).map(() => {
    const bar = 0.12 + Math.floor(roll() * 3) * 0.12
    const d = `M${mm(pen)} ${y + 1.1}h${mm(bar)}v4h${mm(-bar)}Z`
    pen += bar + 0.12 + Math.floor(roll() * 2) * 0.14
    return pen < x + w - 1 ? d : ''
  })
  return (
    <g>
      <path d={box(x + 0.12, y + 0.16, w, h, 0.9)} fill="#000" fillOpacity={ink.shadow * 0.7} />
      <path d={box(x, y, w, h, 0.9)} fill={ink.paper} />
      <path d={box(x, y, 11.6, h, [0.9, 0, 0, 0.9])} fill={ink.print} />
      <path d={letters(size.replace(' GB', ''), x + 5.8, y + 5.2, 5.4, 'bold', { anchor: 'middle' })} fill={ink.gold.light} />
      <path d={letters('GB', x + 5.8, y + 7.7, 2.3, 'wide', { anchor: 'middle' })} fill={ink.gold.light} />
      <path d={letters('MOGOJ', x + 13.2, y + 3.5, 3, 'wide', { track: 0.04 })} fill={ink.print} />
      <path d={letters(speed, x + 13.2, y + 6, 2.35, 'bold')} fill={ink.print} />
      <path d={letters(timing, x + 13.2, y + 7.85, 1.55, 'text')} fill={ink.print} />
      <path d={bars.join('')} fill={ink.print} />
      <path d={strokes('MGJ 2026 48', x + 41.6, y + 6.2, 1)} fill="none" stroke={ink.print} strokeWidth=".14" />
      <path d={codeSquare(x + 35.6, y + 1.1, 4.6, 14, 3)} fill="none" stroke={ink.print} strokeWidth=".33" />
    </g>
  )
}

