import { GroundShadow, useInk } from '../kit/ink'
import { letters, strokes } from '../kit/lettering'
import { Raised } from '../kit/Package'
import { box, mm, polygon, range, strokesDown, type Point } from '../kit/path'
import { Contacts, Small, Vias } from '../kit/Smd'
import { mix, Rotor } from './Fan'

export interface GraphicsProps { length: number; fans: 1 | 2 | 3; memory: string }

/** Where the power sockets stand on the upper edge. The small card lives from the slot alone, the others need one or two plugs. */
export const socketsOf = (length: number, fans: number) => range(fans - 1).map((i) => length - 46 - i * 21).reverse()

/** A graphics card from the fan side: 120 mm high, bracket on the left, contacts below. */
export function Graphics({ length, fans, memory }: GraphicsProps) {
  const ink = useInk()
  const night = ink.mode === 'night'
  const r = fans === 1 ? 45 : fans === 2 ? 44 : 43
  const spare = length - 8 - fans * 2 * r
  const step = 2 * r + (fans > 1 ? spare / (fans + 0.6) : 0)
  const first = fans === 1 ? length * 0.47 : 6 + r + (length - 8 - 2 * r - (fans - 1) * step) / 2
  const centres = range(fans).map((i): Point => [first + i * step, 53])
  const top = 3
  const bottom = 105
  const cut = 9
  const sockets = socketsOf(length, fans)
  // The shroud makes room for the plugs.
  const [from = 0] = sockets
  const gap: Point[] = sockets.length ? [[from - 3, top], [from - 1, top + 3.4], [length - 27, top + 3.4], [length - 25, top]] : []
  const shroud = polygon([[4, top + 7], [11, top], ...gap, [length - cut - 8, top], [length, top + cut + 6], [length, bottom - 16], [length - 12, bottom], [15, bottom], [4, bottom - 9]])
  const pcb = `M4 10H${length - 17}V112H126V120H53.6V113.4a.95 .95 0 0 0 -1.9 0V120H39.6V112H4Z`
  return (
    <>
      <GroundShadow d={shroud} up={2} />
      <path d={pcb} fill={night ? '#131715' : '#1f6b46'} />
      <path d={pcb} fill="none" stroke={ink.laminate} strokeWidth=".4" />
      <Vias at={range(Math.floor((length - 26) / 5)).map((i): Point => [8 + i * 5, 109 + (i % 2) * 1.2])} size={0.6} />
      <Small at={range(14).map((i): Point => [60 + i * 4.6, 108.4])} size="0603" down />
      <Contacts xs={[...range(11, 1, 41), ...range(70, 1, 55.2)]} y={113.2} length={6} width={0.7} />
      {length > 200 && <path d={strokes('ONE MOMENT, PICTURES ARE COMING', 134, 107.6, 1.5)} fill="none" stroke={ink.silk} strokeOpacity=".6" strokeWidth=".2" />}
      {sockets.map((x) => <SocketSide key={x} x={x} />)}
      {/* The cooler: dark fins, seen in the openings around the fans. */}
      <path d={shroud} fill={night ? '#0b0d0c' : '#2a302d'} />
      <path d={strokesDown(range(Math.floor((length - 26) / 1.9), 1.9, 14), top + 3, bottom - top - 6)} stroke={night ? '#6d7470' : '#cfd5d1'} strokeWidth=".62" />
      <path d={[30, 53, 76].map((y) => `M12 ${y}H${length - 10}`).join('')} stroke={ink.copper.base} strokeWidth="5.4" />
      <path d={[30, 53, 76].map((y) => `M12 ${y - 1.4}H${length - 10}`).join('')} stroke={ink.copper.light} strokeWidth="1.1" strokeOpacity=".8" />
      <path d={strokesDown(range(Math.floor((length - 26) / 1.9), 1.9, 14), top + 3, bottom - top - 6)} stroke={night ? '#6d7470' : '#cfd5d1'} strokeWidth=".4" strokeOpacity=".55" />
      <Shell shroud={shroud} centres={centres} r={r} length={length} top={top} bottom={bottom} />
      {centres.map(([x, y], i) => (
        <g key={x} transform={`translate(${mm(x)} ${y})`}>
          <circle r={r + 0.6} fill="#000" fillOpacity=".62" />
          <Rotor r={r - 1.2} hub={14.5} blades={i % 2 ? 11 : 11} ring />
          <circle r={r + 0.4} fill="none" stroke={mix(ink.plastic.base, ink.plastic.light, 0.8)} strokeWidth="1" />
        </g>
      ))}
      <Names length={length} centres={centres} r={r} memory={memory} />
      {/* The bracket: folded steel that is screwed to the case. */}
      <path d={box(-1, -3, 2.4, 121, 0.4)} fill="url(#steel-across)" />
      <path d="M-11 -3h12.4v1.6h-12.4Z" fill="url(#steel-down)" />
      <path d="M1.4 12h3.4M1.4 100h3.4" stroke={ink.steel.dark} strokeWidth="2.4" />
    </>
  )
}

