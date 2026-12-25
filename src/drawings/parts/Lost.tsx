import { Clusters } from '../kit/Clusters'
import { Hole, Silk } from '../kit/Hardware'
import { GroundShadow, useInk } from '../kit/ink'
import { strokes } from '../kit/lettering'
import { Ic } from '../kit/Package'
import { polyline, range, scatter, type Point } from '../kit/path'
import { nerve } from '../kit/routes'
import { Vias } from '../kit/Smd'

/** Where the board broke, from the upper to the lower edge. */
const CRACK: readonly Point[] = [[103, 0], [101, 4.6], [103.4, 8.2], [99.4, 13], [101.2, 18.4], [97.2, 22.6], [99.8, 27.8], [95.8, 33], [97.6, 38.6], [93.6, 43.4], [95.4, 48.8], [92, 54]]
const edge = CRACK.map(([x, y]) => `L${x} ${y}`).join('')
const WAY: readonly Point[] = [[34, 27], [52, 27], [60, 35], [96, 35]]
const REST: readonly Point[] = [[96, 35], [112, 35], [120, 27], [131, 27]]

/** For the page that does not exist: a board that broke right through the trace to it. */
export function Lost() {
  const ink = useInk()
  const left = `M2 0H103${edge}H2a2 2 0 0 1 -2 -2V2a2 2 0 0 1 2 -2Z`
  const right = `M103 0H146a2 2 0 0 1 2 2V52a2 2 0 0 1 -2 2H92${[...CRACK].reverse().map(([x, y]) => `L${x} ${y}`).join('')}Z`
  const wires = (points: readonly Point[]) => (
    <g fill="none" strokeLinejoin="round">
      <path d={nerve(points)} stroke={ink.gap} strokeWidth="1.3" />
      <path d={nerve(points)} stroke={ink.gold.base} strokeWidth=".8" />
      <path d={nerve(points)} stroke={ink.gold.light} strokeWidth=".24" transform="translate(-.16 -.18)" />
    </g>
  )
  const board = (outline: string) => (
    <>
      <GroundShadow d={outline} />
      {/* Glass fibres stand out of the broken edge. */}
      <path d={polyline(CRACK)} fill="none" stroke={ink.laminate} strokeWidth="2.6" strokeDasharray=".22 .3" />
      <path d={outline} fill="url(#mask)" />
      <path d={polyline(CRACK)} fill="none" stroke={ink.laminate} strokeWidth="1" strokeLinejoin="round" />
      <path d={outline} fill="none" stroke={ink.laminate} strokeWidth=".35" />
    </>
  )
  return (
    <>
      <g>
        {board(left)}
        <Vias at={scatter({ x: 4, y: 3, w: 86, h: 48 }, 4.4, 500, 8, [{ x: 9, y: 12, w: 28, h: 30 }, { x: 36, y: 24, w: 62, h: 14 }, { x: 40, y: 6, w: 50, h: 12 }, { x: 40, y: 40, w: 50, h: 12 }, { x: 0, y: 0, w: 12, h: 12 }])} size={0.6} />
        {wires(WAY)}
        <Ic x={12} y={16} w={22} h={22} pitch={0.8} reach={1.5} lines={['404', '']} textSize={5.4} up={1.6} />
        <Silk d={strokes('NOT FOUND', 23, 33.4, 1.7, { anchor: 'middle' })} width={0.22} strength={0.5} />
        <Hole at={[6.4, 6.4]} />
        <Clusters area={{ x: 43, y: 8, w: 44, h: 11 }} seed={12} cell={[7.2, 5.4]} />
        <Silk d={strokes('LAST SEEN HERE', 46, 46.6, 2.2)} width={0.32} />
      </g>
      <g transform="translate(9.4 3) rotate(5 120 27)">
        {board(right)}
        {wires(REST)}
        {range(3).map((i) => <Hole key={i} at={[133.4, 18.4 + i * 8.6]} r={1.7} ring={3.2} />)}
        <Silk d={strokes('YOUR PAGE', 118, 47, 2.2, { anchor: 'middle' })} width={0.32} />
        <Vias at={scatter({ x: 106, y: 3, w: 38, h: 40 }, 4.4, 300, 5, [{ x: 104, y: 22, w: 40, h: 16 }, { x: 126, y: 12, w: 16, h: 30 }])} size={0.6} />
      </g>
    </>
  )
}
