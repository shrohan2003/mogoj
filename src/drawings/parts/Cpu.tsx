import { THINK_SIGNS } from '../../data/layouts'
import { GroundShadow, useInk } from '../kit/ink'
import { letters, strokes } from '../kit/lettering'
import { codeSquare } from '../kit/Package'
import { box, circle, grid, mm, polygon, range, soft, type Corner, type Point } from '../kit/path'
import { Small } from '../kit/Smd'
import type { SocketName } from './board/Sockets'
import { PlateShadow, STEEL } from './board/SocketSteel'

type Rectangle = readonly [x: number, y: number, w: number, h: number, radius: number]

/** Measured in photos from above. 0, 0 is the middle of the green or black carrier. */
interface Body {
  w: number
  h: number
  /** Small notches: with them the processor goes into its socket one way only. */
  notches: readonly { side: 'left' | 'right' | 'top' | 'bottom'; at: number }[]
  lid: string
  /** The raised flat part of the lid. */
  face: Rectangle
}

/** LGA lids have two shoulders. The steel plate of the socket presses on them. */
function lidWithShoulders(a: number, top: number, bottom: number, s: number, [from, full, end, to]: readonly [number, number, number, number]) {
  const right: Corner[] = [[a, top, 3], [a, from, 1.4], [s, full, 1.5], [s, end, 1.5], [a, to, 1.4], [a, bottom, 3]]
  return soft([...right, ...right.toReversed().map(([x, y, r = 0]): Corner => [-x, y, r])])
}

/** Eight arms: small capacitors sit in the openings between them. */
function lidWithArms() {
  const [a, b] = [18.8, 13.8]
  const side: Corner[] = [[-a, -a, 1.6], [-12.4, -a, 0.8], [-12.4, -b, 0.8], [-7.8, -b, 0.8], [-7.8, -a, 0.8], [-3.6, -a, 0.8], [-3.6, -b, 0.8], [3.6, -b, 0.8], [3.6, -a, 0.8], [7.8, -a, 0.8], [7.8, -b, 0.8], [12.4, -b, 0.8], [12.4, -a, 0.8], [a, -a, 1.6]]
  const flank: Corner[] = [[a, -3.8, 0.8], [b, -3.8, 0.8], [b, 3.8, 0.8], [a, 3.8, 0.8]]
  const turned = (points: Corner[]) => points.map(([x, y, r = 0]): Corner => [-x, -y, r])
  return soft([...side, ...flank, ...turned(side), ...turned(flank)])
}

const LGA1700: Body = {
  w: 37.5, h: 45, notches: [{ side: 'top', at: -5.95 }, { side: 'top', at: 11.05 }, { side: 'bottom', at: -5.95 }, { side: 'bottom', at: 11.05 }],
  lid: lidWithShoulders(15.45, -20.7, 19.7, 18.3, [-8.6, -6.6, 4.6, 6.8]), face: [-14.1, -19.7, 28.2, 38.4, 2.6],
}
export const BODIES: Record<SocketName, Body> = {
  AM4: { w: 40, h: 40, notches: [], lid: box(-18.7, -18.7, 37.4, 37.4, 2.6), face: [-17, -17, 34, 34, 1.6] },
  AM5: { w: 40, h: 40, notches: [], lid: lidWithArms(), face: [-13.7, -13.7, 27.4, 27.4, 1.6] },
  LGA1200: {
    w: 37.5, h: 37.5, notches: [{ side: 'left', at: 9.8 }, { side: 'right', at: 9.8 }],
    lid: lidWithShoulders(15.95, -15.7, 16.5, 17.3, [-8.6, -7.2, 7.4, 8.8]), face: [-14.8, -14.4, 29.6, 29.5, 2],
  },
  LGA1700,
  LGA1851: LGA1700,
}

/** Clockwise from the top left corner, with a half circle cut out at every notch. */
function carrierOutline({ w, h, notches }: Body) {
  const [x, y, r] = [w / 2, h / 2, 0.8]
  const cuts = (side: string) => notches.filter((notch) => notch.side === side).map(({ at }) => at).sort((a, b) => a - b)
  return (
    `M${-x} ${-y}` + cuts('top').map((at) => `H${mm(at - r)}a${r} ${r} 0 0 0 ${2 * r} 0`).join('') + `H${x}` +
    cuts('right').map((at) => `V${mm(at - r)}a${r} ${r} 0 0 0 0 ${2 * r}`).join('') + `V${y}` +
    cuts('bottom').reverse().map((at) => `H${mm(at + r)}a${r} ${r} 0 0 0 ${-2 * r} 0`).join('') + `H${-x}` +
    cuts('left').reverse().map((at) => `V${mm(at + r)}a${r} ${r} 0 0 0 0 ${-2 * r}`).join('') + 'Z'
  )
}

interface CpuProps { socket: SocketName; lines: readonly [string, string]; seed: number; word?: string }

