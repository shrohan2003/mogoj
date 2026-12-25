import { Hole } from '../../kit/Hardware'
import { useInk } from '../../kit/ink'
import { strokes } from '../../kit/lettering'
import { Raised } from '../../kit/Package'
import { box, cutBox, grid, inside, polygon, range, rows, soft, strokesAcross, strokesDown, type Area, type Point } from '../../kit/path'
import { Small } from '../../kit/Smd'
import { Lever, PlateShadow, SteelBase, SteelTop, type PadSocketName } from './SocketSteel'

export type SocketName = 'AM4' | PadSocketName

/** Distance of the cooler holes from each other. */
export const COOLER_HOLES: Record<SocketName, readonly [number, number]> = { AM4: [54, 90], AM5: [54, 90], LGA1200: [75, 75], LGA1700: [78, 78], LGA1851: [78, 78] }

/** Every socket is drawn around 0, 0. */
export function Socket({ name }: { name: SocketName }) {
  const [w, h] = COOLER_HOLES[name]
  const holes: Point[] = [[-w / 2, -h / 2], [w / 2, -h / 2], [-w / 2, h / 2], [w / 2, h / 2]]
  return (
    <g>
      {holes.map((at) => <Hole key={at.join()} at={at} r={2} ring={3.6} />)}
      {name === 'AM4' ? <PinSocket /> : <PadSocket name={name} />}
    </g>
  )
}

/** The grey plastic that all sockets are made of. */
const useSlate = () => (useInk().mode === 'night' ? { light: '#5b6263', base: '#3e4445', dark: '#24292a' } : { light: '#8a9192', base: '#6a7172', dark: '#474d4e' })

/** AM4: 1331 holes that take the pins of the processor. A steel lever slides the lid sideways and holds them. */
function PinSocket() {
  const ink = useInk()
  const slate = useSlate()
  const corner = ([x, y]: Point) => Math.abs(x) + Math.abs(y) > 36.4
  const holes = grid(39, 39, 1, 1, -19, -19).filter((point) => !(Math.abs(point[0]) < 6.6 && Math.abs(point[1]) < 6.1) && !corner(point))
  return (
    <g>
      <Raised x={-21.6} y={-22} w={54} h={44.4} up={5} radius={1} of={slate}>
        <path d={cutBox(-20.4, -20.4, 40.8, 40.8, 1.4)} fill={slate.light} fillOpacity=".4" />
        <g fill="none" strokeDasharray=".01 .99" strokeLinecap="round">
          <path d={rows(holes, 1)} stroke={slate.dark} strokeWidth=".74" />
          <path d={rows(holes, 1)} stroke="#050606" strokeWidth=".48" />
        </g>
        <path d={box(-6, -5.6, 12, 11.2, 0.5)} fill={ink.mode === 'night' ? '#0e1110' : '#1d5f3f'} />
        <path d={strokesDown([-4, -2.7, 2.7, 4], -4.2, 8.4)} stroke={ink.ceramic.base} strokeWidth=".8" strokeDasharray="1.1 .5" />
        <path d={strokesDown([-0.8, 0.8], -3.2, 6.4)} stroke={ink.ceramic.base} strokeWidth=".8" strokeDasharray="1.1 .5" />
        <path d={polygon([[-20, 20], [-20, 17], [-17, 20]])} fill={ink.gold.base} />
        {/* The bar with the hinge. */}
        <path d={box(22, -21, 9.6, 42.4, 0.6)} fill={slate.base} />
        <path d={`M22 -21V21.4`} stroke={slate.dark} strokeWidth=".5" />
        <path d={strokesAcross([-13, 13], 22.6, 8.4)} stroke={slate.dark} strokeWidth=".4" />
        <path d={strokes('SOCKET AM4', 28.6, 0, 2.3, { turn: 90, anchor: 'middle' })} fill="none" stroke={ink.mode === 'night' ? '#aab1b0' : '#e8ecea'} strokeWidth=".32" />
      </Raised>
      <Lever d={soft([[31, 19], [31, 24.4, 1.6], [-27, 24.4]], true)} />
    </g>
  )
}

/** The contact fields, from photos: how far apart the pins are, how large the field is, and what is left out in the middle. */
interface Field { pitch: Point; reach: Point; gap: Area }
const LGA1700: Field = { pitch: [0.8, 0.8], reach: [18.4, 21.8], gap: { x: -7.1, y: -13.7, w: 14.4, h: 25.6 } }
const FIELDS: Record<PadSocketName, Field> = {
  AM5: { pitch: [0.94, 0.81], reach: [18.7, 18.9], gap: { x: -19, y: -1, w: 38, h: 2 } },
  LGA1200: { pitch: [0.914, 0.914], reach: [18.2, 18.8], gap: { x: -5.6, y: -9.2, w: 11.8, h: 18.4 } },
  LGA1700,
  LGA1851: LGA1700,
}

