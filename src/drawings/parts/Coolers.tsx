import { GroundShadow, useInk } from '../kit/ink'
import { letters } from '../kit/lettering'
import { Raised } from '../kit/Package'
import { box, circle, range, strokesAcross, strokesDown } from '../kit/path'
import { CaseFan, FanEdge, smooth } from './Fan'

/** Copper pipe: dark edge, body, two highlights. */
export function Pipe({ d, width = 6 }: { d: string; width?: number }) {
  const { copper } = useInk()
  return (
    <g fill="none" strokeLinecap="butt" strokeLinejoin="round">
      <path d={d} stroke={copper.dark} strokeWidth={width} />
      <path d={d} stroke={copper.base} strokeWidth={width * 0.74} />
      <path d={d} stroke={copper.light} strokeWidth={width * 0.24} transform={`translate(${-width * 0.16} ${-width * 0.12})`} />
    </g>
  )
}

/** The tower from the side of the fan: 125 wide, 155 high. Four copper pipes carry the heat from the base up into the fins. */
export function Tower() {
  const ink = useInk()
  const c = 62.5
  const sides = [-1, 1]
  const pipes = sides.flatMap((side) => [[13, 47], [5, 31]].map(([from, to]) => smooth([[c + side * from!, 148], [c + side * (from! + 5), 141], [c + side * (to! - 4), 132], [c + side * to!, 124], [c + side * to!, 112]])))
  return (
    <>
      <GroundShadow d={box(0, 0, 125, 122, 2) + box(38, 120, 49, 35, 2)} up={2} />
      <Pipe d={pipes.join('')} />
      {/* Base with the bar that is screwed to the board. */}
      <Raised x={c - 40} y={143.4} w={80} h={4} up={2} radius={1.6} of={ink.steel} fill="url(#steel-down)" />
      {[c - 36, c + 36].map((x) => (
        <g key={x}>
          <path d={box(x - 3.4, 131, 6.8, 12, 1)} fill="url(#steel-across)" />
          <path d={strokesAcross(range(6, 1.8, 132.6), x - 3.4, 6.8)} stroke={ink.steel.dark} strokeWidth=".7" />
          <path d={box(x - 1.9, 147, 3.8, 14, 0.5)} fill="url(#steel-across)" />
          <path d={range(14, 0.9, 148).map((y) => `M${x - 1.9} ${y}l3.8 .5`).join('')} stroke={ink.steel.dark} strokeWidth=".3" />
        </g>
      ))}
      <Raised x={c - 22} y={145} w={44} h={6} up={2} radius={0.8} of={ink.sink} fill="url(#sink-down)" />
      <Raised x={c - 20} y={150.6} w={40} h={4.4} up={1} radius={0.4} of={ink.copper} fill="url(#copper-down)" />
      {/* The stack of fins behind the fan. */}
      <path d={box(0, 3, 125, 118, 1)} fill={ink.mode === 'night' ? '#0b0d0c' : '#4c5450'} />
      <path d={strokesAcross(range(56, 2.1, 4), 0, 125)} stroke={ink.sink.light} strokeWidth=".9" />
      <path d={strokesAcross(range(56, 2.1, 3.7), 0, 125)} stroke="#fff" strokeOpacity=".25" strokeWidth=".25" />
      <Raised x={0} y={0} w={125} h={4} up={1} radius={1} of={ink.sink} fill="url(#sink-down)" />
      <path d={[-47, -31, 31, 47].map((x) => box(c + x - 3, -1.6, 6, 2, 0.8)).join('')} fill="url(#copper-down)" />
      <g transform="translate(2.5 2.6)"><CaseFan size={120} blades={9} /></g>
      {/* Two wires hold the fan. */}
      <path d={sides.map((side) => `M${c + side * 63.4} 20L${c + side * 58} 24V98L${c + side * 63.4} 102`).join('')} fill="none" stroke={ink.steel.base} strokeWidth="1.4" />
      <path d={sides.map((side) => `M${c + side * 63.4 - 0.3} 19.7L${c + side * 58 - 0.3} 23.7V97.7`).join('')} fill="none" stroke={ink.steel.light} strokeWidth=".4" />
    </>
  )
}

