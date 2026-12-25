import type { DepartmentId } from '../../data/departments'
import { LAPTOP, LAYOUTS, THINK_SIGNS, type Area, type Form, type Layout, type Point, type Sign } from '../../data/layouts'
import type { PictureName } from '../../data/pictures'
import type { Cooler, Memory, Product, Socket } from '../../data/products'
import { formOf, type Machine } from '../../lib/machine'

/** What lies on the bench: one of three boards, or an open laptop. */
export type Surface = Form | 'laptop'
export const layoutOf = (surface: Surface): Layout => (surface === 'laptop' ? LAPTOP : LAYOUTS[surface])

export interface Placed {
  name: PictureName
  /** Where its own zero point (or its middle) lands on the board, in mm. */
  at: Point
  /** From where it comes when it clicks in. */
  enter?: 'above' | 'left' | 'right'
  turn?: 90
}

const lower = <T extends string>(text: T) => text.toLowerCase() as Lowercase<T>

/** The word on the lid of the processor. Its size depends on the lid. */
export function thinkSign(surface: Surface, socket: Socket): Sign {
  const [x, y] = layoutOf(surface).socket
  const { size, up } = THINK_SIGNS[socket]
  return { text: 'THINK', x, y: y - up, size, middle: true }
}

/** Sockets and RAM slots: they belong to the board and lie under everything that is put in. */
export function fixtures(surface: Surface, socket: Socket | null, memory: Memory | null, soldered: boolean): Placed[] {
  const layout = layoutOf(surface)
  const kind = lower(memory ?? 'DDR4')
  if (surface === 'laptop') return [{ name: soldered ? 'slots-soldered' : `slots-so-${kind}`, at: [57, 67] }]
  return [...layout.dimms.map((at): Placed => ({ name: `slot-${kind}`, at })), ...(socket ? [{ name: `socket-${lower(socket)}`, at: layout.socket } as Placed] : [])]
}

export const chip = (surface: Surface, socket: Socket): Placed => ({ name: `chip-${lower(socket)}`, at: layoutOf(surface).socket, enter: 'above' })

/** RAM in one slot, counted from the processor. */
export function stick(surface: Surface, slot: number, memory: Memory | null, jacket: boolean): Placed {
  const [x, y] = layoutOf(surface).dimms[slot]!
  const kind = lower(memory ?? 'DDR4')
  if (surface === 'laptop') return { name: `so-${kind}-16`, at: [x + 34.8, y + 13.6], enter: 'above' }
  return { name: jacket ? `stick-${kind}` : 'stick-bare', at: [x, y], enter: 'above' }
}

export const freeDrivePlace = (surface: Surface) => layoutOf(surface).m2.at(-1)!

/** A cooler on the processor, from above. The tower stands a little higher, because its fan hangs in front. */
export function coolerOn({ type, feet }: Pick<Cooler, 'type' | 'feet'>, [x, y]: Point): Placed {
  if (type === 'tower') return { name: 'top-tower', at: [x, y - 1.5], enter: 'above' }
  return { name: type === 'water' ? 'top-pump' : feet?.by === 'pins' ? 'top-flat' : 'top-flat-am', at: [x, y], enter: 'above' }
}

/** What clicks in when somebody touches a department. */
export function sample(id: DepartmentId, surface: Surface, socket: Socket | null = null): Placed[] {
  const layout = layoutOf(surface)
  const last = layout.slots.at(-1)
  switch (id) {
    case 'keep':
      return [{ name: 'm2-nvme4-1', at: freeDrivePlace(surface), enter: 'left' }]
    case 'see':
      return surface === 'laptop' ? [] : [{ name: surface === 'itx' ? 'top-gpu-1' : 'top-gpu-2', at: [0, layout.slots[0]!.y], enter: 'above' }]
    case 'cool':
      if (surface === 'laptop') return []
      if (surface !== 'itx') return [coolerOn({ type: 'tower' }, layout.socket)]
      return [coolerOn({ type: 'flat', feet: socket?.startsWith('LGA') ? { by: 'pins', apart: '' } : undefined }, layout.socket)]
    case 'feed':
      return surface === 'laptop' ? [] : [{ name: 'top-plug', at: surface === 'itx' ? [157.4, 54.4] : [231.4, 88.4], enter: 'above' }]
    case 'talk':
      return last?.lanes === 1 ? [{ name: 'top-radio', at: [0, last.y], enter: 'above' }] : []
    case 'hold':
      return surface === 'laptop' ? [{ name: 'ssd-500', at: [278, 181], enter: 'right', turn: 90 }] : layout.holes.map((at): Placed => ({ name: 'top-screw', at, enter: 'above' }))
    default:
      return []
  }
}

