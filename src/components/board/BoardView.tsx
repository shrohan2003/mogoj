import { useEffect, useRef } from 'react'
import { DEPARTMENTS, type DepartmentId } from '../../data/departments'
import type { Area, Layout, Point, Sign } from '../../data/layouts'
import { LOGO_PATH } from '../../data/logo'
import type { Memory, Socket } from '../../data/products'
import { nerve } from '../../drawings/kit/routes'
import { lessMotion } from '../../lib/motion'
import { Picture, sizeOf, type Millimetres } from '../Picture'
import { BoardFrame } from './BoardFrame'
import { chip, fixtures, layoutOf, slotArea, stick, thinkSign, touchArea, type Placed, type Surface } from './onBoard'

interface Props {
  surface: Surface
  socket: Socket | null
  memory: Memory | null
  /** An empty socket when there is no processor yet. */
  chipIn?: boolean
  /** GB in every RAM slot, 0 is empty. */
  slots?: readonly number[]
  /** Sticks with an aluminium jacket, as we sell them, or bare ones, as they sit in most PCs. */
  jacket?: boolean
  parts?: readonly Placed[]
  lit?: DepartmentId | null
  /** Where the current leaves the board to run on to a text. A number: down on phones, and to the right from this width of the window on. */
  way?: 'down' | 'right' | number
  /** Count up to send one spark along the lit line. */
  spark?: number
  onPick?: (id: DepartmentId) => void
  onSlot?: (slot: number) => void
  label: string
  eager?: boolean
  /** The milled gap around the board, where it still hangs in its panel. */
  frame?: boolean
  className?: string
  /** Free RAM slots and drive places that shine. */
  free?: readonly Area[]
  /** The four status lights of a real board: processor, RAM, graphics, start. Here they mean "we know this one". */
  leds?: readonly boolean[]
}

const inMm = ({ x, y, w, h }: Area): Millimetres => ({ '--x': x, '--y': y, '--w': w, '--h': h })

