import { useState } from 'react'
import { Link } from 'react-router'
import type { Product } from '../data/products'
import { add, bag, limitOf, quantityOf, roomFor, toggle, wishlist } from '../lib/bag'
import { taka } from '../lib/money'
import { HeartIcon } from './Icons'

export function SaveButton({ product }: { product: Product }) {
  const saved = wishlist.use()
  const on = saved.includes(product.slug)
  return (
    <button type="button" className="icon save" aria-pressed={on} aria-label={on ? 'Remove from wishlist' : 'Save to wishlist'} onClick={() => wishlist.set(toggle(saved, product.slug))}><HeartIcon full={on} /></button>
  )
}

/** Two buttons and a number. `min` 0 means that the thing can be taken out completely. */
export function Stepper({ value, max, onChange, name, min = 1 }: { value: number; max: number; min?: number; onChange: (value: number) => void; name: string }) {
  return (
    <div className="stepper" role="group" aria-label={`Quantity of ${name}`}>
      <button type="button" disabled={value <= min} onClick={() => onChange(value - 1)} aria-label="One less"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg></button>
      <output aria-live="polite">{value}</output>
      <button type="button" disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="One more"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button>
    </div>
  )
}

export const stockText = ({ stock }: Product) => (!stock ? 'Sold out' : stock <= 3 ? `Only ${stock} left` : 'In stock')

/** Price, quantity and the button. */
export function Buy({ product }: { product: Product }) {
  const lines = bag.use()
  const [count, setCount] = useState(1)
  const inBag = quantityOf(lines, product.slug)
  const room = roomFor(lines, product)
  const amount = Math.min(count, Math.max(1, room))
  return (
    <div className="buy">
      <p className="buy__price"><b>{taka(product.price)}</b> <span className={product.stock ? '' : 'error'}>{stockText(product)}</span></p>
      {product.stock > 0 ? (
        <div className="buy__row">
          {limitOf(product) > 1 && <Stepper value={amount} max={Math.max(1, room)} onChange={setCount} name={product.name} />}
          <button type="button" className="pad" disabled={room < 1} onClick={() => { bag.set(add(lines, product.slug, amount)); setCount(1) }}>{room < 1 ? 'That is all we have' : 'Add to bag'}</button>
        </div>
      ) : <p className="buy__row quiet">Save it with the heart, and look again later.</p>}
      <p className="buy__in" role="status">{inBag > 0 && <>{inBag} in your bag. <Link to="/bag">Open the bag</Link></>}</p>
    </div>
  )
}
