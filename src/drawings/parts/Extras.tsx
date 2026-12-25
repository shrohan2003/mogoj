import { GroundShadow, useInk } from '../kit/ink'
import { letters, strokes } from '../kit/lettering'
import { Ic, Raised } from '../kit/Package'
import { box, mm, polygon, range, strokesAcross, strokesDown, type Point } from '../kit/path'
import { Contacts, Small, Vias } from '../kit/Smd'
import { Block, down, Fins } from './board/Sinks'
import { smooth } from './Fan'

/** Bracket and circuit board that both small cards share. */
function ShortCard({ w }: { w: number }) {
  const ink = useInk()
  const pcb = `M4 20H${w}V84H60V91.6H52.6V86a.95 .95 0 0 0 -1.9 0V91.6H39.6V84H4Z`
  return (
    <g>
      <GroundShadow d={pcb} up={1.4} />
      <path d={pcb} fill="url(#mask)" />
      <path d={pcb} fill="none" stroke={ink.laminate} strokeWidth=".4" />
      <Contacts xs={[...range(11, 1, 40.6), ...range(7, 1, 53.4)]} y={85.4} length={5.6} width={0.7} />
      <Vias at={range(26).map((i): Point => [9 + (i % 13) * ((w - 14) / 13), i < 13 ? 23 : 81])} size={0.7} />
      <path d={box(-1, 2, 2.4, 100, 0.4)} fill="url(#steel-across)" />
      <path d="M-11 2h12.4v1.6h-12.4Z" fill="url(#steel-down)" />
    </g>
  )
}

/** One aerial: a gold thread on the bracket, a sleeve that is screwed on, a joint, and the blade that leans. */
function Aerial({ y, lean }: { y: number; lean: number }) {
  const ink = useInk()
  const blade = `M-18.8 ${y - 2}L-20.2 ${y - 15}V${y - 87}c0 -3.6 1.7 -5 4.2 -5s4.2 1.4 4.2 5V${y - 15}L-13.2 ${y - 2}Z`
  return (
    <g>
      <g transform={`rotate(${lean} -16 ${y})`}>
        <GroundShadow d={blade} up={1.5} />
        <path d={blade} fill="url(#plastic-across)" stroke={ink.plastic.light} strokeOpacity=".5" strokeWidth=".3" />
        <path d={`M-18.4 ${y - 17}V${y - 86}`} stroke={ink.plastic.light} strokeWidth=".9" strokeLinecap="round" />
        <path d={`M-20.2 ${y - 15}h8.4M-19.9 ${y - 12.4}h7.8`} stroke="#000" strokeOpacity=".5" strokeWidth=".5" />
      </g>
      <Raised x={-6} y={y - 3} w={5.4} h={6} up={1} radius={0.3} of={ink.gold} fill="url(#gold-down)">
        <path d={strokesDown(range(4, 1, -4.6), y - 2.8, 5.6)} stroke={ink.gold.dark} strokeWidth=".3" />
      </Raised>
      <Raised x={-13.6} y={y - 4.4} w={8.6} h={8.8} up={1.6} radius={0.9} of={ink.plastic} fill="url(#plastic-down)">
        <path d={strokesAcross(range(7, 1.1, y - 3.3), -12.8, 7)} stroke="#000" strokeOpacity=".55" strokeWidth=".4" />
      </Raised>
      <circle cx="-16" cy={y} r="4.6" fill="url(#plastic-slant)" stroke={ink.plastic.light} strokeWidth=".4" />
      <circle cx="-16" cy={y} r="1.3" fill={ink.steel.base} stroke={ink.steel.dark} strokeWidth=".25" />
    </g>
  )
}