/** The mainboard, drawn to scale, with everything that sits on it. All positions are millimetres. */
export function BoardView({ surface, socket, memory, chipIn = true, frame = false, slots = [], jacket = false, parts = [], lit = null, way, spark = 0, onPick, onSlot, label, eager = false, className = '', free = [], leds = [] }: Props) {
  const layout = layoutOf(surface)
  const soldered = surface === 'laptop' && slots.length === 0
  const line = lit && lit !== 'connect' ? layout.nerves[lit] : null
  const sticks = slots.flatMap((gb, i) => (gb && layout.dimms[i] ? [{ ...stick(surface, i, memory, jacket), id: `stick-${i}-${gb}` }] : []))
  const { plate } = layout

  return (
    <div className={`board board--${surface} ${className}`} style={{ '--w': layout.w, '--h': layout.h } as Millimetres} role={onPick || onSlot ? 'group' : label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={!label || undefined}>
      {frame && surface !== 'laptop' && <BoardFrame w={layout.w} h={layout.h} down={layout.trunk.down.at(-1)![0]} right={surface === 'itx' ? null : layout.trunk.right.at(-1)![1]} />}
      <Picture className="board__base" name={`base-${surface}`} eager={eager} />
      <svg className="board__lines" viewBox={`0 0 ${layout.w} ${layout.h}`} aria-hidden="true">
        {line && <Lit points={line} h={layout.h} />}
        {lit && way && way !== 'right' && <g className={way === 'down' ? undefined : 'way-down'}><Lit points={layout.trunk.down} h={layout.h} /></g>}
        {lit && way && way !== 'down' && <g className={way === 'right' ? undefined : 'way-right'}><Lit points={layout.trunk.right} h={layout.h} /></g>}
        {lit && lit !== 'think' && layout.signs[lit as keyof typeof layout.signs]?.map((sign) => <LitSign key={sign.text} {...sign} />)}
        {surface !== 'laptop' && leds.map((on, i) => on && <Led key={i} at={surface === 'itx' ? [158, 137 + i * 3.4] : [216.4, 134 + i * 3.6]} />)}
        {lit && <path className="lit-logo" d={LOGO_PATH} transform={`translate(${plate.x + plate.w / 2} ${plate.y + plate.h / 2 - (surface === 'laptop' ? 1 : plate.h * 0.022)}) scale(${surface === 'laptop' ? 1.55 : plate.h / 27})`} />}
      </svg>
      {fixtures(surface, socket, memory, soldered).map((part) => <OnBoard key={`${part.name}${part.at.join()}`} {...part} still />)}
      {free.map((area) => <i key={`${area.x} ${area.y}`} className="board__free" style={inMm(area)} />)}
      {surface !== 'laptop' && !socket && <Unknown layout={layout} />}
      {surface !== 'laptop' && socket && chipIn && <OnBoard key={lit === 'think' ? `chip${spark}` : 'chip'} {...chip(surface, socket)} still={lit !== 'think' || !spark} />}
      {lit === 'think' && (surface === 'laptop' || socket) && (
        <svg className="board__lines" viewBox={`0 0 ${layout.w} ${layout.h}`} aria-hidden="true"><LitSign {...(surface === 'laptop' ? layout.signs.think![0]! : thinkSign(surface, socket!))} /></svg>
      )}
      {sticks.map(({ id, ...part }) => <OnBoard key={id} {...part} still={!spark} />)}
      {parts.map((part) => <OnBoard key={`${part.name}${part.at.join()}`} {...part} still={!spark} />)}
      {spark > 0 && line && <Spark key={spark} line={line} way={way} trunk={layout.trunk} width={layout.w} />}
      {onPick && DEPARTMENTS.map(({ id, word, part }) => (
        <button key={id} type="button" className={`board__touch ${id === 'see' && parts.length ? 'is-covered' : ''}`} style={inMm(touchArea(id, layout))} aria-pressed={lit === id} onClick={() => onPick(id)}>
          <span className="hidden">{word}: {part}</span>
        </button>
      ))}
      {onSlot && slots.map((gb, i) => (
        <button key={i} type="button" className="board__touch" style={inMm(slotArea(surface, i))} aria-pressed={gb > 0} onClick={() => onSlot(i)}><span className="hidden">Slot {i + 1}: {gb ? `${gb} GB` : 'free'}</span></button>
      ))}
    </div>
  )
}

const Led = ({ at: [x, y] }: { at: Point }) => <g className="board__led"><circle cx={x} cy={y} r="3" /><rect x={x - 1} y={y - 0.6} width="2" height="1.2" rx=".3" /></g>

/** The inner `svg` cuts the light off at the edge of the board. On a small board the line runs on around the corner: there it has the gold of the page. */
const Lit = ({ points, h }: { points: readonly Point[]; h: number }) => {
  const d = nerve(points)
  const outside = points.filter(([, y]) => y > h)
  return (
    <g className="lit">
      <svg width="100%" height="100%"><path className="lit__glow" d={d} /><path className="lit__wire" d={d} /></svg>
      {outside.length > 0 && <path className="lit__out" d={nerve([[outside[0]![0], h], ...outside])} />}
    </g>
  )
}

/** The same letters in the same place as in the drawing, only in light gold. */
const LitSign = ({ text, x, y, size, turn, middle, track = 0 }: Sign) => (
  <text className="lit-sign" x={x} y={y} fontSize={size} textAnchor={middle ? 'middle' : undefined} style={{ letterSpacing: `${track}em` }} dx={middle ? (track * size) / 2 : undefined} transform={turn ? `rotate(${turn} ${x} ${y})` : undefined}>{text}</text>
)

export function OnBoard({ name, at, enter, turn, still }: Placed & { still?: boolean }) {
  const { ox, oy } = sizeOf(name)
  return <Picture name={name} className={`on-board ${still || !enter ? '' : `enter-${enter}`}`} eager={false} style={{ '--x': at[0] - ox, '--y': at[1] - oy, ...(turn ? { rotate: `${turn}deg` } : {}) } as Millimetres} />
}

/** A drop of light that runs along the line once. It only moves with `transform`, so it stays smooth on small phones. */
function Spark({ line, way, trunk, width }: { line: readonly Point[]; way: Props['way']; trunk: Layout['trunk']; width: number }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const dot = ref.current
    if (!dot?.animate || lessMotion()) return
    const right = way === 'right' || (typeof way === 'number' && window.matchMedia(`(min-width: ${way}px)`).matches)
    const points = way ? [...line, ...(right ? trunk.right : trunk.down)] : line
    const mm = (dot.parentElement?.clientWidth ?? 0) / width
    const lengths = points.map((point, i) => (i ? Math.hypot(point[0] - points[i - 1]![0], point[1] - points[i - 1]![1]) : 0))
    const all = lengths.reduce((sum, length) => sum + length, 0)
    let gone = 0
    const frames = points.map(([x, y], i) => ({ offset: Math.min(1, (gone += lengths[i]!) / all), transform: `translate(${x * mm}px, ${y * mm}px)`, opacity: 1 }))
    dot.animate(frames, { duration: 260 + all * 2.4, delay: 160, easing: 'linear', fill: 'backwards' })
  }, [])
  return <i ref={ref} className="spark" />
}

/** Nobody has told us the socket yet. */
const Unknown = ({ layout: { w, h, socket: [x, y] } }: { layout: Layout }) => (
  <svg className="board__lines" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
    <rect className="unknown" x={x - 24} y={y - 24} width="48" height="48" rx="2" />
    <text className="lit-sign" x={x} y={y + 8} fontSize="23" textAnchor="middle">?</text>
  </svg>
)
