import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Product } from '../data/products'
import { taka } from '../lib/money'
import type { Millimetres } from './Picture'
import { Name } from './Name'
import { ProductPicture, spaceOf } from './ProductPicture'

/** One part as a line: picture, name, price, and whatever belongs behind it. */
export function PartRow({ product, children, action, price = product.price }: { product: Product; children?: ReactNode; action?: ReactNode; price?: number }) {
  const { w, h } = spaceOf(product)
  return (
    <div className="partrow">
      <Link className="partrow__picture" to={`/products/${product.slug}`} tabIndex={-1} aria-hidden="true" style={{ '--pw': w, '--ph': h } as Millimetres}><ProductPicture product={product} /></Link>
      <div className="partrow__text">
        <p><Link to={`/products/${product.slug}`}><Name of={product} /></Link> <b>{taka(price)}</b></p>
        {children}
      </div>
      {action}
    </div>
  )
}
