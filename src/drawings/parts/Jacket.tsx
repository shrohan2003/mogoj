import { GroundShadow, useInk } from '../kit/ink'
import { letters } from '../kit/lettering'
import { box, mm, polygon, range } from '../kit/path'
import { Contacts } from '../kit/Smd'
import { dimmOutline } from './Dimm'

/** The same memory module in an aluminium jacket. Below it the contacts and the notch stay visible. */
export function JacketDimm({ generation, size, speed }: { generation: 'DDR4' | 'DDR5'; size: string; speed: string }) {
  const ink = useInk()
  const night = ink.mode === 'night'
  const outline = dimmOutline(generation)
  const [left, right] = generation === 'DDR4' ? [77, 67] : [75, 69]
  const shell = polygon([[-0.8, 0.6], [5, -2.6], [46, -2.6], [49, -0.6], [84.4, -0.6], [87.4, -2.6], [128.4, -2.6], [134.2, 0.6], [134.2, 12], [132, 13.4], [132, 23.6], [134.2, 25], [134.2, 25.6], [132.4, 26.6], [1, 26.6], [-0.8, 25.6], [-0.8, 25], [1.4, 23.6], [1.4, 13.4], [-0.8, 12]])
  const slots = [...range(11, 3, 7.6), ...range(11, 3, 95.8)]
  return (
    <>
      <GroundShadow d={outline} />
      <path d={outline} fill="url(#mask)" />
      <path d="M0 26.4H133.35V31.25H0Z" fill={ink.gap} />
      <Contacts xs={[...range(left!, 0.85, 3.35), ...range(right!, 0.85, 133.35 - 3.35 - (right! - 1) * 0.85)]} y={28.35} length={2.6} width={0.62} />
      <path d={outline} fill="none" stroke={ink.laminate} strokeWidth=".3" />
      <path d={shell} fill="#000" fillOpacity={ink.shadow} transform="translate(.5 .8)" />
      <path d={shell} fill="url(#alu-down)" />
      <path d={shell} fill="url(#brush)" />
      {/* Open comb at the top: here the warm air leaves. */}
      <path d={slots.map((x) => polygon([[x, 1], [x + 1.6, 1], [x + 0.4, 6], [x - 1.2, 6]])).join('')} fill={night ? '#121514' : '#4a524e'} />
      <path d={slots.map((x) => `M${mm(x + 1.8)} 1l-1.2 5`).join('')} stroke="#fff" strokeOpacity=".5" strokeWidth=".2" />
      <path d={polygon([[1.6, 20.6], [44, 20.6], [47.4, 24.2], [131.6, 24.2], [131.6, 26], [1.6, 26]])} fill="#000" fillOpacity=".13" />
      <path d="M1.6 20.6H44L47.4 24.2H131.6" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth=".3" />
      <path d={shell} fill="none" stroke={ink.aluminium.light} strokeOpacity={night ? 0.55 : 1} strokeWidth=".35" />
      <g fill={night ? '#141816' : '#232926'}>
        <path d={letters('REMEMBER', 8, 18, 11, 'wide', { track: 0.02 })} />
        <path d={letters(size, 125.4, 18, 11, 'bold', { anchor: 'end' })} />
        <path d={letters(speed, 50, 23, 3.8, 'bold') + letters('MOGOJ', 125.4, 23, 3.4, 'wide', { anchor: 'end', track: 0.04 })} />
      </g>
      <path d={box(49, 1.4, 35.4, 1.2, 0.6)} fill={ink.gold.base} />
    </>
  )
}
