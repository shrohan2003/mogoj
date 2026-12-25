import { LAPTOP, LAPTOP_BAYS } from '../../data/layouts'
import { Clusters } from '../kit/Clusters'
import { Coil, Screw, Silk } from '../kit/Hardware'
import { GroundShadow, useInk } from '../kit/ink'
import { letters, sign, strokes } from '../kit/lettering'
import { Ic, MemoryChip, Raised } from '../kit/Package'
import { box, circle, meander, mm, polygon, polylines, range, scatter, strokesAcross, strokesDown, type Area, type Point } from '../kit/path'
import { acrossRoute, downRoute, fan, nerve } from '../kit/routes'
import { Small, Traces, Vias } from '../kit/Smd'
import { Brain } from './board/Plates'
import { Pipe } from './Coolers'
import { mix } from './Fan'

/** The laptop without its bottom cover. Memory slots or soldered chips come on top as their own pictures. */
export function LaptopInside() {
  const ink = useInk()
  const night = ink.mode === 'night'
  const shell = night ? { base: '#1b1f1d', light: '#343b37', deep: '#0c0f0d' } : { base: '#d3d9d5', light: '#ffffff', deep: '#aeb7b1' }
  const { w, h, holes } = LAPTOP
  const outline = box(0, 0, w, h, 11)
  const pcb = 'M12 20H112L118 14H246V88H300L306 94V130H222L214 138H12Z'
  return (
    <>
      <GroundShadow d={outline} up={2.4} />
      <path d={outline} fill={shell.base} />
      <path d={box(5, 5, w - 10, h - 10, 8)} fill={shell.deep} />
      {/* Ribs keep the thin shell stiff. */}
      <path d={strokesDown(range(20, 16.4, 14), 6, h - 12)} stroke={shell.base} strokeWidth="1.6" />
      <path d={strokesAcross([138, 141.6, 221], 6, w - 12)} stroke={shell.base} strokeWidth="1.8" />
      <path d={outline} fill="none" stroke={shell.light} strokeWidth="1.4" />
      <path d={box(5, 5, w - 10, h - 10, 8)} fill="none" stroke="#000" strokeOpacity=".4" strokeWidth=".9" />
      {[26, w - 82].map((x) => <Raised key={x} x={x} y={-1} w={56} h={11} up={2} radius={2} of={ink.steel} fill="url(#steel-down)" />)}
      <path d={pcb} fill="#000" fillOpacity={ink.shadow} transform="translate(1.4 1.8)" />
      <path d={pcb} fill="url(#mask)" />
      <clipPath id="pcb"><path d={pcb} /></clipPath>
      <g clipPath="url(#pcb)"><Lines /></g>
      <path d={pcb} fill="none" stroke={ink.laminate} strokeWidth=".6" />
      <Nerves />
      <Chips />
      <Cooling />
      <BrainCan />
      <Battery />
      <Bay />
      <path d={(['remember', 'keep', 'see', 'talk'] as const).flatMap((id) => LAPTOP.signs[id]!.map(sign)).join('')} fill={ink.silk} />
      {holes.map((at) => <Screw key={at.join()} at={at} r={2.8} />)}
    </>
  )
}

function Lines() {
  const ink = useInk()
  const memory = fan(26, (i) => [122, 38 + i * 1.5], (i) => [92, 30 + i * 2.8], (a, b) => acrossRoute(a, b, 0.1)).map((line, i): Point[] => {
    const [from, to] = line.slice(-2) as [Point, Point]
    return from[0] - to[0] > 6 ? [...line.slice(0, -1), ...meander(from, to, 2 + (i % 2), 1.4, 0.9), to] : line
  })
  const drive = fan(8, (i) => [140 + i * 2, 76], (i) => [184, 108 + i * 2], (a, b) => downRoute(a, [b[0], b[1]], 0.1))
  const rest = [...fan(12, (i) => [214, 26 + i * 1.2], (i) => [244, 60 + i * 1.6], (a, b) => acrossRoute(a, b, 0.2)), ...fan(12, (i) => [16 + i * 1.7, 112], (i) => [20 + i * 6, 136], (a, b) => downRoute(a, b, 0.2))]
  const free: Area[] = [{ x: 14, y: 26, w: 84, h: 84 }, { x: 114, y: 30, w: 62, h: 52 }, { x: 100, y: 102, w: 90, h: 28 }, LAPTOP.plate, { x: 186, y: 28, w: 46, h: 16 }]
  return (
    <g>
      <path d="M98 22H112V96H98ZM182 50H242V82H182Z" fill={ink.maskLit} stroke={ink.gap} strokeWidth=".4" />
      <Traces d={polylines(memory)} width={0.42} gap={0.24} bright />
      <Traces d={polylines(drive)} width={0.34} gap={0.2} bright />
      <Traces d={polylines(rest)} width={0.36} gap={0.26} bright />
      <Vias at={scatter({ x: 14, y: 16, w: 288, h: 120 }, 4.4, 1800, 4, free, 1)} size={0.66} />
    </g>
  )
}

