import { GroundShadow, useInk } from '../../kit/ink'
import { strokes } from '../../kit/lettering'
import { box, circle, mm, polygon, soft, type Corner, type Point } from '../../kit/path'

export type PadSocketName = 'AM5' | 'LGA1200' | 'LGA1700' | 'LGA1851'

/** The steel parts of a socket in millimetres, measured in photos. 0, 0 is the middle of the processor. */
interface Steel {
  /** The plate that presses the processor down, and the window in it. */
  plate: string
  window: string
  /** Darker steel under the plate. It is screwed to the board. */
  base: string
  screws: readonly Point[]
  screw: number
  /** The bent wire that closes everything. */
  lever: string
  /** Bent tabs: the first ones hold the plate, the others the wire. */
  tabs: readonly string[]
  loops: readonly string[]
  /** How far below the middle the name is engraved. */
  engraved: number
  /** A clear plastic tube around the wire. */
  sleeve?: string
}

/** Steel parts are the same left and right. The points go down the right side. */
const mirrored = (half: readonly Corner[]) => soft([...half, ...half.toReversed().map(([x, y, r = 0]): Corner => [-x, y, r])])

const LGA1700: Steel = {
  plate: mirrored([
    [14.6, -28.9, 1.6], [18.2, -26.1, 1.6], [24.6, -25.9, 1.8], [24.6, 24.4, 1.4], [21.4, 25.1, 1.6], [16.7, 27, 1.4], [15.9, 29.2, 0.8], [15.9, 38.2, 0.9], [11, 38.2, 0.9],
    [11, 30.6, 1.4], [9.7, 28.5, 1], [8, 28.5, 0.8], [7.2, 29.7, 0.9], [5.2, 29.7, 0.9], [4.4, 28.5, 0.8], [2.4, 28.5, 1], [1.5, 30, 1], [1.5, 37.5, 0.9],
  ]),
  window: mirrored([[17.8, -22.7, 4.4], [17.8, -14.2, 1.8], [19.2, -11.4, 1.6], [19.2, -5.9, 1.4], [15, -4, 1.4], [15, 3.4, 1.4], [19.2, 5.3, 1.4], [19.2, 11, 1.6], [17.7, 13.6, 1.8], [17.7, 22.2, 4.4]]),
  base: box(-24.8, -35.4, 49.6, 71, 1.4) + box(-7.4, 31.2, 5, 3.4, 0.6) + box(2.4, 31.2, 5, 3.4, 0.6),
  screws: [[-18.3, -30.3], [18.3, -30.3], [-20.4, 29.7], [20.4, 29.7]],
  screw: 3.4,
  lever: soft([[-26, -35.5], [-9.4, -35.5, 2.4], [-5.6, -30.9, 2.6], [4.6, -30.9, 2.6], [8.4, -35.5, 2.4], [26.4, -35.5, 3], [26.4, 26, 3], [28.6, 33, 3], [28.6, 47, 7], [22.4, 47, 5], [17.6, 39.2]], true),
  tabs: [soft([[-6.8, -37.8, 0.8], [6.6, -37.8, 0.8], [5, -33.6, 1], [-5.2, -33.6, 1]])],
  loops: [box(-13.4, -37.6, 4.1, 4.4, 0.9), box(9.2, -37.6, 4.1, 4.4, 0.9), box(24, 25, 5, 3, 0.7)],
  engraved: 24.5,
  sleeve: box(24.4, -16.4, 4.2, 40.7, 1.6),
}

