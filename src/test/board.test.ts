import { describe, expect, it } from 'vitest'
import { boardOf, freePlaces, putIn } from '../components/board/onBoard'
import { LAYOUTS } from '../data/layouts'
import { findProduct } from '../data/products'
import { EMPTY_DESKTOP, EMPTY_LAPTOP, type Machine } from '../lib/machine'

const part = (slug: string) => findProduct(slug)!
const PC: Machine = { ...EMPTY_DESKTOP, socket: 'AM4', memory: 'DDR4', slots: [8, 0], form: 'matx', m2: { bus: null, gen: 3, taken: false } }
const { matx } = LAYOUTS

describe('where a part lands on the board', () => {
  it('puts new RAM into the free slot first', () => {
    expect(putIn(part('memory-8-gb-ddr4-3200'), PC).map(({ at }) => at)).toEqual([matx.dimms[1]])
  })
  it('takes the place of the old stick when a pair needs both slots', () => {
    const places = putIn(part('memory-2x8-gb-ddr4-3200'), PC).map(({ at }) => at)
    expect(places).toHaveLength(2)
    expect(places).toEqual(expect.arrayContaining([...matx.dimms]))
  })
  it('knows the way of each drive: a stick into its slot, a cable into its socket', () => {
    expect(putIn(part('nvme-3-1-tb'), PC)[0]).toMatchObject({ name: 'm2-nvme3-1', at: matx.m2[0] })
    expect(putIn(part('ssd-500-gb'), PC)[0]).toMatchObject({ name: 'top-sata', at: matx.sata })
    expect(putIn(part('ssd-500-gb'), { ...EMPTY_LAPTOP, bay: true })[0]!.name).toBe('ssd-500')
    expect(putIn(part('hard-disk-2-tb'), { ...EMPTY_LAPTOP, bay: true })).toEqual([])
  })
  it('puts nothing into a laptop that has no place for it', () => {
    for (const slug of ['see-8-gb', 'cooler-tower', 'power-450', 'wifi-card']) expect(putIn(part(slug), EMPTY_LAPTOP)).toEqual([])
  })
})

describe('what is lit on the board', () => {
  it('shows the free RAM slot and the free drive place', () => {
    expect(freePlaces(PC)).toHaveLength(2)
    expect(freePlaces({ ...PC, slots: [8, 8], m2: { bus: null, gen: 3, taken: true } })).toHaveLength(0)
    expect(freePlaces({ ...PC, m2: 'none' })).toHaveLength(1)
  })
  it('shows an example board until somebody tells us theirs', () => {
    expect(boardOf(null)).toMatchObject({ surface: 'atx', socket: 'AM4', memory: 'DDR4' })
    expect(boardOf(PC)).toEqual({ surface: 'matx', socket: 'AM4', memory: 'DDR4', slots: [8, 0] })
  })
})
