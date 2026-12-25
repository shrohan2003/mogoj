import { describe, expect, it } from 'vitest'
import { findProduct, PRODUCTS } from '../data/products'
import { add, clashes, countOf, fill, parseBag, parseSlugs, setQuantity, toggle, totals } from '../lib/bag'
import { EMPTY_DESKTOP, type Machine } from '../lib/machine'
import { asksForRom } from '../lib/search'
import { list, NO_FILTERS, readFilters, writeFilters } from '../lib/shop'

const pc: Machine = { ...EMPTY_DESKTOP, socket: 'AM4', memory: 'DDR4', slots: [8, 0] }
const slugs = (change: Partial<typeof NO_FILTERS>, machine: Machine | null = null) => list({ ...NO_FILTERS, ...change }, machine).items.map(({ product }) => product.slug)

describe('search', () => {
  it('understands what people type', () => {
    expect(slugs({ q: 'ddr5 pair' })).toEqual(['memory-2x16-gb-ddr5-6000', 'memory-2x32-gb-ddr5-6000'])
    expect(slugs({ q: '1 tb nvme' })).toEqual(['nvme-3-1-tb', 'nvme-4-1-tb'])
    expect(slugs({ q: '1TB' })).toEqual(expect.arrayContaining(['ssd-1-tb', 'nvme-3-1-tb', 'nvme-4-1-tb']))
    expect(slugs({ q: 'motherboard am5' }).every((slug) => slug.startsWith('board-am5'))).toBe(true)
    expect(slugs({ q: 'wifi card' })).toEqual(['wifi-card'])
    for (const q of ['2x8gb', '2 x 8 GB', '2×8 ddr4']) expect(slugs({ q })).toEqual(['memory-2x8-gb-ddr4-3200'])
    expect(slugs({ q: 'casing' })).toEqual(['case-large', 'case-medium', 'case-small'])
  })
  it.each([
    ['ssd', ['ssd-500-gb', 'ssd-1-tb', 'm2-sata-500-gb', 'nvme-3-1-tb', 'nvme-4-1-tb', 'nvme-4-2-tb']],
    ['hard disk', ['hard-disk-2-tb', 'hard-disk-4-tb']],
    ['M.2', ['m2-sata-500-gb', 'nvme-3-1-tb', 'nvme-4-1-tb', 'nvme-4-2-tb', 'm2-screws']],
    ['case', ['case-large', 'case-medium', 'case-small']],
    ['graphics', ['see-8-gb', 'see-12-gb', 'see-16-gb']],
    ['cpu fan', ['cooler-flat', 'cooler-flat-am', 'cooler-tower', 'cooler-water-240']],
    ['120mm fan', ['fan-120']],
    ['2.5 inch', ['ssd-500-gb', 'ssd-1-tb']],
    ['screw', ['screwdriver-set', 'm2-screws']],
    ['internet', ['wifi-card', 'network-card']],
  ])('brings for "%s" what it is called, not what only mentions it', (q, found) => expect(slugs({ q })).toEqual(found))
  it('looks into the numbers and the texts when no name matches', () => {
    expect(slugs({ q: '550 W' })).toEqual(['power-550'])
    expect(slugs({ q: 'am4 cooler' })).toEqual(['cooler-flat-am', 'cooler-tower', 'cooler-water-240'])
    expect(slugs({ q: 'atx case' })).toEqual(['case-large', 'case-medium'])
    expect(slugs({ q: 'bluetooth' })).toEqual(['wifi-card'])
    expect(slugs({ q: 'wifi motherboard' })).toEqual(['board-am5-atx'])
  })
  it('understands Bangla', () => {
    expect(slugs({ q: 'প্রসেসর' }).length).toBe(7)
    expect(slugs({ q: 'র‍্যাম' }).length).toBe(10)
    expect(slugs({ q: 'হার্ডডিস্ক' })).toEqual(['hard-disk-2-tb', 'hard-disk-4-tb'])
    expect(slugs({ q: '৮ জিবি র‍্যাম' })).toEqual(['memory-8-gb-ddr4-3200', 'memory-2x8-gb-ddr4-3200', 'laptop-memory-8-gb-ddr4-3200'])
    expect(slugs({ q: 'ল্যাপটপ র্যাম' })).toEqual(slugs({ q: 'laptop ram' }))
    expect(slugs({ q: '৪টিবি' })).toEqual(['hard-disk-4-tb'])
  })
  it('knows what is meant by ROM', () => {
    expect(slugs({ q: 'rom' }).length).toBe(8)
    expect(asksForRom('128 GB ROM')).toBe(true)
    expect(asksForRom('১২৮ জিবি রম')).toBe(true)
    expect(asksForRom('from')).toBe(false)
    // This word means hot.
    expect(asksForRom('গরম')).toBe(false)
  })
  it('finds nothing for nonsense', () => expect(slugs({ q: 'banana' })).toEqual([]))
})

