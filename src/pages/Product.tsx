import { Link, useParams } from 'react-router'
import { AddButton } from '../components/AddButton'
import { Tour } from '../components/board/Tour'
import { Buy, SaveButton } from '../components/Buy'
import { Details } from '../components/Details'
import { FitPanel } from '../components/FitPanel'
import { Name } from '../components/Name'
import { PartRow } from '../components/PartRow'
import { Picture, sizeOf, type Millimetres } from '../components/Picture'
import { Plugs } from '../components/Plugs'
import { spaceOf } from '../components/ProductPicture'
import { departmentOf } from '../data/departments'
import type { PictureName } from '../data/pictures'
import { findProduct, type Product as Data } from '../data/products'
import { taka } from '../lib/money'
import { goesWith, similar, sizesOf } from '../lib/pairs'
import { specs } from '../lib/specs'
import { whole } from '../lib/whole'
import { NotFound } from './NotFound'

export function Product() {
  const product = findProduct(useParams().slug ?? '')
  return product ? <Page key={product.slug} product={product} /> : <NotFound />
}

function Page({ product }: { product: Data }) {
  const { id, word, bangla, part } = departmentOf(product.kind)
  const pairs = goesWith(product)
  const others = similar(product)
  const sizes = sizesOf(product)
  const { w, h } = spaceOf(product)
  // A long, flat part leaves room below itself. It stays in view while the text beside it moves on.
  const flat = h < w * 0.6 && product.pictures.length === 1
  const twin = twinOf(product)
  return (
    <article className={`product ${product.kind === 'board' ? 'is-board' : ''}`}>
      <div className="product__head">
        <div className="product__top">
          <Link className="product__back" to={`/shop?for=${id}`}><b className="wide">{word}</b> <span lang="bn">{bangla}</span> <span className="quiet">{part}</span></Link>
          <SaveButton product={product} />
        </div>
        <h1><Name of={product} full /></h1>
        <p className="lead">{whole(product.line)}</p>
        {sizes.length > 0 && (
          <nav className="sizes" aria-label="Other sizes">
            {sizes.map(({ product: other, label }) => <Link key={other.slug} className="tile" to={`/products/${other.slug}`} aria-current={other === product ? 'page' : undefined}><b>{label}</b><small>{other.stock ? taka(other.price) : 'Sold out'}</small></Link>)}
          </nav>
        )}
      </div>
      <Buy product={product} />
      <FitPanel product={product} />
      <div className={`product__look ${flat ? 'is-flat' : ''} ${twin ? 'has-twin' : ''}`} style={twin ? ({ '--w-mm': w, '--h-mm': h, '--both': w + twin } as Millimetres) : undefined}>
        {product.kind === 'board' ? <Tour board={product} /> : <Details product={product} />}
        {product.pictures.length > 1 && <Sides names={product.pictures.slice(1)} />}
        {product.kind === 'psu' && <Plugs psu={product} />}
      </div>
      <div className="product__more">
        <h2>What you should know</h2>
        <p>{whole(product.text)}</p>
        <dl className="specs">{specs(product).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{whole(value)}</dd></div>)}</dl>
        {pairs.length > 0 && (
          <section>
            <h2>Goes with it</h2>
            <ul className="rows">{pairs.map(({ product: other, why }) => <li key={other.slug}><PartRow product={other} action={<AddButton product={other} />}><p className="quiet">{whole(why)}</p></PartRow></li>)}</ul>
          </section>
        )}
        {(!product.stock || pairs.length < 2) && others.length > 0 && (
          <section>
            <h2>{product.stock ? 'Also in this tray' : 'In stock instead'}</h2>
            <ul className="rows">{others.map((other) => <li key={other.slug}><PartRow product={other} action={<AddButton product={other} />}><p className="quiet">{whole(other.line)}</p></PartRow></li>)}</ul>
          </section>
        )}
      </div>
    </article>
  )
}

/** Two views of the same height stand side by side on a wide screen, as on a technical drawing. This is the width of the second one. */
function twinOf({ pictures: [first, second, third] }: Data) {
  if (!second || third) return undefined
  const { w, h, margin } = sizeOf(second)
  return h === sizeOf(first).h ? w + 2 * margin : undefined
}

const LABEL = 'The label tells the truth. Look at the 12 V line: it feeds the processor and the card.'
const ARROWS = 'From the side: 25 mm thick. One arrow shows where the air goes, the other which way the blades turn.'
/** What the other drawings of a part show. */
const CAPTIONS: Partial<Record<PictureName, string>> = {
  'side-disk': 'From the side: 26 mm thick. An SSD has 7.',
  'flat-side': 'From the side: 47 mm from the processor to the top. The pins go down through the board.', 'flat-am-side': 'From the side: 54 mm from the processor to the top. The springs pull it down evenly.', 'tower-side': 'From the side: 155 mm high. The fan clips on in front.',
  'top-gpu-1': 'From above, as it sits on the board: 40 mm thick, two slots.', 'top-gpu-2': 'From above, as it sits on the board: 44 mm thick, three slots.', 'top-gpu-3': 'From above, as it sits on the board: 52 mm thick, three slots.',
  'top-radio': 'From above, in its slot.', 'psu-back': 'The back, which you see from outside.',
  'psu-450-side': LABEL, 'psu-550-side': LABEL, 'psu-750-side': LABEL,
  'fan-120-side': ARROWS, 'fan-140-side': ARROWS,
  'case-l-front': 'From the front: 215 mm wide.', 'case-m-front': 'From the front: 205 mm wide.', 'case-s-front': 'From the front: 176 mm wide.',
}
function Sides({ names }: { names: readonly PictureName[] }) {
  const sizes = names.map((name) => { const { w, h, margin } = sizeOf(name); return { w: w + 2 * margin, h: h + 2 * margin } })
  return (
    <div className={`sides ${names.length > 1 ? 'is-pair' : ''}`} style={{ '--all': sizes.reduce((sum, { w }) => sum + w, 0), '--widest': Math.max(...sizes.map(({ w }) => w)), '--tall': Math.max(...sizes.map(({ h }) => h)) } as Millimetres}>
      {names.map((name) => <figure key={name}><Picture name={name} /><figcaption>{whole(CAPTIONS[name] ?? '')}</figcaption></figure>)}
    </div>
  )
}
