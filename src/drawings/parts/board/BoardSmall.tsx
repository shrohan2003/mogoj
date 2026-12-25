import { LAYOUTS, SLOT_START } from '../../../data/layouts'
import { Clusters } from '../../kit/Clusters'
import { CardSlot, Cans, CoinCellUpright, Coil, FanHeader, Hole, Led, M2Slot, PinHeader, PowerSocket, SataPair, Screw, Silk } from '../../kit/Hardware'
import { useInk } from '../../kit/ink'
import { sign, strokes } from '../../kit/lettering'
import { Ic } from '../../kit/Package'
import { box, meander, polylines, range, scatter, type Area, type Point } from '../../kit/path'
import { acrossRoute, downRoute, fan, kneeRoute, nerve, pairs } from '../../kit/routes'
import { Small, Traces, Vias } from '../../kit/Smd'
import { RearPortsSmall } from './Ports'
import { TopSink } from './Sinks'

/** Mini-ITX: 170 x 170 mm. One card slot, two memory slots, no place wasted. */
export function BoardSmall() {
  const ink = useInk()
  const layout = LAYOUTS.itx
  const { w, h, plate } = layout
  const [cx, cy] = layout.socket
  const outline = box(0, 0, w, h, 1.4)
  const memory = [
    ...fan(20, (i) => [cx + 24, cy - 19 + i * 2], (i) => [131.6, cy - 25 + i * 2.6], (a, b) => acrossRoute(a, b, 0.12)),
    ...fan(9, (i) => [cx + 20 - i * 1.4, cy - 24], (i) => [131.6, cy - 27.6 - i * 2.4], (a, b) => kneeRoute(a, b, 16)),
    ...fan(12, (i) => [cx + 20 - i * 1.4, cy + 24], (i) => [131.6, cy + 27 + i * 2.4], (a, b) => kneeRoute(a, b, 16)),
  ].map((line): Point[] => {
    const [from, to] = line.slice(-2) as [Point, Point]
    return to[0] - from[0] > 6 ? [...line.slice(0, -1), ...meander([from[0] + 0.6, from[1]], [to[0] - 0.8, to[1]], Math.max(2, Math.floor((to[0] - from[0]) / 3.2)), 1.3, 0.94), to] : line
  })
  const graphics = pairs(fan(16, (i) => [cx - 22 + i * 2, cy + 24], (i) => [31 + i * 5.3, 153], (a, b) => downRoute(a, b, 0.16)))
  const lines = [...fan(8, (i) => [plate.x + 4 + i * 1.8, plate.y + 2], (i) => [6 + i * 1.6, 119], (a, b) => downRoute(a, b, 0.4)), ...fan(8, (i) => [plate.x + plate.w - 2, 134 + i * 1.3], (i) => [154, 120 + i * 1.6], (a, b) => acrossRoute(a, b, 0.7))]
  const free: Area[] = [{ x: 54, y: 30, w: 80, h: 64 }, { x: 134, y: 0, w: 36, h: 156 }, plate, { x: -4, y: 10, w: 26, h: 110 }, { x: 42, y: 0, w: 62, h: 20 }, { x: 20, y: 160, w: 40, h: 10 }, { x: 122, y: 158, w: 40, h: 10 }]
  return (
    <>
      <path d={outline} fill="url(#mask)" />
      <clipPath id="board"><path d={outline} /></clipPath>
      <g clipPath="url(#board)">
        <path d="M26 18H54V38L48 44V92H26Z" fill={ink.maskLit} stroke={ink.gap} strokeWidth=".4" />
        <path d={`M${cx - 24} ${cy - 24}h48v48h-48Z`} fill={ink.gap} />
        <path d="M134 3H154V150H134Z" fill={ink.maskLit} fillOpacity=".55" stroke={ink.gap} strokeWidth=".4" />
        <path d="M154 52H169V111H154Z" fill={ink.maskLit} stroke={ink.gap} strokeWidth=".4" />
        <Traces d={polylines(memory)} width={0.42} gap={0.24} bright />
        <Traces d={polylines(graphics)} width={0.3} gap={0.14} bright />
        <Traces d={polylines(lines)} width={0.36} gap={0.26} bright />
        <Vias at={memory.map((line): Point => line.at(-1)!)} size={0.72} clear />
        <Vias at={memory.map((line): Point => line[0]!)} size={0.62} />
        <NerveLines />
        <Vias at={scatter({ x: 3, y: 3, w: w - 6, h: h - 6 }, 4, 1500, 8, free, 1)} size={0.64} />
        <path d={outline} fill="none" stroke={ink.laminate} strokeWidth=".6" />
        <path d={`M1.4 .3H${w - 1.4}M.3 1.4V${h - 1.4}`} stroke="#fff" strokeOpacity=".22" strokeWidth=".25" />
      </g>
      <path d={(['remember', 'see', 'keep', 'talk', 'feed', 'hold'] as const).flatMap((id) => LAYOUTS.itx.signs[id]!.map(sign)).join('')} fill={ink.silk} />
      <Silk d={strokes('A', 138, 159, 1.7) + strokes('B', 147.6, 159, 1.7) + strokes('MINI-ITX 170 X 170 MM', 60, 163.4, 1.25) + strokes('DRAWN TO SCALE', 60, 166, 1.25)} />
      <Small at={[...range(8).map((i): Point => [cx - 9 + i * 2.4, cy - 32]), ...range(7).map((i): Point => [cx - 8 + i * 2.4, cy + 32])]} size="0805" down />
      <Small at={range(32).map((i): Point => [31 + i * 2.62, 150.6]).filter(([x]) => x > 40)} size="0402" down />
      <Clusters area={{ x: 40, y: 98, w: 9, h: 14 }} seed={5} cell={[7, 5.4]} />
      <Clusters area={{ x: 126, y: 92, w: 8, h: 18 }} seed={19} cell={[7, 5.4]} />
      {layout.holes.map((at) => <Hole key={at.join()} at={at} />)}
      <RearPortsSmall />
      <PowerSocket x={106} y={2.6} of="cpu" clip="above" />
      {range(7).map((i) => <Coil key={i} x={28} y={21 + i * 9.4} size={7.2} height={8} mark="R15" />)}
      <TopSink x={49} y={2} w={54} h={15} size={10.4} />
      <FanHeader x={127} y={2.4} label="" />
      <PowerSocket x={157.4} y={54.4} of="board" clip="right" />
      {/* No room to lie down: here the battery stands on its edge. */}
      <CoinCellUpright at={[26, 7.6]} />
      <Silk d={box(66.4, 101.2, 8.6, 7.4)} width={0.14} strength={0.5} />
      <Ic x={68} y={102.2} w={5.3} h={5.3} legs="sides" pitch={1.27} count={4} reach={1.2} lines={['BIOS']} textSize={1.3} up={1.3} />
      <Silk d={strokes('THE REAL ROM', 70.6, 109.8, 1.25, { anchor: 'middle' })} />
      <SataPair x={LAYOUTS.itx.sata![0]} y={LAYOUTS.itx.sata![1]} label="SATA_1/2" />
      <PinHeader x={98} y={163} columns={5} rows={1} />
      {['CPU', 'RAM', 'GPU', 'BOOT'].map((label, i) => <Led key={label} at={[158, 137 + i * 3.4]} label={label} />)}
      <M2Slot at={layout.m2[0]!} label="M2_1" />
      <CardSlot x={SLOT_START.itx} {...layout.slots[0]!} steel />
      <Cans at={[[118, 109], [118, 102.4]]} r={2.7} side={0} mark="" />
      <Screw at={layout.holes[3]!} r={3.3} />
    </>
  )
}

function NerveLines() {
  const ink = useInk()
  const { nerves, trunk } = LAYOUTS.itx
  const d = [...Object.values(nerves), trunk.down].map((line) => nerve(line)).join('')
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={d} stroke={ink.gap} strokeWidth="1.3" />
      <path d={d} stroke={ink.nerve} strokeWidth=".66" />
    </g>
  )
}