function Nerves() {
  const ink = useInk()
  const d = [...Object.values(LAPTOP.nerves), LAPTOP.trunk.down, LAPTOP.trunk.right].map((line) => nerve(line)).join('')
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={d} stroke={ink.gap} strokeWidth="1.3" />
      <path d={d} stroke={ink.nerve} strokeWidth=".7" />
    </g>
  )
}

function Chips() {
  const ink = useInk()
  return (
    <g>
      <Clusters area={{ x: 178, y: 50, w: 22, h: 32 }} seed={3} cell={[7, 5.4]} />
      <Clusters area={{ x: 214, y: 50, w: 28, h: 28 }} seed={14} cell={[7, 5.4]} />
      <Clusters area={{ x: 14, y: 128.4, w: 84, h: 7 }} seed={25} cell={[7.6, 5.4]} keep={0.8} />
      <Clusters area={{ x: 272, y: 94, w: 30, h: 32 }} seed={26} cell={[7, 5.4]} keep={0.7} />
      {range(3).map((i) => <Coil key={i} x={100.6} y={36 + i * 12} size={9} height={9} mark="R15" />)}
      <Ic x={186} y={18.6} w={5.3} h={5.3} legs="sides" pitch={1.27} count={4} reach={1.2} lines={['BIOS']} textSize={1.3} />
      <Silk d={strokes('THE REAL ROM', 183, 20.6, 1.4, { anchor: 'end' }) + strokes('DISPLAY', 191, 44.4, 1.6)} />
      <Raised x={190} y={46.6} w={28} h={4.4} up={1.4} radius={0.4} of={ink.plastic} />
      <path d={strokesDown(range(26, 0.94, 192), 47.4, 2.6)} stroke={ink.gold.base} strokeWidth=".4" />
      {/* Connector and post of the M.2 slot. */}
      <Silk d={box(104, 105, 78, 22)} width={0.2} strength={0.55} />
      <Raised x={180.6} y={105} w={7.4} h={22} up={2} radius={0.4} of={ink.plastic} />
      <path d={strokesAcross(range(38, 0.5, 106.8), 181, 1.7)} stroke={ink.gold.base} strokeWidth=".26" />
      <circle cx="104" cy="116" r="2.8" fill="url(#gold-slant)" />
      <circle cx="104" cy="116" r="1.1" fill="#090a09" />
      {/* The radio card with its two thin aerial wires. */}
      <path d="M264 110C276 84 246 88 240 12M268 118C300 118 312 100 312 90" fill="none" stroke={ink.mode === 'night' ? '#4a524e' : '#f7f8f5'} strokeWidth="1.5" />
      <path d="M264 110C276 84 246 88 240 12M268 118C300 118 312 100 312 90" fill="none" stroke="#000" strokeOpacity=".3" strokeWidth=".4" transform="translate(.5 .6)" />
      <Raised x={246} y={106} w={26} h={20} up={1} radius={0.6} of={{ light: ink.maskLit, base: ink.mask, dark: ink.gap }}>
        <path d={box(248, 109, 14, 14, 0.6)} fill="url(#tin-slant)" />
        <path d={strokes('WI-FI', 255, 114.6, 2.1, { anchor: 'middle' })} fill="none" stroke={ink.print} strokeWidth=".3" />
        <path d={circle(266, 111, 1.5) + circle(268, 119, 1.5)} fill={ink.gold.base} />
      </Raised>
      <Small at={range(8).map((i): Point => [120 + i * 2.2, 88])} size="0402" down />
    </g>
  )
}

