import { Coil, Screw, Silk } from '../kit/Hardware'
import { GroundShadow, useInk } from '../kit/ink'
import { letters, strokes } from '../kit/lettering'
import { codeSquare, Ic, Raised } from '../kit/Package'
import { box, circle, dice, mm, range, scatter, strokesAcross, type Point } from '../kit/path'
import { polylines } from '../kit/path'
import { fan, acrossRoute } from '../kit/routes'
import { Small, Traces, Vias } from '../kit/Smd'

/** An M.2 drive lying with its contacts to the right, as it lies on the board: 80 x 22 mm. */
export function M2Drive({ bus, size, line, spreader = false }: { bus: 'NVMe' | 'SATA'; size: string; line: string; spreader?: boolean }) {
  const ink = useInk()
  // The notch for the M key is 6.125 mm from the middle, the one for the B key 5.625 mm on the other side.
  const m = 11 + 6.125
  const b = 11 - 5.625
  const notch = (y: number) => `V${mm(y - 0.6)}H77.1a.6 .6 0 0 0 0 1.2H80`
  const outline = `M.4 0H75.6V1.07H80${bus === 'SATA' ? notch(b) : ''}${notch(m)}V20.93H75.6V22H.4a.4 .4 0 0 1 -.4 -.4V12.75a1.75 1.75 0 0 0 0 -3.5V.4A.4 .4 0 0 1 .4 0Z`
  const teeth = range(38, 0.5, 1.75).filter((y) => Math.abs(y - m) > 1 && (bus === 'NVMe' || Math.abs(y - b) > 1))
  const chips = [{ x: 5.4, y: 4, w: 11.5, h: 13.5 }, { x: 20, y: 4, w: 11.5, h: 13.5 }]
  return (
    <>
      <GroundShadow d={outline} up={0.6} />
      <path d={outline} fill="url(#mask)" />
      <path d={outline} fill="none" stroke={ink.laminate} strokeWidth=".3" />
      <path d={`M0 9.2a1.8 1.8 0 0 1 0 3.6M0 7.9a3.1 3.1 0 0 1 0 6.2`} fill="none" stroke={ink.gold.base} strokeWidth="1.2" />
      <Traces d={polylines([...fan(12, (i) => [50, 5 + i], (i) => [31, 5.4 + i * 0.9], (p, q) => acrossRoute(p, q)), ...fan(10, (i) => [62, 6 + i], (i) => [75.4, 2.6 + i * 1.8], (p, q) => acrossRoute(p, q, 0.3))])} width={0.2} gap={0.14} bright />
      <Vias at={scatter({ x: 2, y: 1, w: 72, h: 20 }, 1.8, 420, 5, [...chips, { x: 36, y: 5, w: 40, h: 12 }], 0.6)} size={0.4} />
      <path d={strokesAcross(teeth, 76.2, 3.6)} stroke={ink.gold.base} strokeWidth=".35" />
      <path d={strokesAcross(teeth.map((y) => y - 0.12), 76.2, 3.6)} stroke={ink.gold.light} strokeWidth=".1" />
      {chips.map((chip, i) => (
        <Raised key={chip.x} {...chip} up={1} radius={0.12} fill="url(#chip-slant)">
          <path d={box(chip.x, chip.y, chip.w, chip.h, 0.1)} fill="url(#grain)" />
          <path d={strokes('MOGOJ', chip.x + 1.2, chip.y + 1.4, 1.1) + strokes(`FLASH ${i + 1}`, chip.x + 1.2, chip.y + 3.2, 1.1) + strokes('2641', chip.x + 1.2, chip.y + 5, 1.1)} fill="none" stroke={ink.chip.print} strokeOpacity=".8" strokeWidth=".15" />
          <path d={codeSquare(chip.x + 1.2, chip.y + 9.6, 2.6, 12, 60 + i)} fill="none" stroke={ink.chip.print} strokeOpacity=".7" strokeWidth=".22" />
        </Raised>
      ))}
      <Raised x={36} y={6.4} w={9} h={9} up={1} radius={0.1} fill="url(#chip-slant)">
        <path d={strokes('CACHE', 40.5, 10.2, 1.1, { anchor: 'middle' })} fill="none" stroke={ink.chip.print} strokeOpacity=".8" strokeWidth=".15" />
      </Raised>
      <Raised x={49} y={4.6} w={12.4} h={12.4} up={0.9} radius={0.1} fill="url(#chip-slant)">
        <path d={box(50.6, 6.2, 9.2, 9.2, 0.3)} fill="url(#steel-slant)" fillOpacity=".55" />
        <path d={strokes(bus === 'NVMe' ? 'NVME' : 'SATA', 55.2, 8.6, 1.5, { anchor: 'middle' }) + strokes('CONTROL', 55.2, 11.4, 1.1, { anchor: 'middle' })} fill="none" stroke={ink.print} strokeWidth=".2" />
      </Raised>
      <Coil x={65} y={2.6} size={3} height={2.6} mark="1R0" />
      <Coil x={69.6} y={2.6} size={3} height={2.6} mark="2R2" />
      <Ic x={66} y={8} w={3.6} h={3.6} pitch={0.4} reach={0.25} />
      <Small at={[...range(5, 1.3, 65.4).map((x): Point => [x, 14]), ...range(6, 1.3, 65.4).map((x): Point => [x, 16.4]), ...range(4, 1.3, 71.4).map((x): Point => [x, 9.6])]} size="0402" down />
      <Small at={[...range(6, 1.7, 4).map((x): Point => [x, 1.6]), ...range(6, 1.7, 21).map((x): Point => [x, 1.6]), ...range(5, 1.7, 37).map((x): Point => [x, 18.6]), ...range(5, 1.7, 49).map((x): Point => [x, 2])]} size="0402" />
      <Silk d={strokes('MGJ-M2 2280', 34, 1.2, 1.1)} />
      {spreader ? <Spreader size={size} line={line} /> : <Strip size={size} line={line} />}
    </>
  )
}

