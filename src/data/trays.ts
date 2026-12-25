import type { DepartmentId } from './departments'
import type { Product } from './products'

/** Parts that lie side by side in the shop. Inside one tray everything has the same scale. */
export interface Tray {
  id: string
  for: DepartmentId
  name: string
  /** The name when a search or a filter leaves only this kind on it. */
  only?: readonly (readonly [name: string, has: Tray['has']])[]
  /** Parts in one row on phones, tablets and wide screens. */
  cols: readonly [number, number, number]
  /** Millimetres between two numbers on the ruler. */
  step: number
  has: (product: Product) => boolean
}

export const TRAYS: readonly Tray[] = [
  { id: 'cpu', for: 'think', name: 'Processors', cols: [3, 5, 7], step: 10, has: ({ kind }) => kind === 'cpu' },
  { id: 'dimm', for: 'remember', name: 'RAM for desktops', cols: [1, 2, 3], step: 10, has: (p) => p.kind === 'ram' && p.form === 'DIMM' },
  { id: 'so-dimm', for: 'remember', name: 'RAM for laptops', cols: [2, 3, 4], step: 10, has: (p) => p.kind === 'ram' && p.form === 'SO-DIMM' },
  { id: 'm2', for: 'keep', name: 'SSD sticks for the M.2 slot', cols: [2, 4, 4], step: 10, has: (p) => p.kind === 'drive' && p.shape === 'M.2' },
  { id: 'drive', for: 'keep', name: 'SSD and hard disks with a cable', cols: [2, 4, 5], step: 20, has: (p) => p.kind === 'drive' && p.shape !== 'M.2',
    only: [['Flat SSD, 2.5 inch', (p) => p.kind === 'drive' && p.shape === '2.5 inch'], ['Hard disks', (p) => p.kind === 'drive' && p.shape === '3.5 inch']] },
  { id: 'gpu', for: 'see', name: 'Graphics cards', cols: [1, 2, 3], step: 50, has: ({ kind }) => kind === 'gpu' },
  { id: 'cooler', for: 'cool', name: 'Coolers', cols: [3, 5, 5], step: 50, has: ({ kind }) => kind === 'cooler' },
  { id: 'fan', for: 'cool', name: 'Fans and paste', cols: [3, 4, 5], step: 50, has: ({ kind }) => kind === 'fan' || kind === 'paste',
    only: [['Fans', ({ kind }) => kind === 'fan'], ['Paste', ({ kind }) => kind === 'paste']] },
  { id: 'psu', for: 'feed', name: 'Power supplies', cols: [3, 4, 5], step: 50, has: ({ kind }) => kind === 'psu' },
  { id: 'talk', for: 'talk', name: 'Network and USB', cols: [3, 4, 5], step: 50, has: ({ kind }) => kind === 'talk' },
  { id: 'case', for: 'hold', name: 'Cases', cols: [3, 4, 5], step: 200, has: ({ kind }) => kind === 'case' },
  { id: 'tool', for: 'hold', name: 'Tools and small things', cols: [2, 4, 4], step: 50, has: ({ kind }) => kind === 'tool' },
  { id: 'board', for: 'connect', name: 'Mainboards', cols: [2, 4, 5], step: 50, has: ({ kind }) => kind === 'board' },
]

export const nameOf = ({ name, only }: Tray, left: readonly Product[]) => only?.find(([, has]) => left.every(has))?.[0] ?? name
