import { GroundShadow, useInk } from '../kit/ink'
import { letters, strokes } from '../kit/lettering'
import { Raised } from '../kit/Package'
import { box, dots, polygon, range, type Point } from '../kit/path'
import { Screw } from '../kit/Hardware'
import { Grill, Rotor, vents } from './Fan'

export interface PowerProps { watts: number; depth: number }

/** A power supply lying on its back: 150 mm wide, the fan looks at us. */
export function PowerFan({ watts, depth }: PowerProps) {
  const ink = useInk()
  const outline = box(0, 0, 150, depth, 1.6)
  const c: Point = [75, depth / 2]
  const r = Math.min(60, depth / 2 - 5)
  return (
    <>
      <GroundShadow d={outline} up={2} />
      <path d={outline} fill="url(#sink-slant)" />
      <path d={outline} fill="url(#grain)" />
      <path d={box(0.4, 0.4, 149.2, depth - 0.8, 1.4)} fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth=".5" />
      <path d={`M0 ${depth - 5}H150M5 0V${depth}M145 0V${depth}`} stroke="#000" strokeOpacity=".35" strokeWidth=".4" />
      <g transform={`translate(${c[0]} ${c[1]})`}>
        <circle r={r + 2.4} fill="#000" fillOpacity=".5" />
        <circle r={r + 1.4} fill={ink.mode === 'night' ? '#040505' : '#101312'} />
        <Rotor r={r} hub={19} blades={7} />
        <Grill r={r + 1.6} rings={8} />
        <circle r="13" fill="url(#sink-slant)" stroke="#000" strokeOpacity=".4" strokeWidth=".5" />
        <path d={letters('FEED', 0, 2.6, 7, 'wide', { anchor: 'middle' })} fill={ink.sink.print} />
      </g>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sy) => <Screw key={`${sx}${sy}`} at={[c[0] + sx * r * 0.76, c[1] + sy * r * 0.76]} r={2.7} />))}
      {[[7, 7], [143, 7], [7, depth - 7], [143, depth - 7]].map(([x, y]) => <Screw key={`${x} ${y}`} at={[x!, y!]} r={2.2} />)}
      <path d={letters(`${watts} W`, 11.6, depth - 7.6, 8.6, 'bold')} fill={ink.sink.accent} />
      <path d={letters('MOGOJ', 138.4, depth - 7.6, 6, 'wide', { anchor: 'end' })} fill={ink.sink.print} />
    </>
  )
}

/** The back: honeycomb, the switch and the socket for the wall cable. 150 x 86. */
export function PowerBack() {
  const ink = useInk()
  const outline = box(0, 0, 150, 86, 1.6)
  const holes = vents(18, 16, 5.2, 9, 8.4).filter(([x, y]) => Math.hypot(x - 6, y - 6) > 6)
  return (
    <>
      <GroundShadow d={outline} up={2} />
      <path d={outline} fill="url(#sink-slant)" />
      <path d={outline} fill="url(#grain)" />
      <path d={box(0.4, 0.4, 149.2, 85.2, 1.4)} fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth=".5" />
      <path d={dots(holes)} stroke="#fff" strokeOpacity={ink.mode === 'night' ? 0.16 : 0.9} strokeWidth="4.2" strokeLinecap="round" transform="translate(.3 .4)" />
      <path d={dots(holes)} stroke="#000" strokeWidth="4.1" strokeLinecap="round" />
      <Raised x={104} y={7} w={39} h={72} up={0.6} radius={1} of={ink.sink} fill="url(#sink-slant)" />
      {/* Three flat pins: earth in the middle. */}
      <Raised x={108.6} y={13} w={30} h={25} up={1} radius={3} of={ink.plastic}>
        <path d={polygon([[112, 16], [135.2, 16], [135.2, 29], [130, 34.6], [117.2, 34.6], [112, 29]])} fill="#000" />
        <path d={box(116, 20, 2.2, 6.4, 0.2) + box(129, 20, 2.2, 6.4, 0.2) + box(122.5, 24.6, 2.2, 6.4, 0.2)} fill="url(#tin-across)" />
      </Raised>
      <Raised x={112.6} y={48} w={22} h={15} up={1} radius={1} of={ink.plastic}>
        <path d={polygon([[114.4, 49.6], [123.6, 50.4], [123.6, 60.6], [114.4, 61.4]])} fill={ink.plastic.light} />
        <path d={polygon([[123.6, 50.4], [132.8, 49.6], [132.8, 61.4], [123.6, 60.6]])} fill={ink.plastic.dark} />
        <path d="M119 53.4v4.2" stroke="#fff" strokeWidth=".9" />
        <circle cx="128.4" cy="55.5" r="2" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth=".8" />
      </Raised>
      <path d={strokes('230 V  50 HZ', 123.6, 70, 2.2, { anchor: 'middle' })} fill="none" stroke={ink.sink.print} strokeWidth=".32" />
      {[[6, 6], [144, 6], [6, 80], [144, 80]].map(([x, y]) => <Screw key={`${x} ${y}`} at={[x!, y!]} r={2.6} />)}
    </>
  )
}