/** The paper sticker across the flash chips. */
function Strip({ size, line }: { size: string; line: string }) {
  const ink = useInk()
  const [x, y, w, h] = [5.4, 10.6, 39.6, 8.4]
  return (
    <g>
      <path d={box(x, y, w, h, 0.7)} fill="#000" fillOpacity={ink.shadow} transform="translate(.3 .35)" />
      <path d={box(x, y, w, h, 0.7)} fill={ink.paper} />
      <path d={box(x, y, 14, h, [0.7, 0, 0, 0.7])} fill={ink.print} />
      <path d={letters(size, x + 7, y + 5.8, size.length > 4 ? 4 : 4.8, 'narrow', { anchor: 'middle' })} fill={ink.gold.light} />
      <path d={letters('MOGOJ', x + 15.8, y + 3.6, 3, 'wide', { track: 0.03 })} fill={ink.print} />
      <path d={letters(line, x + 15.8, y + 6.8, 2.5, 'text')} fill={ink.print} />
    </g>
  )
}

/** A thin aluminium jacket for the fast ones. */
function Spreader({ size, line }: { size: string; line: string }) {
  const ink = useInk()
  return (
    <g>
      <Raised x={2.6} y={0.9} w={60} h={20.2} up={1.6} radius={0.8} of={ink.sink} fill="url(#sink-slant)">
        <path d={box(2.6, 0.9, 60, 20.2, 0.8)} fill="url(#brush)" />
        <path d={strokesAcross(range(4, 1.5, 15.4), 5, 55)} stroke="#000" strokeOpacity=".5" strokeWidth=".6" />
        <path d={strokesAcross(range(4, 1.5, 15.9), 5, 55)} stroke="#fff" strokeOpacity=".25" strokeWidth=".16" />
        <path d={letters('MOGOJ', 6, 8.6, 6.4, 'wide', { track: 0.03 }) + letters(line, 6, 12.8, 3, 'text')} fill={ink.sink.print} />
        <path d={letters(size, 59.6, 9.6, 7.4, 'bold', { anchor: 'end' })} fill={ink.sink.accent} />
      </Raised>
    </g>
  )
}

