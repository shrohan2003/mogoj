import type { ComponentType } from 'react'
import { Link } from 'react-router'
import type { Product } from '../data/products'
import { myPc } from '../lib/pc'
import { firstAid } from '../lib/upgrade'
import { FitSign } from './Fit'
import { PartRow } from './PartRow'
import { Picture } from './Picture'

/** An empty bag, checkout or wishlist shows an empty slot, and the parts that would help this PC first. */
export function EmptySlot({ text, action: Action }: { text: string; action: ComponentType<{ product: Product }> }) {
  const pc = myPc.use()
  return (
    <div className="vacant">
      <div>
        <Picture name="slot-ddr4" className="vacant__slot" />
        <p className="lead">{text}</p>
        <p className="ask__links"><Link className="pad" to="/shop">Look at the parts</Link><Link className="textlink" to="/upgrade">What helps my PC?</Link></p>
      </div>
      <section>
        <h2>{pc ? 'Parts that help your PC' : 'Parts that help an older PC'}</h2>
        <ul className="rows">
          {firstAid(pc).map(({ when, product, state }) => (
            <li key={product.slug}>
              <PartRow product={product} action={<Action product={product} />}>
                <p className="wishes__state"><span className="quiet">{when}</span> {pc && <FitSign state={state} />}</p>
              </PartRow>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
