import { useInk, type Material } from '../kit/ink'
import { LOGO_PATH } from '../../data/logo'
import { box, circle, mm, range, strokesAcross, strokesDown, type Point } from '../kit/path'

const polar = (r: number, angle: number): Point => [r * Math.cos(angle), r * Math.sin(angle)]

/** A smooth line through points (Catmull-Rom, written as curves). */
export function smooth(points: readonly Point[]) {
  const at = (i: number) => points[Math.min(points.length - 1, Math.max(0, i))]!
  let d = `M${mm(at(0)[0])} ${mm(at(0)[1])}`
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    d += `C${mm(p1[0] + (p2[0] - p0[0]) / 6)} ${mm(p1[1] + (p2[1] - p0[1]) / 6)} ${mm(p2[0] - (p3[0] - p1[0]) / 6)} ${mm(p2[1] - (p3[1] - p1[1]) / 6)} ${mm(p2[0])} ${mm(p2[1])}`
  }
  return d
}

const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)
export const mix = (a: string, b: string, share: number) => '#' + [0, 1, 2].map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * share).toString(16).padStart(2, '0')).join('')

interface RotorProps { r: number; hub: number; blades?: number; of?: Material; sign?: boolean; /** Winglets: a ring that joins the tips. */ ring?: boolean }

/**
 * Hub and blades around 0, 0. Every blade is swept forward and gets narrower at the hub, like a real one.
 * The light comes from the top left, so each blade is as bright as its direction says.
 */
export function Rotor({ r, hub, blades = 9, of, sign = true, ring = false }: RotorProps) {
  const ink = useInk()
  const plastic = of ?? ink.plastic
  const turn = (Math.PI * 2) / blades
  const steps = range(6, 0.2)
  const lead = (t: number) => 0.62 * t ** 1.25
  const chord = (t: number) => turn * (0.62 + 0.34 * Math.sin(t * Math.PI * 0.62))
  const radius = (t: number) => hub * 0.96 + (r - hub * 0.96) * t
  return (
    <g>
      {range(blades).map((i) => {
        const base = i * turn - Math.PI / 2
        const front = steps.map((t) => polar(radius(t), base + lead(t)))
        const back = steps.map((t) => polar(radius(t), base + lead(t) - chord(t)))
        const inner = steps.map((t) => polar(radius(t), base + lead(t) - chord(t) * 0.42))
        const bright = (Math.cos(base + 0.2 + Math.PI * 0.75) + 1) / 2
        const face = mix(plastic.dark, plastic.light, 0.3 + bright * 0.55)
        // From the tip of one edge the outline follows the circle to the other edge.
        const close = (edge: Point[]) => `A${mm(r)} ${mm(r)} 0 0 0 ${mm(edge.at(-1)![0])} ${mm(edge.at(-1)![1])}${smooth(edge.toReversed()).replace(/^M[-\d.]+ [-\d.]+/, '')}Z`
        return (
          <g key={i}>
            <path d={smooth(front) + close(back)} fill={face} />
            <path d={smooth(front) + close(inner)} fill={mix(face, plastic.light, 0.28 + bright * 0.2)} fillOpacity=".55" />
            <path d={smooth(front)} fill="none" stroke={mix(plastic.light, '#ffffff', 0.1 + bright * 0.35)} strokeWidth={mm(r * 0.011)} />
            <path d={smooth(back)} fill="none" stroke="#000" strokeOpacity=".55" strokeWidth={mm(r * 0.016)} />
          </g>
        )
      })}
      {ring && <circle r={mm(r - r * 0.02)} fill="none" stroke={mix(plastic.base, plastic.light, 0.6)} strokeWidth={mm(r * 0.045)} />}
      <circle cx={mm(hub * 0.08)} cy={mm(hub * 0.1)} r={mm(hub * 1.07)} fill="#000" fillOpacity=".5" />
      <circle r={hub} fill="url(#plastic-slant)" />
      <circle r={mm(hub * 0.9)} fill="none" stroke={plastic.light} strokeOpacity=".7" strokeWidth={mm(hub * 0.03)} />
      {sign && <path d={LOGO_PATH} transform={`translate(0 ${mm(-hub * 0.05)}) scale(${mm(hub / 17)})`} fill="none" stroke={ink.gold.base} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />}
    </g>
  )
}

