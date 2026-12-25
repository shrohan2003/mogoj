import { describe, expect, it } from 'vitest'
import { spaceOf } from '../components/ProductPicture'
import { stepOf } from '../components/Details'
import { detailsOf, type Part } from '../data/details'
import { DEPARTMENTS } from '../data/departments'
import { PICTURES } from '../data/pictures'
import { findProduct, ofKind, PRODUCTS } from '../data/products'
import { tourOf } from '../data/tour'
import { nameOf, TRAYS } from '../data/trays'
import { WORDS } from '../data/words'
import { EXAMPLE_PC, machineOf, nextQuestion } from '../lib/answers'
import { check } from '../lib/build'
import { fit, good } from '../lib/fit'
import { goesWith, sizesOf } from '../lib/pairs'
import { findWords } from '../lib/words'
import { pageMeta } from '../meta'
import { routes } from '../entry-server'

const parts = PRODUCTS.filter((product): product is Part => product.kind !== 'board')

describe('content', () => {
  it('puts every product into exactly one tray', () => {
    for (const product of PRODUCTS) expect(TRAYS.filter((tray) => tray.has(product)), product.slug).toHaveLength(1)
  })

  it('names a tray after what a search leaves on it', () => {
    const named = (id: string, ...slugs: string[]) => nameOf(TRAYS.find((tray) => tray.id === id)!, slugs.map((slug) => findProduct(slug)!))
    expect(named('drive', 'ssd-1-tb', 'hard-disk-2-tb')).toBe('SSD and hard disks with a cable')
    expect(named('drive', 'ssd-500-gb', 'ssd-1-tb')).toBe('Flat SSD, 2.5 inch')
    expect(named('drive', 'hard-disk-2-tb')).toBe('Hard disks')
    expect(named('fan', 'fan-120', 'fan-140')).toBe('Fans')
  })

  it('points at places that lie on the part', () => {
    for (const product of parts) {
      const [w = 0, h = 0, margin = 0] = PICTURES[product.pictures[0]] as readonly number[]
      const details = detailsOf(product)
      expect(details.length, product.slug).toBeGreaterThan(1)
      expect(new Set(details.map(({ title }) => title)).size).toBe(details.length)
      for (const { at: [x, y] } of details) {
        expect(x, product.slug).toBeGreaterThanOrEqual(-margin)
        expect(x, product.slug).toBeLessThanOrEqual(w)
        expect(y, product.slug).toBeGreaterThanOrEqual(-margin)
        expect(y, product.slug).toBeLessThanOrEqual(h)
      }
    }
  })

  it('keeps the lines to the texts apart, also on a small phone', () => {
    for (const product of parts) {
      const { w, h } = spaceOf(product)
      const mm = Math.min(288 / w, 330 / h)
      const lanes = detailsOf(product).map((detail) => detail.at[0] * mm + stepOf(detail)[0])
      lanes.slice(1).forEach((lane, i) => expect(lane - lanes[i]!, `${product.slug}, line ${i + 2}`).toBeGreaterThan(8))
    }
  })

  it('explains every word that is printed on a board', () => {
    for (const board of ofKind('board')) expect(new Set(tourOf(board).map(({ id }) => id))).toEqual(new Set(DEPARTMENTS.map(({ id }) => id)))
  })

  it('uses no em dash and no foreign brand in any text', () => {
    const text = JSON.stringify([PRODUCTS, parts.map(detailsOf), ofKind('board').map(tourOf), WORDS, routes.map(pageMeta)])
    expect(text).not.toMatch(/—|–/)
    expect(text).not.toMatch(/\b(intel|amd|nvidia|ryzen|geforce|radeon|corsair|kingston|samsung|asus|msi|gigabyte (?!and)|crucial|noctua|windows)\b/i)
  })

  it('has a title and a description of its own for every page', () => {
    const metas = routes.map(pageMeta)
    expect(new Set(metas.map(({ title }) => title)).size).toBe(routes.length)
    for (const { description } of metas) expect(description.length).toBeGreaterThan(20)
  })

  it('recommends only parts that go together', () => {
    for (const product of PRODUCTS) for (const { product: other } of goesWith(product)) {
      expect(other.stock).toBeGreaterThan(0)
      expect(check(other, { [product.kind]: product.slug }).ok, `${product.slug} + ${other.slug}`).toBe(true)
    }
    // The reasons are true for exactly these two parts.
    const reasons = (slug: string) => goesWith(findProduct(slug)!).map(({ product, why }) => [product.slug, why])
    expect(reasons('board-am4-atx')[2]).toEqual(['ssd-500-gb', 'Goes to a SATA plug of the board, with a cable.'])
    expect(reasons('nvme-3-1-tb')[1]![0]).toBe('m2-screws')
    expect(reasons('m2-screws')).toEqual([['m2-sata-500-gb', 'Held by exactly this screw.']])
    expect(reasons('cooler-flat-am')).toEqual([['screwdriver-set', 'The right bit for its screws is in here.'], ['case-medium', 'Has 160 mm for a cooler of 54 mm.']])
    expect(reasons('usb-hub')).toEqual([['cable-ties', 'For the cables on your desk.']])
    // The two suggestions beside a stick of DDR5 also go together.
    const [board, cpu] = goesWith(findProduct('memory-2x16-gb-ddr5-6000')!).map(({ product }) => product)
    expect(check(cpu!, { board: board!.slug }).ok).toBe(true)
  })
})

