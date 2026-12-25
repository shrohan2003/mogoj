import type { Form } from '../data/layouts'
import type { Generation, Memory, Socket } from '../data/products'
import { EMPTY_DESKTOP, EMPTY_LAPTOP, memoryOf, type Machine } from './machine'
import { createPersisted } from './persisted'

const SOCKETS: readonly Socket[] = ['AM4', 'AM5', 'LGA1200', 'LGA1700', 'LGA1851']
const FORMS: readonly Form[] = ['atx', 'matx', 'itx']
export const STICK_SIZES = [4, 8, 16, 32] as const

const one = <T,>(value: unknown, allowed: readonly T[]) => (allowed.includes(value as T) ? (value as T) : null)
const amount = (value: unknown, from: number, to: number) => (typeof value === 'number' && value >= from && value <= to ? Math.round(value) : null)

/** Rebuilds the saved PC answer by answer, so old or changed data can never break a page. */
export function parsePc(saved: unknown): Machine | null {
  if (typeof saved !== 'object' || saved === null) return null
  const from = saved as Record<string, unknown>
  const shape = one(from.shape, ['desktop', 'laptop'] as const)
  if (!shape) return null
  const laptop = shape === 'laptop'
  const start = laptop ? EMPTY_LAPTOP : EMPTY_DESKTOP
  const socket = laptop ? null : one(from.socket, SOCKETS)
  const slots = Array.isArray(from.slots) ? from.slots.slice(0, laptop ? 2 : 4).map((gb) => one(gb, STICK_SIZES) ?? 0) : start.slots
  const m2 = from.m2 as { bus?: unknown; gen?: unknown; taken?: unknown } | 'none' | null | undefined
  return {
    shape, socket,
    memory: memoryOf(socket) ?? one(from.memory, ['DDR4', 'DDR5'] as readonly Memory[]),
    slots: !laptop && slots.length !== 2 && slots.length !== 4 ? start.slots : slots,
    soldered: laptop ? (amount(from.soldered, 0, 64) ?? 0) : 0,
    system: one(from.system, ['disk', 'sata', 'nvme'] as const),
    m2: m2 === 'none' ? 'none' : m2 && typeof m2 === 'object' ? { bus: one(m2.bus, ['NVMe', 'SATA', 'both'] as const), gen: one(m2.gen, [3, 4, 5] as readonly Generation[]), taken: m2.taken === true } : null,
    bay: laptop && typeof from.bay === 'boolean' ? from.bay : null,
    graphics: laptop ? 'built-in' : one(from.graphics, ['built-in', 'card'] as const),
    form: laptop ? null : one(from.form, FORMS),
    watts: laptop ? null : amount(from.watts, 100, 2000),
    cardRoom: laptop ? null : amount(from.cardRoom, 100, 500),
    coolerRoom: laptop ? null : amount(from.coolerRoom, 20, 250),
  }
}

/** The PC of the visitor. It stays in this browser. */
export const myPc = createPersisted<Machine | null>('mogoj.pc', null, parsePc)
