import { describe, expect, it } from 'vitest'
import { findProduct, ofKind, PRODUCTS } from '../data/products'
import { check, choose, conflicts, costOf, decode, encode, maxSets, missing, options, partsOf, power, STARTS, STEPS, type Build } from '../lib/build'
import { advisedSize, draw, withReserve } from '../lib/power'

const part = (slug: string) => findProduct(slug)!
const full: Build = { cpu: 'think-6-am5', board: 'board-am5-micro-atx', ram: 'memory-2x16-gb-ddr5-6000', drive: 'nvme-4-1-tb', gpu: 'see-12-gb', cooler: 'cooler-tower', psu: 'power-450', case: 'case-medium' }

describe('power', () => {
  it('adds processor, card and 60 watts for the rest, plus 40 percent', () => {
    expect(draw(88, 170)).toBe(318)
    expect(withReserve(318)).toBe(450)
    expect(advisedSize(318)).toBe(450)
    expect(advisedSize(draw(162, 170))).toBe(550)
    expect(advisedSize(draw(181, 250))).toBe(750)
    expect(advisedSize(700)).toBeNull()
  })
  it('sums up a build', () => expect(power(full)).toEqual({ cpu: 88, card: 170, rest: 60, sum: 318, need: 450, size: 450 }))
  it('works with an empty build', () => expect(power({})).toMatchObject({ sum: 60, size: 450 }))
})

describe('every choice filters the next', () => {
  it('offers only boards with the right socket', () => {
    const { fitting, others } = options('board', { cpu: 'think-6-lga1700' })
    expect(fitting.map(({ part }) => part.slug)).toEqual(['board-lga1700-micro-atx-ddr4', 'board-lga1700-atx-ddr5'])
    expect(others.every(({ why }) => why.includes('LGA1700'))).toBe(true)
  })
  it('offers only RAM for the board, and never laptop sticks', () => {
    const { fitting, others } = options('ram', { board: 'board-am4-atx' })
    expect(fitting.every(({ part }) => part.kind === 'ram' && part.memory === 'DDR4')).toBe(true)
    expect([...fitting, ...others].some(({ part }) => part.kind === 'ram' && part.form === 'SO-DIMM')).toBe(false)
  })
  it('knows the RAM from the processor when there is no board yet', () => {
    expect(check(part('memory-16-gb-ddr4-3200'), { cpu: 'think-6-am5' }).why).toBe('This is DDR4. Boards for AM5 take DDR5.')
    expect(check(part('memory-16-gb-ddr4-3200'), { cpu: 'think-4-lga1700' }).ok).toBe(true)
  })
  it('measures card, cooler and power supply against the case', () => {
    expect(check(part('see-16-gb'), { case: 'case-small' }).why).toBe('304 mm long. Your case has room for 255 mm.')
    expect(check(part('see-12-gb'), { case: 'case-small' })).toEqual({ ok: true, why: '13 mm to spare in your case.' })
    expect(check(part('cooler-tower'), { case: 'case-small' }).ok).toBe(false)
    expect(check(part('cooler-flat'), { case: 'case-small' }).ok).toBe(true)
    expect(check(part('cooler-water-240'), { case: 'case-medium' }).ok).toBe(false)
    expect(check(part('cooler-water-240'), { case: 'case-large' }).ok).toBe(true)
    expect(check(part('power-750'), { case: 'case-small' }).ok).toBe(false)
    expect(check(part('case-medium'), { board: 'board-am5-atx' }).why).toBe('Too small for your ATX board.')
  })
  it('works in the other direction too', () => {
    expect(check(part('case-small'), { gpu: 'see-16-gb' }).why).toBe('Room for 255 mm. Your graphics card is 304 mm long.')
    expect(check(part('think-14-lga1700'), { cooler: 'cooler-flat' }).why).toBe('Makes 125 watts of heat. Your cooler takes 95.')
    expect(check(part('board-am4-atx'), { cooler: 'cooler-flat' }).ok).toBe(false)
    expect(check(part('cooler-flat'), { board: 'board-am4-atx' }).why).toBe('Its pins do not match the holes of socket AM4.')
    expect(check(part('cooler-flat-am'), { cpu: 'think-8-am5' }).why).toBe('Good for 88 watts. Your processor makes 120.')
  })
  it('refuses a weak power supply and missing plugs', () => {
    expect(check(part('power-450'), { cpu: 'think-8-am5', gpu: 'see-12-gb' }).why).toBe('Your parts want 550 watts with a reserve.')
    expect(check(part('power-450'), { gpu: 'see-16-gb' }).ok).toBe(false)
    expect(check(part('see-16-gb'), { psu: 'power-450' }).why).toContain('8-pin plugs')
  })
  it('knows M.2 slots that speak NVMe only', () => {
    expect(check(part('m2-sata-500-gb'), { board: 'board-am5-atx' }).ok).toBe(false)
    expect(check(part('m2-sata-500-gb'), { board: 'board-am4-micro-atx' }).ok).toBe(true)
    expect(check(part('nvme-4-1-tb'), { board: 'board-am4-micro-atx' }).why).toContain('half speed')
  })
  it('takes RAM twice only when there are four slots', () => {
    expect(maxSets({ board: 'board-am5-atx', ram: 'memory-2x16-gb-ddr5-6000' })).toBe(2)
    expect(maxSets({ board: 'board-am5-micro-atx', ram: 'memory-2x16-gb-ddr5-6000' })).toBe(1)
    expect(choose({ board: 'board-am5-atx', ram: 'memory-2x16-gb-ddr5-6000', sets: 2 }, 'board', 'board-am5-micro-atx').sets).toBeUndefined()
  })
})

