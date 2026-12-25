import { Silk } from './Hardware'
import { strokes } from './lettering'
import { Ic } from './Package'
import { dice, range, type Area, type Point } from './path'
import { Small } from './Smd'

interface Group { x: number; y: number; kind: 'row' | 'stack' | 'transistor' | 'chip' | 'mixed'; count: number; name: string }

/**
 * Small parts never lie about at random: they stand in short rows, sorted by the circuit they belong to.
 * This fills an area with such groups. `seed` picks a different but always repeatable arrangement.
 */
export function Clusters({ area, seed, cell = [7, 5.4], keep = 0.8, names = true }: { area: Area; seed: number; cell?: readonly [number, number]; keep?: number; names?: boolean }) {
  const roll = dice(seed)
  const kinds = ['row', 'row', 'stack', 'mixed', 'transistor', 'chip', 'stack'] as const
  const groups = range(Math.floor(area.h / cell[1])).flatMap((row) =>
    range(Math.floor(area.w / cell[0])).flatMap((column): Group[] => {
      const [skip, pick, amount, number] = [roll(), roll(), roll(), roll()]
      if (skip > keep) return []
      return [{ x: area.x + column * cell[0], y: area.y + row * cell[1], kind: kinds[Math.floor(pick * kinds.length)]!, count: 2 + Math.floor(amount * 3), name: String(10 + Math.floor(number * 480)) }]
    }),
  )
  const of = (kind: Group['kind']) => groups.filter((group) => group.kind === kind)
  const rows = of('row').flatMap(({ x, y, count }) => range(count).map((i): Point => [x + 0.8 + i * 1.4, y + 2.4]))
  const stacks = of('stack').flatMap(({ x, y, count }) => range(Math.min(count, 3)).flatMap((i): Point[] => [[x + 1.2, y + 1.3 + i * 1.15], [x + 3.4, y + 1.3 + i * 1.15]]))
  const wide = of('mixed').map(({ x, y }): Point => [x + 1.6, y + 1.8])
  const beside = of('mixed').flatMap(({ x, y }): Point[] => [[x + 4, y + 1.4], [x + 4, y + 2.6], [x + 1.4, y + 3.6]])
  return (
    <g>
      <Small at={rows.filter((_, i) => i % 7 !== 3)} down />
      <Small at={rows.filter((_, i) => i % 7 === 3)} down kind="resistor" />
      <Small at={stacks.filter((_, i) => i % 3 > 0)} />
      <Small at={stacks.filter((_, i) => i % 3 === 0)} kind="resistor" />
      <Small at={wide} size="0805" />
      <Small at={beside} />
      {of('transistor').map(({ x, y }) => <Transistor key={`${x} ${y}`} x={x + 0.8} y={y + 1.4} />)}
      {of('chip').map(({ x, y }) => <Ic key={`${x} ${y}`} x={x + 1} y={y + 1.2} w={2.9} h={2.9} legs="sides" pitch={0.65} reach={0.7} />)}
      {names && <Silk d={groups.filter((_, i) => i % 5 === 0).map(({ x, y, kind, name }) => strokes((kind === 'transistor' ? 'Q' : kind === 'chip' ? 'U' : 'C') + name, x + 0.6, y - 0.3, 0.85)).join('')} width={0.13} strength={0.5} />}
    </g>
  )
}

/** Three legs: the smallest thing on the board that decides anything. */
function Transistor({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <Small at={[[x + 0.5, y + 1.9], [x + 2.4, y + 1.9]]} size="0201" down />
      <Small at={[[x + 1.45, y - 0.3]]} size="0201" down />
      <Ic x={x} y={y} w={2.9} h={1.6} legs="none" up={0.7} />
    </g>
  )
}
