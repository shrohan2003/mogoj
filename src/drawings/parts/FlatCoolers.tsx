import { GroundShadow, useInk } from '../kit/ink'
import { letters } from '../kit/lettering'
import { box, circle, mm, polygon, range, strokesAcross, strokesDown, type Point } from '../kit/path'
import { mix, Rotor } from './Fan'

/**
 * Two low coolers, round and 95 mm wide. Only their feet decide where they fit:
 * push pins 78 mm apart for LGA1700 and LGA1851, spring screws 54 x 90 mm apart for AM4 and AM5.
 */

const HALF = 47.5
const PINS: Point[] = [[-39, -39], [39, -39], [39, 39], [-39, 39]]
const SCREWS: Point[] = [[-27, -45], [27, -45], [27, 45], [-27, 45]]

const polar = (r: number, angle: number): Point => [r * Math.cos(angle), r * Math.sin(angle)]
/** How bright a round wall is, seen from the side. The light comes from the upper left. -90 degrees is the left edge. */
const lightAt = (angle: number) => Math.max(0, Math.cos(angle + 0.55))

/** The fins from above, as they show through the gaps of the fan. */
function FinCircle({ count, lean }: { count: number; lean: number }) {
  const ink = useInk()
  const d = range(count, (Math.PI * 2) / count).map((a) => `M${polar(20, a).map(mm).join(' ')}L${polar(44.6, a + lean).map(mm).join(' ')}`).join('')
  return (
    <>
      <circle r="46" fill={ink.mode === 'night' ? '#0a0c0b' : '#1b201d'} />
      <path d={d} stroke={ink.aluminium.dark} strokeWidth="1.3" />
      <path d={d} stroke={ink.aluminium.light} strokeWidth=".6" transform="translate(-.2 -.25)" />
    </>
  )
}

/** For LGA boards: a thin open ring with four arms, and a push pin at the end of each. */
export function FlatCoolerPins() {
  const ink = useInk()
  return (
    <g>
      <GroundShadow d={circle(0, 0, HALF) + PINS.map(([x, y]) => circle(x, y, 5)).join('')} up={2.4} />
      {PINS.map(([x, y]) => {
        const [sx, sy] = [Math.sign(x), Math.sign(y)]
        return (
          <g key={`${x} ${y}`}>
            <path d={`M${x * 0.74} ${y * 0.74}L${x} ${y}`} stroke="#000" strokeOpacity={ink.shadow} strokeWidth="10" strokeLinecap="round" transform="translate(1.4 1.8)" />
            <path d={`M${x * 0.74} ${y * 0.74}L${x} ${y}`} stroke={ink.plastic.base} strokeWidth="9.4" strokeLinecap="round" />
            <path d={polygon([[sx * 32 + 2.4, sy * 32 - sx * sy * 2.4], [x + 2.4, y - sx * sy * 2.4], [x - 2.4, y + sx * sy * 2.4], [sx * 32 - 2.4, sy * 32 + sx * sy * 2.4]])} fill={ink.plastic.dark} fillOpacity=".6" />
            <circle cx={x} cy={y} r="4.9" fill="url(#plastic-slant)" stroke={ink.plastic.light} strokeWidth=".4" />
            <circle cx={x} cy={y} r="3.5" fill="none" stroke="#000" strokeOpacity=".5" strokeWidth=".4" />
            {/* The slot shows the way to turn: along the arm it is locked. */}
            <g transform={`rotate(${sx * sy * 45} ${x} ${y})`}>
              <path d={box(x - 3.2, y - 0.65, 6.4, 1.3, 0.3)} fill="#000" />
              <path d={`M${x - 3} ${y + 0.85}h6`} stroke={ink.plastic.light} strokeWidth=".25" />
            </g>
          </g>
        )
      })}
      <FinCircle count={72} lean={0.16} />
      <circle r="46" fill="none" stroke="url(#plastic-slant)" strokeWidth="3" />
      <circle r="47.3" fill="none" stroke={ink.plastic.light} strokeOpacity=".8" strokeWidth=".4" />
      <circle r="44.5" fill="none" stroke="#000" strokeOpacity=".6" strokeWidth=".5" />
      <Rotor r={42.5} hub={17} blades={7} />
    </g>
  )
}

