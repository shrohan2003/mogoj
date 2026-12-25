import { PowerSocket } from '../kit/Hardware'
import { useInk } from '../kit/ink'
import { letters, strokes } from '../kit/lettering'
import { Raised } from '../kit/Package'
import { box, circle, dots, grid, mm, polygon, range, strokesAcross, strokesDown, type Point } from '../kit/path'
import { Block, down, Fins } from './board/Sinks'
import { PIPES } from './Coolers'
import { FanEdge, smooth } from './Fan'
import { socketsOf } from './Graphics'

/** Parts as the board sees them: from above. */

/** A memory module standing in its slot. x is the middle line, y the upper end of the slot. */
export function StickTop({ jacket = true, line }: { jacket?: boolean; line: string }) {
  const ink = useInk()
  const from = (142 - 133.35) / 2
  return (
    <g>
      <path d={box(-2.6, from + 2, jacket ? 12.4 : 8, 133.35, 1.4)} fill="#000" fillOpacity={ink.shadow * 0.75} />
      <path d={box(-3, from + 1, jacket ? 9 : 6, 133.35, 1)} fill="#000" fillOpacity={ink.shadow} />
      {jacket ? <Jacket y={from} line={line} /> : <BareEdge y={from} />}
      {/* The levers have snapped shut over the ends. */}
      {[from - 2, from + 133.35 - 4].map((y, i) => (
        <g key={y}>
          <path d={box(-2.4, y, 4.8, 6, 0.6)} fill={ink.plastic.base} />
          <path d={box(-2.4, i ? y + 3.4 : y, 4.8, 2.6, 0.6)} fill={ink.plastic.light} />
          <path d={strokesAcross(i ? [y + 4.2, y + 5] : [y + 1, y + 1.8], -1.7, 3.4)} stroke={ink.plastic.dark} strokeWidth=".3" />
        </g>
      ))}
    </g>
  )
}

function BareEdge({ y }: { y: number }) {
  const ink = useInk()
  return (
    <g>
      <path d={range(8).map((i) => box(-1.9, y + (i < 4 ? 9.4 : 12.6) + i * 14.6, 1.3, 9.6, 0.1)).join('')} fill={ink.chip.base} />
      <path d={range(8).map((i) => `M-1.8 ${mm(y + (i < 4 ? 9.4 : 12.6) + i * 14.6)}v9.6`).join('')} stroke={ink.chip.light} strokeWidth=".25" />
      <path d={box(-0.7, y, 1.4, 133.35, 0.2)} fill={ink.mode === 'night' ? '#2f3a34' : '#3fa36a'} />
      <path d={`M-.5 ${mm(y + 0.2)}v133`} stroke={ink.laminate} strokeWidth=".3" />
    </g>
  )
}

/** Two folded sheets of aluminium with a comb of fins between them. */
function Jacket({ y, line }: { y: number; line: string }) {
  const ink = useInk()
  const h = 133.35
  const wide = polygon([[-3.8, y + 1.4], [-2.6, y], [2.6, y], [3.8, y + 1.4], [3.8, y + h - 1.4], [2.6, y + h], [-2.6, y + h], [-3.8, y + h - 1.4]])
  return (
    <g>
      <path d={wide} fill="url(#alu-across)" />
      <path d={wide} fill="url(#brush-down)" />
      <path d={`M-3.6 ${mm(y + 1.6)}V${mm(y + h - 1.6)}`} stroke="#fff" strokeOpacity={ink.mode === 'night' ? 0.6 : 1} strokeWidth=".35" />
      <path d={`M3.6 ${mm(y + 1.6)}V${mm(y + h - 1.6)}`} stroke={ink.aluminium.dark} strokeWidth=".5" />
      {/* Open comb at both ends, a flat bridge in the middle. */}
      <path d={strokesAcross([...range(11, 2.7, y + 8.4), ...range(11, 2.7, y + h - 35.4)], -2.5, 5)} stroke={ink.mode === 'night' ? '#121514' : '#4a524e'} strokeWidth="1.15" />
      <path d={strokesAcross([...range(11, 2.7, y + 9.1), ...range(11, 2.7, y + h - 34.7)], -2.5, 5)} stroke="#fff" strokeOpacity=".5" strokeWidth=".18" />
      <path d={`M0 ${mm(y + 7)}v30.6M0 ${mm(y + h - 37.4)}v30.6`} stroke={ink.mode === 'night' ? '#5a625d' : '#aab2ad'} strokeWidth=".7" />
      <path d={letters(line, -1.5, y + h / 2, 4.3, 'bold', { turn: 90, anchor: 'middle', track: 0.04 })} fill={ink.mode === 'night' ? '#141816' : '#232926'} />
    </g>
  )
}