/** Wi-Fi card: two aerials outside, the radio under a tin cover. */
export function RadioCard() {
  const ink = useInk()
  return (
    <g transform="translate(49 60)">
      <Aerial y={66} lean={-18} />
      <Aerial y={34} lean={0} />
      <ShortCard w={86} />
      <Block corners={[[14, 26], [70, 26], [74, 30], [74, 62], [70, 66], [14, 66]]} up={3}>
        <Fins gaps={down(range(7, 2.8, 52.8), 28, 64)} />
        <path d={letters('TALK', 18, 45, 10.4, 'wide')} fill={ink.sink.print} />
        <path d={letters('Wi-Fi 6E', 18, 55, 7, 'bold')} fill={ink.sink.accent} />
      </Block>
      <Ic x={12} y={71} w={8} h={8} pitch={0.5} reach={0.4} lines={['PCIE']} textSize={1.2} />
      <Small at={range(12).map((i): Point => [26 + i * 2, 72])} size="0603" down />
      <Small at={range(10).map((i): Point => [28 + i * 2, 77.4])} size="0402" down />
      <path d={strokes('MOGOJ RADIO', 54, 74, 1.8)} fill="none" stroke={ink.silk} strokeWidth=".26" />
    </g>
  )
}

/** Network card: one socket, one chip, one small heat sink. */
export function NetCard() {
  const ink = useInk()
  return (
    <>
      <ShortCard w={78} />
      <Raised x={-3} y={38} w={24} h={17} up={5} radius={0.6} of={ink.tin} fill="url(#tin-down)">
        <path d={box(-3, 38, 24, 17, 0.6)} fill="url(#brush-down)" />
        <path d="M6.6 41h-5.4v4h5.4M6.6 48h-5.4v4h5.4" fill="none" stroke={ink.tin.dark} strokeWidth=".5" />
        <path d={box(9, 41.4, 9, 10, 0.4)} fill={ink.paper} />
        <path d={strokes('2.5', 13.5, 43, 2.1, { anchor: 'middle' }) + strokes('GBIT', 13.5, 47, 1.7, { anchor: 'middle' })} fill="none" stroke={ink.print} strokeWidth=".3" />
      </Raised>
      <Block corners={[[36, 32], [58, 32], [60, 34], [60, 56], [58, 58], [36, 58], [34, 56], [34, 34]]} up={4}>
        <Fins gaps={down(range(8, 2.9, 37), 34, 56)} />
      </Block>
      <path d={letters('TALK', 9, 73.6, 11, 'wide')} fill={ink.silk} />
      <Raised x={26} y={40} w={5} h={13} up={2} radius={2.4} of={ink.tin} fill="url(#tin-slant)" />
      <Small at={[...range(8).map((i): Point => [46 + i * 2.2, 66.4]), ...range(9).map((i): Point => [46 + i * 2, 72])]} size="0603" down />
      <Ic x={66} y={40} w={5.3} h={5.3} legs="sides" pitch={1.27} count={4} reach={1.2} lines={['ROM']} textSize={1.4} />
    </>
  )
}

/** Four sockets in an aluminium bar. */
export function Hub() {
  const ink = useInk()
  const cable = smooth([[2, 14], [-14, 14], [-26, 24], [-22, 42], [0, 48], [26, 48], [44, 48]])
  return (
    <>
      <GroundShadow d={box(0, 0, 112, 28, 5)} up={1.6} />
      <g fill="none" strokeLinecap="round">
        <GroundShadow d={cable} line={4.6} up={1.2} />
        <path d={cable} stroke={ink.plastic.dark} strokeWidth="4.8" />
        <path d={cable} stroke={ink.plastic.base} strokeWidth="3.8" strokeDasharray=".9 .5" />
      </g>
      <Raised x={42} y={43} w={17} h={10} up={1.6} radius={1.4} of={ink.plastic} />
      <Raised x={59} y={44.4} w={12} h={7.2} up={1.4} radius={1} of={ink.steel} fill="url(#steel-down)" />
      <Raised x={0} y={0} w={112} h={28} up={2} radius={5} of={ink.sink} fill="url(#sink-down)">
        <path d={box(0, 0, 112, 28, 5)} fill="url(#brush)" />
        {range(4).map((i) => (
          <g key={i}>
            <path d={box(9 + i * 21, 9.4, 14.2, 7.4, 0.7)} fill="url(#steel-slant)" />
            <path d={box(9.8 + i * 21, 10.2, 12.6, 5.8, 0.4)} fill="#000" />
            <path d={box(10.6 + i * 21, 10.8, 11, 2, 0.2)} fill={ink.plastic.light} />
            <path d={strokesDown(range(4, 2.5, 12.3 + i * 21), 12.9, 1.7)} stroke={ink.gold.base} strokeWidth="1" />
          </g>
        ))}
        <path d={letters('TALK', 103, 14, 6, 'wide', { turn: 90, anchor: 'middle' })} fill={ink.sink.print} />
        <circle cx="96" cy="5" r=".9" fill={ink.gold.base} />
        <path d={strokes('USB 3  5 GBIT/S', 9, 21.6, 2)} fill="none" stroke={ink.sink.print} strokeOpacity=".8" strokeWidth=".3" />
      </Raised>
    </>
  )
}

