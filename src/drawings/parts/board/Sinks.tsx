import type { ReactNode } from 'react'
import { useInk } from '../../kit/ink'
import { letters } from '../../kit/lettering'
import { mm, polygon, range, type Point } from '../../kit/path'

/** A block of aluminium: shadow, body with brushed lines, and a chamfer that catches the light on the upper left. */
export function Block({ corners, up = 5, brush = 'across', children }: { corners: readonly Point[]; up?: number; brush?: 'across' | 'down'; children?: ReactNode }) {
  const ink = useInk()
  const d = polygon(corners)
  const xs = corners.map(([x]) => x)
  const ys = corners.map(([, y]) => y)
  const middle: Point = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]
  // The edge line of every side is light or dark, depending on which way it looks.
  const sides = corners.map((from, i) => {
    const to = corners[(i + 1) % corners.length]!
    const facing = ((from[0] + to[0]) / 2 - middle[0]) / (Math.max(...xs) - middle[0]) + ((from[1] + to[1]) / 2 - middle[1]) / (Math.max(...ys) - middle[1])
    return { d: `M${mm(from[0])} ${mm(from[1])}L${mm(to[0])} ${mm(to[1])}`, facing }
  })
  return (
    <g>
      <path d={d} transform={`translate(${up * 0.36} ${up * 0.44})`} fill="#000" fillOpacity={mm(ink.shadow * 0.5)} stroke="#000" strokeOpacity={mm(ink.shadow * 0.5)} strokeWidth={up * 0.36} strokeLinejoin="round" />
      <path d={d} transform={`translate(${up * 0.16} ${up * 0.2})`} fill="#000" fillOpacity={mm(ink.shadow * 0.9)} />
      <path d={d} fill="url(#sink-slant)" />
      <path d={d} fill={brush === 'across' ? 'url(#brush)' : 'url(#brush-down)'} />
      {children}
      <path d={sides.filter((side) => side.facing < -0.1).map((side) => side.d).join('')} stroke="#fff" strokeOpacity={ink.mode === 'night' ? 0.34 : 0.95} strokeWidth=".55" strokeLinecap="round" />
      <path d={sides.filter((side) => side.facing >= -0.1).map((side) => side.d).join('')} stroke="#000" strokeOpacity={ink.mode === 'night' ? 0.7 : 0.38} strokeWidth=".55" strokeLinecap="round" />
    </g>
  )
}

/** Fins: a deep dark gap with a thin lit edge beside it. */
export function Fins({ gaps, width = 1.05 }: { gaps: readonly (readonly [Point, Point])[]; width?: number }) {
  const ink = useInk()
  const line = (dx: number, dy: number) => gaps.map(([[x0, y0], [x1, y1]]) => `M${mm(x0 + dx)} ${mm(y0 + dy)}L${mm(x1 + dx)} ${mm(y1 + dy)}`).join('')
  const down = gaps[0] && gaps[0][0][0] === gaps[0][1][0]
  const off = width * 0.62
  return (
    <g fill="none">
      <path d={line(0, 0)} stroke={ink.mode === 'night' ? '#060807' : '#5a625d'} strokeWidth={width} />
      <path d={line(down ? -off * 0.55 : 0, down ? 0 : -off * 0.55)} stroke="#000" strokeOpacity=".45" strokeWidth={mm(width * 0.3)} />
      <path d={line(down ? off : 0, down ? 0 : off)} stroke="#fff" strokeOpacity={ink.mode === 'night' ? 0.2 : 0.85} strokeWidth=".2" />
    </g>
  )
}

export const across = (ys: readonly number[], x0: number, x1: number): (readonly [Point, Point])[] => ys.map((y) => [[x0, y], [x1, y]])
export const down = (xs: readonly number[], y0: number, y1: number): (readonly [Point, Point])[] => xs.map((x) => [[x, y0], [x, y1]])

/** The sink over the voltage regulators at the rear. */
export function RearSink({ x = 36, y = 18, h = 114 }: { x?: number; y?: number; h?: number }) {
  const w = 21
  return (
    <Block corners={[[x + 4, y], [x + w - 5, y], [x + w, y + 7], [x + w, y + h - 9], [x + w - 6, y + h], [x + 5, y + h], [x, y + h - 7], [x, y + 9]]} up={6}>
      <Fins gaps={across(range(Math.floor((h - 22) / 3), 3, y + 11), x + 2.2, x + w - 2.2)} />
    </Block>
  )
}

/** The one at the top, with a flat field for its name. */
export function TopSink({ x, y, w, h, size }: { x: number; y: number; w: number; h: number; size: number }) {
  const ink = useInk()
  const middle = x + w / 2
  const field = size * 3.5
  const left = range(Math.floor((middle - field / 2 - x - 4) / 2.8), 2.8, x + 5)
  const right = left.map((v) => 2 * middle - v)
  return (
    <Block corners={[[x, y], [x + w, y], [x + w, y + h * 0.62], [x + w - 6, y + h], [x + 6, y + h], [x, y + h * 0.62]]} up={6} brush="across">
      <Fins gaps={down([...left, ...right], y + 1.6, y + h - 4)} />
      <path d={letters('COOL', middle, y + h * 0.44 + size * 0.344, size, 'wide', { anchor: 'middle', track: 0.03 })} fill={ink.sink.print} />
    </Block>
  )
}