/** The part of the board you can touch. The plate with the brain stands for the board itself. */
export const touchArea = (id: DepartmentId, layout: Layout) => (id === 'connect' ? layout.plate : layout.touch[id])

/** The board that stands for this PC. */
export const surfaceOf = (pc: Machine): Surface => (pc.shape === 'laptop' ? 'laptop' : formOf(pc))

/** What `BoardView` needs to draw a PC. As long as nobody has told us theirs, it is this example. */
export const boardOf = (pc: Machine | null): { surface: Surface; socket: Socket | null; memory: Memory | null; slots: readonly number[] } =>
  pc ? { surface: surfaceOf(pc), socket: pc.socket, memory: pc.memory, slots: pc.slots } : { surface: 'atx', socket: 'AM4', memory: 'DDR4', slots: [0, 8, 0, 8] }

/** One RAM slot, as an area to touch or to light up. */
export function slotArea(surface: Surface, slot: number): Area {
  const [x, y] = layoutOf(surface).dimms[slot]!
  return surface === 'laptop' ? { x: x - 1, y: y - 1, w: 72, h: 32 } : { x: x - 4.2, y: y - 5.5, w: 8.4, h: 153 }
}

/** What is still free in this PC: empty RAM slots and an empty M.2 slot. */
export function freePlaces(pc: Machine): Area[] {
  const surface = surfaceOf(pc)
  const [x, y] = freeDrivePlace(surface)
  const drive = pc.m2 !== null && pc.m2 !== 'none' && !pc.m2.taken
  return [...pc.slots.flatMap((gb, i) => (gb ? [] : [slotArea(surface, i)])), ...(drive ? [{ x: x - 42, y: y - 12, w: 86, h: 24 }] : [])]
}

/** Where a product lands in this PC. New RAM takes the free slots first, then the place of the smallest sticks. */
export function putIn(product: Product, pc: Machine): Placed[] {
  const surface = surfaceOf(pc)
  const layout = layoutOf(surface)
  switch (product.kind) {
    case 'ram': {
      const order = pc.slots.map((gb, i) => ({ gb, i })).sort((a, b) => a.gb - b.gb || b.i - a.i).slice(0, product.sticks)
      return order.map(({ i }) => stick(surface, i, product.memory, product.sticks === 2 || product.volts > 1.2))
    }
    case 'drive':
      if (product.shape === 'M.2') return [{ name: product.pictures[0], at: freeDrivePlace(surface), enter: 'left' }]
      if (layout.sata) return [{ name: 'top-sata', at: layout.sata, enter: 'right' }]
      return product.shape === '2.5 inch' ? [{ name: product.pictures[0], at: [278, 181], enter: 'right', turn: 90 }] : []
    case 'gpu':
      return surface === 'laptop' ? [] : [{ name: product.pictures[1]!, at: [0, layout.slots[0]!.y], enter: 'above' }]
    case 'cooler':
      return surface === 'laptop' ? [] : [coolerOn(product, layout.socket)]
    case 'psu':
      return sample('feed', surface)
    case 'talk':
      return product.plug === 'x1' ? sample('talk', surface) : []
    default:
      return []
  }
}

export const ledsOf = (pc: Machine) => [pc.socket !== null, pc.memory !== null, pc.graphics !== null, pc.system !== null]
