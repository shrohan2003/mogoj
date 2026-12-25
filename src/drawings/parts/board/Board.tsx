import { LAYOUTS, type Form, type Layout } from '../../../data/layouts'
import { Clusters } from '../../kit/Clusters'
import { CardSlot, CoinCell, Cans, Coil, Crystal, FanHeader, Hole, Led, M2Slot, PinHeader, PowerSocket, SataPair, Screw, Silk } from '../../kit/Hardware'
import { useInk } from '../../kit/ink'
import { bangla, letters, sign, strokes } from '../../kit/lettering'
import { Ic } from '../../kit/Package'
import { box, dice, grid, meander, polylines, range, scatter, type Area, type Point } from '../../kit/path'
import { acrossRoute, downRoute, fan, kneeRoute, nerve, pairs } from '../../kit/routes'
import { ResistorArrays, Small, Traces, Vias } from '../../kit/Smd'
import { RearPorts } from './Ports'
import { RearSink, TopSink } from './Sinks'

const RADIUS = 1.4

/** Everything on a mainboard that does not depend on the socket or the kind of memory. */
export function Board({ form }: { form: Exclude<Form, 'itx'> }) {
  const ink = useInk()
  const layout = LAYOUTS[form]
  const outline = box(0, 0, layout.w, layout.h, RADIUS)
  const big = form === 'atx'
  return (
    <>
      <path d={outline} fill="url(#mask)" />
      <clipPath id="board"><path d={outline} /></clipPath>
      <g clipPath="url(#board)">
        <Copper layout={layout} big={big} />
        <Routing layout={layout} big={big} />
        <Nerves layout={layout} />
        <Stitching layout={layout} />
        <path d={outline} fill="none" stroke={ink.laminate} strokeWidth=".6" />
        <path d={`M${RADIUS} .3H${layout.w - RADIUS}M.3 ${RADIUS}V${layout.h - RADIUS}`} stroke="#fff" strokeOpacity=".22" strokeWidth=".25" />
      </g>
      <Words big={big} />
      <SmallParts layout={layout} big={big} />
      {layout.holes.map((at) => <Hole key={at.join()} at={at} />)}
      <Upper />
      {layout.slots.map((slot, i) => <CardSlot key={slot.y} {...slot} steel={i === 0} />)}
      {layout.m2.map((at, i) => <M2Slot key={at.join()} at={at} label={`M2_${i + 1}`} />)}
      {big ? <LowerAtx /> : <LowerMicro />}
      <Screw at={layout.holes.at(-1)!} r={3.3} />
    </>
  )
}

/** Copper areas: a little lighter than the gaps between them. */
function Copper({ layout, big }: { layout: Layout; big: boolean }) {
  const ink = useInk()
  const { h } = layout
  const [cx, cy] = layout.socket
  return (
    <g>
      {/* Core voltage: wide copper from the coils to the processor. */}
      <path d={`M57 22H140V38H100L92 46V132H57Z`} fill={ink.maskLit} stroke={ink.gap} strokeWidth=".5" />
      <path d={`M${cx - 24} ${cy - 24}h48v48h-48Z`} fill={ink.gap} />
      <path d="M170 3H231V32H229V86H230V158H170Z" fill={ink.maskLit} fillOpacity=".55" stroke={ink.gap} strokeWidth=".4" />
      <path d="M229 86H243V142H229Z" fill={ink.maskLit} stroke={ink.gap} strokeWidth=".4" />
      <path d={`M36 178H142V196H36Z`} fill={ink.gap} fillOpacity=".55" />
      <path d={`M156 180H228V${big ? 252 : 224}H156Z`} fill={ink.gap} fillOpacity=".6" />
      {/* Sound has its own copper island, so that no noise gets in. The gap lets light through the board. */}
      <path d={big ? 'M0 208H31V304.8' : 'M0 226H31V243.84'} fill="none" stroke={ink.laminate} strokeOpacity=".9" strokeWidth=".9" />
      <path d={`M0 ${big ? 209 : 227}H30V${h}H0Z`} fill={ink.maskLit} fillOpacity=".6" />
    </g>
  )
}