/** A processor from above, drawn around 0, 0. */
export function Cpu({ socket, lines, seed, word = 'THINK' }: CpuProps) {
  const ink = useInk()
  const body = BODIES[socket]
  const night = ink.mode === 'night'
  const outline = carrierOutline(body)
  const [fx, fy, fw, fh, fr] = body.face
  const { size, up } = THINK_SIGNS[socket]
  const print = night ? '#1d2220' : '#2b312e'
  return (
    <g>
      <GroundShadow d={outline} up={0.8} />
      <path d={outline} fill={night ? '#17201c' : '#1f6b46'} stroke={night ? '#3f4b44' : '#5fae83'} strokeWidth=".3" />
      <Marks socket={socket} body={body} />
      {/* The lid is nickel on copper. Its rim is lower than the middle. */}
      <path d={body.lid} fill="#000" fillOpacity={ink.shadow} transform="translate(.45 .6)" />
      <path d={body.lid} fill={ink.steel.base} />
      <path d={body.lid} fill="url(#lit)" />
      <path d={body.lid} fill="url(#brush)" fillOpacity=".7" stroke={ink.steel.dark} strokeWidth=".3" />
      <path d={box(fx, fy, fw, fh, fr)} fill={ink.steel.dark} fillOpacity=".5" transform="translate(.3 .35)" />
      <path d={box(fx, fy, fw, fh, fr)} fill="url(#sheet)" stroke="#fff" strokeOpacity=".5" strokeWidth=".25" />
      <g fill={print} fillOpacity=".86">
        <path d={letters(word, 0, -up, size, 'wide', { anchor: 'middle' })} />
        <path d={letters(lines[0], 0, fh * 0.08, size * 0.42, 'bold', { anchor: 'middle' })} />
        <path d={letters(lines[1], 0, fh * 0.08 + size * 0.52, size * 0.36, 'text', { anchor: 'middle' })} />
      </g>
      <path d={codeSquare(-2.2, fy + fh - 6.4, 4.4, 14, seed)} fill="none" stroke={print} strokeOpacity=".8" strokeWidth={mm(4.4 / 14)} />
      <path d={strokes('2641 DHAKA', 0, fy + 2.4, 1.1, { anchor: 'middle' })} fill="none" stroke={print} strokeOpacity=".7" strokeWidth=".17" />
    </g>
  )
}

/** What lies on the carrier around the lid: pin 1, test points and small capacitors. */
function Marks({ socket, body: { w, h } }: { socket: SocketName; body: Body }) {
  const ink = useInk()
  const [x, y] = [w / 2, h / 2]
  const corner = polygon([[-x + 0.5, y - 0.5], [-x + 0.5, y - 2.6], [-x + 2.6, y - 0.5]])
  const spots = [[x - 0.9, -y + 0.9], [-x + 0.9, -y + 0.9], [x - 0.9, y - 0.9]].map(([a, b]) => circle(a!, b!, 0.32)).join('')
  const tests: Point[] = socket === 'LGA1200' ? grid(18, 2, 0.95, 0.95, -x + 5.2, -y + 0.95).map(([a, b], i): Point => [a + (i > 17 ? 0.47 : 0), b])
    : socket.startsWith('LGA') ? [...grid(13, 2, 0.46, 0.5, -x + 2.8, -y + 0.5), ...grid(15, 2, 0.46, 0.5, 3.1, -y + 0.5), ...grid(2, 10, 0.5, 0.46, -x + 0.55, -12.8), ...grid(2, 10, 0.5, 0.46, x - 1.05, 9), ...grid(10, 2, 0.46, 0.5, 2.4, y - 0.95)]
    : []
  return (
    <g>
      <path d={corner} fill={ink.gold.base} />
      {socket.startsWith('LGA') && <path d={spots} fill={ink.gold.base} />}
      {tests.length > 0 && <path d={tests.map(([a, b]) => `M${mm(a)} ${mm(b)}h.01`).join('')} stroke={ink.gold.base} strokeWidth={socket === 'LGA1200' ? 0.68 : 0.28} strokeLinecap="round" />}
      {socket === 'LGA1200' && <Small at={range(4, 1.5, 11.6).map((v): Point => [-x + 1.1, v])} size="0402" down />}
      {(socket === 'LGA1700' || socket === 'LGA1851') && (
        <>
          <Small at={range(4, 1.6, 9.1).map((v): Point => [-x + 1.7, v])} size="0402" />
          <Small at={[5.85, 7.55, 9.05, 12.6].map((v): Point => [v, y - 1.5])} size="0402" />
        </>
      )}
      {socket === 'AM5' && (
        <>
          <Small at={[...range(4, 1.4, -2.1).flatMap((v): Point[] => [[v, -16.6], [v, 16.6]]), ...range(3, 1.35, 8.75).flatMap((v): Point[] => [[v, -16.8], [-v, -16.8], [v, 16.8], [-v, 16.8]])]} size="0402" down />
          <Small at={range(4, 1.4, -2.1).flatMap((v): Point[] => [[-16.6, v], [16.6, v]])} size="0402" />
        </>
      )}
    </g>
  )
}

/** The processor in its closed socket. Of an LGA or AM5 one you see only what the window of the steel plate leaves free. */
export function CpuInSocket(props: CpuProps) {
  if (props.socket === 'AM4') return <Cpu {...props} />
  return (
    <g>
      <clipPath id="window"><path d={STEEL[props.socket].window} /></clipPath>
      <g clipPath="url(#window)">
        <Cpu {...props} />
        <PlateShadow name={props.socket} />
      </g>
    </g>
  )
}