/** What the label promises for each line: volts, amps, watts. The 12 volt line does nearly all the work. */
function ratings(watts: number) {
  const amps = Math.floor((watts * 0.96) / 12)
  return [
    ['+3.3 V', '20 A', '100 W'], ['+5 V', '20 A', ''], ['+12 V', `${amps} A`, `${amps * 12} W`], ['-12 V', '0.3 A', '3.6 W'], ['+5 VSB', '2.5 A', '12.5 W'],
  ] as const
}

/** The white label with the table that every power supply must carry. */
function RatingLabel({ x, y, w, watts }: { x: number; y: number; w: number; watts: number }) {
  const { paper, print } = useInk()
  const [first, h] = [w * 0.13, 22.8]
  const column = (w - first) / 5
  const cells = ratings(watts).flatMap(([volts, amps, power], i) => {
    const middle = x + first + column * (i + 0.5)
    // 3.3 and 5 volts share their watts, so their last cell is one wide one.
    return [letters(volts, middle, y + 11.2, 2.9, 'bold', { anchor: 'middle' }), letters(amps, middle, y + 16.2, 2.9, 'text', { anchor: 'middle' }), power && letters(power, i ? middle : middle + column / 2, y + 21.4, 2.9, 'text', { anchor: 'middle' })]
  })
  const lines = `M${x} ${y + 7.4}h${w}M${x} ${y + 12.6}h${w}M${x} ${y + 17.6}h${w}` + range(5).map((i) => `M${x + first + column * i} ${y + 7.4}v${i === 1 ? 10.2 : h - 7.4}`).join('')
  return (
    <g>
      <path d={box(x + 0.4, y + 0.5, w, h, 0.8)} fill="#000" fillOpacity=".4" />
      <path d={box(x, y, w, h, 0.8)} fill={paper} />
      <path d={box(x + first + column * 2, y + 7.4, column, h - 7.4)} fill="#d8ab4e" fillOpacity=".55" />
      <path d={lines} stroke={print} strokeOpacity=".7" strokeWidth=".25" />
      <path d={letters('AC IN', x + 1.4, y + 5, 2.9, 'bold') + letters(`200-240 V, 50 Hz, ${{ 450: 3.5, 550: 4.5 }[watts] ?? 6} A`, x + first + 1.4, y + 5, 2.9, 'text') + letters(`TOTAL ${watts} W`, x + w - 1.6, y + 5, 2.9, 'bold', { anchor: 'end' })} fill={print} />
      <path d={['DC OUT', 'MAX'].map((text, i) => letters(text, x + 1.4, y + 11.2 + i * 5, 2.4, 'bold')).join('') + cells.join('')} fill={print} />
    </g>
  )
}

/** The side that shows in the case, with the label. Rear on the left. */
export function PowerSide({ watts, depth }: PowerProps) {
  const ink = useInk()
  return (
    <>
      <GroundShadow d={box(0, 0, depth, 86, 1.6)} up={2} />
      <path d={box(0, 0, depth, 86, 1.6)} fill="url(#sink-slant)" />
      <path d={box(0, 0, depth, 86, 1.6)} fill="url(#grain)" />
      <path d={box(0.4, 0.4, depth - 0.8, 85.2, 1.4)} fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth=".5" />
      <path d={box(9, 11, depth - 18, 64, 1.2)} fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth=".4" />
      <path d={letters('FEED', 13, 31.5, 15.6, 'wide', { track: 0.02 })} fill={ink.sink.print} />
      <path d={letters(`${watts} W`, depth - 13, 31.5, 13.6, 'bold', { anchor: 'end' })} fill={ink.sink.accent} />
      <RatingLabel x={13} y={44.4} w={depth - 26} watts={watts} />
      {[[5, 5], [depth - 5, 5], [5, 81], [depth - 5, 81]].map(([x, y]) => <Screw key={`${x} ${y}`} at={[x!, y!]} r={2.2} />)}
    </>
  )
}
