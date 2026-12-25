import { GroundShadow, useInk } from '../kit/ink'
import { letters, strokes } from '../kit/lettering'
import { codeSquare, Ic, MemoryChip } from '../kit/Package'
import { box, mm, polylines, range, scatter, type Area, type Point } from '../kit/path'
import { Contacts, ResistorArrays, Small, Traces, Vias } from '../kit/Smd'
import { Coil } from '../kit/Hardware'

/** Laptop memory: 69.6 x 30 mm. Again the notch decides. */
const STANDARDS = { DDR4: { notch: 38.4, contacts: 130 }, DDR5: { notch: 33.2, contacts: 131 } } as const

export function SoDimm({ generation, size, speed }: { generation: keyof typeof STANDARDS; size: string; speed: string }) {
  const ink = useInk()
  const { notch, contacts } = STANDARDS[generation]
  const five = generation === 'DDR5'
  const side = (x: number, way: 1 | -1) => (way > 0 ? `V8h-.9a1 1 0 0 0 -1 1v2.1a1 1 0 0 0 1 1h.9` : `V12.1h.9a1 1 0 0 0 1 -1v-2.1a1 1 0 0 0 -1 -1H${x}`)
  const outline = `M.6 0H69a.6 .6 0 0 1 .6 .6${side(69.6, 1)}V30H${notch + 0.55}V26.4a.55 .55 0 0 0 -1.1 0V30H0${side(0, -1)}V.6A.6 .6 0 0 1 .6 0Z`
  const places: Area[] = (five ? [5.6, 15.4, 45.4, 55.2] : [6.2, 16.6, 43.2, 53.6]).map((x) => ({ x, y: 10.6, w: 7.55, h: 11.2 }))
  const from = (69.6 - (contacts - 1) * 0.5) / 2
  const teeth = range(contacts, 0.5, from).filter((x) => Math.abs(x - notch) > 0.95)
  const nearest = (x: number) => teeth.reduce((best, tooth) => (Math.abs(tooth - x) < Math.abs(best - x) ? tooth : best), teeth[0]!)
  const lines = places.flatMap(({ x }) => [1.4, 3.8, 6.2].flatMap((off): Point[][] => [-0.25, 0.25].map((d) => [[x + off + d, 22.4], [x + off + d, 26], [nearest(x + off + d * 1.8), 26.8], [nearest(x + off + d * 1.8), 27.4]])))
  return (
    <>
      <GroundShadow d={outline} up={0.7} />
      <path d={outline} fill="url(#mask)" />
      <path d="M0 26.6H69.6V30H0Z" fill={ink.gap} />
      <Traces d={polylines(lines)} width={0.2} gap={0.16} bright />
      <Vias at={scatter({ x: 2, y: 1, w: 66, h: 21 }, 1.7, 700, 13, [...places, { x: 7, y: 0, w: 54, h: 9.6 }], 0.7)} size={0.4} />
      <Contacts xs={teeth} y={27.2} length={2.5} width={0.35} />
      <path d={outline} fill="none" stroke={ink.laminate} strokeWidth=".3" />
      <path d="M.6 .16H69" stroke="#fff" strokeOpacity=".22" strokeWidth=".14" />
      {[2, 67.6].map((x) => <g key={x}><circle cx={x} cy="24.1" r="1.25" fill={ink.gold.base} /><circle cx={x} cy="24.1" r=".9" fill={ink.mode === 'night' ? '#050606' : '#dfe3dd'} /></g>)}
      <Small at={places.flatMap(({ x, y }) => [2, 5, 8.4].map((off): Point => [x + 8.6, y + off]))} down />
      <ResistorArrays at={places.flatMap(({ x }) => [1.4, 3.8, 6.2].map((off): Point => [x + off, 24.6]))} />
      {five ? (
        <>
          <Ic x={31.6} y={13.4} w={4.6} h={4.6} pitch={0.45} reach={0.25} lines={['PMIC']} textSize={0.9} />
          <Coil x={26} y={12} size={3} height={2.7} mark="1R0" />
          <Coil x={39.4} y={12} size={3} height={2.7} mark="1R0" />
          <Small at={range(5).map((i): Point => [31 + i * 1.5, 20.2])} down />
        </>
      ) : (
        <>
          <Ic x={33.2} y={12.6} w={3} h={2} legs="ends" pitch={0.65} reach={0.3} lines={['SPD']} textSize={0.7} />
          <Small at={range(5).map((i): Point => [31.6 + i * 1.5, 18])} down />
        </>
      )}
      {places.map((place, i) => <MemoryChip key={place.x} {...place} seed={80 + i} lines={['MOGOJ', size === '8 GB' ? '1G16' : '2G8', '2641', `K${i + 1}`]} />)}
      <path d={box(7.2, 1.3, 53.6, 8.2, 0.7)} fill="#000" fillOpacity={ink.shadow} transform="translate(.15 .2)" />
      <path d={box(7.2, 1.3, 53.6, 8.2, 0.7)} fill={ink.paper} />
      <path d={box(7.2, 1.3, 11, 8.2, [0.7, 0, 0, 0.7])} fill={ink.print} />
      <path d={letters(size.replace(' GB', ''), 12.7, 5.7, 4.8, 'bold', { anchor: 'middle' }) + letters('GB', 12.7, 8.4, 2.3, 'wide', { anchor: 'middle' })} fill={ink.gold.light} />
      <path d={letters('MOGOJ', 19.8, 4.5, 2.9, 'wide', { track: 0.03 }) + letters(speed, 19.8, 7, 2.3, 'bold') + letters(five ? '262 contacts, laptop' : '260 contacts, laptop', 19.8, 8.8, 1.5, 'text')} fill={ink.print} />
      <path d={codeSquare(54.4, 2.2, 5.2, 14, 6)} fill="none" stroke={ink.print} strokeWidth={mm(5.2 / 14)} />
      <path d={strokes('MGJ-S', 44, 2.6, 1) + strokes('2026 48', 44, 4.4, 1)} fill="none" stroke={ink.print} strokeWidth=".14" />
      <path d={outline} fill="url(#lit)" fillOpacity=".35" />
    </>
  )
}