/** The lines. Real boards have thousands, these are the ones that lead somewhere. */
function Routing({ layout, big }: { layout: Layout; big: boolean }) {
  const [cx, cy] = layout.socket
  const slot = 162.4
  const fold = (line: Point[], i: number): Point[] => {
    // Every line to the memory must be equally long: the short ones get folds.
    const [from, to] = line.slice(-2) as [Point, Point]
    const room = Math.abs(to[0] - from[0])
    return room > 7 ? [...line.slice(0, -1), ...meander([from[0] + 1, from[1]], [to[0] - 1, to[1]], Math.max(2, Math.floor(room / 3.4) - (i % 2)), i % 4 < 2 ? 1.5 : -1.5, 0.94), to] : line
  }
  const memory = [
    ...fan(22, (i) => [cx + 24, cy - 21 + i * 2], (i) => [slot, cy - 30 + i * 2.86], (a, b) => acrossRoute(a, b, 0.12)).map(fold),
    ...fan(16, (i) => [cx + 22 - i * 1.3, cy - 24], (i) => [slot, cy - 33.2 - i * 2.62], (a, b) => kneeRoute(a, b, 22)).map(fold),
    ...fan(9, (i) => [cx + 22 - i * 1.3, cy + 24], (i) => [slot, cy + 33.4 + i * 2.7], (a, b) => kneeRoute(a, b, 18)).map(fold),
  ]
  const graphics = pairs(fan(16, (i) => [cx - 23 + i * 2.1, cy + 24], (i) => [43 + i * 5.3, 183], (a, b) => downRoute(a, b, 0.16)))
  const storage = pairs(fan(4, (i) => [cx + 13 + i * 2, cy + 24], (i) => [136, 150 + i * 4.6], (a, b) => kneeRoute(a, b, 8)))
  const { plate } = layout
  const bottom = plate.y + plate.h
  const drives = big ? pairs(fan(6, (i) => [plate.x + plate.w - 2, 192 + i * 6], (i) => [230, 188.6 + Math.floor(i / 2) * 17 + (i % 2) * 5.6], (a, b) => acrossRoute(a, b, 0.3))) : pairs(fan(4, (i) => [plate.x + plate.w - 2, 186 + i * 5], (i) => [230, 181 + Math.floor(i / 2) * 17 + (i % 2) * 5.6], (a, b) => acrossRoute(a, b, 0.3)))
  const cards = big
    ? pairs([
        ...fan(4, (i) => [plate.x + 4, 238 + i * 2.2], (i) => [122 - i * 5.3, 264.6], (a, b) => acrossRoute(a, b, 0.05).slice(0, 3).concat([b])),
        ...fan(4, (i) => [plate.x + 6 + i * 2.4, bottom - 1], (i) => [98 - i * 5.3, 263], (a, b) => kneeRoute(a, b, 8)),
      ])
    : []
  const edge = layout.h - 9
  const headers = fan(big ? 26 : 14, (i) => [plate.x + 5 + i * 2.1, bottom - 1], (i) => [big ? 78 + i * 5.2 : 96 + i * 7, edge], (a, b) => (Math.abs(b[0] - a[0]) <= Math.abs(b[1] - a[1]) ? downRoute(a, b, 0.2) : kneeRoute(a, b, 40)))
  const ports = [
    ...fan(7, (i) => [18, 54 + i * 1.1], (i) => [34, 112 + i * 1.1], (a, b) => acrossRoute(a, b, 0.2)),
    ...fan(8, (i) => [3 + i * 1.9, 152], (i) => [6 + i * 1.5, big ? 214 : 196], (a, b) => downRoute(a, b, 0.4)),
    ...fan(9, (i) => [21 + i * 1.2, 136 + i * 1.2], (i) => [20 + i * 1.2, big ? 262 : 200], (a, b) => downRoute(a, b, 0.5)),
  ]
  const regulators = range(9).flatMap((i): Point[][] => [[[68, 28.6 + i * 10], [74, 28.6 + i * 10], [78 + (i % 3) * 2, 32.6 + i * 10 + (i % 3) * 2], [92, 32.6 + i * 10 + (i % 3) * 2]]])
  return (
    <g>
      <Traces d={polylines(memory)} width={0.42} gap={0.24} bright />
      <Traces d={polylines([...graphics, ...storage])} width={0.3} gap={0.14} bright />
      <Traces d={polylines([...drives, ...cards])} width={0.3} gap={0.14} bright />
      <Traces d={polylines([...headers, ...ports, ...regulators])} width={0.36} gap={0.26} bright />
      <Vias at={[...memory, ...headers].map((line): Point => line[0]!)} size={0.62} />
      <Vias at={memory.map((line): Point => line.at(-1)!)} size={0.72} clear />
      <Vias at={graphics.map((line): Point => line.at(-1)!)} size={0.55} />
    </g>
  )
}