/** The 24-pin plug. Its cables bend down over the edge of the board, so from above they end there. */
export function PowerPlug() {
  const ink = useInk()
  const rows = range(12, 4.2, 2.7)
  const night = ink.mode === 'night'
  const cables = (length: number) => rows.map((y, i) => smooth([[8.4, y], [12, y], [length - 2, y + 0.4 + (i % 2) * 0.5], [length + (i % 3) * 0.5, y + 0.7 + (i % 2) * 0.6]])).join('')
  return (
    <g>
      <g fill="none">
        <g strokeLinecap="round">
          <path d={cables(17.6)} stroke="#000" strokeOpacity={ink.shadow} strokeWidth="3.6" transform="translate(.8 1.8)" />
          <path d={cables(17.6)} stroke={night ? '#0c0e0d' : '#1d2220'} strokeWidth="3.7" />
          <path d={cables(17.6)} stroke={night ? '#2c3330' : '#4a534e'} strokeWidth="2.9" strokeDasharray=".01 .95" />
        </g>
        <path d={cables(16.4)} stroke={night ? '#59625d' : '#8d9791'} strokeOpacity=".6" strokeWidth=".8" strokeDasharray=".55 .4" transform="translate(-.1 -.7)" />
      </g>
      <linearGradient id="over-edge" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopOpacity="0" /><stop offset="1" stopOpacity={night ? 0.75 : 0.5} /></linearGradient>
      <path d={rows.map((y) => `M12.4 ${mm(y - 1.7)}h5.4a1.7 1.7 0 0 1 0 3.8h-5.4Z`).join('')} fill="url(#over-edge)" />
      {/* A comb keeps the cables in order. */}
      <Raised x={11.8} y={0.6} w={2.4} h={50.4} up={1.4} radius={0.5} of={ink.plastic} />
      <Raised x={-0.4} y={-0.4} w={10.4} h={52.4} up={5} radius={0.6} of={ink.plastic} fill="url(#plastic-across)">
        <path d={grid(2, 12, 4.2, 4.2, 0.9, 0.9).map(([x, y]) => box(x, y, 3.6, 3.6, 0.3)).join('')} fill={ink.plastic.light} fillOpacity=".5" />
        <path d={dots(grid(2, 12, 4.2, 4.2, 2.7, 2.7))} stroke="#000" strokeOpacity=".7" strokeWidth="2" strokeLinecap="round" />
      </Raised>
      <Raised x={9.4} y={21.6} w={3.6} h={8.4} up={2} radius={0.4} of={ink.plastic} />
    </g>
  )
}

/** The plug of a SATA cable, bent downwards: the cable leaves behind the board. x = 0, y = 0 is the corner of its socket. */
export function SataAngle() {
  const ink = useInk()
  return (
    <Raised x={9.2} y={0.4} w={13.4} h={13.8} up={4} radius={1.3} of={ink.plastic} fill="url(#plastic-across)">
      {/* Grip, and the steel spring that holds the plug. */}
      <path d={strokesDown(range(4, 1.05, 18.3), 1.7, 11.2)} stroke="#000" strokeOpacity=".6" strokeWidth=".45" />
      <path d={strokesDown(range(4, 1.05, 18.75), 1.7, 11.2)} stroke={ink.plastic.light} strokeWidth=".18" />
      <Raised x={10.4} y={3.2} w={6.6} h={8.2} up={0.8} radius={0.5} of={ink.steel} fill="url(#steel-down)">
        <path d="M11.6 5h3.6a.9 .9 0 0 1 .9 .9v2.8a.9 .9 0 0 1 -.9 .9H11.6" fill="none" stroke={ink.steel.dark} strokeWidth=".32" />
        <path d="M12.6 7.3h1.9" stroke={ink.steel.dark} strokeWidth=".9" strokeLinecap="round" />
      </Raised>
    </Raised>
  )
}

