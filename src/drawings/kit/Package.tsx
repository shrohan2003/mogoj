import type { ReactNode } from 'react'
import { useInk, type Material } from './ink'
import { strokes } from './lettering'
import { box, circle, dice, mm, range } from './path'

interface RaisedProps {
  x: number
  y: number
  w: number
  h: number
  /** Height above the board: decides how far the shadow falls. */
  up?: number
  radius?: number
  of?: Material
  fill?: string
  children?: ReactNode
}

/** Anything that stands on the board: soft shadow, body, a lit edge at the top left and a dark one at the bottom right. */
export function Raised({ x, y, w, h, up = 1, radius = 0.1, of, fill, children }: RaisedProps) {
  const ink = useInk()
  const material = of ?? ink.chip
  const line = Math.min(0.22, Math.max(0.08, Math.min(w, h) * 0.03))
  const half = line / 2
  const r = Math.min(typeof radius === 'number' ? radius : 0, w / 2, h / 2)
  const [x0, y0, x1, y1] = [x + half, y + half, x + w - half, y + h - half].map(mm) as [number, number, number, number]
  const arc = Math.max(0, r - half)
  const bend = (dx: number, dy: number) => (arc > 0.05 ? `a${mm(arc)} ${mm(arc)} 0 0 1 ${mm(dx * arc)} ${mm(dy * arc)}` : '')
  return (
    <g>
      <path d={box(x + up * 0.12, y + up * 0.12, w + up * 0.5, h + up * 0.55, r + up * 0.3)} fill="#000" fillOpacity={mm(ink.shadow * 0.45)} />
      <path d={box(x + up * 0.06, y + up * 0.06, w + up * 0.24, h + up * 0.26, r + up * 0.12)} fill="#000" fillOpacity={mm(ink.shadow * 0.8)} />
      <path d={box(x, y, w, h, radius)} fill={fill ?? material.base} />
      <path d={`M${x0} ${mm(y1 - arc)}V${mm(y0 + arc)}${bend(1, -1)}H${mm(x1 - arc)}`} fill="none" stroke={material.light} strokeWidth={mm(line)} />
      <path d={`M${mm(x0 + arc)} ${y1}H${mm(x1 - arc)}${bend(1, -1).replace('0 0 1', '0 0 0')}V${mm(y0 + arc)}`} fill="none" stroke={material.dark} strokeWidth={mm(line)} />
      {children}
    </g>
  )
}

/** A small square code as on every chip. The pattern is random and says nothing. */
export function codeSquare(x: number, y: number, size: number, cells: number, seed: number) {
  const roll = dice(seed)
  const cell = size / cells
  return range(cells)
    .flatMap((row) => range(cells).filter((column) => column === 0 || row === cells - 1 || roll() > 0.52).map((column) => `M${mm(x + column * cell)} ${mm(y + (row + 0.5) * cell)}h${mm(cell * 1.02)}`))
    .join('')
}

interface MemoryChipProps {
  x: number
  y: number
  w: number
  h: number
  lines: readonly string[]
  seed: number
}

/** A memory chip, marked by laser: rows of letters that read upwards, a code and a dot at pin 1. */
export function MemoryChip({ x, y, w, h, lines, seed }: MemoryChipProps) {
  const ink = useInk()
  const size = 0.92
  const code = Math.min(2.4, w * 0.3)
  return (
    <Raised x={x} y={y} w={w} h={h} up={1} radius={0.12} fill="url(#chip-slant)">
      <path d={box(x, y, w, h, 0.12)} fill="url(#grain)" />
      <path d={lines.map((line, i) => strokes(line, x + 1 + i * 1.5 + (i > 2 ? 0.7 : 0), y + h - (i > 2 ? 3.2 : h - 1.1 - line.length * size), size, { turn: -90 })).join('')} fill="none" stroke={ink.chip.print} strokeWidth=".13" strokeOpacity=".85" />
      <path d={codeSquare(x + 1, y + h - 1.4 - code, code, 12, seed)} fill="none" stroke={ink.chip.print} strokeWidth={mm(code / 12)} strokeOpacity=".7" />
      <path d={circle(x + w - 1.2, y + h - 1.3, 0.3)} fill={ink.chip.print} fillOpacity=".6" />
    </Raised>
  )
}

interface IcProps {
  x: number
  y: number
  w: number
  h: number
  /** Legs on the short sides (left and right), the long sides (top and bottom), or all around. */
  legs?: 'sides' | 'ends' | 'all' | 'none'
  pitch?: number
  /** Legs on one side, where the exact number matters. */
  count?: number
  reach?: number
  lines?: readonly string[]
  textSize?: number
  up?: number
}

/** Every other chip: a plastic body with metal legs. */
export function Ic({ x, y, w, h, legs = 'all', pitch = 0.5, count, reach = 0.55, lines = [], textSize, up = 0.8 }: IcProps) {
  const ink = useInk()
  const row = (length: number) => {
    const n = count ?? Math.max(1, Math.floor((length - pitch * 0.6) / pitch))
    return range(n, pitch, (length - (n - 1) * pitch) / 2)
  }
  const across = legs === 'all' || legs === 'sides' ? row(h).map((v) => `M${mm(x - reach)} ${mm(y + v)}H${mm(x + w + reach)}`).join('') : ''
  const down = legs === 'all' || legs === 'ends' ? row(w).map((v) => `M${mm(x + v)} ${mm(y - reach)}V${mm(y + h + reach)}`).join('') : ''
  const size = textSize ?? Math.min(1.1, (h * 0.5) / Math.max(1, lines.length))
  return (
    <g>
      {across + down && (
        <>
          <path d={across + down} transform={`translate(.12 .16)`} stroke="#000" strokeOpacity={ink.shadow} strokeWidth={mm(pitch * 0.55)} fill="none" />
          <path d={across + down} stroke={ink.tin.base} strokeWidth={mm(pitch * 0.5)} fill="none" />
          <path d={across + down} stroke={ink.tin.light} strokeWidth={mm(pitch * 0.18)} fill="none" />
        </>
      )}
      <Raised x={x} y={y} w={w} h={h} up={up} radius={0.12} fill="url(#chip-slant)">
        {w > 3 && <path d={box(x, y, w, h, 0.12)} fill="url(#grain)" />}
        <path d={circle(x + Math.min(0.7, w * 0.18), y + h - Math.min(0.7, h * 0.18), Math.min(0.28, w * 0.08))} fill={ink.chip.dark} stroke={ink.chip.light} strokeWidth=".05" />
        {lines.length > 0 && (
          <path d={lines.map((line, i) => strokes(line, x + w / 2, y + h / 2 + (i - lines.length / 2) * size * 1.6 + size * 0.3, size, { anchor: 'middle' })).join('')} fill="none" stroke={ink.chip.print} strokeOpacity=".8" strokeWidth={mm(size * 0.14)} />
        )}
      </Raised>
    </g>
  )
}