/** The gold lines from every department to the brain. */
function Nerves({ layout }: { layout: Layout }) {
  const ink = useInk()
  const all = [...Object.values(layout.nerves), layout.trunk.down, layout.trunk.right].filter((line) => line.length > 1)
  const d = all.map((line) => nerve(line)).join('')
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={all.map((line) => nerve(line)).join('')} stroke={ink.gap} strokeWidth="1.3" />
      <path d={d} stroke={ink.nerve} strokeWidth=".66" />
      <path d={d} stroke={ink.gold.light} strokeOpacity={ink.mode === 'night' ? 0.22 : 0.5} strokeWidth=".2" transform="translate(-.14 -.16)" />
    </g>
  )
}

/** Holes that tie the copper layers together. */
function Stitching({ layout }: { layout: Layout }) {
  const { plate, w, h } = layout
  const [cx, cy] = layout.socket
  const free: Area[] = [
    { x: 66, y: 274, w: 68, h: 20 }, { x: 160, y: 20, w: 12, h: 134 },
    { x: cx - 24, y: cy - 24, w: 80, h: 48 }, { x: 166, y: 0, w: 65, h: 160 }, { x: 92, y: 40, w: 76, h: 140 }, plate,
    { x: -4, y: 10, w: 26, h: 146 }, { x: 34, y: 14, w: 25, h: 122 }, { x: 60, y: 0, w: 92, h: 24 }, { x: 36, y: 194, w: 66, h: 16 }, { x: 182, y: 274, w: 46, h: 18 }, { x: 22, y: 58, w: 13, h: 46 },
  ]
  const loose = scatter({ x: 3, y: 3, w: w - 6, h: h - 6 }, 4.2, 3400, 21, free, 1)
  const power = [...grid(9, 28, 1.7, 3.4, 76, 28), ...grid(24, 2, 1.9, 2, 96, 34)].filter(([x, y]) => Math.hypot(x - 78, y - 49) > 5 && Math.hypot(x - 78, y - 127) > 5 && Math.hypot(x - 90, y - 43) > 5)
  const roll = dice(3)
  const memory = layout.dimms.flatMap(([x, y]) => range(52, 2.62, y + 6).filter(() => roll() > 0.25).map((v): Point => [x + 4.7, v]))
  return (
    <g>
      <Vias at={loose.filter((_, i) => i % 3 > 0)} size={0.62} />
      <Vias at={loose.filter((_, i) => i % 3 === 0)} size={0.7} clear />
      <Vias at={power} size={0.6} />
      <Vias at={memory} size={0.55} />
    </g>
  )
}