/** A black screw with a grip and a cross slot, as one sees it from above. */
function KnobTop({ at: [x, y], turn }: { at: Point; turn: number }) {
  const ink = useInk()
  return (
    <g>
      <circle cx={x + 0.9} cy={y + 1.2} r="6.2" fill="#000" fillOpacity={ink.shadow} />
      <circle cx={x} cy={y} r="6.6" fill="url(#alu-slant)" stroke={ink.aluminium.dark} strokeWidth=".3" />
      <circle cx={x} cy={y} r="5.2" fill={ink.plastic.base} />
      <circle cx={x} cy={y} r="5" fill="none" stroke={ink.plastic.light} strokeWidth=".6" strokeDasharray=".5 .55" />
      <circle cx={x} cy={y} r="4.4" fill="url(#plastic-slant)" />
      <g transform={`rotate(${turn} ${x} ${y})`}>
        <path d={box(x - 2.6, y - 0.6, 5.2, 1.2, 0.2) + box(x - 0.6, y - 2.6, 1.2, 5.2, 0.2)} fill="#000" />
        <path d={`M${x - 2.4} ${y + 0.8}h1.7M${x + 0.8} ${y + 0.8}h1.7`} stroke={ink.plastic.light} strokeWidth=".25" />
      </g>
    </g>
  )
}

/** For AM4 and AM5: a closed ring with a name tab, held by four screws with springs. */
export function FlatCoolerScrews() {
  const ink = useInk()
  const tab = polygon([[-17, -42], [-14, -52], [14, -52], [17, -42]])
  return (
    <g>
      <GroundShadow d={circle(0, 0, HALF) + SCREWS.map(([x, y]) => circle(x, y, 6)).join('') + tab} up={2.4} />
      {/* Aluminium arms reach from the fins to the screws. */}
      {SCREWS.map(([x, y]) => <path key={`${x} ${y}`} d={`M${x * 0.8} ${y * 0.8}L${x} ${y}`} stroke={ink.aluminium.base} strokeWidth="11" strokeLinecap="round" />)}
      {SCREWS.map((at, i) => <KnobTop key={at.join()} at={at} turn={[18, 52, 74, 33][i]!} />)}
      {/* Two small ears hold the ring on the fins. */}
      {[-1, 1].map((side) => (
        <g key={side}>
          <path d={box(side * 47.2 - 3.6, -4.4, 7.2, 8.8, 2)} fill="url(#plastic-slant)" stroke={ink.plastic.light} strokeOpacity=".6" strokeWidth=".3" />
          <circle cx={side * 48.6} cy="0" r="1.7" fill="url(#steel-slant)" />
          <path d={`M${side * 48.6 - 1} .3h2M${side * 48.6 - 0.1} -.8v2`} stroke="#000" strokeWidth=".45" />
        </g>
      ))}
      <path d={tab} fill="url(#plastic-down)" stroke={ink.plastic.light} strokeOpacity=".7" strokeWidth=".4" strokeLinejoin="round" />
      <path d={letters('COOL', 0, -47.5, 4.4, 'wide', { anchor: 'middle', track: 0.04 })} fill={ink.mode === 'night' ? ink.silk : '#fff'} />
      <circle r={HALF} fill={ink.plastic.base} />
      <FinCircle count={60} lean={0} />
      {/* The tall wall of the ring: its inside is dark on the lit side and bright across from it. */}
      <circle r="45.4" fill="none" stroke="url(#plastic-slant)" strokeWidth="4.2" />
      <circle r="47.2" fill="none" stroke={ink.plastic.light} strokeOpacity=".9" strokeWidth=".5" />
      <circle r="43.6" fill="none" stroke="#000" strokeOpacity=".7" strokeWidth=".9" />
      <path d={`M${polar(42.9, 0.1).map(mm).join(' ')}A42.9 42.9 0 0 1 ${polar(42.9, 1.5).map(mm).join(' ')}`} fill="none" stroke={ink.plastic.light} strokeOpacity=".8" strokeWidth=".5" />
      <Rotor r={41.8} hub={17.5} blades={7} />
    </g>
  )
}