/** A case fan from the front, drawn from 0, 0 to size, size. */
export function CaseFan({ size, blades = 9, frame }: { size: 92 | 120 | 140; blades?: number; frame?: Material }) {
  const ink = useInk()
  const holes = { 92: 82.5, 120: 105, 140: 124.5 }[size]
  const c = size / 2
  const of = frame ?? ink.plastic
  const r = c * 0.945
  const at: Point[] = [-1, 1].flatMap((sx) => [-1, 1].map((sy): Point => [c + (sx * holes) / 2, c + (sy * holes) / 2]))
  return (
    <g>
      <path d={box(0, 0, size, size, size * 0.055) + circle(c, c, r)} fillRule="evenodd" fill={of.base} />
      <path d={box(0, 0, size, size, size * 0.055) + circle(c, c, r)} fillRule="evenodd" fill="url(#lit)" />
      <path d={box(0.3, 0.3, size - 0.6, size - 0.6, size * 0.052)} fill="none" stroke={of.light} strokeWidth=".6" />
      <circle cx={c} cy={c} r={r} fill={ink.mode === 'night' ? '#040505' : '#101312'} />
      {/* The struts behind the blades hold the motor. */}
      <g stroke={ink.plastic.base} strokeWidth={mm(size * 0.035)}>
        {range(4).map((i) => <path key={i} d={`M${c} ${c}L${mm(c + Math.cos(0.5 + (i * Math.PI) / 2) * r)} ${mm(c + Math.sin(0.5 + (i * Math.PI) / 2) * r)}`} />)}
      </g>
      <g transform={`translate(${c} ${c})`}>
        <Rotor r={r - 1.6} hub={size * 0.17} blades={blades} />
      </g>
      <circle cx={c} cy={c} r={mm(r)} fill="none" stroke="#000" strokeOpacity=".7" strokeWidth="1" />
      <path d={`M${mm(c - r * 0.95)} ${mm(c + r * 0.32)}A${mm(r)} ${mm(r)} 0 0 1 ${mm(c + r * 0.32)} ${mm(c - r * 0.95)}`} fill="none" stroke={of.light} strokeOpacity=".8" strokeWidth=".7" />
      {/* Rubber corners, so that nothing hums. */}
      {at.map(([x, y]) => (
        <g key={`${x} ${y}`}>
          <circle cx={x} cy={y} r={size * 0.036} fill={of.dark} />
          <circle cx={x} cy={y} r={size * 0.036} fill="none" stroke={of.light} strokeOpacity=".6" strokeWidth=".4" />
          <circle cx={x} cy={y} r="2.2" fill="#000" />
        </g>
      ))}
    </g>
  )
}

/** Wire rings in front of a fan. */
export function Grill({ r, rings = 6, spokes = 4 }: { r: number; rings?: number; spokes?: number }) {
  const ink = useInk()
  const step = (r - r * 0.22) / rings
  const d = range(rings + 1, step, r * 0.22).map((v) => circle(0, 0, v)).join('') + range(spokes).map((i) => {
    const [x, y] = polar(r, (i * Math.PI * 2) / spokes + Math.PI / 4)
    return `M${mm(x * 0.22)} ${mm(y * 0.22)}L${mm(x)} ${mm(y)}`
  }).join('')
  return (
    <g fill="none">
      <path d={d} stroke="#000" strokeOpacity=".6" strokeWidth="1.7" transform="translate(.8 1)" />
      <path d={d} stroke={ink.steel.dark} strokeWidth="1.5" />
      <path d={d} stroke={ink.steel.base} strokeWidth=".9" />
      <path d={d} stroke={ink.steel.light} strokeOpacity=".7" strokeWidth=".3" transform="translate(-.25 -.25)" />
    </g>
  )
}

/** Round vent holes over an area: every second row stands between the others, like a honeycomb. */
export const vents = (columns: number, rows: number, step: number, x: number, y: number): Point[] => range(rows).flatMap((row) => range(columns - (row % 2)).map((column): Point => [x + column * step + (row % 2) * step * 0.5, y + row * step * 0.866]))

/** A case fan from its narrow side, 25 mm: two flanges, the round barrel between them, and the two arrows that say where the air goes and which way it turns. */
export function FanEdge({ size }: { size: 120 | 140 }) {
  const ink = useInk()
  const { light, base, dark } = ink.plastic
  const edge = (size - { 120: 105, 140: 124.5 }[size]) / 2
  const middle = size / 2
  return (
    <g>
      <path d={box(1, 1, 24, size, 1.4)} fill="#000" fillOpacity={ink.shadow * 0.8} transform="translate(1 1.4)" />
      {/* The barrel is a cylinder on its side: bright above the middle, dark below. */}
      <linearGradient id="barrel-down" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={dark} />
        <stop offset=".3" stopColor={mix(base, light, 0.7)} />
        <stop offset=".62" stopColor={base} />
        <stop offset="1" stopColor={dark} />
      </linearGradient>
      <path d={box(3, 2, 19, size - 4)} fill="url(#barrel-down)" />
      <path d={strokesDown([4.7, 20.3], 2, size - 4)} stroke="#000" strokeOpacity=".45" strokeWidth="1.4" />
      {/* Four tubes for the screws join the flanges, two of them on this side. */}
      {[edge, size - edge].map((y) => (
        <g key={y}>
          <path d={box(3, y - 4.6, 19, 9.8)} fill="#000" fillOpacity=".45" />
          <path d={box(3, y - 4.2, 19, 8.4)} fill="url(#plastic-down)" />
          <path d={strokesAcross([y - 2.4], 3, 19)} stroke={light} strokeWidth=".7" />
        </g>
      ))}
      {[0, 21].map((x) => (
        <g key={x}>
          <path d={box(x, 0, 4, size, 0.9)} fill="url(#plastic-across)" />
          <path d={strokesDown([x + 0.25], 0.9, size - 1.8)} stroke={mix(light, '#ffffff', 0.18)} strokeWidth=".4" />
          <path d={strokesDown([x + 3.8], 0.9, size - 1.8)} stroke="#000" strokeOpacity=".6" strokeWidth=".4" />
        </g>
      ))}
      <path d={`M17.4 ${middle - 9}h-9.6m3.4 -3.2l-3.4 3.2l3.4 3.2M12.5 ${middle + 1}v9.6m-3.2 -3.4l3.2 3.4l3.2 -3.4`} fill="none" stroke={mix(light, '#ffffff', ink.mode === 'night' ? 0.35 : 0.5)} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}