/** The big silkscreen names, where a maker would print his. */
function Words({ big }: { big: boolean }) {
  const ink = useInk()
  const slots = big ? [strokes('A1', 175.4, 162, 1.9), strokes('A2', 185, 162, 1.9), strokes('B1', 194.6, 162, 1.9), strokes('B2', 204.2, 162, 1.9)] : [strokes('A', 180, 162, 1.9), strokes('B', 195.2, 162, 1.9)]
  const advice = big ? ['TWO STICKS:', 'A2 AND B2 FIRST'] : ['TWO EQUAL STICKS', 'RUN AS A PAIR']
  return (
    <g>
      <path d={(['remember', 'see', 'talk', 'feed', 'hold', ...(big ? [] : ['keep' as const])] as const).flatMap((id) => LAYOUTS[big ? 'atx' : 'matx'].signs[id]!.map(sign)).join('')} fill={ink.silk} />
      {big && <path d={letters('MOGOJ ONE', 67, 226.4, 5.2, 'wide') + bangla('মগজ', 72, 291, 25)} fill={ink.silk} />}
      <Silk d={[...slots, ...advice.map((line, i) => strokes(line, 199.6, 164.9 + i * 2.3, 1.36))].join('')} width={0.24} />
      <Silk d={strokes('PCIE_1 X16', 104.6, 196.4, 1.3) + strokes(big ? 'ATX 243.8 X 304.8 MM  DRAWN TO SCALE' : 'MICRO-ATX 243.8 X 243.8 MM  DRAWN TO SCALE', big ? 67 : 78, big ? 229.4 : 205, 1.25) + strokes('CPU_PWR', 42, 14.6, 1.3) + strokes('ATX_PWR', 229.6, 114, 1.3, { turn: -90, anchor: 'middle' })} />
    </g>
  )
}
function Upper() {
  return (
    <g>
      <PowerSocket x={40} y={2.6} of="cpu" clip="above" />
      {range(10).map((i) => <Coil key={i} x={59} y={25 + i * 10.2} size={8.4} height={8.6} mark="R15" />)}
      <Cans at={range(10).map((i): Point => [72, 29.4 + i * 10.2]).filter(([, y]) => Math.abs(y - 49) > 6 && Math.abs(y - 127) > 6)} r={3.1} side={0} />
      {range(4).map((i) => <Coil key={i} x={75 + i * 10} y={24.6} size={8.4} height={7.6} mark="R22" />)}
      <Cans at={[[121, 28.4], [129, 28.4], [137, 28.4]]} r={3.1} side={90} />
      <TopSink x={66} y={2} w={86} h={20} size={13.4} />
      <RearSink />
      <RearPorts />
      <FanHeader x={151} y={26} label="CPU_FAN" />
      <FanHeader x={232.4} y={14.4} down label="FAN_1" />
      <Cans at={[[160.6, 71], [160.6, 105]]} r={3.1} side={0} />
      <PowerSocket x={231.4} y={88.4} of="board" clip="right" />
      {['CPU', 'RAM', 'GPU', 'BOOT'].map((label, i) => <Led key={label} at={[216.4, 134 + i * 3.6]} label={label} />)}
    </g>
  )
}

