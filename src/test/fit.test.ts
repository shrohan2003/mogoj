import { describe, expect, it } from 'vitest'
import { findProduct, PRODUCTS, type Product } from '../data/products'
import { fit } from '../lib/fit'
import { EMPTY_DESKTOP, EMPTY_LAPTOP, freeSlots, memoryOf, ramOf, sign, type Machine } from '../lib/machine'
import { parsePc } from '../lib/pc'

const part = (slug: string): Product => {
  const product = findProduct(slug)
  if (!product) throw new Error(`No product ${slug}`)
  return product
}
const desktop = (change: Partial<Machine> = {}): Machine => ({ ...EMPTY_DESKTOP, socket: 'AM4', memory: 'DDR4', slots: [8, 0], ...change })
const laptop = (change: Partial<Machine> = {}): Machine => ({ ...EMPTY_LAPTOP, memory: 'DDR4', slots: [8, 0], ...change })

describe('RAM', () => {
  it('goes into a free slot of the same kind', () => {
    const answer = fit(part('memory-8-gb-ddr4-3200'), desktop())
    expect(answer.state).toBe('fits')
    expect(answer.why).toContain('You have 1 free.')
    expect(answer.notes.join(' ')).toContain('makes a pair')
    expect(answer.notes.join(' ')).toContain('speed of the slower one')
  })
  it('never mixes DDR4 and DDR5, and says why', () => {
    expect(fit(part('memory-16-gb-ddr5-5600'), desktop())).toMatchObject({ state: 'no', why: 'This is DDR5. Your board takes DDR4. The notch sits in another place, it will not go in.' })
    expect(fit(part('memory-16-gb-ddr4-3200'), desktop({ socket: 'AM5', memory: 'DDR5' })).why).toMatch(/^This is DDR4\. Your board takes DDR5\./)
    expect(fit(part('laptop-memory-16-gb-ddr5-5600'), laptop()).why).toContain('Your laptop takes DDR4')
  })
  it('keeps long and short sticks apart', () => {
    expect(fit(part('memory-8-gb-ddr4-3200'), laptop()).why).toContain('SO-DIMM')
    expect(fit(part('laptop-memory-8-gb-ddr4-3200'), desktop()).why).toContain('DIMM')
    expect(fit(part('laptop-memory-8-gb-ddr4-3200'), laptop()).state).toBe('fits')
  })
  it('tells the truth about soldered RAM', () => {
    expect(fit(part('laptop-memory-8-gb-ddr4-3200'), laptop({ slots: [], soldered: 8 }))).toMatchObject({ state: 'no', why: expect.stringContaining('soldered') as string })
  })
  it('counts the slots', () => {
    expect(fit(part('memory-8-gb-ddr4-3200'), desktop({ slots: [8, 8] }))).toMatchObject({ state: 'swap', why: 'Your slots are full. It fits when one old stick comes out.' })
    expect(fit(part('memory-2x8-gb-ddr4-3200'), desktop({ slots: [8, 0] })).why).toBe('You have 1 free slot and this is a pair. It fits when one old stick comes out.')
    expect(fit(part('memory-2x8-gb-ddr4-3200'), desktop({ slots: [4, 4] })).why).toContain('2 old sticks come out')
    expect(fit(part('memory-2x8-gb-ddr4-3200'), desktop({ slots: [8, 0, 8, 0] })).state).toBe('fits')
    expect(fit(part('memory-2x16-gb-ddr5-6000'), laptop({ memory: 'DDR5' })).state).toBe('no')
  })
  it('asks when nobody knows the generation', () => {
    expect(fit(part('memory-8-gb-ddr4-3200'), desktop({ socket: 'LGA1700', memory: null })).state).toBe('ask')
  })
  it('tells a lonely stick that two are quicker', () => {
    expect(fit(part('memory-16-gb-ddr4-3200'), desktop({ slots: [0, 0] })).notes.join(' ')).toContain('work as a pair')
  })
})

