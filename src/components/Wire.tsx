import type { Layout, Point } from '../data/layouts'
import { nerve } from '../drawings/kit/routes'

/** The gold line outside the board: three wires that run on to the text they belong to. Measured in millimetres like the board. */
export function Wire({ w, h, points, className = '', lit = true, pitch }: { w: number; h: number; points: readonly Point[]; className?: string; lit?: boolean; pitch?: number }) {
  return <svg className={`trace ${lit ? 'is-lit' : ''} ${className}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true"><path d={nerve(points, pitch)} strokeWidth="0.86" /></svg>
}

/** The same three wires beside a text, stretched to the length of the text. */
export const Bus = ({ lit = true }: { lit?: boolean }) => <Wire className="bus" lit={lit} w={10} h={200} points={[[5, 0], [5, 200]]} />

/** Beside a board the line stands this many mm from the right edge. */
const BUS = 14
/** From the right edge of the board to the text beside it: out, one bend, then up or down as far as the text needs it. */
export function WireRight({ layout: { h, trunk }, end = 7, lit, className }: { layout: Layout; end?: number; lit?: boolean; className: string }) {
  const [, side] = trunk.right.at(-1)!
  const bend = Math.min(7, Math.abs(end - side))
  const turn = side + Math.sign(end - side) * bend
  const points: Point[] = bend < 1 ? [[0, side], [BUS, side]] : [[0, side], [BUS - bend, side], [BUS, turn]]
  if (Math.abs(end - turn) > 1) points.push([BUS, end])
  return <Wire className={className} lit={lit} w={34} h={h} points={points} />
}

/** Below a board the line hangs 5 mm from the left edge. */
const HANG = 5
/** From the lower edge of the board to the text below it: with one bend, or, when it comes from far away, along the edge of the board. */
export function WireDown({ layout: { w, trunk } }: { layout: Layout }) {
  const [out] = trunk.down.at(-1)!
  const points: Point[] = out < 19
    ? [[out, 0], [out, HANG + 14 - out], [HANG, 14], [HANG, 17]]
    : [[out, 0], [out, 3.4], [out - 5, 8.4], [HANG + 5, 8.4], [HANG, 13.4], [HANG, 17]]
  return <Wire className="wire-down" w={w} h={17} points={points} />
}
