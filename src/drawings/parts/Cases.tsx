import { CASES, type CaseLayout } from '../../data/cases'
import { LAYOUTS } from '../../data/layouts'
import { LOGO_PATH } from '../../data/logo'
import { Screw } from '../kit/Hardware'
import { GroundShadow, useInk } from '../kit/ink'
import { letters, strokes } from '../kit/lettering'
import { Raised } from '../kit/Package'
import { box, circle, dots, mm, polygon, range, strokesAcross, strokesDown, type Point } from '../kit/path'
import { FanEdge, vents } from './Fan'

/** Painted sheet steel: black at night, white by day. */
function usePaint() {
  const { mode } = useInk()
  return mode === 'night'
    ? { light: '#313734', base: '#1e2321', wall: '#39423d', dark: '#0c0e0d', deep: '#0a0d0c', line: '#56615b', print: '#e6e9e1', mesh: '#2b312e', behind: ['#050606', '#0c0f0e', '#171b19'] }
    : { light: '#ffffff', base: '#dfe4e0', wall: '#dfe4e0', dark: '#b4bdb7', deep: '#7d8882', line: '#ffffff', print: '#f7f9f6', mesh: '#cfd6d1', behind: ['#4c5551', '#69736e', '#8a948f'] }
}

/** The open case without anything in it. */
export function CaseInside({ size }: { size: keyof typeof CASES }) {
  const paint = usePaint()
  const layout = CASES[size]
  const { w, h, board: [bx, by] } = layout
  const main = LAYOUTS[layout.form]
  const floor = layout.power[1] - 7
  return (
    <>
      <GroundShadow d={box(0, 0, w, h, 5)} up={3} />
      <Feet w={w} h={h} />
      <path d={box(0, 0, w, h, 5)} fill={paint.base} />
      <path d={box(4, 5, w - 13, h - 10, 2)} fill={paint.deep} />
      {/* The wall behind the board, with openings for cables. */}
      <path d={box(5, 6, w - 45, floor - 9, 2)} fill={paint.wall} />
      <path d={box(5, 6, w - 45, floor - 9, 2)} fill="url(#lit)" fillOpacity=".55" />
      <path d={`M5 ${floor - 3}V6H${w - 40}`} fill="none" stroke="#000" strokeOpacity=".16" strokeWidth="7" />
      <path d={`M5 ${floor - 3}V6H${w - 40}`} fill="none" stroke="#000" strokeOpacity=".35" strokeWidth="2.4" />
      <Beads x={bx + main.w + 34} y={by} w={w - 48 - (bx + main.w + 34)} h={floor - by - 22} />
      <Grommets x={bx + main.w + 9} from={by + 14} to={floor - 22} />
      <path d={box(bx + 58, by + 24, main.w * 0.44, main.w * 0.46, 6)} fill={paint.deep} />
      <path d={box(bx + 34, by - 14, 34, 9, 4) + box(bx + 120, by - 14, 34, 9, 4)} fill={paint.deep} />
      {main.holes.map(([x, y]) => (
        <g key={`${x} ${y}`}>
          <circle cx={bx + x} cy={by + y} r="4" fill="url(#gold-slant)" />
          <circle cx={bx + x} cy={by + y} r="1.6" fill="#000" />
        </g>
      ))}
      <SlotCovers x={5} y={by + 177} count={size === 'l' ? 7 : size === 'm' ? 4 : 2} />
      <Chamber layout={layout} floor={floor} />
      <FrontMesh w={w} h={h} />
      <path d={box(0.6, 0.6, w - 1.2, h - 1.2, 4.6)} fill="none" stroke={paint.line} strokeOpacity=".9" strokeWidth="1.1" />
      <path d={box(4, 5, w - 13, h - 10, 2)} fill="none" stroke="#000" strokeOpacity=".3" strokeWidth=".9" />
      {[[2.4, 26], [2.4, h - 26]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="1.3" fill="#000" fillOpacity=".7" />)}
    </>
  )
}

function Feet({ w, h }: { w: number; h: number }) {
  const ink = useInk()
  return <g>{[26, w - 76].map((x) => <Raised key={x} x={x} y={h - 2} w={50} h={14} up={2} radius={3} of={ink.plastic} fill="url(#plastic-down)" />)}</g>
}