describe('drives', () => {
  const slot = (bus: 'NVMe' | 'SATA' | 'both', gen: 3 | 4 | 5, taken = false) => desktop({ m2: { bus, gen, taken } })
  it('puts an NVMe stick into an NVMe slot', () => expect(fit(part('nvme-3-1-tb'), slot('NVMe', 3)).state).toBe('fits'))
  it('knows that a 4.0 drive works in a 3.0 slot, only slower', () => {
    const answer = fit(part('nvme-4-1-tb'), slot('NVMe', 3))
    expect(answer.state).toBe('fits')
    expect(answer.notes[0]).toBe('Works at the speed of your slot: about 3,500 MB/s instead of 7,000.')
    expect(fit(part('nvme-4-1-tb'), slot('NVMe', 5)).notes).toEqual([])
  })
  it('keeps NVMe and SATA sticks apart', () => {
    expect(fit(part('nvme-3-1-tb'), slot('SATA', 3)).why).toContain('Your M.2 slot speaks SATA only')
    expect(fit(part('m2-sata-500-gb'), slot('NVMe', 4)).state).toBe('no')
    expect(fit(part('m2-sata-500-gb'), slot('both', 3)).state).toBe('fits')
    expect(fit(part('m2-sata-500-gb'), desktop({ m2: { bus: null, gen: 3, taken: false } }))).toMatchObject({ state: 'ask', why: expect.stringContaining('Most take NVMe only') as string })
    expect(fit(part('nvme-3-1-tb'), desktop({ m2: { bus: null, gen: null, taken: false } })).notes).toEqual(['Look into the manual if your slot takes NVMe. Nearly all do.'])
  })
  it('handles full, missing and unknown slots', () => {
    expect(fit(part('nvme-3-1-tb'), slot('NVMe', 3, true)).state).toBe('swap')
    expect(fit(part('nvme-3-1-tb'), desktop({ m2: 'none' }))).toMatchObject({ state: 'no', why: 'Your board has no M.2 slot. A 2.5 inch SSD does the job.' })
    expect(fit(part('nvme-3-1-tb'), desktop()).state).toBe('ask')
  })
  it('knows the bay of a laptop', () => {
    expect(fit(part('ssd-500-gb'), laptop({ bay: false })).state).toBe('no')
    expect(fit(part('ssd-500-gb'), laptop({ bay: null })).state).toBe('ask')
    expect(fit(part('ssd-500-gb'), laptop({ bay: true, system: 'disk' })).state).toBe('swap')
    expect(fit(part('ssd-500-gb'), laptop({ bay: true, system: 'nvme' })).state).toBe('fits')
    expect(fit(part('ssd-500-gb'), desktop()).state).toBe('fits')
  })
  it('never sells a big hard disk for a laptop', () => {
    expect(fit(part('hard-disk-2-tb'), laptop({ bay: true })).state).toBe('no')
    expect(fit(part('hard-disk-2-tb'), desktop()).state).toBe('fits')
  })
})

describe('processors and boards', () => {
  it('compares the socket', () => {
    expect(fit(part('think-8-am4'), desktop()).state).toBe('swap')
    expect(fit(part('think-8-am4'), desktop()).notes[0]).toContain('BIOS')
    expect(fit(part('think-6-am5'), desktop()).why).toBe('This processor needs socket AM5. Your board has AM4. That socket has holes for pins, and this one has flat pads.')
    expect(fit(part('think-6-am4'), desktop({ socket: 'AM5', memory: 'DDR5' })).why).toContain('pins find no holes')
    expect(fit(part('think-6-lga1700'), desktop({ socket: null })).state).toBe('ask')
  })
  it('warns when a processor has no graphics of its own', () => {
    expect(fit(part('think-6-am4'), desktop({ graphics: 'built-in' })).notes.join(' ')).toContain('graphics card')
    expect(fit(part('think-6-am4'), desktop({ graphics: 'card' })).notes.join(' ')).not.toContain('graphics card')
  })
  it('sees the LGA1700 trap: same socket, other RAM', () => {
    const pc = desktop({ socket: 'LGA1700', memory: 'DDR4' })
    expect(fit(part('board-lga1700-micro-atx-ddr4'), pc).state).toBe('swap')
    expect(fit(part('board-lga1700-atx-ddr5'), pc).why).toBe('The socket is right, but this board takes DDR5 and your RAM is DDR4.')
  })
  it('leaves laptops alone', () => {
    for (const slug of ['think-6-am5', 'board-am5-atx', 'see-8-gb', 'cooler-tower', 'power-450', 'case-large', 'wifi-card', 'fan-120']) expect(fit(part(slug), laptop()).state).toBe('no')
  })
})

