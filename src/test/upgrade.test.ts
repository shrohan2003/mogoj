import { describe, expect, it } from 'vitest'
import { EMPTY_DESKTOP, EMPTY_LAPTOP, type Machine } from '../lib/machine'
import { advise, firstAid, ramAfter, SYMPTOMS } from '../lib/upgrade'
import { findProduct, type Ram } from '../data/products'

const desktop = (change: Partial<Machine> = {}): Machine => ({ ...EMPTY_DESKTOP, socket: 'AM4', memory: 'DDR4', slots: [8, 0], system: 'disk', graphics: 'built-in', ...change })
const laptop = (change: Partial<Machine> = {}): Machine => ({ ...EMPTY_LAPTOP, memory: 'DDR4', slots: [8, 0], ...change })
const nvme = { bus: 'NVMe', gen: 3, taken: false } as const

describe('it starts slowly', () => {
  it('replaces the hard disk first', () => {
    expect(advise('slow', desktop({ m2: nvme })).first.product?.slug).toBe('ssd-500-gb')
    expect(advise('slow', laptop({ system: 'disk', bay: true, m2: 'none' })).first.product?.slug).toBe('ssd-500-gb')
    expect(advise('slow', laptop({ system: 'disk', bay: true, m2: nvme })).first.product?.slug).toBe('nvme-3-1-tb')
  })
  it('sells nothing when there is an SSD already', () => {
    const { first, honest } = advise('slow', desktop({ system: 'nvme' }))
    expect(first.product).toBeUndefined()
    expect(honest).toContain('Keep your money')
  })
  it('first finds out what is inside', () => expect(advise('slow', desktop({ system: null })).first.how!.join(' ')).toContain('Ctrl + Shift + Esc'))
})

describe('it hangs with many tabs', () => {
  it('adds the matching stick', () => expect(advise('tabs', desktop()).first.product?.slug).toBe('memory-8-gb-ddr4-3200'))
  it('takes the right generation and shape', () => {
    expect(advise('tabs', desktop({ socket: 'AM5', memory: 'DDR5' })).first.product?.slug).toBe('memory-16-gb-ddr5-5600')
    expect(advise('tabs', laptop()).first.product?.slug).toBe('laptop-memory-8-gb-ddr4-3200')
  })
  it('replaces small sticks when the slots are full', () => {
    const pc = desktop({ slots: [4, 4] })
    const { product } = advise('tabs', pc).first
    expect(ramAfter(product as Ram, pc)).toBeGreaterThanOrEqual(16)
  })
  it('does not sell RAM to somebody who has enough', () => {
    const { first, honest } = advise('tabs', desktop({ slots: [16, 16] }))
    expect(first.product).toBeUndefined()
    expect(honest).toContain('32 GB')
  })
  it('asks for the kind of RAM when nobody has told us', () => {
    for (const pc of [EMPTY_DESKTOP, EMPTY_LAPTOP]) expect(advise('tabs', pc).second.title).toBe('Find out which RAM you have')
  })
  it('is honest about soldered RAM', () => {
    const { first, honest } = advise('tabs', laptop({ slots: [], soldered: 8 }))
    expect(first.product).toBeUndefined()
    expect(honest).toContain('soldered')
  })
})

describe('games stutter', () => {
  it('starts with a card that needs no cable when the power supply is unknown', () => expect(advise('games', desktop()).first.product?.slug).toBe('see-8-gb'))
  it('takes the bigger card when there is power and room', () => expect(advise('games', desktop({ watts: 650, cardRoom: 300 })).first.product?.slug).toBe('see-12-gb'))
  it('takes the short one when the case is short', () => expect(advise('games', desktop({ watts: 650, cardRoom: 200 })).first.product?.slug).toBe('see-8-gb'))
  it('begins with RAM when there is a card but only 8 GB', () => expect(advise('games', desktop({ graphics: 'card' })).first.product?.kind).toBe('ram'))
  it('tells laptop owners the truth', () => {
    const { first, honest } = advise('games', laptop())
    expect(first.product).toBeUndefined()
    expect(honest).toContain('soldered')
  })
})

describe('video work', () => {
  it('begins with RAM below 16 GB, and with cores above', () => {
    expect(advise('video', desktop()).first.product?.kind).toBe('ram')
    expect(advise('video', desktop({ slots: [8, 8] })).first.product?.slug).toBe('think-8-am4')
    expect(advise('video', desktop({ socket: 'LGA1700', memory: 'DDR4', slots: [16, 16] })).first.product?.slug).toBe('think-14-lga1700')
  })
  it('never offers a processor for a laptop', () => {
    const answer = advise('video', laptop({ slots: [16, 16] }))
    expect([answer.first, answer.second].some(({ product }) => product?.kind === 'cpu')).toBe(false)
  })
})

