import { DEPARTMENTS, departmentOf, type DepartmentId } from '../data/departments'
import { PRODUCTS, type Product } from '../data/products'
import { fit, type Fit, type State } from './fit'
import type { Machine } from './machine'
import { search } from './search'
import { TAG_GROUPS, tags } from './specs'

export const SORTS = { fits: 'What fits first', low: 'Lowest price', high: 'Highest price', name: 'Name' } as const
export type Sort = keyof typeof SORTS

export interface Filters {
  q: string
  department: DepartmentId | null
  tags: string[]
  /** Only what goes into My PC. */
  fits: boolean
  /** Hide what is sold out. */
  stock: boolean
  sort: Sort
}
export const NO_FILTERS: Filters = { q: '', department: null, tags: [], fits: false, stock: false, sort: 'fits' }

/** The filter words that make sense in this department. */
export const groupsOf = (department: DepartmentId | null) => {
  const kinds = DEPARTMENTS.find(({ id }) => id === department)?.kinds ?? []
  return kinds.flatMap((kind) => TAG_GROUPS[kind] ?? [])
}

/** Only words that still divide the parts are worth a button. A PC with DDR4 has already answered "DDR4 or DDR5?". */
export function openGroups({ department, tags: chosen }: Filters, pc: Machine | null) {
  const left = PRODUCTS.filter((product) => departmentOf(product.kind).id === department && (!pc || fit(product, pc).state !== 'no')).map(tags)
  const divides = (tag: string) => left.some((own) => own.includes(tag)) && left.some((own) => !own.includes(tag))
  return groupsOf(department).filter((group) => group.some((tag) => chosen.includes(tag) || divides(tag)))
}

export function readFilters(params: URLSearchParams): Filters {
  const department = DEPARTMENTS.find(({ id }) => id === params.get('for'))?.id ?? null
  const allowed = groupsOf(department).flat()
  const sort = params.get('sort')
  return {
    q: (params.get('q') ?? '').slice(0, 60),
    department,
    tags: (params.get('only') ?? '').split(',').filter((tag) => allowed.includes(tag)),
    fits: params.get('fits') === '1',
    stock: params.get('stock') === '1',
    sort: sort && sort in SORTS ? (sort as Sort) : 'fits',
  }
}
export function writeFilters({ q, department, tags: words, fits, stock, sort }: Filters) {
  const params = new URLSearchParams()
  if (q.trim()) params.set('q', q.trim())
  if (department) params.set('for', department)
  if (words.length) params.set('only', words.join(','))
  if (fits) params.set('fits', '1')
  if (stock) params.set('stock', '1')
  if (sort !== 'fits') params.set('sort', sort)
  return params
}

export interface Item { product: Product; fit: Fit | null }
const ORDER: Record<State, number> = { fits: 0, swap: 1, ask: 2, no: 3 }

/** The list for the shop page. What does not fit stays in it, at the end and with its reason, unless it is filtered out. */
export function list(filters: Filters, pc: Machine | null) {
  const groups = groupsOf(filters.department)
  const wanted = filters.q.trim() ? search(filters.q) : PRODUCTS
  const found: Item[] = wanted.filter((product) => {
    if (filters.department && departmentOf(product.kind).id !== filters.department) return false
    if (filters.stock && !product.stock) return false
    const own = tags(product)
    return groups.every((group) => {
      const chosen = group.filter((tag) => filters.tags.includes(tag))
      return !chosen.length || chosen.some((tag) => own.includes(tag))
    })
  }).map((product) => ({ product, fit: pc && fit(product, pc) }))

  const items = filters.fits && pc ? found.filter((item) => item.fit!.state !== 'no') : found
  const by: Record<Sort, (a: Item, b: Item) => number> = {
    fits: (a, b) => (a.fit && b.fit ? ORDER[a.fit.state] - ORDER[b.fit.state] : 0),
    low: (a, b) => a.product.price - b.product.price,
    high: (a, b) => b.product.price - a.product.price,
    name: (a, b) => a.product.name.localeCompare(b.product.name, 'en', { numeric: true }),
  }
  return { items: [...items].sort(by[filters.sort]), hidden: found.length - items.length }
}