/** Older and lighter: hinge and hooks above, one screw below that the plate slides under. */
const LGA1200: Steel = {
  plate: mirrored([[12.2, -25.4, 1.4], [15, -22.7, 1.4], [23.4, -22.9, 1.2], [23.4, 27.2, 1], [18.6, 27.3, 0.8], [17.4, 29.7, 1.2], [15.6, 29.9, 1.4], [5.8, 36.3, 1.6]]),
  window: mirrored([[16.9, -17.6, 3.6], [20.5, -14.8, 3], [20.3, -9.4, 2.4], [16, -4.4, 1], [16, 1.4, 0.7], [18.2, 2.4, 0.7], [18.2, 21.1, 1.4]]),
  base: box(-25.4, -37, 50.8, 15.4, 1) + soft([[-12.2, -35.6, 0.8], [12.2, -35.6, 0.8], [9.6, -27.4, 0.8], [-9.6, -27.4, 0.8]]),
  screws: [[-18, -26.2], [18, -26.2], [0, 33.2]],
  screw: 3,
  lever: soft([[-26.8, -31.2], [-11.8, -31.2, 2.2], [-8.2, -26.6, 2.6], [5.8, -26.6, 2.6], [9.4, -31.2, 2.2], [26.6, -31.2, 2.8], [25.7, 15.8, 2.6], [31.8, 21.6, 2.6], [31, 25.2, 2.4], [22.8, 32.4, 3], [17.9, 33.2]], true),
  tabs: [soft([[-24.4, -36.6, 1], [-18.2, -36.6, 1], [-17.4, -32.2, 1], [-24.4, -32.2, 1]]), soft([[18.2, -36.6, 1], [24.4, -36.6, 1], [24.4, -32.2, 1], [17.4, -32.2, 1]])],
  loops: [box(-4.6, -29.6, 7, 3.8, 0.8), box(-14.4, -34.2, 1.7, 5.8, 0.6), box(10.4, -34.2, 1.7, 5.8, 0.6)],
  engraved: 24.3,
}

/** Here the hinge is above and the wire below. */
const AM5: Steel = {
  plate: mirrored([
    [1.6, -38.6, 0.8], [1.6, -30.9, 1.2], [3, -29.6, 1], [8.4, -29.6, 1], [9.6, -30.9, 1.2], [9.6, -38.7, 1.2], [14.4, -38.7, 1.2], [14.4, -31.2, 1.5], [16.8, -28.2, 2],
    [19.2, -25.2, 1.5], [24.4, -24.7, 1.4], [24.4, 25.2, 1.2], [17.2, 25.6, 1.6], [14.2, 28.1, 1.6],
  ]),
  window: mirrored([[20.6, -20.6, 2.8], [20.6, -6.2, 1.4], [17.8, -4.2, 1], [17.8, 3.6, 1], [20.6, 5.4, 1.4], [20.6, 20.6, 2.8]]),
  base: box(-28.6, -36.3, 57.2, 74.4, 1.2) + box(-7, -35, 5, 4, 0.4) + box(2, -35, 5, 4, 0.4) + soft([[-9.6, 28.4], [9, 28.4], [7.6, 33.6, 1], [-8.4, 33.6, 1]]),
  screws: [[-21.8, -30.5], [21.8, -30.5], [-21.8, 30.4], [21.8, 30.4]],
  screw: 3.8,
  lever: soft([[33.4, -31.3], [35.2, -26.4, 2.6], [29.6, -19.6, 2.8], [29.6, 35.6, 3.4], [9.4, 35.8, 2.4], [5.6, 30.2, 2.6], [-3, 30.2, 2.6], [-6.8, 36, 2.4], [-26.9, 36.6]], true),
  tabs: [box(-17.6, -36.8, 14.8, 2.4, 1.2), box(2.8, -36.8, 14.8, 2.4, 1.2)],
  loops: [box(-20.6, 34.4, 10.4, 4, 1), box(-4.8, 33, 9.4, 5.4, 1.2), box(10.2, 34.2, 10.4, 4, 1), box(27, -16.9, 5, 3, 0.9)],
  engraved: 23.4,
}

export const STEEL: Record<PadSocketName, Steel> = { AM5, LGA1200, LGA1700, LGA1851: LGA1700 }

/** Everything that lies under the plastic of the socket. */
export function SteelBase({ name }: { name: PadSocketName }) {
  const ink = useInk()
  const { base, plate } = STEEL[name]
  return (
    <g>
      <GroundShadow d={base + plate} up={1.5} />
      <path d={base} fill={ink.steel.dark} fillRule="evenodd" />
      <path d={base} fill="url(#brush)" fillRule="evenodd" />
      <path d={base} fill="none" stroke={ink.steel.base} strokeOpacity=".55" strokeWidth=".35" />
    </g>
  )
}

/** The shadow that the plate throws into its window. */
export function PlateShadow({ name }: { name: PadSocketName }) {
  const ink = useInk()
  const { window } = STEEL[name]
  return (
    <g fill="none" stroke="#000" strokeLinejoin="round">
      <path d={window} strokeOpacity={mm(ink.shadow * 0.6)} strokeWidth="1.5" transform="translate(.45 .55)" />
      <path d={window} strokeOpacity={mm(ink.shadow * 0.5)} strokeWidth="3.4" transform="translate(.8 1)" />
    </g>
  )
}

