import { Link } from 'react-router'
import type { Product } from '../data/products'
import type { Tray as TrayData } from '../data/trays'
import type { Item } from '../lib/shop'
import { taka } from '../lib/money'
import { whole } from '../lib/whole'
import { AddButton } from './AddButton'
import { FitSign } from './Fit'
import type { Millimetres } from './Picture'
import { Name } from './Name'
import { ProductPicture, spaceOf } from './ProductPicture'

/** Smaller than a grain of rice next to everything else, so it is drawn larger, and we say so. */
const LARGER: Partial<Record<string, number>> = { 'm2-screws': 5 }
const larger = (slug: string) => (LARGER[slug] ? ({ '--larger': LARGER[slug] } as Millimetres) : undefined)
/** The radiator of a water cooler lies across two columns. */
const columns = (product: Product) => (product.kind === 'cooler' && product.type === 'water' ? 2 : 1)
const widest = (items: readonly Item[]) => Math.max(...items.map(({ product }) => (spaceOf(product).w * (LARGER[product.slug] ?? 1)) / columns(product)))

/** Parts that lie next to each other in their true sizes, under a ruler that proves it. */
export function Tray({ tray, items, name, first = false }: { tray: TrayData; items: readonly Item[]; /** Missing when it is the only tray of its department: then the name stands in the heading. */ name?: string; first?: boolean }) {
  const [phone, tablet, wide] = tray.cols
  return (
    <div className={`tray ${phone === 3 ? 'tray--three' : ''}`} style={{ '--phone': phone, '--tablet': tablet, '--wide': wide, '--widest': widest(items) } as Millimetres}>
      <Ruler step={tray.step} name={name} />
      <ul className="tray__grid">
        {items.map(({ product, fit }, i) => (
          <li key={product.slug} className={`card ${columns(product) === 2 ? 'card--wide' : ''} ${product.stock ? '' : 'is-out'}`}>
            <Link className="card__link" to={`/products/${product.slug}`}>
              <span className="card__picture" style={larger(product.slug)}><ProductPicture product={product} eager={first && i < 2} /></span>
              <span className="card__name"><Name of={product} />{LARGER[product.slug] && <small className="quiet">Drawn {LARGER[product.slug]} times larger</small>}</span>
            </Link>
            <div className="card__buy">{fit && <FitSign state={fit.state} />}<b>{taka(product.price)}</b><AddButton product={product} /></div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** What does not go into My PC, in a quiet list, sorted by the reason. */
export function Misfits({ items }: { items: readonly Item[] }) {
  const reasons = [...new Set(items.map(({ fit }) => fit!.why))]
  return (
    <div className="misfits" style={{ '--widest': widest(items) } as Millimetres}>
      {reasons.map((why) => (
        <section key={why}>
          <p><FitSign state="no" /> {whole(why)}</p>
          <ul aria-label="Do not fit your PC">
            {items.filter(({ fit }) => fit!.why === why).map(({ product }) => (
              <li key={product.slug}>
                <Link to={`/products/${product.slug}`}>
                  <span className="misfits__picture" style={larger(product.slug)}><ProductPicture product={product} /></span>
                  <span><Name of={product} /> <span className="quiet">{taka(product.price)}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

/** A ruler made of circuit board, as many workbenches have one. */
export function Ruler({ step, name }: { step: number; name?: string }) {
  return (
    <div className="ruler" style={{ '--step': step } as Millimetres}>
      {name && <h3>{name}</h3>}
      <div className="ruler__scale" aria-hidden="true">
        {Array.from({ length: 50 }, (_, i) => <span key={i}>{i ? (i * step) / 10 : 'cm'}</span>)}
      </div>
    </div>
  )
}
