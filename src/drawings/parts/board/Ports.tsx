import { useInk } from '../../kit/ink'
import { strokes } from '../../kit/lettering'
import { Raised } from '../../kit/Package'
import { box, mm, range, strokesAcross, strokesDown } from '../../kit/path'

interface ShellProps { y: number; w: number; depth: number; windows?: number; label?: string; low?: boolean }

/** A metal socket housing seen from above: folded sheet steel with spring tongues that press on the plug. It looks out over the edge of the board. */
function Shell({ y, w, depth, windows = 2, label, low = false }: ShellProps) {
  const ink = useInk()
  const x = -2.4
  const step = w / windows
  const tongues = range(windows, step, y + step / 2)
  return (
    <g>
      <path d={box(x + 1, y + 0.9, depth + (low ? 0.8 : 2.4), w + (low ? 0.4 : 1.6), 0.5)} fill="#000" fillOpacity={ink.shadow * 0.9} />
      <path d={strokesAcross([y + 1.2, y + w - 1.2], x + depth * 0.35, 0.01)} stroke={ink.tin.dark} strokeWidth="2.6" strokeLinecap="round" />
      <path d={box(x, y, depth, w, 0.4)} fill="url(#tin-down)" />
      <path d={box(x, y, depth, w, 0.4)} fill="url(#brush-down)" />
      <path d={`M${x} ${mm(y - 0.5)}h1.1v${mm(w + 1)}h-1.1Z`} fill={ink.tin.light} />
      <path d={`M${x + 1.1} ${mm(y - 0.3)}v${mm(w + 0.6)}`} stroke={ink.tin.dark} strokeWidth=".2" />
      {/* Spring tongues: cut out on three sides. */}
      <path d={tongues.map((cy) => `M${x + 6.6} ${mm(cy - step * 0.24)}h-4.2v${mm(step * 0.48)}h4.2`).join('')} fill="none" stroke={ink.mode === 'night' ? '#20262a' : '#59605d'} strokeWidth=".42" />
      <path d={tongues.map((cy) => box(x + 2.9, cy - step * 0.16, 2.6, step * 0.32, 0.2)).join('')} fill={ink.tin.light} fillOpacity=".7" />
      {/* The fold of the sheet, closed like a dovetail. */}
      <path d={`M${mm(x + depth - 5.4)} ${mm(y + w / 2)}h5.4M${mm(x + depth - 4.2)} ${mm(y + w / 2 - 1.2)}l1.6 .5v1.4l-1.6 .5Z`} fill="none" stroke={ink.tin.dark} strokeWidth=".22" />
      <path d={`M${mm(x + depth - 0.16)} ${mm(y + 0.3)}v${mm(w - 0.6)}`} stroke={ink.tin.dark} strokeWidth=".3" />
      <path d={`M${x + 1.2} ${mm(y + 0.18)}h${mm(depth - 1.6)}`} stroke="#fff" strokeOpacity=".7" strokeWidth=".22" />
      {label && (
        <g>
          <path d={box(x + depth - 13.4, y + 2.2, 7, w - 4.4, 0.3)} fill={ink.paper} />
          <path d={strokesAcross(range(18, 0.52, y + 3.2).filter((_, i) => i % 5 !== 2 && y + 3.2 + i * 0.52 < y + w - 3), x + depth - 12.6, 2.6)} stroke={ink.print} strokeWidth=".26" />
          <path d={strokes(label, x + depth - 8.6, y + w / 2, 1.05, { turn: -90, anchor: 'middle' })} fill="none" stroke={ink.print} strokeWidth=".15" />
        </g>
      )}
    </g>
  )
}

/** The audio sockets: one block of black plastic with a step for every jack. */
function Audio({ y }: { y: number }) {
  const ink = useInk()
  return (
    <Raised x={-1.6} y={y} w={20} h={28} up={5} radius={0.6} of={ink.plastic} fill="url(#plastic-slant)">
      <path d={range(3, 9, y + 1.4).map((v) => box(1.6, v, 14.6, 7.6, 0.5)).join('')} fill={ink.plastic.base} />
      <path d={range(3, 9, y + 1.4).map((v) => `M1.8 ${mm(v + 7.4)}V${mm(v + 0.2)}H16`).join('')} fill="none" stroke={ink.plastic.light} strokeWidth=".24" />
      <path d={`M-1.6 ${mm(y + 0.5)}h1.5v27h-1.5Z`} fill={ink.tin.base} />
      <path d={strokesDown([3, 13.4], y + 1.4, 25.2)} stroke={ink.plastic.dark} strokeWidth=".3" />
      <path d={strokes('IN', 8.4, y + 4.4, 1.5, { anchor: 'middle' }) + strokes('OUT', 8.4, y + 13.4, 1.5, { anchor: 'middle' }) + strokes('MIC', 8.4, y + 22.4, 1.5, { anchor: 'middle' })} fill="none" stroke={ink.plastic.light} strokeWidth=".22" />
    </Raised>
  )
}

/** The rear panel from top to bottom: picture, USB, network with USB, more USB, sound. */
export function RearPorts() {
  return (
    <g>
      <Shell y={13.4} w={15.2} depth={13.4} windows={1} low />
      <Shell y={31.4} w={16.4} depth={14.6} windows={1} low />
      <Shell y={51.4} w={14.6} depth={20} />
      <Shell y={69} w={14.6} depth={20} />
      <Shell y={87} w={16.6} depth={24} label="2.5 GBIT" />
      <Shell y={106.8} w={14.6} depth={20} />
      <Audio y={125} />
    </g>
  )
}

/** The small board has room for fewer. */
export function RearPortsSmall() {
  return (
    <g>
      <Shell y={14} w={15.2} depth={13.4} windows={1} low />
      <Shell y={33} w={14.6} depth={20} />
      <Shell y={51} w={16.6} depth={20} label="2.5 GBIT" />
      <Shell y={71} w={14.6} depth={20} />
      <Audio y={91} />
    </g>
  )
}
