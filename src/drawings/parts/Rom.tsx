import { Silk } from '../kit/Hardware'
import { useInk } from '../kit/ink'
import { strokes } from '../kit/lettering'
import { Ic } from '../kit/Package'
import { box, circle, polylines, range, strokesAcross, type Point } from '../kit/path'
import { Small, Traces, Vias } from '../kit/Smd'

/** Four legs on each side, 1.27 mm apart. */
const LEGS = range(4, 1.27, 0.745)

/** The chip with the BIOS in it. Body 5.3 mm square, 7.9 mm over the legs. Each leg leaves the body, bends down and ends in a flat foot. */
export function Rom() {
  const ink = useInk()
  const bars = (from: number, to: number, off = 0) => strokesAcross(LEGS.map((y) => y + off), from, to - from)
  return (
    <g>
      <path d={bars(0.1, 8, 0.12)} stroke="#000" strokeOpacity={ink.shadow} strokeWidth=".42" fill="none" />
      <path d={bars(0, 7.9)} stroke={ink.tin.base} strokeWidth=".42" fill="none" />
      <path d={bars(0.62, 0.96)} stroke={ink.tin.light} strokeWidth=".42" fill="none" />
      <path d={bars(6.94, 7.28)} stroke={ink.tin.dark} strokeWidth=".42" fill="none" />
      <path d={bars(0, 0.62, -0.13) + bars(0.96, 1.3, -0.13) + bars(6.6, 6.94, -0.13) + bars(7.28, 7.9, -0.13)} stroke={ink.tin.light} strokeWidth=".12" fill="none" />
      <Ic x={1.3} y={0} w={5.3} h={5.3} legs="none" lines={['MOGOJ', 'BIOS']} textSize={0.92} up={0.7} />
    </g>
  )
}

const TOP = 3.6
const lines = LEGS.map((leg, i): [left: Point[], right: Point[]] => {
  const y = TOP + leg
  const left = 2.7 - i * 0.62
  const right = 13.3 + (3 - i) * 0.62
  return [[[4.2, y], [left + 0.6, y], [left, y - 0.6], [left, -1]], [[11.8, y], [right - 0.6, y], [right, y + 0.6], [right, 17]]]
})

/** The same chip through a loupe, with the round piece of board it sits on. */
export function RomNear() {
  const ink = useInk()
  const pads = LEGS.flatMap((leg) => [box(3.55, TOP + leg - 0.32, 1.35, 0.64, 0.08), box(11.1, TOP + leg - 0.32, 1.35, 0.64, 0.08)]).join('')
  return (
    <g>
      <clipPath id="loupe"><circle cx="8" cy="8" r="8" /></clipPath>
      <g clipPath="url(#loupe)">
        <circle cx="8" cy="8" r="8" fill="url(#mask)" />
        <Traces d={polylines(lines.flat())} width={0.3} gap={0.16} bright />
        <Vias at={[[3.4, 11], [2.6, 11.8], [12.4, 2.3], [11.5, 1.7]]} clear size={0.62} />
        <path d={pads} fill={ink.gap} stroke={ink.gap} strokeWidth=".2" />
        <path d={pads} fill={ink.tin.dark} />
        <path d={pads} fill={ink.tin.base} fillOpacity=".55" transform="translate(-.05 -.06)" />
        <Silk d={`M4.6 ${TOP - 0.5}H11.4M4.6 ${TOP + 5.8}H11.4`} width={0.16} strength={0.85} />
        <path d={circle(3.05, TOP + 4.9, 0.2)} fill={ink.silk} />
        <Small at={[[6.7, 1.7], [9.3, 1.7]]} size="0603" />
        <g transform={`translate(4.05 ${TOP})`}><Rom /></g>
        <Silk d={strokes('THE REAL', 8, 11.95, 1.15, { anchor: 'middle' }) + strokes('ROM', 8, 13.9, 1.15, { anchor: 'middle' })} width={0.2} strength={0.95} />
      </g>
    </g>
  )
}