/** How far the four pipes stand from the rear of the tower: up in the fins, and down in the foot. Seen from above they stand in zigzag. */
export const PIPES = { up: [8, 19, 30, 41], down: [13, 21, 29, 37] } as const

/** The same tower from the side: here one sees its height, which must fit into the case. */
export function TowerSide() {
  const ink = useInk()
  const night = ink.mode === 'night'
  const { steel, copper, sink } = ink
  const fins = range(53, 2.2, 5.4)
  return (
    <>
      <GroundShadow d={box(0, 0, 76, 122, 2) + box(3, 122, 44, 33, 2)} up={2} />
      <Pipe d={PIPES.up.map((x, i) => smooth([[x, 114], [x, 126], [(x + PIPES.down[i]!) / 2, 134], [PIPES.down[i]!, 141], [PIPES.down[i]!, 149]])).join('')} />
      <Raised x={3} y={145} w={44} h={6} up={2} radius={0.8} of={sink} fill="url(#sink-down)" />
      <Raised x={5} y={150.6} w={40} h={4.4} up={1} radius={0.4} of={copper} fill="url(#copper-down)" />
      {/* Between the fins one looks into the dark, and there the pipes go up. */}
      <path d={box(0, 3, 50, 118)} fill={night ? '#070908' : '#4c5450'} />
      <path d={strokesDown(PIPES.up, 3, 118)} stroke={copper.base} strokeWidth="6" />
      <path d={strokesDown(PIPES.up.map((x) => x - 1.2), 3, 118)} stroke={copper.light} strokeWidth="1.5" />
      <path d={box(0, 3, 50, 118)} fill="#000" fillOpacity={night ? 0.5 : 0.36} />
      <path d={strokesAcross(fins, 0, 50)} stroke={night ? sink.light : sink.base} strokeWidth="1" />
      <path d={strokesAcross(fins.map((y) => y - 0.4), 0, 50)} stroke={night ? '#8d9691' : '#ffffff'} strokeWidth=".32" />
      {/* Folded corners keep the fins apart. */}
      <path d={[3, 43].map((x) => fins.map((y) => box(x, y - 1.7, 4, 1.8, 0.2)).join('')).join('')} fill={night ? sink.base : sink.dark} />
      <path d={strokesDown([3.3, 43.3], 4, 116)} stroke={night ? '#7b847f' : '#ffffff'} strokeWidth=".4" strokeDasharray="1.5 .7" />
      <Raised x={0} y={0} w={50} h={3.6} up={1} radius={0.8} of={sink} fill="url(#sink-down)" />
      <path d={PIPES.up.map((x) => box(x - 3, -1.6, 6, 2, 0.8)).join('')} fill="url(#copper-down)" />
      <g transform="translate(50.6 1)"><FanEdge size={120} /></g>
      {/* The wire clip: hooked into the fan, snapped behind the corner of the fins. */}
      {[{ line: steel.dark, wide: 1.7, move: 0.5 }, { line: steel.base, wide: 1.3, move: 0 }, { line: steel.light, wide: 0.4, move: -0.3 }].map(({ line, wide, move }) => (
        <path key={wide} d="M75.4 8.5H70L47 27V95L70 113.5h5.4" transform={`translate(${move} ${move})`} fill="none" stroke={line} strokeWidth={wide} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {/* A bar across the foot, screwed down with a spring at each end. This is the near end. */}
      <Raised x={19} y={143.4} w={12} h={4} up={1} radius={1.4} of={steel} fill="url(#steel-down)" />
      <path d={box(23.1, 147, 3.8, 14, 0.5)} fill="url(#steel-across)" />
      <path d={range(14, 0.9, 148).map((y) => `M23.1 ${y}l3.8 .5`).join('')} stroke={steel.dark} strokeWidth=".3" />
      <path d={box(23, 132, 4, 12)} fill={steel.dark} />
      <path d={range(6, 1.9, 133.4).map((y) => `M21.4 ${y + 0.9}l7.2 -.9`).join('')} stroke={steel.base} strokeWidth="1.2" strokeLinecap="round" />
      <path d={range(6, 1.9, 133.1).map((y) => `M21.6 ${y + 0.8}l4.4 -.55`).join('')} stroke={steel.light} strokeWidth=".4" strokeLinecap="round" />
      <path d={box(20.8, 128.6, 8.4, 4, [1, 1, 0.3, 0.3])} fill="url(#steel-across)" />
    </>
  )
}

/** Water cooling: radiator with two fans, two hoses, and the pump that sits on the processor. */
export function Water() {
  const ink = useInk()
  const hose = [smooth([[262, 60], [292, 66], [300, 104], [262, 150], [214, 172], [172, 178]]), smooth([[262, 84], [280, 90], [278, 112], [246, 140], [206, 158], [172, 160]])]
  return (
    <>
      <GroundShadow d={box(0, 0, 277, 122, 3)} up={2} />
      <g fill="none">
        <GroundShadow d={hose.join('')} line={12} up={2} />
        <path d={hose.join('')} stroke={ink.plastic.dark} strokeWidth="12" />
        <path d={hose.join('')} stroke={ink.plastic.base} strokeWidth="10.4" strokeDasharray="1.2 .5" />
        <path d={hose.join('')} stroke={ink.plastic.light} strokeOpacity=".55" strokeWidth="2.6" strokeDasharray="1.2 .5" transform="translate(-1 -2.4)" />
      </g>
      <Raised x={0} y={0} w={277} h={122} up={4} radius={3} of={ink.sink} fill="url(#sink-slant)">
        <path d={box(14, 3, 249, 116, 1)} fill={ink.mode === 'night' ? '#0a0c0b' : '#3c4440'} />
      </Raised>
      <g transform="translate(18 1)"><CaseFan size={120} /></g>
      <g transform="translate(139 1)"><CaseFan size={120} /></g>
      <Raised x={256} y={52} w={15} h={14} up={2} radius={3} of={ink.plastic} />
      <Raised x={256} y={77} w={15} h={14} up={2} radius={3} of={ink.plastic} />
      <g transform="translate(140 166)">
        <GroundShadow d={circle(0, 0, 34)} up={2} />
        <Raised x={24} y={-11} w={14} h={11} up={2} radius={3} of={ink.plastic} />
        <Raised x={24} y={6} w={14} h={11} up={2} radius={3} of={ink.plastic} />
        <circle r="34" fill="url(#plastic-slant)" />
        <circle r="33.4" fill="none" stroke={ink.plastic.light} strokeWidth=".6" />
        <circle r="28" fill="url(#sink-slant)" />
        <circle r="28" fill="url(#brush)" />
        <path d={letters('COOL', 0, 4.4, 13, 'wide', { anchor: 'middle', track: 0.02 })} fill={ink.sink.print} />
      </g>
    </>
  )
}

/** The radiator from its narrow side, 27 mm thick and 277 mm long, as it stands behind the front of a case. */
export function RadiatorEdge() {
  const ink = useInk()
  const { sink } = ink
  return (
    <>
      <path d={box(1, 1, 28, 278, 2)} fill="#000" fillOpacity={ink.shadow * 0.8} />
      <path d={box(0, 0, 27, 277, 2)} fill="url(#sink-across)" />
      {/* A water tank at each end, and the frame that holds the fins between them. */}
      <path d={strokesAcross([15, 262], 0, 27)} stroke="#000" strokeOpacity=".55" strokeWidth=".7" />
      <path d={strokesAcross([15.6, 262.6], 0, 27)} stroke={sink.light} strokeOpacity=".7" strokeWidth=".4" />
      <path d={box(4, 19, 19, 239, 1)} fill="#000" fillOpacity=".28" />
      <path d={[0, 1, 2, 3, 5, 6, 7, 8].map((i) => circle(13.5, 26 + i * 28.1, 1.5)).join('')} fill="#000" fillOpacity=".75" />
      <path d={letters('COOL', 9.2, 138.5, 13, 'wide', { turn: 90, anchor: 'middle', track: 0.05 })} fill={sink.print} />
      <path d={strokesDown([0.4], 2, 273)} stroke={sink.light} strokeWidth=".6" />
      <path d={strokesDown([26.7], 2, 273)} stroke="#000" strokeOpacity=".4" strokeWidth=".6" />
    </>
  )
}