/** A graphics card from above: metal bracket, back plate and the edge of the cooler. x = 0 is the rear edge of the board, y = 0 the middle of the slot. */
export function CardTop({ length, thick, fans }: { length: number; thick: number; fans: number }) {
  const ink = useInk()
  const shroud = polygon([[3, 1.6], [length - 6, 1.6], [length, 7], [length, thick - 6], [length - 7, thick], [6, thick], [3, thick - 3]])
  const sockets = socketsOf(length, fans)
  // The opening for the fins stays clear of the sockets.
  const open = sockets.length ? 15 : 7
  const pipes = [-3.5, 3.5].map((step) => (open + thick - 6.4) / 2 + step)
  const finned = range(Math.floor((length * 0.42) / 2.2), 2.2, length * 0.5)
  return (
    <g>
      <path d={polygon([[2, -3], [length, -3], [length + 5, 6], [length + 5, thick + 4], [6, thick + 7], [2, thick + 2]])} fill="#000" fillOpacity={ink.shadow * 0.7} />
      {/* Back plate and circuit board. */}
      <path d={box(2, -3.4, length - 4, 2.2, 0.4)} fill="url(#sink-down)" />
      <path d={`M2 ${-0.4}h${length - 5}`} stroke={ink.mode === 'night' ? '#28332d' : '#2f8f5a'} strokeWidth="1.7" />
      <path d={shroud} fill="url(#sink-down)" />
      <path d={shroud} fill="url(#brush)" />
      <path d={`M4 1.9H${length - 6}L${length - 0.4} 7.2`} fill="none" stroke="#fff" strokeOpacity={ink.mode === 'night' ? 0.36 : 0.95} strokeWidth=".55" />
      <path d={`M${length - 0.3} 8V${thick - 6}L${length - 7.2} ${thick - 0.3}H6`} fill="none" stroke="#000" strokeOpacity=".55" strokeWidth=".55" />
      {/* Through the long opening one sees the fins of the cooler. */}
      <path d={box(length * 0.48, open, length * 0.45, thick - 6.4 - open, 1.4)} fill="#050606" />
      <path d={strokesDown(finned, open + 0.4, thick - 7.2 - open)} stroke={ink.aluminium.base} strokeWidth=".8" />
      <path d={strokesDown(finned.map((x) => x - 0.24), open + 0.4, thick - 7.2 - open)} stroke={ink.aluminium.light} strokeWidth=".24" />
      <path d={strokesAcross(pipes, length * 0.48, length * 0.45)} stroke={ink.copper.base} strokeWidth="2.6" strokeOpacity=".9" />
      <path d={strokesAcross(pipes.map((y) => y - 0.7), length * 0.48, length * 0.45)} stroke={ink.copper.light} strokeWidth=".6" strokeOpacity=".9" />
      {/* The sockets for power stand on the circuit board, with the clip towards the fans. */}
      {sockets.length > 0 && <path d={box(sockets[0]! - 1.4, 1, length - 23.6 - sockets[0]!, 13, 0.6)} fill="#050606" />}
      {sockets.map((x) => <PowerSocket key={x} x={x} y={0.8} of="card" clip="below" />)}
      <path d={letters('SEE', 14, thick * 0.5 + 5.6, 15, 'wide', { track: 0.03 })} fill={ink.sink.print} />
      <path d={letters('MOGOJ GRAPHICS', 15, thick * 0.5 + 11.4, 3.6, 'bold', { track: 0.02 })} fill={ink.sink.accent} />
      {/* The bracket is screwed to the case. */}
      <path d={box(-2.6, -8, 4.4, thick + 14, 0.5)} fill="url(#steel-across)" />
      <path d={strokesDown([-1.2], -6, thick + 10)} stroke={ink.steel.dark} strokeWidth=".3" />
    </g>
  )
}

/** A small card in the short slot: network over radio. */
export function RadioTop() {
  const ink = useInk()
  return (
    <g>
      <path d={box(1, 0, 74, 9.4, 1)} fill="#000" fillOpacity={ink.shadow * 0.7} />
      <path d={box(1.4, -0.9, 70, 1.8, 0.3)} fill={ink.mode === 'night' ? '#28332d' : '#2f8f5a'} />
      <path d="M1.6 -.7h69.6" stroke={ink.laminate} strokeWidth=".3" />
      <Block corners={[[14, 1.2], [62, 1.2], [62, 8.6], [14, 8.6]]} up={2}>
        <Fins gaps={down(range(17, 2.7, 17), 1.8, 8)} />
      </Block>
      <path d={box(-2.6, -8, 4.2, 24, 0.5)} fill="url(#steel-across)" />
      {/* Two aerials outside the case. */}
      {[-3.6, 9.4].map((y) => (
        <g key={y}>
          <path d={box(-8.4, y - 2.6, 6, 5.2, 0.6)} fill="url(#gold-down)" />
          <path d={strokesDown([-7.2, -6, -4.8, -3.6], y - 2.4, 4.8)} stroke={ink.gold.dark} strokeWidth=".3" />
        </g>
      ))}
    </g>
  )
}