/** A round stack of fins from the side. They crowd together towards the edges, like the staves of a barrel. */
function FinWall({ r, y, h, count, lean = 0 }: { r: number; y: number; h: number; count: number; lean?: number }) {
  const ink = useInk()
  const { light, base, dark } = ink.aluminium
  const x = (angle: number, deep = 0) => HALF + (r - deep) * Math.sin(Math.max(-Math.PI / 2, Math.min(Math.PI / 2, angle)))
  const fins = range(count, Math.PI / (count - 1), -Math.PI / 2)
  const fin = (a: number, thick: number) => polygon([[x(a - thick), y], [x(a + thick), y], [x(a + thick + lean), y + h], [x(a - thick + lean), y + h]])
  // Beside the middle one also sees the flat side of a fin, up to where the next one hides it.
  const side = (a: number) => polygon([[x(a), y], [x(a, 9), y], [x(a + lean, 9), y + h], [x(a + lean), y + h]])
  // Six steps of light are enough, and six paths keep the file small.
  const steps = range(6)
  const step = (a: number) => Math.min(5, Math.floor(lightAt(a) * 6))
  return (
    <g>
      <path d={polygon([[x(-1.57), y], [x(1.57), y], [x(1.57), y + h], [x(-1.57 + lean), y + h]])} fill={ink.mode === 'night' ? '#0a0c0b' : '#4a524e'} />
      <path d={fins.filter((a) => a < 0).map(side).join('')} fill={mix(dark, '#000000', ink.mode === 'night' ? 0.35 : 0.2)} />
      <path d={fins.filter((a) => a > 0).map(side).join('')} fill={mix(dark, base, 0.25)} />
      {steps.map((i) => {
        const here = fins.filter((a) => step(a) === i)
        const face = i < 3 ? mix(dark, base, i / 3) : mix(base, light, (i - 2) / 3)
        return here.length > 0 && <path key={i} d={here.map((a) => fin(a, 0.017)).join('')} fill={face} />
      })}
      <path d={fins.filter((a) => step(a) > 2).map((a) => `M${mm(x(a - 0.013))} ${y}L${mm(x(a - 0.013 + lean))} ${mm(y + h)}`).join('')} stroke="#fff" strokeOpacity=".55" strokeWidth=".2" />
      {/* The ring above throws its shadow on them. */}
      <linearGradient id="under" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopOpacity={ink.mode === 'night' ? 0.8 : 0.6} /><stop offset="1" stopOpacity="0" /></linearGradient>
      <path d={box(HALF - r, y, r * 2, 8)} fill="url(#under)" />
    </g>
  )
}

/** Light on a black cylinder: a soft bright band left of the middle, a thin gleam at the far edge. */
function Barrel({ id }: { id: string }) {
  const { light, base, dark } = useInk().plastic
  return (
    <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor={dark} />
      <stop offset=".1" stopColor={base} />
      <stop offset=".27" stopColor={mix(light, '#ffffff', 0.12)} />
      <stop offset=".5" stopColor={base} />
      <stop offset=".88" stopColor={dark} />
      <stop offset="1" stopColor={mix(base, light, 0.5)} />
    </linearGradient>
  )
}

/** A push pin from the side: head to press, tube that stands on the board, split end that opens below it. */
function PushPin({ x, head, board }: { x: number; head: number; board: number }) {
  const ink = useInk()
  const clip = ink.mode === 'night' ? '#cdd3cf' : '#ffffff'
  return (
    <g>
      {[-1, 1].map((side) => (
        <path key={side} d={polygon([[x + side * 0.5, board - 1], [x + side * 2.3, board - 1], [x + side * 2.3, board + 1.8], [x + side * 2.9, board + 2.5], [x + side * 1.5, board + 6.2], [x + side * 0.5, board + 6.2]])} fill={clip} stroke={ink.aluminium.dark} strokeWidth=".25" />
      ))}
      <path d={box(x - 0.6, board - 1, 1.2, 6.4, 0.4)} fill={ink.plastic.base} />
      <path d={box(x - 3, head + 5, 6, board - head - 6, 0.4)} fill="url(#barrel)" />
      <path d={strokesDown([x - 1.1], head + 9, board - head - 14)} stroke={ink.plastic.light} strokeOpacity=".5" strokeWidth=".5" />
      <path d={box(x - 4.4, board - 2.6, 8.8, 2.6, 0.7)} fill="url(#barrel)" />
      <path d={box(x - 4.9, head, 9.8, 7, [1.8, 1.8, 0.6, 0.6])} fill="url(#barrel)" />
      <path d={strokesAcross([head + 5.6], x - 4.9, 9.8)} stroke="#000" strokeOpacity=".6" strokeWidth=".4" />
      <path d={box(x - 0.8, head, 1.6, 1.5)} fill="#000" />
    </g>
  )
}

