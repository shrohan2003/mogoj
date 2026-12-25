import { Link } from 'react-router'
import { AddButton } from '../components/AddButton'
import { Stepper } from '../components/Buy'
import { EmptySlot } from '../components/EmptySlot'
import { FitSign } from '../components/Fit'
import { PartRow } from '../components/PartRow'
import { bag, clashes, countOf, DELIVERY, fill, limitOf, setQuantity, totals } from '../lib/bag'
import { fit } from '../lib/fit'
import { plural } from '../lib/machine'
import { taka } from '../lib/money'
import { myPc } from '../lib/pc'

export function Bag() {
  const lines = bag.use()
  const pc = myPc.use()
  const full = fill(lines)
  const { subtotal, delivery, untilFree } = totals(lines)
  const wrong = clashes(lines)

  // Screen readers hear it when something goes in or out.
  const status = <p className="hidden" role="status">{full.length ? `${plural(countOf(lines), 'thing')} in your bag, together ${taka(subtotal + delivery)}` : 'Your bag is empty'}</p>

  if (!full.length) return <div className="page"><h1>Your bag</h1>{status}<EmptySlot text="Empty, like RAM after switching off." action={AddButton} /></div>
  return (
    <div className="page baggage">
      <h1>Your bag</h1>
      {status}
      <ul className="baggage__lines">
        {full.map(({ product, slug, quantity, total }) => {
          const clash = wrong.find((other) => other.slug === slug)
          const own = pc && fit(product, pc)
          return (
            <li key={slug}>
              <PartRow product={product} price={total}>
                {clash ? <p className="baggage__why"><FitSign state="no">Does not go together</FitSign> {clash.why}</p> : own?.state === 'no' && <p className="baggage__why"><FitSign state="no">Not for your PC</FitSign> {own.why}</p>}
                <div className="baggage__row">
                  <Stepper value={quantity} max={limitOf(product)} onChange={(next) => bag.set(setQuantity(lines, slug, next))} name={product.name} />
                  <button type="button" className="linklike" onClick={() => bag.set(setQuantity(lines, slug, 0))} aria-label={`Take out ${product.name}`}>Take out</button>
                </div>
              </PartRow>
            </li>
          )
        })}
      </ul>
      <div className="baggage__sum">
        <svg className="baggage__down" width="14" height="104" aria-hidden="true"><path d="M13.2 0v94l-9 9.2H0" /></svg>
        <svg className="baggage__across" width="52" height="71" aria-hidden="true"><path d="M0 1h16.5l10 10v48.2l10 10H52" /></svg>
        <dl>
          <div><dt>{plural(countOf(lines), 'thing')}</dt><dd>{taka(subtotal)}</dd></div>
          <div><dt>Delivery in Dhaka</dt><dd>{delivery ? taka(delivery) : 'free'}</dd></div>
          <div className="baggage__total"><dt>Together</dt><dd>{taka(subtotal + delivery)}</dd></div>
        </dl>
        {untilFree > 0 && <p className="quiet">{taka(untilFree)} more, and delivery in Dhaka is free.</p>}
        <p className="quiet">Outside Dhaka {taka(DELIVERY.outside.price)}, free from {taka(DELIVERY.outside.freeFrom)}.</p>
        <Link className="pad" to="/checkout">Go to checkout</Link>
      </div>
    </div>
  )
}
