import { findProduct, type Product } from '../data/products'
import { check, isStep } from './build'
import { createPersisted } from './persisted'

export interface Line { slug: string; quantity: number }
export interface FullLine extends Line { product: Product; total: number }

const MOST = 8
export const limitOf = (product: Product) => Math.min(MOST, product.stock)

export const DELIVERY = {
  dhaka: { name: 'Dhaka', time: '1 to 2 days', price: 80, freeFrom: 10000 },
  outside: { name: 'Outside Dhaka', time: '3 to 5 days', price: 150, freeFrom: 20000 },
} as const
export type Zone = keyof typeof DELIVERY

export function setQuantity(lines: readonly Line[], slug: string, quantity: number): Line[] {
  const product = findProduct(slug)
  if (!product) return [...lines]
  const next = Math.min(limitOf(product), Math.floor(quantity))
  if (!(next > 0)) return lines.filter((line) => line.slug !== slug)
  return lines.some((line) => line.slug === slug) ? lines.map((line) => (line.slug === slug ? { slug, quantity: next } : line)) : [...lines, { slug, quantity: next }]
}
export const quantityOf = (lines: readonly Line[], slug: string) => lines.find((line) => line.slug === slug)?.quantity ?? 0
export const add = (lines: readonly Line[], slug: string, quantity = 1) => setQuantity(lines, slug, quantityOf(lines, slug) + quantity)
export const roomFor = (lines: readonly Line[], product: Product) => limitOf(product) - quantityOf(lines, product.slug)
export const countOf = (lines: readonly Line[]) => lines.reduce((sum, { quantity }) => sum + quantity, 0)

/** Rebuilds the saved bag line by line, because products and stock can change between two visits. */
export function parseBag(saved: unknown): Line[] {
  if (!Array.isArray(saved)) return []
  return saved.reduce<Line[]>((lines, line: unknown) => {
    const { slug, quantity } = (line ?? {}) as Partial<Record<keyof Line, unknown>>
    return typeof slug === 'string' && typeof quantity === 'number' && quantity >= 1 ? add(lines, slug, quantity) : lines
  }, [])
}

export const fill = (lines: readonly Line[]): FullLine[] =>
  lines.flatMap((line) => {
    const product = findProduct(line.slug)
    return product ? [{ ...line, product, total: product.price * line.quantity }] : []
  })

export function totals(lines: readonly Line[], zone: Zone = 'dhaka') {
  const subtotal = fill(lines).reduce((sum, line) => sum + line.total, 0)
  const { price, freeFrom } = DELIVERY[zone]
  const delivery = !subtotal || subtotal >= freeFrom ? 0 : price
  return { subtotal, delivery, total: subtotal + delivery, untilFree: Math.max(0, freeFrom - subtotal) }
}

/** Two things in the same bag that can never go into one PC, for example DDR5 RAM and a DDR4 board. */
export function clashes(lines: readonly Line[]) {
  const found: { slug: string; why: string }[] = []
  const parts = fill(lines).map(({ product }) => product).filter(({ kind }) => isStep(kind))
  const board = parts.find(({ kind }) => kind === 'board')
  if (!board) return found
  for (const part of parts) {
    if (part.kind === 'board' || (part.kind === 'ram' && part.form === 'SO-DIMM')) continue
    const { ok, why } = check(part, { board: board.slug })
    if (!ok) found.push({ slug: part.slug, why: why.replace(/Your board/g, 'The board in your bag').replace(/your board/g, 'the board in your bag') })
  }
  return found
}

export const parseSlugs = (saved: unknown) => (Array.isArray(saved) ? [...new Set(saved.filter((slug): slug is string => typeof slug === 'string' && !!findProduct(slug)))] : [])
export const toggle = (list: readonly string[], slug: string) => (list.includes(slug) ? list.filter((other) => other !== slug) : [...list, slug])

export const bag = createPersisted<Line[]>('mogoj.bag', [], parseBag)
export const wishlist = createPersisted<string[]>('mogoj.wishlist', [], parseSlugs)