/** A tower cooler from above: the top sheet with the pipe ends, and the fan that blows through it to the rear. Middle of the processor = 0, 0. */
export function TowerTop() {
  const ink = useInk()
  const [w, h] = [52, 120]
  const pipes = PIPES.up.flatMap((back, i) => [-1, 1].map((side): Point => [back - 43, side * (i % 2 ? 31 : 47)]))
  return (
    <g>
      <path d={box(-39, -h / 2 + 4, 84, h + 5, 4)} fill="#000" fillOpacity={ink.shadow * 0.55} />
      <path d={box(-41, -h / 2 + 2, 80, h + 2, 3)} fill="#000" fillOpacity={ink.shadow * 0.8} />
      {/* The fan, seen from its side. */}
      <g transform="translate(9 -60)"><FanEdge size={120} /></g>
      <Block corners={[[-w / 2 - 17, -h / 2 + 2], [-w / 2 - 15, -h / 2], [w / 2 - 19, -h / 2], [w / 2 - 17, -h / 2 + 2], [w / 2 - 17, h / 2 - 2], [w / 2 - 19, h / 2], [-w / 2 - 15, h / 2], [-w / 2 - 17, h / 2 - 2]]} up={3} brush="down">
        <path d={pipes.map(([x, y]) => circle(x, y, 3.9)).join('')} fill="#000" fillOpacity=".4" />
        {pipes.map(([x, y]) => (
          <g key={`${x} ${y}`}>
            <circle cx={x} cy={y} r="3.1" fill="url(#copper-slant)" />
            <circle cx={x} cy={y} r="1.5" fill="none" stroke={ink.copper.dark} strokeWidth=".4" />
          </g>
        ))}
        <path d={box(-25.5, -24.5, 17, 49, 1.5)} fill="url(#sink-slant)" />
        <path d={letters('COOL', -21.4, 0, 12.4, 'wide', { turn: 90, anchor: 'middle', track: 0.03 })} fill={ink.sink.print} />
      </Block>
    </g>
  )
}

/** Two hoses with ribs. The later one lies on top. */
function Hoses({ paths }: { paths: readonly string[] }) {
  const ink = useInk()
  return (
    <g fill="none">
      {paths.map((d) => (
        <g key={d}>
          <path d={d} stroke="#000" strokeOpacity={ink.shadow} strokeWidth="12" transform="translate(3 4)" />
          <path d={d} stroke={ink.mode === 'night' ? '#0b0d0c' : '#1c211f'} strokeWidth="12" />
          <path d={d} stroke={ink.plastic.base} strokeWidth="10.4" strokeDasharray="1.1 .5" />
          <path d={d} stroke={ink.plastic.light} strokeOpacity=".5" strokeWidth="2.6" strokeDasharray="1.1 .5" transform="translate(-1.6 -1.8)" />
        </g>
      ))}
    </g>
  )
}

function Pump() {
  const ink = useInk()
  return (
    <>
      <Raised x={20} y={-16} w={13} h={10.6} up={4} radius={2} of={ink.plastic} />
      <Raised x={20} y={2.6} w={13} h={10.6} up={4} radius={2} of={ink.plastic} />
      <path d={circle(2.4, 3.2, 35)} fill="#000" fillOpacity={ink.shadow} />
      <circle r="34" fill="url(#plastic-slant)" />
      <circle r="33.4" fill="none" stroke={ink.plastic.light} strokeWidth=".5" />
      <circle r="28" fill="url(#sink-slant)" />
      <circle r="28" fill="url(#brush)" />
      <circle r="28" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth=".4" />
      <path d={letters('COOL', 0, 4.4, 13, 'wide', { anchor: 'middle', track: 0.02 })} fill={ink.sink.print} />
      <path d={strokes('PUMP', 0, 10, 2.4, { anchor: 'middle' })} fill="none" stroke={ink.sink.print} strokeWidth=".4" />
    </>
  )
}

/** The pump of the water cooler on a board that lies on the bench. The hoses go up and out of the picture. */
export const PumpTop = () => <><Hoses paths={['M26 -10C48 -12 40 -48 34 -96', 'M26 8C62 8 56 -44 50 -96']} /><Pump /></>

/** The same pump in a case. `x` and `y` lead from its middle to the plugs of the radiator, which sit one behind the other. */
export function PumpInCase({ x, y }: { x: number; y: number }) {
  const ink = useInk()
  const end = x - 12
  return (
    <>
      <Hoses paths={[`M26 8C${end * 0.62} 14 ${end - 74} ${y + 26} ${end} ${y}`, `M26 -10C${end * 0.44} -12 ${end - 96} ${y - 4} ${end} ${y}`]} />
      <Raised x={end - 3} y={y - 5.6} w={16} h={11.2} up={3} radius={2} of={ink.plastic} />
      <Pump />
    </>
  )
}