/** A power socket opens upwards. From this side it is a plain block with a ramp for the clip. */
function SocketSide({ x }: { x: number }) {
  const { plastic } = useInk()
  return (
    <Raised x={x} y={-2.8} w={18} h={11} up={1.4} radius={0.4} of={plastic} fill="url(#plastic-down)">
      <Raised x={x + 5.1} y={-2} w={7.8} h={3.4} up={1} radius={0.3} of={plastic} />
    </Raised>
  )
}

/** The shroud leaves the round openings and some slanted windows free. */
function Shell({ shroud, centres, r, length, top, bottom }: { shroud: string; centres: readonly Point[]; r: number; length: number; top: number; bottom: number }) {
  const ink = useInk()
  const ring = ([x, y]: Point) => `M${mm(x - r)} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
  const last = centres.at(-1)![0] + r
  const room = length - last
  const windows = room > 22 ? [0, 1, 2].map((i) => polygon([[last + 6 + i * 6.4, top + 24], [last + 9.4 + i * 6.4, top + 24], [last + 9.4 + i * 6.4 - 0, bottom - 34], [last + 6 + i * 6.4, bottom - 34]])).filter((_, i) => last + 9.4 + i * 6.4 < length - 6) : []
  const d = shroud + centres.map(ring).join('') + windows.join('')
  return (
    <g>
      <path d={d} fillRule="evenodd" fill="url(#plastic-slant)" />
      <path d={d} fillRule="evenodd" fill="url(#grain)" />
      <path d={shroud} fill="none" stroke={ink.plastic.light} strokeWidth=".7" />
      {/* Folded planes between the fans. */}
      {centres.slice(1).map(([x], i) => {
        const m = (x + centres[i]![0]) / 2
        return (
          <g key={x}>
            <path d={polygon([[m - 15, top + 0.4], [m + 15, top + 0.4], [m + 3.4, top + 25], [m - 3.4, top + 25]])} fill="url(#sink-down)" />
            <path d={polygon([[m - 15, bottom - 0.4], [m + 15, bottom - 0.4], [m + 3.4, bottom - 25], [m - 3.4, bottom - 25]])} fill="url(#sink-down)" />
            <path d={`M${mm(m - 15)} ${top + 0.6}L${mm(m - 3.4)} ${top + 25}M${mm(m - 15)} ${bottom - 0.6}L${mm(m - 3.4)} ${bottom - 25}`} stroke="#fff" strokeOpacity=".3" strokeWidth=".4" />
          </g>
        )
      })}
    </g>
  )
}

function Names({ length, centres, r, memory }: { length: number; centres: readonly Point[]; r: number; memory: string }) {
  const ink = useInk()
  const right = centres.at(-1)![0] + r
  const single = centres.length === 1
  return (
    <g>
      <path d={letters('SEE', 13, 99.4, single ? 10 : 9.4, 'wide')} fill={ink.mode === 'night' ? '#e6e9e1' : '#f4f6f1'} />
      <path d={letters(memory, single ? length - 15 : Math.min(length - 13, right + 2), 100.4, single ? 8 : 7.4, 'bold', { anchor: 'end' })} fill={ink.gold.base} />
    </g>
  )
}