/** Four grams of paste. One pea is enough. */
export function Paste() {
  const ink = useInk()
  const night = ink.mode === 'night'
  return (
    <>
      <GroundShadow d={box(12, 2.8, 62, 15.6, 2) + box(66, 6.4, 34, 8.4, 1) + box(98, 0.6, 3.4, 20, 1.4)} up={1.1} />
      <path d={box(66, 6.4, 34, 8.4, 1)} fill="url(#plastic-down)" />
      <path d={box(98, 0.6, 3.4, 20, 1.4)} fill="url(#plastic-across)" />
      <path d={box(12, 2.8, 62, 15.6, 2)} fill={night ? '#c4cbc7' : '#ffffff'} fillOpacity={night ? 0.3 : 0.75} stroke={night ? '#dfe4e1' : '#a9b1ac'} strokeWidth=".5" />
      <path d={box(14, 4.8, 46, 11.6, 1.2)} fill={night ? '#7c8380' : '#8d9490'} />
      <path d={box(14, 4.8, 46, 4, [1.2, 1.2, 0, 0])} fill="#fff" fillOpacity=".22" />
      <path d={box(59.4, 4.2, 6.6, 12.8, 0.8)} fill={ink.plastic.dark} />
      <path d={box(20, 2.8, 36, 15.6, 0.6)} fill={ink.paper} />
      <path d={letters('COOL', 22.4, 9.6, 6.6, 'wide')} fill={ink.print} />
      <path d={letters('Mogoj Paste 4 g', 22.4, 14.6, 3.8, 'text')} fill={ink.print} />
      <path d={box(69, 0.4, 2.8, 20.4, 1)} fill={night ? '#c4cbc7' : '#dfe5e1'} fillOpacity=".8" />
      <path d={polygon([[12, 5.4], [6, 8.4], [6, 12.8], [12, 15.8]])} fill={night ? '#c4cbc7' : '#c9d0cb'} fillOpacity={night ? 0.7 : 0.9} stroke={night ? '#dfe4e1' : '#a9b1ac'} strokeWidth=".5" strokeLinejoin="round" />
      <path d={box(-3, 7.4, 10, 6.4, 1)} fill="url(#plastic-down)" />
      <path d={strokesDown(range(5, 1.6, -1), 7.8, 5.6)} stroke={ink.plastic.light} strokeWidth=".4" />
    </>
  )
}

