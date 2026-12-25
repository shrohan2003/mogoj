import type { Product } from '../data/products'
import { add, bag, quantityOf, roomFor } from '../lib/bag'
import { shortName } from './ProductPicture'

/** The small gold pad in lists. It shows how many already lie in the bag. */
export function AddButton({ product }: { product: Product }) {
  const lines = bag.use()
  const count = quantityOf(lines, product.slug)
  if (!product.stock) return <span className="soldout">Sold out</span>
  const full = roomFor(lines, product) < 1
  return (
    <button type="button" className={`plus ${count ? 'is-in' : ''}`} disabled={full} onClick={() => bag.set(add(lines, product.slug))}
      aria-label={full ? `${shortName(product)}: ${count} in your bag, that is all we have` : `Add ${shortName(product)} to bag${count ? `, ${count} in it` : ''}`}>
      {count || <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>}
    </button>
  )
}