/** Chips and hundreds of tiny parts, set where they have something to do. */
function SmallParts({ layout, big }: { layout: Layout; big: boolean }) {
  const [cx, cy] = layout.socket
  const line = (count: number, step: number, x: number, y: number) => range(count).map((i): Point => [x + i * step, y])
  const column = (count: number, step: number, x: number, y: number) => range(count).map((i): Point => [x, y + i * step])
  return (
    <g>
      {/* Around the processor. */}
      <Small at={[...line(9, 2.4, cx - 9, cy - 33), ...line(6, 2.4, cx - 6, cy + 33.4)]} size="0805" down />
      <Small at={[...line(7, 2, cx - 6, cy - 37.6), ...line(8, 2, cx - 10, cy + 38)]} size="0603" down />
      <Small at={column(6, 2.6, cx - 37, cy + 12)} size="0603" />
      <Ic x={cx - 18} y={cy + 41} w={4} h={4} pitch={0.5} reach={0.3} />
      {/* One regulator chip steers the power phases. */}
      <Ic x={97.6} y={37} w={6.6} h={6.6} pitch={0.5} reach={0.35} lines={['MGJ', 'PWM8']} textSize={1.1} />
      <Small at={[...line(5, 1.5, 97.8, 46.4), ...column(4, 1.6, 95.4, 38)]} size="0402" down />
      {/* Coupling capacitors: one for every line that leaves for the graphics card. */}
      <Small at={line(32, 2.62, 43, 180.4)} size="0402" down />
      {/* Between ports and heat sink. */}
      <Clusters area={{ x: 22, y: 15, w: 14, h: 38 }} seed={5} cell={[6.4, 5.4]} keep={0.9} />
      <Clusters area={{ x: 23, y: 106, w: 13, h: 22 }} seed={6} cell={[6.2, 5.4]} keep={0.85} />
      {/* Below the rear heat sink. */}
      <FanHeader x={38} y={137.6} label="FAN_2" />
      <Ic x={24.6} y={139.6} w={7} h={7} pitch={0.5} reach={0.4} lines={['USB', 'HUB']} textSize={1.3} />
      <Small at={[...line(5, 1.5, 24.6, 149.4), ...column(5, 1.5, 34, 138)]} size="0402" down />
      <Clusters area={{ x: 38, y: 149, w: 15, h: 26 }} seed={9} cell={[7, 5.4]} keep={0.9} />
      <Clusters area={{ x: 16, y: 158, w: 15, h: 11 }} seed={12} cell={[7, 5.4]} keep={0.8} />
      {/* The network chip with its quartz. */}
      <Ic x={8} y={175} w={7} h={7} pitch={0.5} reach={0.4} lines={['NET', '2.5G']} textSize={1.3} />
      <Crystal x={20.6} y={172} down />
      <Small at={[...line(5, 1.5, 7.6, 184.6), ...column(4, 1.6, 17.6, 175.6)]} size="0402" down />
      {/* Memory voltage. */}
      <Ic x={214} y={122} w={4} h={5} pitch={0.65} reach={0.4} legs="sides" />
      <Coil x={221} y={121} size={6} height={6} mark="1R5" />
      <Small at={line(6, 1.7, 214, 130)} size="0402" down />
      {/* Between RAM and chipset. */}
      <Clusters area={{ x: 173, y: 171.6, w: 20, h: 11 }} seed={15} cell={[6.4, 5.4]} />
      <Clusters area={{ x: 203, y: 168.6, w: 17, h: 8 }} seed={31} cell={[5.6, 5.4]} names={false} />
      <Clusters area={{ x: 231, y: 29, w: 12, h: 6 }} seed={8} cell={[6, 5.4]} />
      <Clusters area={{ x: 152, y: 36, w: 14, h: 6 }} seed={17} cell={[7, 5.4]} keep={1} />
      <Clusters area={{ x: 95.4, y: 133, w: 7, h: 11 }} seed={44} cell={[7, 5.4]} keep={1} />
      <Coil x={130} y={138} size={5} height={5} mark="2R2" />
      <Ic x={124.6} y={139} w={3} h={3} pitch={0.5} reach={0.3} />
      {big && (
        <>
          <Clusters area={{ x: 144, y: 224.4, w: 14, h: 6 }} seed={18} cell={[6.6, 5.4]} />
          <Clusters area={{ x: 78, y: 204, w: 22, h: 12 }} seed={23} cell={[7, 5.4]} keep={0.7} />
          <Clusters area={{ x: 142, y: 258, w: 28, h: 6 }} seed={27} cell={[7, 5.4]} keep={1} />
          <Clusters area={{ x: 224, y: 268, w: 18, h: 11 }} seed={36} cell={[6, 5.4]} />
        </>
      )}
    </g>
  )
}