/** The plate itself, then the tabs, the wire and the screws. */
export function SteelTop({ name }: { name: PadSocketName }) {
  const ink = useInk()
  const { plate, window, tabs, loops, lever, screws, screw, engraved, sleeve } = STEEL[name]
  const both = plate + window
  return (
    <g>
      <path d={both} fill="#000" fillOpacity={mm(ink.shadow * 0.7)} fillRule="evenodd" transform="translate(.5 .7)" />
      <path d={both} fill={ink.steel.base} fillRule="evenodd" />
      <path d={both} fill="url(#lit)" fillRule="evenodd" />
      <path d={both} fill="url(#brush)" fillOpacity=".8" fillRule="evenodd" />
      <path d={plate} fill="none" stroke={ink.steel.dark} strokeWidth=".35" />
      {/* The edge of the window is bent down a little and catches the light. */}
      <path d={window} fill="none" stroke={ink.steel.light} strokeOpacity=".85" strokeWidth="1.1" />
      <path d={window} fill="none" stroke={ink.steel.dark} strokeWidth=".45" />
      <path d={strokes(name, 0, engraved, 2.2, { anchor: 'middle' })} fill="none" stroke={ink.print} strokeOpacity=".62" strokeWidth=".32" />
      {/* Pin 1. The same corner is marked on the processor. */}
      <path d={polygon([[-18, engraved - 0.7], [-18, engraved + 1.9], [-15.4, engraved + 1.9]])} fill={ink.gold.dark} />
      {tabs.map((d) => <Bent key={d} d={d} />)}
      {screws.map((at) => <Torx key={at.join()} at={at} r={screw} />)}
      <Lever d={lever} />
      {sleeve && <path d={sleeve} fill="#fff" fillOpacity={ink.mode === 'night' ? 0.16 : 0.42} stroke={ink.steel.light} strokeOpacity=".5" strokeWidth=".25" />}
      {loops.map((d) => <Bent key={d} d={d} />)}
    </g>
  )
}

/** Small tabs of the same steel, bent upwards, so they are lit more. */
function Bent({ d }: { d: string }) {
  const ink = useInk()
  return (
    <g>
      <path d={d} fill="#000" fillOpacity={ink.shadow} transform="translate(.35 .5)" />
      <path d={d} fill={ink.steel.base} />
      <path d={d} fill="url(#steel-down)" fillOpacity=".8" stroke={ink.steel.dark} strokeWidth=".3" />
    </g>
  )
}

/** A screw with a star shaped hole, on a washer. */
function Torx({ at: [x, y], r }: { at: Point; r: number }) {
  const ink = useInk()
  const star = Array.from({ length: 12 }, (_, i): Corner => {
    const reach = r * (i % 2 ? 0.34 : 0.52)
    const angle = (i * Math.PI) / 6 + 0.3
    return [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach, r * 0.13]
  })
  return (
    <g>
      <path d={circle(x + r * 0.14, y + r * 0.2, r * 1.06)} fill="#000" fillOpacity={ink.shadow} />
      <path d={circle(x, y, r)} fill="url(#steel-slant)" stroke={ink.steel.dark} strokeWidth=".3" />
      <path d={circle(x, y, r * 0.76)} fill="url(#steel-down)" stroke={ink.steel.light} strokeOpacity=".7" strokeWidth=".25" />
      <path d={soft(star)} fill={ink.steel.dark} stroke="#000" strokeOpacity=".45" strokeWidth=".25" />
    </g>
  )
}

/** A bent steel wire, 2 mm thick. */
export function Lever({ d }: { d: string }) {
  const ink = useInk()
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#000" strokeOpacity={ink.shadow} strokeWidth="2.4" transform="translate(.8 1)" />
      <path d={d} stroke={ink.steel.dark} strokeWidth="2.1" />
      <path d={d} stroke={ink.steel.base} strokeWidth="1.5" />
      <path d={d} stroke={ink.steel.light} strokeWidth=".5" transform="translate(-.3 -.35)" />
    </g>
  )
}