describe('filters', () => {
  it('uses "or" in a group and "and" between groups', () => {
    expect(slugs({ department: 'remember', tags: ['DDR5', 'Laptop'] })).toEqual(['laptop-memory-16-gb-ddr5-5600'])
    expect(slugs({ department: 'remember', tags: ['DDR4', 'DDR5'] }).length).toBe(10)
  })
  it('shows what fits first, keeps the rest with a reason, or hides it', () => {
    const all = list({ ...NO_FILTERS, department: 'remember' }, pc)
    expect(all.items[0]!.fit!.state).toBe('fits')
    expect(all.items.at(-1)!.fit!.state).toBe('no')
    expect(all.items.length).toBe(10)
    const only = list({ ...NO_FILTERS, department: 'remember', fits: true }, pc)
    expect(only.items.map(({ product }) => product.slug)).toEqual(['memory-8-gb-ddr4-3200', 'memory-16-gb-ddr4-3200', 'memory-2x8-gb-ddr4-3200', 'memory-2x16-gb-ddr4-3200'])
    expect(only.hidden).toBe(6)
  })
  it('sorts and hides what is sold out', () => {
    const prices = list({ ...NO_FILTERS, sort: 'low' }, null).items.map(({ product }) => product.price)
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
    expect(slugs({ stock: true })).not.toContain('fan-140')
    expect(slugs({}).length).toBe(PRODUCTS.length)
  })
  it('lives in the address bar and ignores what makes no sense there', () => {
    const filters = { ...NO_FILTERS, q: 'pair', department: 'remember' as const, tags: ['DDR4'], fits: true, sort: 'low' as const }
    expect(writeFilters(filters).toString()).toBe('q=pair&for=remember&only=DDR4&fits=1&sort=low')
    expect(readFilters(writeFilters(filters))).toEqual(filters)
    expect(readFilters(new URLSearchParams('for=garden&only=DDR4,AM5&sort=magic&fits=yes'))).toEqual(NO_FILTERS)
  })
})

describe('bag', () => {
  it('adds, counts and respects the stock', () => {
    const lines = add(add([], 'think-14-lga1700', 5), 'paste')
    expect(lines).toEqual([{ slug: 'think-14-lga1700', quantity: 2 }, { slug: 'paste', quantity: 1 }])
    expect(countOf(lines)).toBe(3)
    expect(setQuantity(lines, 'paste', 99)[1]!.quantity).toBe(8)
    expect(setQuantity(lines, 'paste', 0).length).toBe(1)
    expect(add([], 'fan-140')).toEqual([])
    expect(add([], 'nothing')).toEqual([])
  })
  it('repairs a saved bag', () => {
    expect(parseBag('x')).toEqual([])
    expect(parseBag([null, { slug: 'gone', quantity: 1 }, { slug: 'paste', quantity: -2 }, { slug: 'paste', quantity: 2 }, { slug: 'paste', quantity: 1 }])).toEqual([{ slug: 'paste', quantity: 3 }])
  })
  it('adds up money and delivery', () => {
    expect(totals(add([], 'paste'))).toEqual({ subtotal: 650, delivery: 80, total: 730, untilFree: 9350 })
    expect(totals(add([], 'paste'), 'outside').delivery).toBe(150)
    expect(totals(add([], 'think-6-am4')).delivery).toBe(0)
    expect(totals([])).toMatchObject({ total: 0, delivery: 0 })
    expect(fill(add([], 'memory-8-gb-ddr4-3200', 2))[0]!.total).toBe(2 * 7200)
  })
  it('warns when two things in the bag never go together', () => {
    const lines = ['board-am5-atx', 'memory-8-gb-ddr4-3200', 'think-6-am4', 'paste', 'laptop-memory-8-gb-ddr4-3200'].reduce((all, slug) => add(all, slug), parseBag([]))
    expect(clashes(lines).map(({ slug }) => slug)).toEqual(['memory-8-gb-ddr4-3200', 'think-6-am4'])
    expect(clashes(lines)[0]!.why).toBe('This is DDR4. The board in your bag takes DDR5.'.replace('The', 'the').replace('. the', '. The'))
    expect(clashes(add([], 'memory-8-gb-ddr4-3200'))).toEqual([])
  })
  it('keeps a wishlist without doubles', () => {
    expect(parseSlugs(['paste', 'paste', 'gone', 4])).toEqual(['paste'])
    expect(toggle(toggle([], 'paste'), 'paste')).toEqual([])
    expect(findProduct('paste')).toBeDefined()
  })
})