/** One flat pipe carries the heat to a fan that blows it out at the back. */
function Cooling() {
  const ink = useInk()
  const c: Point = [290, 50]
  const plastic = ink.plastic
  return (
    <g>
      <path d={box(256, 16, 70, 70, 9)} fill="#000" fillOpacity={ink.shadow} transform="translate(2 2.6)" />
      <path d={box(256, 16, 70, 70, 9)} fill="url(#plastic-slant)" />
      <path d={box(256.6, 16.6, 68.8, 68.8, 8.6)} fill="none" stroke={plastic.light} strokeWidth=".6" />
      <circle cx={c[0]} cy={c[1]} r="28" fill={ink.mode === 'night' ? '#050606' : '#141816'} />
      {range(37).map((i) => {
        const a = (i / 37) * Math.PI * 2
        const bright = (Math.cos(a + Math.PI * 0.75) + 1) / 2
        return <path key={i} d={`M${mm(c[0] + Math.cos(a) * 14)} ${mm(c[1] + Math.sin(a) * 14)}Q${mm(c[0] + Math.cos(a + 0.2) * 21)} ${mm(c[1] + Math.sin(a + 0.2) * 21)} ${mm(c[0] + Math.cos(a + 0.62) * 26.6)} ${mm(c[1] + Math.sin(a + 0.62) * 26.6)}`} fill="none" stroke={mix(plastic.base, plastic.light, 0.3 + bright * 0.7)} strokeWidth="1.7" />
      })}
      <circle cx={c[0]} cy={c[1]} r="14" fill="url(#plastic-slant)" />
      <path d={sign(LAPTOP.signs.cool![0]!)} fill={ink.silk} />
      <Raised x={258} y={7} w={66} h={10} up={2} radius={0.6} of={ink.copper} fill="url(#copper-down)" />
      <path d={strokesDown(range(33, 2, 259.4), 7.6, 8.8)} stroke={ink.copper.dark} strokeWidth=".7" />
      <Pipe d="M146 50C176 50 176 24 206 24S242 12 262 12H322" width={8} />
      {/* The plate on the processor: four screws with springs, always tightened crosswise. */}
      <path d={polygon([[118, 34], [124, 30], [168, 30], [174, 34], [174, 78], [168, 82], [124, 82], [118, 78]])} fill="#000" fillOpacity={ink.shadow} transform="translate(1.6 2)" />
      <path d={polygon([[118, 34], [124, 30], [168, 30], [174, 34], [174, 78], [168, 82], [124, 82], [118, 78]])} fill="url(#sink-slant)" />
      <path d={polygon([[118, 34], [124, 30], [168, 30], [174, 34], [174, 78], [168, 82], [124, 82], [118, 78]])} fill="url(#brush)" />
      <path d={sign(LAPTOP.signs.think![0]!)} fill={ink.sink.print} />
      {[[123.6, 36], [168.4, 36], [123.6, 76], [168.4, 76]].map(([x, y]) => <Screw key={`${x} ${y}`} at={[x!, y!]} r={2.7} />)}
      <Screw at={[261, 21]} r={2} />
      <Screw at={[321, 81]} r={2} />
    </g>
  )
}

/** A tin cover over the chip in the middle of everything. */
function BrainCan() {
  const { plate: { x, y, w, h } } = LAPTOP
  const ink = useInk()
  return (
    <Raised x={x} y={y} w={w} h={h} up={3} radius={2} of={ink.sink} fill="url(#sink-slant)">
      <path d={box(x, y, w, h, 2)} fill="url(#brush)" />
      <path d={box(x + 1.8, y + 1.8, w - 3.6, h - 3.6, 1.2)} fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth=".35" />
      <Brain x={x + w / 2} y={y + h / 2 - 1} scale={1.55} />
    </Raised>
  )
}

function Battery() {
  const ink = useInk()
  const { x, y, w, h } = LAPTOP_BAYS.battery
  const cell = (w - 8) / 3
  return (
    <g>
      <Raised x={x} y={y} w={w} h={h} up={4} radius={3} of={ink.plastic} fill="url(#plastic-slant)">
        {range(3).map((i) => <path key={i} d={box(x + 3 + i * (cell + 1), y + 3, cell, h - 6, 2.4)} fill={ink.plastic.base} stroke={ink.plastic.light} strokeOpacity=".6" strokeWidth=".5" />)}
        <path d={sign(LAPTOP.signs.feed![0]!)} fill={ink.silk} />
        <path d={letters('Battery, 3 cells, 11.4 V, 48 Wh', x + 12, y + 49, 6.6, 'text')} fill={ink.mode === 'night' ? '#a9b1ae' : '#d6dbd7'} />
        <path d={letters('Unplug me before you touch anything else.', x + 12, y + 58.6, 6.6, 'text')} fill={ink.gold.base} />
      </Raised>
      <path d={range(6).map((i) => `M${mm(196 + i * 1.8)} 146C${mm(196 + i * 1.8)} 138 ${mm(194 + i * 1.8)} 138 ${mm(192 + i * 1.8)} 131`).join('')} fill="none" stroke={ink.mode === 'night' ? '#565f5a' : '#3b433f'} strokeWidth="1.2" />
      <Raised x={189} y={127.4} w={16} h={5} up={1.4} radius={0.5} of={ink.plastic} />
    </g>
  )
}

