import type { Area } from '../../../data/layouts'
import { LOGO_PATH } from '../../../data/logo'
import { Screw } from '../../kit/Hardware'
import { useInk } from '../../kit/ink'
import { letters } from '../../kit/lettering'
import { circle, mm, polygon, range } from '../../kit/path'
import { Block, down, Fins } from './Sinks'

/** The cooling plate over the first M.2 slot. x, y is the middle of the drive below it. */
export function DrivePlate({ x, y }: { x: number; y: number }) {
  const ink = useInk()
  const [left, top, w, h] = [x - 45, y - 12, 86, 24]
  return (
    <g>
      <Block corners={[[left + 3, top], [left + w, top], [left + w, top + h - 6], [left + w - 6, top + h], [left, top + h], [left, top + 3]]} up={4}>
        <Fins gaps={down(range(9, 2.7, left + 56), top + 2, top + h - 6.6)} />
        <path d={letters('KEEP', left + 9.6, top + h / 2 + 5, 14.4, 'wide', { track: 0.03 })} fill={ink.sink.print} />
      </Block>
      <Screw at={[left + 4.6, top + h - 4.6]} r={1.7} />
      <Screw at={[left + w - 3.6, top + 3.6]} r={1.7} />
    </g>
  )
}

/** The sign, milled into the metal and filled with gold. */
export function Brain({ x, y, scale }: { x: number; y: number; scale: number }) {
  const ink = useInk()
  const night = ink.mode === 'night'
  return (
    <g transform={`translate(${mm(x)} ${mm(y)}) scale(${scale})`} fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={LOGO_PATH} stroke="#fff" strokeOpacity={night ? 0.16 : 0.9} strokeWidth="1.34" transform="translate(.07 .09)" />
      <path d={LOGO_PATH} stroke={night ? '#0a0c0b' : '#7d5f1c'} strokeWidth="1.36" transform="translate(-.05 -.06)" />
      <path d={LOGO_PATH} stroke={ink.gold.base} strokeWidth="1.14" />
      <path d={LOGO_PATH} stroke={ink.gold.light} strokeWidth=".3" strokeOpacity=".8" transform="translate(-.22 -.26)" />
      <path d={circle(-3, 11.4, 1.25) + circle(3, 11.4, 1.25)} fill={ink.gold.base} stroke="none" />
      <path d={circle(-3, 11.4, 0.6) + circle(3, 11.4, 0.6)} fill={night ? '#0b0d0c' : '#5c4514'} stroke="none" />
    </g>
  )
}

/** The plate over the chipset: here all gold lines meet. */
export function BrainPlate({ x, y, w, h }: Area) {
  const ink = useInk()
  const cut = Math.min(8, h * 0.13)
  const inner = 2.4
  return (
    <g>
      <Block corners={[[x + cut, y], [x + w - 3, y], [x + w, y + 3], [x + w, y + h - cut], [x + w - cut, y + h], [x + 3, y + h], [x, y + h - 3], [x, y + cut]]} up={5}>
        <path d={polygon([[x + cut + 1, y + inner], [x + w - inner - 1.6, y + inner], [x + w - inner, y + inner + 1.6], [x + w - inner, y + h - cut - 1], [x + w - cut - 1, y + h - inner], [x + inner + 1.6, y + h - inner], [x + inner, y + h - inner - 1.6], [x + inner, y + cut + 1]])} fill="none" stroke={ink.mode === 'night' ? '#fff' : '#000'} strokeOpacity=".14" strokeWidth=".35" />
        <Brain x={x + w / 2} y={y + h / 2 - h * 0.022} scale={mm(h / 27)} />
      </Block>
    </g>
  )
}
