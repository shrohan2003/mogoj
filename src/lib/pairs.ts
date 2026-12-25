import { findProduct, ofKind, PRODUCTS, type Kind, type Product } from '../data/products'
import { check, isStep, type Build } from './build'
import { FORM_NAMES } from './fit'
import { feeds, SMALL_CPU, USUAL_CPU } from './power'
import { m2Text } from './specs'

export interface Pair { product: Product; why: string }

/** What people buy together with a part, in the order of use. */
const NEXT: Record<Kind, readonly Kind[]> = {
  ram: ['board', 'cpu'], drive: ['board', 'case'], cpu: ['board', 'cooler', 'paste'], board: ['cpu', 'ram', 'drive'], gpu: ['psu', 'case'],
  cooler: ['paste', 'case'], fan: ['tool'], paste: ['cooler'], psu: ['gpu', 'case'], case: ['board', 'psu'], talk: ['tool'], tool: ['drive'],
}
function next(main: Product): readonly Kind[] {
  // A stick drive sits on the board and not in the case.
  if (main.kind === 'drive' && main.shape === 'M.2') return ['board', 'tool']
  if (main.kind === 'cooler' && main.pasted) return ['tool', 'case']
  return NEXT[main.kind]
}

/** The small thing that belongs to a part, and the reason. */
function toolFor(main: Product): readonly [slug: string, why: string] {
  if (main.kind === 'drive') return ['m2-screws', 'One of these holds the stick down. It is the one everybody loses.']
  if (main.kind === 'fan') return ['cable-ties', 'For the cable behind the board.']
  if (main.kind === 'talk' && main.plug === 'USB') return ['cable-ties', 'For the cables on your desk.']
  return ['screwdriver-set', 'The right bit for its screws is in here.']
}

function why(main: Product, other: Product): string {
  if (main.kind === 'gpu' && other.kind === 'psu') return `Gives ${other.watts} watts, enough for this card and most processors.`
  if (main.kind === 'gpu' && other.kind === 'case') return `Has ${other.card} mm for a card of ${main.length} mm.`
  if (main.kind === 'psu' && other.kind === 'gpu') return `The strongest card it can feed${feeds(main.watts, other.watts, USUAL_CPU) ? '' : ', beside a small processor'}.`
  if (main.kind === 'cooler' && other.kind === 'case') return main.type === 'water' ? 'The only one with room for the radiator.' : `Has ${other.cooler} mm for a cooler of ${main.height} mm.`
  if (main.kind === 'drive' && other.kind === 'case') return `Has a place for a ${main.shape} drive.`
  if (other.kind === 'case') return 'Has the right place for it.'
  if (main.kind === 'case' && other.kind === 'psu') return `${other.length} mm deep. This case has room for ${main.psu}.`
  if (main.kind === 'case' && other.kind === 'board') return 'The biggest board that goes in.'
  if (main.kind === 'paste' && other.kind === 'cooler') return 'The paste goes between the processor and a cooler like this.'
  if (other.kind === 'cooler') return `Fits the same socket and takes ${other.watts} watts.`
  if (other.kind === 'paste') return 'You need a pea of it every time a cooler comes off.'
  if (other.kind === 'ram') return `${other.memory}, as this board wants it.`
  if (main.kind === 'cpu' && other.kind === 'board') return `Socket ${other.socket}, with slots for ${other.memory}.`
  if (main.kind === 'ram' && other.kind === 'board') return `Has ${other.dimms} slots for ${other.memory}.`
  if (main.kind === 'drive' && other.kind === 'board') return main.shape === 'M.2' ? `Has the slot for it: ${other.m2.map(m2Text).join(' and ')}.` : `Has ${other.sata} SATA plugs.`
  if (other.kind === 'cpu') return main.kind === 'board' ? `Goes into socket ${other.socket}.` : `Works with ${other.memory.join(' and ')}.`
  if (main.kind === 'tool' && other.kind === 'drive') return 'Held by exactly this screw.'
  if (other.kind === 'drive') return other.shape === 'M.2' ? `Goes into the M.2 slot, ${other.bus}${other.gen ? ` ${other.gen}.0` : ''}.` : 'Goes to a SATA plug of the board, with a cable.'
  if (other.kind === 'tool') return toolFor(main)[1]
  return other.line
}

