import type { Form } from '../data/layouts'
import type { Bus, Generation, Memory, Socket } from '../data/products'

/**
 * Everything the shop knows about a PC. `null` always means: we do not know yet.
 * "My PC" fills it from a few questions, "Build" fills it from the parts that were chosen.
 */
export interface Machine {
  shape: 'desktop' | 'laptop'
  socket: Socket | null
  memory: Memory | null
  /** GB in every RAM slot, 0 for an empty one. No slots at all means that the RAM is soldered. */
  slots: readonly number[]
  /** GB that are soldered to the board of a laptop. */
  soldered: number
  /** Where the system lives. */
  system: 'disk' | 'sata' | 'nvme' | null
  m2: { bus: Bus | 'both' | null; gen: Generation | null; taken: boolean } | 'none' | null
  /** Laptops: is there a place for a 2.5 inch drive? */
  bay: boolean | null
  graphics: 'built-in' | 'card' | null
  form: Form | null
  /** Size of the power supply in watts. */
  watts: number | null
  /** Free length for a graphics card, in mm. */
  cardRoom: number | null
  /** Free height for a cooler, in mm. */
  coolerRoom: number | null
}

export const EMPTY_DESKTOP: Machine = {
  shape: 'desktop', socket: null, memory: null, slots: [0, 0, 0, 0], soldered: 0, system: null, m2: null, bay: null,
  graphics: null, form: null, watts: null, cardRoom: null, coolerRoom: null,
}
export const EMPTY_LAPTOP: Machine = { ...EMPTY_DESKTOP, shape: 'laptop', slots: [0, 0], graphics: 'built-in' }

/** The socket already tells the RAM, except LGA1700: there it depends on the board. */
export const memoryOf = (socket: Socket | null): Memory | null =>
  socket === 'AM4' || socket === 'LGA1200' ? 'DDR4' : socket === 'AM5' || socket === 'LGA1851' ? 'DDR5' : null

export const ramOf = (machine: Machine) => machine.soldered + machine.slots.reduce((sum, gb) => sum + gb, 0)
export const freeSlots = (machine: Machine) => machine.slots.filter((gb) => !gb).length

export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`

/** The short text in the header: "AM4, DDR4, 1 slot free". */
export function sign(machine: Machine) {
  const { shape, socket, memory, slots } = machine
  const free = freeSlots(machine)
  const ram = !slots.length ? 'RAM soldered' : free ? `${plural(free, 'slot')} free` : 'slots full'
  return [shape === 'laptop' ? 'Laptop' : (socket ?? 'Desktop'), memory, ram].filter(Boolean).join(', ')
}

/** What the owner calls it in a sentence: "your board" or "your laptop". */
export const yours = (machine: Machine) => (machine.shape === 'laptop' ? 'laptop' : 'board')

/** Which drawing shows this PC best. Two slots are typical for a micro-ATX board, four for ATX. */
export const formOf = (machine: Machine): Form => machine.form ?? (machine.slots.length > 2 ? 'atx' : 'matx')
