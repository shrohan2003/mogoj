import { useInk } from '../kit/ink'
import { Raised } from '../kit/Package'
import { box, dots, mm, polygon, range, type Point } from '../kit/path'

/** The distance between two pins of every power plug in a PC. */
const PITCH = 4.2
/**
 * The tubes of each plug, seen from the front with the clip below. S is square, C has two cut corners.
 * This pattern decides which socket a plug goes into. A dash is a tube without a contact, a space the place where the plug comes apart.
 */
const PLUGS = {
  board: { rows: ['SC CSSCCSSCCS', 'CS SC-SSCCSSC'], clips: [7] },
  cpu: { rows: ['SC CS', 'CS SC'], clips: [1, 3] },
  card: { rows: ['CCC S', 'CCS C'], clips: [1.5] },
} as const
type PlugName = keyof typeof PLUGS

/** The outline of a tube around its middle. */
function tube([x, y]: Point, size: number, square: boolean, cut = size * 0.24): string {
  const r = size / 2
  if (square) return box(x - r, y - r, size, size, 0.15)
  return polygon([[x - r + cut, y - r], [x + r - cut, y - r], [x + r, y - r + cut], [x + r, y + r], [x - r, y + r], [x - r, y - r + cut]])
}

/** The face of a power plug: the side that goes into the socket. */
export function Plug({ name }: { name: PlugName }) {
  const ink = useInk()
  const { rows, clips } = PLUGS[name]
  const night = ink.mode === 'night'
  const gap = rows[0].indexOf(' ')
  const shift = (column: number) => (column >= gap ? 0.5 : 0)
  const cells = rows.flatMap((row, y) => [...row.replace(' ', '')].map((key, x) => ({ key, at: [2.7 + x * PITCH + shift(x), 2.7 + y * PITCH] as Point })))
  const columns = rows[0].length - 1
  const w = columns * PITCH + 1.7
  const seam = 0.6 + gap * PITCH + 0.25
  const full = cells.filter(({ key }) => key !== '-').map(({ at }) => at)
  return (
    <>
      {clips.map((column) => {
        const x = 0.6 + column * PITCH + shift(column)
        return (
          <g key={column}>
            <Raised x={x - 1.8} y={9} w={3.6} h={2.4} up={0.8} radius={0} of={ink.plastic} fill={night ? '#1a1f1c' : '#262d2a'} />
            <Raised x={x - 2.7} y={10.7} w={5.4} h={2} up={1.4} radius={0.35} of={ink.plastic} />
            <path d={box(x - 2.3, 11.1, 4.6, 0.5, 0.2)} fill="#fff" fillOpacity={night ? 0.12 : 0.22} />
          </g>
        )
      })}
      <Raised x={0} y={0} w={w} h={9.6} up={2} radius={0.5} of={ink.plastic} fill={night ? '#131715' : '#181d1b'} />
      <path d={`M${mm(seam)} .1v9.4`} stroke="#000" strokeWidth=".3" />
      <path d={`M${mm(seam + 0.24)} .2v9.2`} stroke={ink.plastic.light} strokeWidth=".16" />
      {/* The tubes stand in front of the body, so each throws a small shadow on it. */}
      <path d={cells.map(({ key, at: [x, y] }) => tube([x + 0.25, y + 0.3], 3.7, key === 'S')).join('')} fill="#000" fillOpacity=".7" />
      <path d={cells.map(({ key, at }) => tube(at, 3.6, key === 'S')).join('')} fill={night ? '#343b37' : '#4b5550'} />
      <path d={cells.map(({ at: [x, y] }) => `M${mm(x - 1.7)} ${mm(y + 1.7)}h3.4v-3.2`).join('')} fill="none" stroke="#000" strokeOpacity=".45" strokeWidth=".2" />
      <path d={cells.map(({ key, at }) => tube(at, 2.5, key === 'S')).join('')} fill="#000" />
      {/* The contact: a square sleeve of tinned metal with a slit. */}
      <path d={full.map(([x, y]) => box(x - 0.9, y - 0.9, 1.8, 1.8, 0.35)).join('')} fill={ink.tin.dark} />
      <path d={full.map(([x, y]) => `M${mm(x - 0.8)} ${mm(y + 0.7)}v-1.5h1.5`).join('')} fill="none" stroke={ink.tin.light} strokeWidth=".22" />
      <path d={dots(full)} stroke="#000" strokeWidth="1.15" strokeLinecap="square" />
      <path d={full.map(([x, y]) => `M${mm(x)} ${mm(y + 0.5)}v.5`).join('')} stroke="#000" strokeWidth=".25" />
    </>
  )
}

/** The face of the flat plug for drives: a long slot with a corner at one end, and 15 contacts. */
export function DrivePlug() {
  const ink = useInk()
  const night = ink.mode === 'night'
  const contacts = range(15, 1.27, 3.97)
  return (
    <>
      <Raised x={22.9} y={1} w={1.7} h={3.4} up={1.4} radius={0.3} of={ink.plastic} />
      <Raised x={0} y={0} w={23.4} h={5.4} up={2} radius={0.4} of={ink.plastic} fill={night ? '#262c29' : '#39423e'} />
      {contacts.map((x) => <path key={x} d={box(x - 0.33, 2.9, 0.66, 2.5)} fill="#000" fillOpacity=".8" />)}
      <path d="M.95 1.1H22.45V2.95H3.1V4.5H.95Z" fill="#000" />
      <path d="M3.1 4.5V2.95H22.45V1.1" fill="none" stroke={ink.plastic.light} strokeWidth=".18" />
      <path d={contacts.map((x) => box(x - 0.27, 2.2, 0.54, 1.5, 0.1)).join('')} fill={ink.gold.base} />
      <path d={contacts.map((x) => `M${mm(x - 0.16)} 2.3v1.2`).join('')} stroke={ink.gold.light} strokeWidth=".16" />
    </>
  )
}