/** One handle, sixteen bits. */
export function DriverSet() {
  const ink = useInk()
  const tray = box(0, 0, 150, 78, 4)
  return (
    <>
      <GroundShadow d={tray} up={2} />
      <path d={tray} fill="url(#plastic-slant)" />
      <path d={tray} fill="url(#grain)" />
      <path d={box(0.6, 0.6, 148.8, 76.8, 3.6)} fill="none" stroke={ink.plastic.light} strokeWidth=".7" />
      <path d={box(8, 8, 134, 20, 9)} fill={ink.plastic.dark} />
      {/* The handle lies in its trough. */}
      <Raised x={12} y={11} w={72} h={14} up={2} radius={6} of={ink.aluminium} fill="url(#alu-down)">
        <path d={strokesDown(range(26, 1.7, 20), 11.6, 12.8)} stroke={ink.aluminium.dark} strokeOpacity=".6" strokeWidth=".6" />
        <path d={box(12, 11, 6, 14, [6, 0, 0, 6])} fill={ink.plastic.base} />
      </Raised>
      <Raised x={84} y={14} w={14} h={8} up={1.4} radius={0.8} of={ink.steel} fill="url(#steel-down)" />
      <path d={box(98, 16.4, 34, 3.2, 0.4)} fill="url(#steel-down)" />
      <path d={polygon([[132, 16.4], [137, 17.6], [137, 18.4], [132, 19.6]])} fill={ink.steel.dark} />
      {/* Bits with their sizes. */}
      <path d={box(8, 34, 134, 22, 2)} fill={ink.plastic.dark} />
      {range(16).map((i) => (
        <g key={i}>
          <path d={polygon([[13 + i * 8, 38], [15 + i * 8, 36.4], [17 + i * 8, 38], [17 + i * 8, 53], [13 + i * 8, 53]])} fill="url(#steel-across)" />
          <path d={`M${12.6 + i * 8} 46h4.8`} stroke={i % 4 === 0 ? ink.gold.base : ink.steel.dark} strokeWidth="1.5" />
        </g>
      ))}
      <path d={letters('HOLD', 10, 70, 11, 'wide', { track: 0.03 })} fill={ink.mode === 'night' ? '#e6e9e1' : '#f4f6f1'} />
      <path d={letters('PH0 PH1 PH2, slots, hex, one magnet', 50, 69.6, 5, 'text')} fill={ink.gold.base} />
    </>
  )
}

/** Wrist band, coiled wire and a clip for the case. */
export function Strap() {
  const ink = useInk()
  const coil = range(17).map((i) => `M${mm(62 + i * 4.4)} 36c-2.6 0 -3.6 -14 .6 -14s4.6 14 1.8 14`).join('')
  return (
    <>
      <GroundShadow d="M8 30C8 8 54 8 54 30S8 52 8 30Z" line={13} up={1.5} />
      <path d="M8 30C8 8 54 8 54 30S8 52 8 30Z" fill="none" stroke={ink.plastic.dark} strokeWidth="13" />
      <path d="M8 30C8 8 54 8 54 30S8 52 8 30Z" fill="none" stroke={ink.plastic.base} strokeWidth="11.4" strokeDasharray="1.6 .5" />
      <path d="M8 30C8 8 54 8 54 30S8 52 8 30Z" fill="none" stroke={ink.gold.base} strokeOpacity=".8" strokeWidth=".8" strokeDasharray="3 1.4" />
      <Raised x={48} y={23} w={14} h={14} up={2} radius={2} of={ink.plastic} />
      <circle cx="55" cy="30" r="3.6" fill="url(#steel-slant)" />
      <path d={coil} fill="none" stroke={ink.plastic.dark} strokeWidth="2.6" strokeLinecap="round" />
      <path d={coil} fill="none" stroke={ink.plastic.light} strokeWidth="1.1" strokeLinecap="round" />
      <path d="M136 30h12" stroke={ink.plastic.base} strokeWidth="2.6" />
      <path d={polygon([[146, 25], [160, 24], [182, 28.6], [182, 30], [146, 30]])} fill="url(#steel-down)" />
      <path d={polygon([[146, 35], [160, 36], [182, 31.4], [182, 30], [146, 30]])} fill={ink.steel.base} />
      <path d={range(6).map((i) => `M${166 + i * 2.6} 29l1.3 1.8l1.3 -1.8`).join('')} fill="none" stroke={ink.steel.dark} strokeWidth=".6" />
      <circle cx="156" cy="30" r="2" fill={ink.steel.dark} />
      <path d={box(140, 26, 9, 8, 2)} fill={ink.gold.dark} />
      <path d={letters('HOLD', 31, 32.8, 8, 'wide', { anchor: 'middle' })} fill={ink.mode === 'night' ? '#e6e9e1' : '#2b312e'} />
    </>
  )
}