/** Long pressed ribs that keep the sheet from ringing. */
function Beads({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  if (w < 14) return null
  const xs = range(Math.floor(w / 13), 13, x + 5)
  return (
    <g fill="none" strokeLinecap="round">
      <path d={strokesDown(xs, y, h)} stroke="#000" strokeOpacity=".22" strokeWidth="4.4" />
      <path d={strokesDown(xs.map((v) => v + 0.9), y + 0.6, h)} stroke="#fff" strokeOpacity=".16" strokeWidth="1.2" />
    </g>
  )
}

/** Rubber lips in the cable openings. */
function Grommets({ x, from, to }: { x: number; from: number; to: number }) {
  const ink = useInk()
  const count = Math.max(1, Math.floor((to - from) / 86))
  const step = (to - from) / count
  return (
    <g>
      {range(count).map((i) => (
        <g key={i}>
          <path d={box(x, from + i * step, 17, step - 18, 8)} fill="url(#plastic-across)" />
          <path d={box(x + 3, from + i * step + 3, 11, step - 24, 5)} fill="#000" fillOpacity=".7" />
          <path d={`M${x + 8.5} ${mm(from + i * step + 5)}v${mm(step - 28)}`} stroke={ink.plastic.light} strokeWidth=".7" />
        </g>
      ))}
    </g>
  )
}

/** Covers where cards look out at the back. */
function SlotCovers({ x, y, count }: { x: number; y: number; count: number }) {
  const ink = useInk()
  return (
    <g>
      {range(count).map((i) => (
        <g key={i}>
          <path d={box(x - 4, y + i * 20.32, 9, 18, 0.6)} fill="url(#steel-across)" />
          <path d={strokesAcross([y + 5 + i * 20.32, y + 9 + i * 20.32, y + 13 + i * 20.32], x - 2, 5)} stroke={ink.steel.dark} strokeWidth="1.1" />
        </g>
      ))}
    </g>
  )
}

/** The room at the bottom: power supply at the rear, two bays for 3.5 inch disks in front. */
function Chamber({ layout, floor }: { layout: CaseLayout; floor: number }) {
  const paint = usePaint()
  const { w, h, disk: [dx, dy] } = layout
  return (
    <g>
      <path d={box(5, floor, w - 45, h - floor - 6, 1)} fill={paint.deep} />
      <path d={`M5 ${floor}H${w - 40}`} stroke={paint.light} strokeWidth="2.4" />
      <path d={`M5 ${floor + 1.8}H${w - 40}`} stroke="#000" strokeOpacity=".5" strokeWidth="1.4" />
      <path d={range(Math.floor((w - 70) / 9)).map((i) => `M${12 + i * 9} ${floor}h4.6`).join('')} stroke={paint.deep} strokeWidth="2.2" />
      {[0, 1].map((i) => (
        <g key={i}>
          <path d={box(dx - 3, dy + i * 30 - 2, 153, 29, 1.4)} fill={paint.base} />
          <path d={box(dx, dy + i * 30, 147, 25, 0.8)} fill={paint.deep} />
          <path d={strokesAcross([dy + i * 30 + 12.5], dx + 52, 44)} stroke={paint.light} strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}
      <path d={strokesAcross([h - 9], 12, 130)} stroke={paint.light} strokeWidth="2" strokeDasharray="14 6" />
    </g>
  )
}

function FrontMesh({ w, h }: { w: number; h: number }) {
  const paint = usePaint()
  return (
    <g>
      <path d={box(w - 9, 3, 9, h - 6, [0, 4, 4, 0])} fill={paint.base} />
      <path d={dots(vents(2, Math.floor((h - 26) / 3.1), 3.6, w - 7, 13))} stroke={paint.deep} strokeWidth="2.3" strokeLinecap="round" />
      <path d={`M${w - 9} 5V${h - 5}`} stroke="#000" strokeOpacity=".4" strokeWidth=".8" />
    </g>
  )
}

/** The case as it stands in the shop: the glass is on, inside one sees the empty room. */
export function CaseClosed({ size }: { size: keyof typeof CASES }) {
  const paint = usePaint()
  const { w, h } = CASES[size]
  const glass = box(8, 9, w - 26, h - 18, 3)
  const corners: Point[] = [[16, 17], [w - 26, 17], [16, h - 17], [w - 26, h - 17]]
  return (
    <>
      <CaseInside size={size} />
      {CASES[size].fans.map(([x, y]) => <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}><FanEdge size={120} /></g>)}
      <path d={letters('HOLD', 24, h - 34, size === 'l' ? 40 : 34, 'wide', { track: 0.02 })} fill={paint.print} />
      <path d={glass} fill={paint.dark === '#0c0e0d' ? '#0a0f0d' : '#e4ece7'} fillOpacity=".22" />
      <clipPath id="glass"><path d={glass} /></clipPath>
      <g clipPath="url(#glass)">
        <path d={polygon([[w * 0.1, h], [w * 0.62, 0], [w * 0.8, 0], [w * 0.28, h]])} fill="#fff" fillOpacity=".1" />
        <path d={polygon([[w * 0.36, h], [w * 0.88, 0], [w * 0.92, 0], [w * 0.4, h]])} fill="#fff" fillOpacity=".08" />
      </g>
      <path d={glass} fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth=".9" />
      {corners.map((at) => <Screw key={at.join()} at={at} r={4.6} />)}
    </>
  )
}

const WIDTHS = { l: 215, m: 205, s: 176 } as const
export const caseWidth = (size: keyof typeof CASES) => WIDTHS[size]

/** From the front: a mesh, so that air gets in. Behind it one sees the fans, because some holes are a little brighter. */
export function CaseFront({ size }: { size: keyof typeof CASES }) {
  const paint = usePaint()
  const ink = useInk()
  const { h, fans } = CASES[size]
  const w = WIDTHS[size]
  const step = 5
  const [columns, rows] = [Math.floor((w - 36) / step) + 1, Math.floor((h - 52) / (step * 0.866)) + 1]
  const mesh = vents(columns, rows, step, (w - (columns - 1) * step) / 2, 26 + (h - 40 - (rows - 1) * step * 0.866) / 2)
  const middles = fans.slice(1).map(([, y]) => y + 60)
  const isFan = ([x, y]: Point) => middles.some((middle) => { const far = Math.hypot(x - w / 2, y - middle); return far < 19 || (far > 55 && far < 60.5) })
  const isBlade = ([x, y]: Point) => middles.some((middle) => { const far = Math.hypot(x - w / 2, y - middle); return far < 55 && ((Math.atan2(y - middle, x - w / 2) - far * 0.018 + 7) * 9) / Math.PI % 2 < 1.3 })
  return (
    <>
      <GroundShadow d={box(0, 0, w, h, 5)} up={3} />
      <g>{[12, w - 40].map((x) => <Raised key={x} x={x} y={h - 2} w={28} h={14} up={2} radius={3} of={ink.plastic} fill="url(#plastic-down)" />)}</g>
      <path d={box(0, 0, w, h, 5)} fill={paint.base} />
      <path d={box(0, 0, w, h, 5)} fill="url(#lit)" fillOpacity=".5" />
      <path d={box(12, 26, w - 24, h - 40, 3)} fill={paint.mesh} />
      <g strokeWidth="3.4" strokeLinecap="round">
        <path d={dots(mesh.filter((hole) => !isFan(hole) && !isBlade(hole)))} stroke={paint.behind[0]} />
        <path d={dots(mesh.filter((hole) => isBlade(hole) && !isFan(hole)))} stroke={paint.behind[1]} />
        <path d={dots(mesh.filter(isFan))} stroke={paint.behind[2]} />
      </g>
      <path d={box(12, 26, w - 24, h - 40, 3)} fill="none" stroke="#000" strokeOpacity=".35" strokeWidth=".8" />
      <circle cx={w / 2} cy="13" r="6" fill="url(#steel-slant)" />
      <circle cx={w / 2} cy="13" r="4.4" fill="none" stroke={ink.steel.dark} strokeWidth=".5" />
      <path d={box(w / 2 + 16, 9.6, 14, 6.6, 0.8) + box(w / 2 + 34, 9.6, 14, 6.6, 0.8) + box(w / 2 + 52, 10.6, 9.4, 4, 2)} fill="#000" fillOpacity=".8" />
      <path d={`M${w / 2 + 17.6} 14.4h10.8M${w / 2 + 35.6} 14.4h10.8`} stroke={ink.plastic.light} strokeWidth="1.6" />
      <g transform={`translate(${w / 2} ${h - 52})`}>
        <path d={circle(0, 1, 21)} fill={paint.base} />
        <path d={LOGO_PATH} transform="scale(1.35)" fill="none" stroke={ink.gold.base} strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" />
      </g>
      <path d={box(0.6, 0.6, w - 1.2, h - 1.2, 4.6)} fill="none" stroke={paint.line} strokeOpacity=".8" strokeWidth="1.1" />
    </>
  )
}

/** A 3.5 inch disk from its long side, 147 x 26.1. Plugs on the left. The screw holes sit 28.5 and 130.1 mm from there, 6.35 mm above the bottom, on every disk of every maker. */
export function DiskSide() {
  const ink = useInk()
  const night = ink.mode === 'night'
  const cast = night ? { light: '#4a524e', base: '#2a302d', dark: '#141816' } : { light: '#c3cbc6', base: '#98a29c', dark: '#6b746f' }
  return (
    <>
      <GroundShadow d={box(0, 0, 147, 24, 1)} up={2} />
      {/* The green board hangs under the metal, with some chips on it. */}
      <path d={box(6, 21, 92, 3.6, 0.4)} fill={night ? '#10261b' : '#2b8752'} />
      <path d={strokesAcross([24.3], 6.4, 91.2)} stroke={night ? '#2f5a43' : '#5ab47c'} strokeWidth=".3" />
      <path d={[24, 46, 70, 84].map((x, i) => box(x, 24.6, [11, 8, 5, 7][i]!, 1.2, 0.2)).join('')} fill={ink.chip.base} />
      <path d={[38, 41, 60, 63, 66, 80].map((x) => box(x, 24.6, 1.8, 0.9)).join('')} fill={ink.ceramic.base} />
      {/* The cast body, a dark seal, and the steel lid. */}
      <path d={box(0, 3, 147, 19, [0, 0, 0.8, 0.8])} fill={cast.base} />
      <path d={box(0, 3, 147, 19, [0, 0, 0.8, 0.8])} fill="url(#grain)" />
      <path d={strokesAcross([8.4], 0.2, 146.6)} stroke={cast.light} strokeWidth=".5" />
      <path d={strokesAcross([8.9], 0.2, 146.6)} stroke={cast.dark} strokeWidth=".5" />
      <path d={strokesAcross([21.7], 0.6, 145.8)} stroke={cast.dark} strokeWidth=".7" />
      <path d={strokesDown([12, 112, 142], 9.2, 12.4)} stroke={cast.dark} strokeWidth=".5" />
      <path d={strokesDown([12.5, 112.5, 142.5], 9.2, 12.4)} stroke={cast.light} strokeOpacity=".7" strokeWidth=".4" />
      <path d={box(1.6, 2.2, 143.8, 1.4)} fill="#000" fillOpacity=".7" />
      <path d={box(1, 0, 145, 2.6, [1, 1, 0.3, 0.3])} fill="url(#sheet)" />
      <path d={strokesAcross([0.3], 1.8, 143.4)} stroke="#fff" strokeOpacity=".6" strokeWidth=".3" />
      {/* Raised letters in the casting. */}
      <path d={letters('KEEP', 45.3, 19.3, 9, 'wide', { track: 0.04 })} fill={cast.dark} />
      <path d={letters('KEEP', 45, 19, 9, 'wide', { track: 0.04 })} fill={night ? '#dfe3dc' : '#f7f9f6'} />
      <path d={box(84, 11, 24, 8, 0.4)} fill={ink.paper} />
      <path d={range(26).map((i) => box(85.4 + i * 0.82, 12, i % 3 ? 0.34 : 0.56, 3.6)).join('')} fill={ink.print} />
      <path d={strokes('MGJ-35-2641', 85.4, 16.6, 1.4)} fill="none" stroke={ink.print} strokeWidth=".2" />
      {[28.5, 130.1].map((x) => (
        <g key={x}>
          <circle cx={x} cy="15.75" r="3.3" fill={cast.dark} />
          <circle cx={x} cy="15.75" r="2.9" fill={cast.light} />
          <circle cx={x} cy="15.75" r="1.75" fill="#000" />
          <path d={`M${x - 1.2} 15.2a1.3 1.3 0 0 1 2.4 0M${x - 1.2} 16.2a1.3 1.3 0 0 0 2.4 0`} fill="none" stroke={ink.steel.base} strokeWidth=".22" />
        </g>
      ))}
      {/* The plugs for data and power, from the side. */}
      <path d={box(-0.4, 17.6, 7, 6.6, 0.4)} fill={ink.plastic.base} />
      <path d={strokesAcross([18], 0, 6.4)} stroke={ink.plastic.light} strokeWidth=".4" />
    </>
  )
}
