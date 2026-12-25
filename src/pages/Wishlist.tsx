import { AddButton } from '../components/AddButton'
import { SaveButton, stockText } from '../components/Buy'
import { EmptySlot } from '../components/EmptySlot'
import { FitSign } from '../components/Fit'
import { PartRow } from '../components/PartRow'
import { findProduct } from '../data/products'
import { wishlist } from '../lib/bag'
import { fit } from '../lib/fit'
import { plural } from '../lib/machine'
import { myPc } from '../lib/pc'

export function Wishlist() {
  const products = wishlist.use().flatMap((slug) => findProduct(slug) ?? [])
  const pc = myPc.use()
  return (
    <div className="page wishes">
      <h1>Wishlist</h1>
      <p className="hidden" role="status">{products.length ? `${plural(products.length, 'part')} saved` : 'Nothing saved'}</p>
      {products.length > 0 ? (
        <ul className="rows">
          {products.map((product) => (
            <li key={product.slug}>
              <PartRow product={product} action={<span className="wishes__actions"><SaveButton product={product} /><AddButton product={product} /></span>}>
                <p className="wishes__state"><span className="quiet">{stockText(product)}</span> {pc && <FitSign state={fit(product, pc).state} />}</p>
              </PartRow>
            </li>
          ))}
        </ul>
      ) : <EmptySlot text="Nothing saved yet. The heart on every part puts it here, so you can think about it over tea." action={SaveButton} />}
    </div>
  )
}