describe('graphics, cooling, power and case', () => {
  it('measures the card', () => {
    expect(fit(part('see-16-gb'), desktop({ cardRoom: 280 })).why).toBe('This card is 304 mm long. Your case has room for 280 mm.')
    expect(fit(part('see-12-gb'), desktop({ cardRoom: 280 })).state).toBe('fits')
  })
  it('checks the power supply', () => {
    expect(fit(part('see-16-gb'), desktop({ cardRoom: 400, watts: 550 })).why).toBe('This card wants a power supply of 750 watts. Yours gives 550.')
    expect(fit(part('see-12-gb'), desktop({ watts: 400 })).why).toBe('This card wants a power supply of 550 watts. Yours gives 400.')
    // 450 watts are enough beside a small processor only, so there is one question left.
    expect(fit(part('see-12-gb'), desktop({ watts: 450 })).state).toBe('ask')
    expect(fit(part('see-12-gb'), desktop({ watts: 550 })).state).toBe('fits')
    expect(fit(part('see-8-gb'), desktop({ watts: 300 })).state).toBe('fits')
  })
  it('compares the holes for a cooler', () => {
    expect(fit(part('cooler-flat'), desktop()).why).toBe('Its pins stand 78 × 78 mm apart. The holes of an AM4 board are 54 × 90 mm apart.')
    expect(fit(part('cooler-flat'), desktop({ socket: 'LGA1200' })).state).toBe('no')
    expect(fit(part('cooler-flat-am'), desktop()).state).toBe('swap')
    expect(fit(part('cooler-flat-am'), desktop({ socket: 'LGA1700' })).why).toBe('Its screws stand 54 × 90 mm apart. The holes of an LGA1700 board are 78 × 78 mm apart.')
    expect(fit(part('cooler-flat'), desktop({ socket: 'LGA1700' })).state).toBe('swap')
    expect(fit(part('cooler-tower'), desktop({ coolerRoom: 120 })).why).toBe('This cooler is 155 mm high. Your case has room for 120 mm.')
    expect(fit(part('cooler-water-240'), desktop()).state).toBe('ask')
  })
  it('knows which case takes which board', () => {
    expect(fit(part('case-small'), desktop({ form: 'atx' })).why).toBe('Your board is ATX, 305 mm long. This case takes boards up to 170 mm.')
    expect(fit(part('case-large'), desktop({ form: 'itx' })).state).toBe('swap')
    expect(fit(part('case-large'), desktop()).state).toBe('ask')
  })
  it('gives small cards a slot, if there is one', () => {
    expect(fit(part('wifi-card'), desktop()).state).toBe('fits')
    expect(fit(part('wifi-card'), desktop({ form: 'itx', graphics: 'card' })).state).toBe('no')
    expect(fit(part('usb-hub'), laptop()).state).toBe('fits')
  })
})

describe('every product and every PC', () => {
  const pcs = [desktop(), desktop({ socket: null, memory: null }), desktop({ socket: 'AM5', memory: 'DDR5', slots: [16, 0, 16, 0], form: 'itx', watts: 450, graphics: 'card' }), laptop(), laptop({ slots: [], soldered: 8 }), laptop({ memory: null, slots: [0] })]
  it('always gives a full sentence as the reason, without a dash', () => {
    for (const pc of pcs) for (const product of PRODUCTS) for (const text of [fit(product, pc).why, ...fit(product, pc).notes]) {
      expect(text, product.name).toMatch(/^[A-Z0-9].*[.?]$/)
      expect(text).not.toMatch(/[—–]|undefined|null|NaN/)
    }
  })
})

describe('the machine', () => {
  it('knows the RAM from the socket, except for LGA1700', () => {
    expect([memoryOf('AM4'), memoryOf('AM5'), memoryOf('LGA1200'), memoryOf('LGA1700'), memoryOf('LGA1851')]).toEqual(['DDR4', 'DDR5', 'DDR4', null, 'DDR5'])
  })
  it('writes the sign for the header', () => {
    expect(sign(desktop())).toBe('AM4, DDR4, 1 slot free')
    expect(sign(desktop({ slots: [8, 8, 8, 8] }))).toBe('AM4, DDR4, slots full')
    expect(sign(laptop({ slots: [0, 0] }))).toBe('Laptop, DDR4, 2 slots free')
    expect(sign(laptop({ slots: [], soldered: 8 }))).toBe('Laptop, DDR4, RAM soldered')
    expect(sign(desktop({ socket: null, memory: null }))).toBe('Desktop, 1 slot free')
  })
  it('adds up RAM and slots', () => {
    expect(ramOf(laptop({ slots: [8], soldered: 8 }))).toBe(16)
    expect(freeSlots(desktop({ slots: [8, 0, 8, 0] }))).toBe(2)
  })
  it('repairs saved data that somebody changed', () => {
    expect(parsePc(null)).toBeNull()
    expect(parsePc({ shape: 'toaster' })).toBeNull()
    const odd = parsePc({ shape: 'desktop', socket: 'AM4', memory: 'DDR5', slots: [7, 8, 16], watts: -4, m2: { bus: 'x', taken: 'yes' } })
    expect(odd).toMatchObject({ socket: 'AM4', memory: 'DDR4', slots: [0, 0, 0, 0], watts: null, m2: { bus: null, gen: null, taken: false } })
    const pc = desktop({ slots: [8, 0], m2: { bus: 'NVMe', gen: 4, taken: true }, watts: 550, form: 'matx' })
    expect(parsePc(JSON.parse(JSON.stringify(pc)))).toEqual(pc)
    const small = laptop({ slots: [], soldered: 16, bay: false })
    expect(parsePc(JSON.parse(JSON.stringify(small)))).toEqual(small)
  })
})