/** The cooler for LGA boards from the side: 47 mm from the lid of the processor to the top. */
export function FlatSidePins() {
  const ink = useInk()
  // Four of the seven blades are on this side.
  const blades = range(4, (Math.PI * 2) / 7, -1.3)
  return (
    <>
      <defs><Barrel id="barrel" /></defs>
      <GroundShadow d={box(0, 0, 95, 20, 1.6) + box(4, 20, 87, 23) + box(31, 42, 33, 5) + [8.5, 86.5].map((x) => box(x - 4.4, 19, 8.8, 35, 1)).join('')} up={2} />
      {/* The copper core in the middle of the fins touches the processor. */}
      <path d={box(31, 40, 33, 7, [0, 0, 0.6, 0.6])} fill="url(#copper-across)" />
      <path d={`M32 46.6h31`} stroke={ink.copper.dark} strokeWidth=".5" />
      <FinWall r={43.5} y={19} h={24} count={58} lean={0.13} />
      {/* The fan turns in an open frame: one sees the blades and the hub between two rings. */}
      <path d={box(1, 3, 93, 14)} fill={ink.mode === 'night' ? '#070908' : '#262c29'} />
      <path d={box(31, 3, 33, 14)} fill="url(#barrel)" />
      {blades.map((a) => {
        const [middle, wide] = [HALF + 40 * Math.sin(a), 13.5 * Math.cos(a) + 2]
        const face = mix(ink.plastic.dark, ink.plastic.light, 0.25 + lightAt(a) * 0.75)
        return (
          <g key={a}>
            <path d={`M${mm(middle - wide + 4)} 3.6Q${mm(middle - wide - 1)} 9 ${mm(middle - wide - 3)} 16.4L${mm(middle + wide - 5)} 16.4Q${mm(middle + wide - 2)} 9 ${mm(middle + wide + 3)} 3.6Z`} fill={face} />
            <path d={`M${mm(middle - wide + 4)} 3.6Q${mm(middle - wide - 1)} 9 ${mm(middle - wide - 3)} 16.4`} fill="none" stroke={mix(face, '#ffffff', 0.28)} strokeWidth=".5" />
          </g>
        )
      })}
      {[14.5, 80.5].map((x) => <path key={x} d={box(x - 2.6, 2, 5.2, 16)} fill="url(#barrel)" />)}
      <path d={box(0, 0, 95, 4, [1.6, 1.6, 0.4, 0.4])} fill="url(#barrel)" />
      <path d={box(0.6, 16, 93.8, 4, [0.4, 0.4, 1.2, 1.2])} fill="url(#barrel)" />
      <path d="M1.6 .4h92" stroke={ink.plastic.light} strokeWidth=".4" />
      <path d="M1.4 16.3h92" stroke={ink.plastic.light} strokeOpacity=".7" strokeWidth=".3" />
      <path d={letters('COOL', HALF, 19, 2.6, 'wide', { anchor: 'middle', track: 0.05 })} fill={ink.mode === 'night' ? ink.silk : '#fff'} />
      {/* Arms from the ring to the pins, which stand in front of the fins. */}
      {[-1, 1].map((side) => (
        <path key={side} d={polygon([[HALF + side * 30, 17], [HALF + side * 38, 17], [HALF + side * 43.4, 22], [HALF + side * 43.4, 28], [HALF + side * 35, 28], [HALF + side * 30, 21]])} fill={ink.plastic.base} stroke={ink.plastic.light} strokeOpacity=".5" strokeWidth=".3" strokeLinejoin="round" />
      ))}
      {[8.5, 86.5].map((x) => <PushPin key={x} x={x} head={19} board={54} />)}
    </>
  )
}