/** Reusable ties in a bundle. */
export function Ties() {
  const ink = useInk()
  return (
    <>
      {range(6).map((i) => (
        <g key={i} transform={`rotate(${(i - 2.5) * 3.4} 14 30)`}>
          <path d={box(8, 27.4, 150, 5, 2.4)} fill="#000" fillOpacity={ink.shadow * 0.7} transform="translate(1 1.6)" />
          <path d={box(8, 27.4, 150, 5, 2.4)} fill={i % 2 ? ink.plastic.base : ink.plastic.light} />
          <path d={strokesDown(range(90, 1.4, 24), 28.6, 2.6)} stroke="#000" strokeOpacity=".45" strokeWidth=".5" />
          <path d="M10 27.8h146" stroke="#fff" strokeOpacity=".2" strokeWidth=".4" />
          <Raised x={2} y={25.4} w={9} h={9} up={1.2} radius={1.6} of={ink.plastic}>
            <path d={box(4.4, 27.4, 3.4, 5, 0.6)} fill="#000" />
          </Raised>
        </g>
      ))}
      <Raised x={52} y={18.6} w={20} h={23} up={1.6} radius={1} of={{ light: '#fff', base: ink.paper, dark: '#9aa29d' }}>
        <path d={letters('HOLD', 62, 31.6, 5.6, 'wide', { anchor: 'middle' })} fill={ink.print} />
      </Raised>
    </>
  )
}

/** The screw everybody loses: M2 x 3, from above and from the side, with its post. Drawn at one unit = one millimetre. */
export function DriveScrews() {
  const ink = useInk()
  const head = (x: number, y: number, turn: number) => (
    <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${turn})`}>
      <circle cx=".25" cy=".35" r="2.6" fill="#000" fillOpacity={ink.shadow} />
      <circle r="2.5" fill="url(#steel-slant)" />
      <circle r="2.05" fill="none" stroke={ink.steel.light} strokeOpacity=".6" strokeWidth=".12" />
      <path d="M-.28 -1.2h.56l.12 .8l.8 .12v.56l-.8 .12l-.12 .8h-.56l-.12 -.8l-.8 -.12v-.56l.8 -.12Z" fill={ink.mode === 'night' ? '#0c0e0d' : '#39403c'} />
    </g>
  )
  return (
    <>
      {head(3, 3, 12)}
      {head(9.4, 3.4, 40)}
      <g transform="translate(16 .8)">
        <path d={box(0.2, 0.3, 5, 1.2, 0.3) + box(1.7, 1.4, 2, 3.2, 0.1)} fill="#000" fillOpacity={ink.shadow} />
        <path d={box(0, 0, 5, 1, [0.6, 0.6, 0.1, 0.1])} fill="url(#steel-across)" />
        <path d={box(1.5, 1, 2, 3, 0.1)} fill="url(#steel-across)" />
        <path d={range(8).map((i) => `M1.4 ${mm(1.4 + i * 0.34)}l2.2 -.18`).join('')} stroke={ink.steel.dark} strokeWidth=".13" />
      </g>
      <g transform="translate(23.4 .3)">
        <path d={polygon([[0.8, 0], [3.2, 0], [4, 1.2], [4, 2.8], [3.2, 4], [0.8, 4], [0, 2.8], [0, 1.2]])} fill="url(#gold-across)" />
        <path d={box(1, 4, 2, 1.8, 0.1)} fill={ink.gold.dark} />
        <path d="M1 0v4M3 0v4" stroke={ink.gold.dark} strokeOpacity=".6" strokeWidth=".12" />
      </g>
    </>
  )
}