/** The small screw that holds an M.2 drive, at the left end of it. */
export function DriveScrew() {
  return <Screw at={[0, 11]} r={2.75} />
}

/** 2.5 inch: 100 x 69.85 mm. Contacts below. */
export function Ssd25({ size }: { size: string }) {
  const ink = useInk()
  const outline = box(0, 0, 69.85, 100, 1.6)
  return (
    <>
      <GroundShadow d={outline} />
      <path d={outline} fill="url(#sink-slant)" />
      <path d={outline} fill="url(#brush-down)" />
      <path d={box(0.4, 0.4, 69.05, 99.2, 1.4)} fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth=".4" />
      {/* The lid is a second sheet, pressed on. */}
      <path d={box(3.4, 3.4, 63.05, 86, 2.2)} fill="url(#sheet)" fillOpacity={ink.mode === 'night' ? 0.16 : 0.5} />
      <path d={box(3.4, 3.4, 63.05, 86, 2.2)} fill="none" stroke="#000" strokeOpacity=".5" strokeWidth=".45" />
      <path d={box(3.8, 3.8, 63.05, 86, 2.2)} fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth=".25" />
      <path d={letters('KEEP', 9.4, 25, 15.4, 'wide', { track: 0.02 })} fill={ink.sink.print} />
      <path d={letters(size, 9.4, 40, 11.6, 'bold')} fill={ink.sink.accent} />
      <path d={letters('Mogoj Drive SATA 6 Gb/s', 9.4, 47.6, 4.3, 'text')} fill={ink.sink.print} />
      <DriveLabel x={9.4} y={58} w={51} h={24} lines={['2.5 INCH  7 MM', '5 V  1.2 A', 'MGJ-25-2641']} seed={size.length + 8} />
      {[[3, 14], [66.85, 14], [3, 90.6], [66.85, 90.6]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.3" fill={ink.mode === 'night' ? '#050605' : '#59615c'} />)}
      <SataPlug x={35} y={91} />
    </>
  )
}

function DriveLabel({ x, y, w, h, lines, seed }: { x: number; y: number; w: number; h: number; lines: readonly string[]; seed: number }) {
  const ink = useInk()
  const roll = dice(seed)
  let pen = x + 3
  const bars = range(60).map(() => {
    const bar = 0.24 + Math.floor(roll() * 3) * 0.22
    const from = pen
    pen += bar + 0.24 + Math.floor(roll() * 2) * 0.26
    return pen < x + w * 0.66 ? `M${mm(from)} ${mm(y + h - 10)}h${mm(bar)}v7h${mm(-bar)}Z` : ''
  })
  return (
    <g>
      <path d={box(x, y, w, h, 0.8)} fill={ink.paper} />
      <path d={lines.map((text, i) => strokes(text, x + 3, y + 3 + i * 3.4, 1.7)).join('')} fill="none" stroke={ink.print} strokeWidth=".26" />
      <path d={bars.join('')} fill={ink.print} />
      <path d={codeSquare(x + w - 13, y + 3, 10, 18, seed)} fill="none" stroke={ink.print} strokeWidth=".56" />
    </g>
  )
}

/** Seven contacts for data, fifteen for power, with the two L-shaped guides that make it fit one way only. */
function SataPlug({ x, y }: { x: number; y: number }) {
  const ink = useInk()
  return (
    <g>
      <path d={box(x - 22, y, 44, 9, 0.6)} fill={ink.mode === 'night' ? '#050606' : '#1a1f1d'} />
      <path d={`M${x - 20.4} ${y + 5.4}h11.4v-2.6M${x - 5} ${y + 5.4}h25.4v-2.6`} fill="none" stroke={ink.plastic.light} strokeWidth="1.9" />
      <path d={range(7, 1.27, x - 18.6).map((v) => `M${mm(v)} ${y + 6}v2.6`).join('') + range(15, 1.27, x - 2.2).map((v) => `M${mm(v)} ${y + 6}v2.6`).join('')} stroke={ink.gold.base} strokeWidth=".7" />
    </g>
  )
}

/** 3.5 inch: 147 x 101.6 mm. A cast body, a pressed steel lid with the mark of the platters, and a breathing hole that must stay open. */
export function HardDisk({ size }: { size: string }) {
  const ink = useInk()
  const outline = box(0, 0, 101.6, 147, 2.4)
  const lid = 'M7 4H94.6a3 3 0 0 1 3 3V60a47 47 0 0 1 -5 21l-1.6 3.4a10 10 0 0 0 -1 4.4V124a5 5 0 0 1 -5 5H16.6a5 5 0 0 1 -5 -5V88.8a10 10 0 0 0 -1 -4.4L9 81A47 47 0 0 1 4 60V7a3 3 0 0 1 3 -3Z'
  const screws: Point[] = [[8.4, 8.4], [93.2, 8.4], [6.6, 58], [95, 58], [15.6, 124.6], [86, 124.6]]
  return (
    <>
      <GroundShadow d={outline} up={1.5} />
      <path d={outline} fill={ink.mode === 'night' ? '#2b302d' : '#8b938e'} />
      <path d={outline} fill="url(#grain)" />
      <path d={box(0.4, 0.4, 100.8, 146.2, 2)} fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth=".5" />
      <path d={lid} fill="#000" fillOpacity=".4" transform="translate(.8 1)" />
      <path d={lid} fill="url(#sheet)" />
      <path d={lid} fill="url(#brush)" fillOpacity=".8" />
      <path d={lid} fill="none" stroke={ink.aluminium.dark} strokeWidth=".5" />
      {/* Pressed ring over the platters and the place where the arm turns. */}
      <circle cx="50.8" cy="51" r="41.5" fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="1.1" />
      <circle cx="51.2" cy="51.5" r="41.5" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth=".5" />
      <circle cx="50.8" cy="51" r="9.4" fill="url(#sink-slant)" stroke="#000" strokeOpacity=".3" strokeWidth=".5" />
      <circle cx="50.8" cy="51" r="3" fill={ink.aluminium.dark} />
      <circle cx="76" cy="107" r="9" fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="1" />
      <Screw at={[76, 107]} r={2.6} />
      {screws.map((at) => <Screw key={at.join()} at={at} r={2.5} />)}
      <g>
        <path d={box(14, 62, 73.6, 34, 1)} fill={ink.paper} />
        <path d={box(14, 62, 24, 34, [1, 0, 0, 1])} fill={ink.print} />
        <path d={letters(size.replace(' TB', ''), 26, 82.6, 20, 'bold', { anchor: 'middle' }) + letters('TB', 26, 91, 7, 'wide', { anchor: 'middle' })} fill={ink.gold.light} />
        <path d={letters('KEEP', 41.6, 74, 10.6, 'wide', { track: 0.02 }) + letters('Mogoj Disk 3.5 inch', 41.6, 80.4, 4.4, 'text') + letters('7200 rpm, SATA 6 Gb/s', 41.6, 85.6, 3.6, 'text')} fill={ink.print} />
        <path d={strokes('DO NOT COVER THE HOLE', 41.6, 90.2, 1.5)} fill="none" stroke={ink.print} strokeWidth=".24" />
      </g>
      <circle cx="42" cy="104" r="1.5" fill="#000" />
      <circle cx="42" cy="104" r="3.4" fill="none" stroke={ink.aluminium.dark} strokeWidth=".4" />
      <Silk d={strokes('BREATHES HERE', 47, 103.2, 1.5)} width={0.01} strength={0} />
      <path d={strokes('BREATHES HERE', 47, 103.2, 1.5)} fill="none" stroke={ink.mode === 'night' ? '#1d211f' : '#3b423e'} strokeWidth=".26" />
      <path d={circle(6, 137, 1.8) + circle(95.6, 137, 1.8)} fill="#000" fillOpacity=".7" />
      <SataPlug x={42} y={138} />
    </>
  )
}