/** A screw with a spring. The spring pulls exactly as hard as the processor likes it. */
function SpringScrew({ x, head, arm, board }: { x: number; head: number; arm: number; board: number }) {
  const ink = useInk()
  const coils = range(5, (arm - head - 9.6) / 5, head + 9.4)
  return (
    <g>
      <path d={box(x - 6.6, arm, 13.2, 4, 1)} fill="url(#alu-across)" />
      <path d={strokesAcross([arm + 0.2], x - 6, 12)} stroke={ink.aluminium.light} strokeWidth=".4" />
      {/* Thread, down through the board into the plate behind it. */}
      <path d={box(x - 1.8, arm + 4, 3.6, board + 5 - arm - 4, 0.5)} fill="url(#steel-across)" />
      <path d={range(Math.floor((board - arm - 0.6) / 0.8), 0.8, arm + 5).map((y) => `M${x - 1.8} ${mm(y)}l3.6 .5`).join('')} stroke={ink.steel.dark} strokeWidth=".3" />
      <path d={box(x - 2.1, head + 8, 4.2, arm - head - 8)} fill="url(#steel-across)" />
      <path d={coils.map((y) => `M${x - 4} ${mm(y + 1.2)}l8 -1.2`).join('')} stroke={ink.plastic.dark} strokeWidth="1.5" strokeLinecap="round" />
      <path d={coils.map((y) => `M${x - 3.8} ${mm(y + 0.8)}l5 -.75`).join('')} stroke={mix(ink.plastic.light, '#ffffff', 0.3)} strokeWidth=".45" strokeLinecap="round" />
      <path d={box(x - 5.2, head, 10.4, 8.4, [1.4, 1.4, 0.5, 0.5])} fill="url(#barrel)" />
      <path d={strokesDown(range(13, 0.24, -1.44).map((a) => x + 5.2 * Math.sin(a)), head + 1.4, 6.2)} stroke="#000" strokeOpacity=".65" strokeWidth=".35" />
      <path d={strokesAcross([head + 0.3], x - 3.9, 7.8)} stroke={ink.plastic.light} strokeWidth=".4" />
    </g>
  )
}

/** The cooler for AM4 and AM5 from the side: 54 mm from the lid of the processor to the top. */
export function FlatSideScrews() {
  const ink = useInk()
  return (
    <>
      <defs><Barrel id="barrel" /></defs>
      <GroundShadow d={box(0, 0, 95, 25, 1.6) + box(3, 24, 89, 26) + [20.5, 74.5].map((x) => box(x - 6.6, 44, 13.2, 6, 1) + box(x - 1.8, 49, 3.6, 18, 0.5)).join('')} up={2} />
      <path d={box(28, 48, 39, 6, [0, 0, 0.8, 0.8])} fill="url(#alu-across)" />
      {/* The paste is already on it. */}
      <path d={box(31, 53.6, 33, 0.8, 0.3)} fill={ink.ferrite.light} />
      <FinWall r={45} y={24} h={26} count={50} />
      {/* Ears of the ring, each screwed into a thicker fin. */}
      {[-1, 1].map((side) => {
        const x = HALF + side * 47
        return (
          <g key={side}>
            <path d={box(x - 2.4, 24, 4.8, 22, 0.6)} fill="url(#alu-across)" />
            <path d={box(x - 3.4, 19, 6.8, 6, 1)} fill="url(#barrel)" />
            <path d={box(x - 1.8, 17.6, 3.6, 1.6, 0.6)} fill="url(#steel-across)" />
          </g>
        )
      })}
      <path d={polygon([[31, 1], [33.5, 0], [61.5, 0], [64, 1]])} fill={ink.plastic.light} />
      <path d={box(0, 0.6, 95, 24.4, [2, 2, 1, 1])} fill="url(#barrel)" />
      <path d="M2 1h91" stroke={mix(ink.plastic.light, '#ffffff', 0.25)} strokeWidth=".5" />
      <path d="M.4 3.4h94.2M.4 22h94.2" stroke="#000" strokeOpacity=".5" strokeWidth=".4" />
      <path d="M.4 3.8h94.2" stroke={ink.plastic.light} strokeOpacity=".7" strokeWidth=".3" />
      <path d={letters('COOL', HALF, 16.6, 9, 'wide', { anchor: 'middle', track: 0.05 })} fill={ink.mode === 'night' ? ink.silk : '#fff'} />
      {[20.5, 74.5].map((x) => <SpringScrew key={x} x={x} head={27} arm={46} board={62} />)}
    </>
  )
}