/** The bay for a 2.5 inch drive. */
function Bay() {
  const ink = useInk()
  const { x, y, w, h } = LAPTOP_BAYS.bay
  const night = ink.mode === 'night'
  return (
    <g>
      <path d={box(x, y, w, h, 2)} fill={night ? '#080a09' : '#98a29c'} />
      <path d={`M${x} ${y + h}V${y}H${x + w}`} fill="none" stroke="#000" strokeOpacity=".5" strokeWidth="1.4" />
      <path d={box(x + 4, y + 4, w - 8, h - 8, 2)} fill="none" stroke={night ? '#39413d' : '#e8ece8'} strokeWidth=".7" strokeDasharray="4 2.6" />
      <path d={sign(LAPTOP.signs.hold![0]!)} fill={night ? '#e9ece4' : '#26302a'} />
      <path d={letters('Free bay for a 2.5 inch drive', x + w / 2, y + 47, 5.8, 'text', { anchor: 'middle' })} fill={night ? '#a9b1ae' : '#26302a'} />
      <path d={box(x - 1, y + 17, 5, 36, 0.6)} fill={ink.plastic.base} />
      <path d={strokesAcross(range(22, 1.5, y + 19.4), x + 1.4, 2.6)} stroke={ink.gold.base} strokeWidth=".6" />
    </g>
  )
}

/** The two sockets for SO-DIMM modules. They lie flat, two metal arms hold them. */
export function SoDimmSlots({ generation }: { generation: 'DDR4' | 'DDR5' }) {
  const ink = useInk()
  const key = generation === 'DDR4' ? 38.4 : 33.2
  return (
    <g>
      {LAPTOP.dimms.map(([x, y]) => (
        <g key={y}>
          <path d={box(x + 1, y + 1, 67.6, 26, 0.6)} fill={ink.gap} />
          <Raised x={x - 2.6} y={y + 26.6} w={74.8} h={7} up={3} radius={0.6} of={ink.plastic}>
            <path d={`M${x} ${y + 28.6}h69.6`} stroke="#000" strokeWidth="1.5" />
            <path d={strokesDown(range(138, 0.5, x + 0.5).filter((v) => Math.abs(v - x - key) > 1), y + 27.4, 1.1)} stroke={ink.gold.base} strokeWidth=".26" />
            <path d={box(x + key - 0.6, y + 27.4, 1.2, 2.4)} fill={ink.plastic.light} />
          </Raised>
          {[x - 4.4, x + 70.6].map((arm, side) => (
            <g key={arm}>
              <path d={box(arm, y + 4, 3.4, 26, 0.6)} fill="url(#steel-across)" />
              <path d={box(side ? arm - 1.4 : arm + 1.6, y + 7, 3.2, 5, 0.6)} fill={ink.steel.base} />
            </g>
          ))}
        </g>
      ))}
    </g>
  )
}

/** Many thin laptops have no slot at all: the chips are soldered. */
export function SolderedMemory() {
  const ink = useInk()
  return (
    <g>
      {[0, 1].flatMap((row) => range(4).map((i) => <MemoryChip key={`${row}${i}`} x={23 + i * 17.6} y={32 + row * 40} w={11} h={14.5} seed={row * 4 + i} lines={['MOGOJ', '4G32', '2641']} />))}
      <path d={letters('SOLDERED', 57, 58.6, 11.4, 'wide', { anchor: 'middle', track: 0.02 }) + letters('Nothing to add here', 57, 99, 6.4, 'text', { anchor: 'middle' })} fill={ink.silk} />
      <Clusters area={{ x: 20, y: 101, w: 72, h: 6 }} seed={40} cell={[7.6, 5.4]} />
    </g>
  )
}
