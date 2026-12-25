import type { Memory, Ram } from '../data/products'
import { box, range } from '../drawings/kit/path'
import { Picture, sizeOf, type Millimetres } from './Picture'

/** From the module drawings of the standards, in mm from the left end of the stick: where the notch is and where the contacts stand. */
const LONG = 0.85
const SHORT = 0.5
const STICKS: Record<Ram['form'], Record<Memory, { notch: number; pitch: number; contacts: readonly number[] }>> = {
  DIMM: {
    DDR4: { notch: 72.25, pitch: LONG, contacts: [...range(77, LONG, 3.35), ...range(67, LONG, 73.9)] },
    DDR5: { notch: 68.1, pitch: LONG, contacts: [...range(75, LONG, 3.35), ...range(69, LONG, 72.2)] },
  },
  'SO-DIMM': {
    DDR4: { notch: 38.4, pitch: SHORT, contacts: range(130, SHORT, 2.55).filter((x) => Math.abs(x - 38.4) > 0.95) },
    DDR5: { notch: 33.2, pitch: SHORT, contacts: range(131, SHORT, 2.3).filter((x) => Math.abs(x - 33.2) > 0.95) },
  },
}

/** How much of the stick this detail shows, in mm. */
const WIDTH = 54
const HEIGHT = 12.4

/** Why the wrong RAM does not go in: the notch of the stick above, the key of the slot below, and the gap between them. */
export function NotchView({ ram, slot }: { ram: Ram; slot: Memory }) {
  const { h, margin } = sizeOf(ram.pictures[0])
  const { notch } = STICKS[ram.form][ram.memory]
  const { notch: key, pitch, contacts } = STICKS[ram.form][slot]
  const from = (notch + key) / 2 - WIDTH / 2
  const [n, k] = [notch - from, key - from]
  const springs = contacts.map((x) => x - from).filter((x) => x > 0.4 && x < WIDTH - 0.4)
  return (
    <figure className="notch" style={{ '--from': from + margin, '--rise': h + margin - HEIGHT, '--window': WIDTH, '--shown': HEIGHT } as Millimetres}>
      <div className="notch__stick"><Picture name={ram.pictures[0]} /></div>
      <svg viewBox={`0 0 ${WIDTH} 16.6`} aria-hidden="true">
        <path className="notch__slot" d={box(-1, 6.6, WIDTH + 2, 9.4, 0)} />
        <path className="notch__pins" d={springs.map((x) => `M${x.toFixed(2)} 8.2v6`).join('')} strokeWidth={pitch * 0.5} />
        <path className="notch__key" d={box(k - 0.65, 5.4, 1.3, 10.6, 0.3)} />
        <path className="notch__gap" d={`M${n} -3V2.6H${k}V5`} />
        <text x={Math.max(n, k) + 1.4} y="4">{Math.abs(n - k).toFixed(0)} mm</text>
      </svg>
      <figcaption>Above: the notch of this {ram.memory} stick. Below: the key in your {slot} slot.</figcaption>
    </figure>
  )
}