/** Sockets for processors without pins: here the springy pins stand in the socket. A steel plate presses the processor down. */
function PadSocket({ name }: { name: PadSocketName }) {
  const slate = useSlate()
  const { reach: [w, h] } = FIELDS[name]
  return (
    <g>
      <SteelBase name={name} />
      <Raised x={-w - 3} y={-h - 2.6} w={2 * w + 6} h={2 * h + 5.2} up={1.6} radius={0.8} of={slate} />
      <path d={box(-w - 0.7, -h - 0.7, 2 * w + 1.4, 2 * h + 1.4, 0.5)} fill={slate.dark} />
      <Pins name={name} />
      <Middle name={name} />
      <PlateShadow name={name} />
      <SteelTop name={name} />
    </g>
  )
}

/** Width of a pin, and how far it leans. */
const PIN = 0.32
const ANGLE = -36
const LEAN = -Math.tan((ANGLE * Math.PI) / 180)

/** Pins that lean like grass. The two halves of an LGA field are bent differently and so look silver and gold. */
function Pins({ name }: { name: PadSocketName }) {
  const ink = useInk()
  const { pitch: [px, py], reach: [w, h], gap } = FIELDS[name]
  const columns = Math.floor((2 * w) / px)
  const lines = Math.floor((2 * h) / py)
  const pins = grid(columns, lines, px, py, (-(columns - 1) * px) / 2, (-(lines - 1) * py) / 2)
    .map(([x, y], i): Point => [x + (Math.floor(i / columns) % 2 ? px / 4 : -px / 4), y])
    .filter((pin) => !inside(pin, gap, 1.1) && Math.abs(pin[0]) + Math.abs(pin[1]) < w + h - 1.8)
  const silver = ([x, y]: Point) => name !== 'AM5' && (y < gap.y - 1 || (x > gap.x + gap.w && y < gap.y + gap.h))
  const field = (some: readonly Point[], light: string, base: string) => {
    const d = rows(some, px, PIN, LEAN)
    return (
      <>
        <path d={d} stroke="#050606" strokeOpacity=".85" strokeWidth=".66" transform="translate(.2 .08)" />
        <path d={d} stroke={base} strokeWidth=".58" />
        <path d={d} stroke={light} strokeWidth=".3" transform="translate(0 -.14)" />
      </>
    )
  }
  return (
    <g fill="none" strokeDasharray={`${PIN} ${(px - PIN).toFixed(3)}`} transform={`skewX(${ANGLE})`}>
      {field(pins.filter(silver), ink.tin.light, ink.steel.dark)}
      {field(pins.filter((pin) => !silver(pin)), ink.gold.light, ink.gold.dark)}
    </g>
  )
}

/** The middle of the field: a deep window with small capacitors, or only a ribbed bar. */
function Middle({ name }: { name: PadSocketName }) {
  const slate = useSlate()
  const { gap: { x, y, w, h } } = FIELDS[name]
  if (name === 'AM5') {
    return (
      <g>
        <path d={box(x, y, w, h)} fill={slate.dark} />
        <path d={strokesDown(range(39, 0.96, x + 0.76), y + 0.1, h - 0.2)} stroke={slate.light} strokeWidth=".5" />
      </g>
    )
  }
  const lying = name === 'LGA1200'
  return (
    <g>
      <path d={box(x - 1.2, y - 1.2, w + 2.4, h + 2.4, 0.4)} fill={slate.base} stroke={slate.light} strokeWidth=".25" />
      <path d={box(x, y, w, h, 0.2)} fill="#0b0d0c" stroke="#000" strokeWidth=".4" />
      {lying ? (
        <>
          <Small at={range(7, 1.45, x + 1.55).map((at): Point => [at, y + 1.6])} size="0805" down />
          <Small at={[1.9, 5.5, 9.4].flatMap((at) => range(9, 1.46, y + 3.9).map((v): Point => [x + at, v]))} size="0805" />
        </>
      ) : (
        <Small at={range(7).flatMap((column) => range(9).filter((row) => row > 4 ? column > 3 : row <= column + 1).map((row): Point => [x + 1.7 + column * 1.83, y + 2.4 + row * 2.65]))} size="0805" down />
      )}
    </g>
  )
}