describe('power supplies that go with a card', () => {
  const pair = (slug: string, kind: string) => goesWith(findProduct(slug)!).find(({ product }) => product.kind === kind)
  it('never recommends one that the fit check would refuse', () => {
    expect(pair('see-12-gb', 'psu')!.product.slug).toBe('power-550')
    expect(pair('see-16-gb', 'psu')!.product.slug).toBe('power-750')
    expect(pair('power-450', 'gpu')!.why).toBe('The strongest card it can feed, beside a small processor.')
    expect(pair('power-750', 'gpu')!.product.slug).toBe('see-16-gb')
  })
})

describe('sizes of a part', () => {
  const labels = (slug: string) => sizesOf(findProduct(slug)!).map(({ label }) => label)
  it('offers its sisters, and never another kind of slot', () => {
    expect(labels('memory-8-gb-ddr4-3200')).toEqual(['8 GB', '16 GB', '2 × 8 GB', '2 × 16 GB'])
    expect(labels('laptop-memory-8-gb-ddr4-3200')).toEqual(['8 GB', '16 GB'])
    expect(labels('nvme-4-2-tb')).toEqual(['1 TB, 3.0', '1 TB, 4.0', '2 TB, 4.0'])
    expect(labels('board-am5-atx')).toEqual(['micro-ATX', 'ATX', 'mini-ITX'])
    expect(labels('case-medium')).toEqual(['L', 'M', 'S'])
  })
  it('is silent when a part is the only one of its kind', () => {
    for (const slug of ['paste', 'm2-sata-500-gb', 'usb-hub']) expect(labels(slug)).toEqual([])
  })
  it('gives every size a label of its own', () => {
    for (const { slug } of PRODUCTS) expect(new Set(labels(slug)).size).toBe(labels(slug).length)
  })
})

describe('My PC', () => {
  it('asks only what is still open', () => {
    expect(nextQuestion({})).toBe('shape')
    expect(nextQuestion({ shape: 'desktop' })).toBe('socket')
    expect(nextQuestion({ shape: 'desktop', socket: 'AM5' })).toBe('slots')
    expect(nextQuestion({ shape: 'desktop', socket: 'LGA1700' })).toBe('memory')
    expect(nextQuestion({ shape: 'desktop', socket: null })).toBe('memory')
    expect(nextQuestion({ shape: 'laptop' })).toBe('memory')
    expect(nextQuestion({ shape: 'laptop', memory: null, soldered: true })).toBeUndefined()
  })
  it('keeps what else is known when one answer changes', () => {
    expect(machineOf({ shape: 'desktop', socket: 'AM5', slots: [16, 0] }, EXAMPLE_PC)).toMatchObject({ socket: 'AM5', memory: 'DDR5', watts: 450 })
    expect(machineOf({ shape: 'laptop', memory: 'DDR4', slots: [8] }, EXAMPLE_PC)).toMatchObject({ shape: 'laptop', socket: null, watts: null })
  })
  it('has an example that shows both answers', () => {
    expect(good(fit(findProduct('memory-8-gb-ddr4-3200')!, EXAMPLE_PC))).toBe(true)
    expect(good(fit(findProduct('memory-16-gb-ddr5-5600')!, EXAMPLE_PC))).toBe(false)
  })
})

describe('words', () => {
  it.each([['rom', 'rom'], ['CL16', 'cl'], ['ddr4-3200', 'ddr'], ['hard disk', 'storage'], ['motherboard', 'mainboard'], ['m.2', 'm2'], ['laptop', 'so-dimm']])('finds %s', (q, id) => {
    expect(findWords(q).map((word) => word.id)).toContain(id)
  })
  it('puts the word itself first', () => {
    expect(findWords('ram')[0]!.id).toBe('ram')
    expect(findWords('ssd')[0]!.id).toBe('ssd')
    expect(findWords('')).toHaveLength(WORDS.length)
    expect(findWords('zebra')).toHaveLength(0)
  })
})