/** Parts that go together with this one and with each other, found by the same rules that check a whole PC. */
export function goesWith(main: Product): Pair[] {
  if (main.kind === 'ram' && main.form === 'SO-DIMM') return found('screwdriver-set', 'With PH0 for the small screws under the laptop.')
  if (main.kind === 'tool' && main.slug !== 'm2-screws') return found('m2-screws', 'So small that you can never have enough.')
  let build: Build = isStep(main.kind) ? { [main.kind]: main.slug } : {}
  // Nobody knows the processor yet, but it eats from the same power supply.
  const enough = (part: Product) => (main.kind === 'gpu' && part.kind === 'psu' ? feeds(part.watts, main.watts, USUAL_CPU) : main.kind === 'psu' && part.kind === 'gpu' ? feeds(main.watts, part.watts, SMALL_CPU) : true)
  const pairs = next(main).flatMap((kind): Pair[] => {
    const all = ofKind(kind).filter((part: Product) => part.stock > 0 && (part.kind !== 'ram' || part.form === 'DIMM') && (main.kind !== 'tool' || (part.kind === 'drive' && part.shape === 'M.2')) && enough(part) && (!isStep(kind) || check(part, build).ok))
    const special = kind === 'tool' ? all.find(({ slug }) => slug === toolFor(main)[0]) : undefined
    // The cheapest one that fits. For a power supply and a case: the biggest thing they can take.
    const strongest = (main.kind === 'psu' && kind === 'gpu') || (main.kind === 'case' && kind === 'board')
    const sorted = [...all].sort((a, b) => (strongest ? b.price - a.price : a.price - b.price))
    const product: Product | undefined = special ?? (main.kind === 'case' && kind === 'board' ? sorted.find((part) => part.kind === 'board' && part.form === main.form) : sorted[0])
    if (!product) return []
    if (isStep(kind)) build = { ...build, [kind]: product.slug }
    return [{ product, why: why(main, product) }]
  })
  return pairs.slice(0, 3)
}
const found = (slug: string, reason: string): Pair[] => {
  const product = findProduct(slug)
  return product ? [{ product, why: reason }] : []
}

/** Others of the same kind, the nearest price first. */
export const similar = (main: Product) =>
  PRODUCTS.filter((product) => product.kind === main.kind && product.slug !== main.slug && product.stock > 0)
    .sort((a, b) => Math.abs(a.price - main.price) - Math.abs(b.price - main.price)).slice(0, 3)

/** The row of sisters a part stands in, and what is different about this one. */
function placeOf(product: Product): readonly [row: string, own: string] | null {
  switch (product.kind) {
    case 'ram': return [`${product.memory} ${product.form}`, `${product.sticks === 2 ? '2 × ' : ''}${product.size} GB`]
    case 'drive': return [`${product.shape} ${product.bus}`, `${product.size >= 1000 ? `${product.size / 1000} TB` : `${product.size} GB`}${product.gen ? `, ${product.gen}.0` : ''}`]
    case 'cpu': return [product.socket, `${product.cores} cores`]
    case 'board': return [product.socket, `${product.socket === 'LGA1700' ? `${product.memory}, ` : ''}${FORM_NAMES[product.form]}`]
    case 'gpu': return ['card', `${product.memory} GB`]
    case 'cooler': return ['cooler', { flat: product.feet?.by === 'pins' ? 'Flat LGA' : 'Flat AM', tower: 'Tower', water: 'Water' }[product.type]]
    case 'fan': return ['fan', `${product.size} mm`]
    case 'psu': return ['power', `${product.watts} W`]
    case 'case': return ['case', product.name.slice(-1)]
    default: return null
  }
}

/** The same part in its other sizes, itself included. Empty when there is only one. */
export function sizesOf(product: Product) {
  const row = placeOf(product)?.[0]
  const all = PRODUCTS.flatMap((other) => { const place = other.kind === product.kind ? placeOf(other) : null; return place && place[0] === row ? [{ product: other, label: place[1] }] : [] })
  return all.length > 1 ? all : []
}