function LowerAtx() {
  return (
    <g>
      <CoinCell at={[118, 217]} />
      <Bios x={136} y={212} />
      {range(3).map((i) => <SataPair key={i} x={LAYOUTS.atx.sata![0]} y={LAYOUTS.atx.sata![1] + i * 17} label={`SATA_${i * 2 + 1}/${i * 2 + 2}`} />)}
      {/* Sound: gold capacitors, because that is where people look for them. */}
      <Ic x={7} y={214.6} w={9} h={9} pitch={0.5} reach={0.7} lines={['SOUND', 'MGJ-897']} textSize={1.2} />
      <Cans at={[[8, 232], [16, 232], [24, 232], [8, 240], [16, 240], [24, 240], [24, 224]]} r={3.1} side={270} gold mark="100" />
      <Small at={[...range(6).map((i): Point => [18.4 + i * 1.6, 214.6]), ...range(8).map((i): Point => [6 + i * 1.8, 247])]} size="0402" down />
      {/* Watches fans and temperatures. */}
      <Ic x={8} y={256} w={14} h={14} pitch={0.5} reach={1} lines={['MOGOJ', 'WATCH', 'FANS + HEAT', '2641']} textSize={1.2} up={1.4} />
      <Small at={[...range(8).map((i): Point => [8 + i * 1.9, 274.4]), ...range(6).map((i): Point => [25.6, 257 + i * 2])]} size="0402" down />
      <Ic x={183} y={254.6} w={6} h={6} pitch={0.5} reach={0.4} lines={['USB', 'C']} textSize={1.3} />
      <Coil x={193} y={254} size={7} height={7} mark="3R3" />
      <Cans at={[[186, 268], [195, 268]]} r={3.1} side={90} mark="270" />
      <Small at={range(7).map((i): Point => [204 + i * 1.6, 256])} size="0402" down />
      <Small at={range(5).map((i): Point => [230 + i * 2.4, 240])} size="0603" down />
      <Cans at={[[150, 268], [150, 277]]} r={3.1} side={0} mark="270" />
      <ResistorArrays at={range(6).map((i): Point => [226 + i * 2.6, 262])} ways={4} />
      {/* Along the lower edge. */}
      <PinHeader x={18} y={296.4} columns={5} rows={2} missing={[[3, 1]]} label="SOUND_FRONT" />
      <PinHeader x={74} y={296.4} columns={5} rows={2} missing={[[4, 0]]} label="USB_2A" />
      <PinHeader x={92} y={296.4} columns={5} rows={2} missing={[[4, 0]]} label="USB_2B" />
      <PinHeader x={111} y={296.4} columns={3} rows={1} label="FORGET" />
      <Silk d={strokes('CLEARS THE BIOS', 111, 300.6, 1.1)} />
      <PinHeader x={140} y={296} columns={10} rows={2} pitch={2} missing={[[9, 0]]} shroud label="USB_3 FRONT" />
      <PinHeader x={186} y={296.4} columns={5} rows={2} missing={[[4, 1]]} label="POWER RESET" />
      <FanHeader x={210} y={296.4} label="FAN_3" />
      <Silk d={strokes('ONE SCREW PER HOLE, NINE IN ALL', 184.4, 289.4, 1.15)} strength={0.55} />
    </g>
  )
}

function LowerMicro() {
  return (
    <g>
      <CoinCell at={[97, 229.4]} />
      <Bios x={128} y={222} />
      {range(2).map((i) => <SataPair key={i} x={LAYOUTS.matx.sata![0]} y={LAYOUTS.matx.sata![1] + i * 17} label={`SATA_${i * 2 + 1}/${i * 2 + 2}`} />)}
      <Cans at={[[8, 192], [16, 192], [24, 192], [24, 200]]} r={3.1} side={270} gold mark="100" />
      <Ic x={16} y={212} w={9} h={9} pitch={0.5} reach={0.7} lines={['SOUND', 'MGJ-897']} textSize={1.2} />
      <PinHeader x={14} y={235} columns={5} rows={2} missing={[[3, 1]]} label="SOUND_FRONT" />
      <PinHeader x={66} y={235.6} columns={5} rows={2} missing={[[4, 0]]} label="USB_2" />
      <PinHeader x={140} y={235} columns={10} rows={2} pitch={2} missing={[[9, 0]]} shroud label="USB_3 FRONT" />
    </g>
  )
}

/** The one real ROM on the board. */
function Bios({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <Silk d={box(x - 1.6, y - 1, 8.6, 7.4)} width={0.14} strength={0.5} />
      <Ic x={x} y={y} w={5.3} h={5.3} legs="sides" pitch={1.27} count={4} reach={1.2} lines={['BIOS']} textSize={1.3} up={1.3} />
      <Silk d={strokes('THE REAL ROM', x + 2.7, y + 7.6, 1.25, { anchor: 'middle' })} />
    </g>
  )
}
