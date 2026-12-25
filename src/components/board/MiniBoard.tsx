import { DIMM_SLOT, SLOT_START } from '../../data/layouts'
import type { Machine } from '../../lib/machine'
import { layoutOf, surfaceOf } from './onBoard'

/** The visitor's own board as a small sign: outline, socket, RAM and expansion slots in their true places. What is still free is lit. */
export function MiniBoard({ pc }: { pc: Machine }) {
  const surface = surfaceOf(pc)
  const { w, h, socket: [x, y], dimms, slots, plate } = layoutOf(surface)
  const lying = surface === 'laptop'
  return (
    <svg className="mini" viewBox={`-3 -3 ${w + 6} ${h + 6}`} aria-hidden="true">
      <rect className="mini__board" width={w} height={h} rx={lying ? 16 : 7} />
      {lying ? <rect className="mini__part" x="24" y="142" width={w - 48} height="70" rx="8" /> : <rect className={pc.socket ? 'mini__chip' : 'mini__part'} x={x - 24} y={y - 24} width="48" height="48" rx="4" />}
      {dimms.slice(0, pc.slots.length || 0).map(([left, top], i) => (
        <rect key={i} className={pc.slots[i] ? 'mini__stick' : 'mini__free'} {...(lying ? { x: left, y: top, width: 70, height: 30 } : { x: left - 4, y: top, width: 8, height: surface === 'itx' ? 136 : DIMM_SLOT.length })} rx="2" />
      ))}
      {!lying && slots.filter(({ lanes }) => lanes === 16).map((slot) => <rect key={slot.y} className="mini__part" x={SLOT_START[surface]} y={slot.y - 5} width="90" height="10" rx="2" />)}
      <rect className="mini__chip" x={plate.x} y={plate.y} width={plate.w} height={plate.h} rx="5" />
    </svg>
  )
}