/** Tries the parts step by step until nothing is missing. */
function finish(build: Build): Build | null {
  const step = missing(build)[0]
  if (!step) return build
  for (const { part } of options(step, build).fitting) {
    const done = finish(choose(build, step, part.slug))
    if (done) return done
  }
  return null
}

describe('completeness', () => {
  it.each(STEPS.flatMap((step) => options(step, {}).fitting.map(({ part }) => [part.slug, step] as const)))('%s can be part of a finished PC', (slug, step) => {
    const done = finish({ [step]: slug })
    expect(done).toMatchObject({ [step]: slug })
    expect(conflicts(done!)).toEqual([])
  })
  it('lists what is missing', () => {
    expect(missing({})).toEqual(STEPS.filter((step) => step !== 'gpu'))
    expect(missing({ cpu: 'think-6-am5' })).not.toContain('gpu')
    expect(missing({ cpu: 'think-6-am4' })).toContain('gpu')
    expect(missing(full)).toEqual([])
  })
  it('has three start points that are complete, fit together and can be bought', () => {
    for (const { parts, name } of STARTS) {
      const build = decode(parts)
      expect(missing(build), name).toEqual([])
      expect(conflicts(build), name).toEqual([])
      expect(Object.values(partsOf(build)).every((p) => p.stock > 0), name).toBe(true)
      expect(partsOf(build).psu!.watts, name).toBe(power(build).size)
    }
  })
  it('adds up the price', () => {
    const sum = (...slugs: string[]) => slugs.reduce((all, slug) => all + part(slug).price, 0)
    expect(costOf({ cpu: 'think-6-am5', board: 'board-am5-atx' })).toBe(17900 + 29500)
    expect(costOf(full)).toBe(sum('think-6-am5', 'board-am5-micro-atx', 'memory-2x16-gb-ddr5-6000', 'nvme-4-1-tb', 'see-12-gb', 'cooler-tower', 'power-450', 'case-medium'))
    expect(costOf({ board: 'board-am5-atx', ram: 'memory-2x16-gb-ddr5-6000', sets: 2 })).toBe(sum('board-am5-atx', 'memory-2x16-gb-ddr5-6000', 'memory-2x16-gb-ddr5-6000'))
  })
})

describe('the link to a build', () => {
  it('comes back as the same build', () => {
    expect(encode(full)).toBe('c3-b3-r6-d5-g2-k2-p1-h2')
    expect(decode(encode(full))).toEqual(full)
    const big: Build = { board: 'board-am5-atx', ram: 'memory-2x16-gb-ddr5-6000', sets: 2 }
    expect(encode(big)).toBe('b4-r6x2')
    expect(decode('b4-r6x2')).toEqual(big)
  })
  it('ignores nonsense', () => {
    expect(decode('')).toEqual({})
    expect(decode('zz-c99-<script>-c3')).toEqual({ cpu: 'think-6-am5' })
    expect(decode('x1-w1-c3')).toEqual({ cpu: 'think-6-am5' })
    expect(decode('b3-r6x2').sets).toBeUndefined()
  })
  it('shows parts that do not go together', () => {
    const found = conflicts(decode('c1-b3'))
    expect(found.map(({ part }) => part.kind)).toEqual(['cpu', 'board'])
  })
  it('has a different code for every product', () => expect(new Set(PRODUCTS.map(({ code }) => code)).size).toBe(PRODUCTS.length))
})

it('has at least 34 products with unique addresses, all with a drawing and a price', () => {
  expect(PRODUCTS.length).toBeGreaterThanOrEqual(34)
  expect(new Set(PRODUCTS.map(({ slug }) => slug)).size).toBe(PRODUCTS.length)
  expect(PRODUCTS.every(({ price, pictures }) => price > 0 && pictures.length > 0)).toBe(true)
  expect(ofKind('ram').length).toBe(10)
})