describe('loud and hot', () => {
  it('cleans the fan first, for nothing', () => {
    for (const pc of [desktop(), laptop()]) {
      expect(advise('hot', pc).first).toMatchObject({ title: 'Clean the fan first. That costs nothing.' })
      expect(advise('hot', pc).first.product).toBeUndefined()
      expect(advise('hot', pc).second.product?.slug).toBe('paste')
    }
  })
  it('does not send anybody to a tower that is too high for the case', () => {
    expect(advise('hot', desktop()).honest).toContain('the tower cooler is the next step')
    expect(advise('hot', desktop({ coolerRoom: 72 })).honest).toContain('a new flat cooler is the next step')
  })
})

describe('it is full', () => {
  it('throws out first, then finds a place', () => {
    expect(advise('full', desktop({ system: 'nvme' })).second.product?.slug).toBe('hard-disk-2-tb')
    expect(advise('full', desktop({ system: 'disk' })).second.product?.slug).toBe('ssd-1-tb')
    expect(advise('full', laptop({ system: 'disk', bay: true, m2: 'none' })).second).toMatchObject({ title: 'A bigger drive', why: 'It holds 1,000 GB and takes the place of the old one, so copy everything first.' })
    expect(advise('full', laptop({ m2: 'none', bay: true, system: 'nvme' })).second.product?.slug).toBe('ssd-1-tb')
  })
  it('admits when there is no place', () => expect(advise('full', laptop({ m2: 'none', bay: false })).second.product).toBeUndefined())
})

describe('the parts beside an empty bag', () => {
  it('answer complaints about this PC', () => {
    expect(firstAid(desktop({ m2: nvme })).map(({ when, product }) => [when, product.slug])).toEqual([
      ['When it starts slowly', 'ssd-500-gb'], ['When it hangs with many tabs', 'memory-8-gb-ddr4-3200'], ['When games stutter', 'see-8-gb'],
    ])
  })
  it('are three different ones when nobody has told us the PC', () => {
    const slugs = firstAid(null).map(({ product }) => product.slug)
    expect(slugs).toEqual(['ssd-500-gb', 'see-8-gb', 'ssd-1-tb'])
  })
  it('leave out what does not go in', () => {
    for (const pc of [EMPTY_LAPTOP, laptop({ m2: 'none', bay: false }), desktop({ cardRoom: 150, watts: 300 })]) for (const { state } of firstAid(pc)) expect(state).not.toBe('no')
  })
})

it('never recommends something that does not fit or is sold out, whatever the PC', () => {
  const sockets = ['AM4', 'AM5', 'LGA1200', 'LGA1700', 'LGA1851', null] as const
  const slots = [[0, 0], [8, 0], [8, 8], [4, 4, 4, 4], [16, 16, 0, 0]]
  const pcs: Machine[] = sockets.flatMap((socket) => slots.flatMap((ram) => ([null, 'none', nvme, { ...nvme, taken: true }, { bus: 'SATA', gen: 3, taken: false }] as const).flatMap((m2) => (['disk', 'nvme', null] as const).flatMap((system) => ([null, 450] as const).map((watts): Machine => ({
    ...EMPTY_DESKTOP, socket, memory: socket === null ? null : socket === 'AM5' || socket === 'LGA1851' ? 'DDR5' : 'DDR4', slots: ram, m2, system, watts, cardRoom: watts && 200,
  }))))))
  const laptops: Machine[] = [[], [8], [8, 8], [0, 0]].flatMap((ram) => ([null, true, false] as const).flatMap((bay) => ([null, 'none', nvme] as const).map((m2): Machine => ({ ...EMPTY_LAPTOP, memory: 'DDR5', slots: ram, soldered: ram.length < 2 ? 8 : 0, bay, m2, system: 'disk' }))))
  for (const pc of [EMPTY_DESKTOP, EMPTY_LAPTOP, ...pcs, ...laptops]) for (const { id } of SYMPTOMS) {
    const { first, second, honest } = advise(id, pc)
    if (pc.shape === 'desktop') expect(JSON.stringify([first.why, second.why, honest]), `${id} for ${JSON.stringify(pc)}`).not.toMatch(/laptop is|your laptop/)
    for (const step of [first, second]) {
      if (!step.product) continue
      expect(step.fit!.state, `${id}: ${step.product.name} for ${JSON.stringify(pc)}`).not.toBe('no')
      expect(step.product.stock).toBeGreaterThan(0)
    }
    expect(first.title).not.toBe(second.title)
    expect(honest.length).toBeGreaterThan(20)
  }
  expect(findProduct('fan-140')?.stock).toBe(0)
})
