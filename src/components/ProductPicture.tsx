import type { Product } from '../data/products'
import { BoardView } from './board/BoardView'
import { Picture, sizeOf, type Millimetres } from './Picture'

/** The room a product takes on the page, in millimetres. */
export function spaceOf(product: Product) {
  const { w, h, margin } = sizeOf(product.pictures[0])
  const pair = product.kind === 'ram' && product.sticks === 2 ? PAIR : [0, 0]
  return { w: w + 2 * margin + pair[0]!, h: h + 2 * margin + pair[1]! }
}
/** The second stick of a pair lies a little lower and to the right. */
const PAIR = [7, 15] as const

/** A product as it is drawn everywhere in the shop. Boards are put together from the board, its socket and its slots, pairs from two sticks. It needs an `alt` only where its name does not stand beside it. */
export function ProductPicture({ product, eager, alt = '', className = '' }: { product: Product; eager?: boolean; alt?: string; className?: string }) {
  const name = product.pictures[0]
  const size = spaceOf(product)
  if (product.kind === 'board') {
    return (
      <div className={`part ${className}`} style={{ '--w': size.w, '--h': size.h } as Millimetres}>
        <BoardView surface={product.form} socket={product.socket} memory={product.memory} chipIn={false} label={alt} eager={eager} />
      </div>
    )
  }
  if (product.kind === 'ram' && product.sticks === 2) {
    return (
      <div className={`part ${className}`} style={{ '--w': size.w, '--h': size.h } as Millimetres}>
        <Picture name={name} eager={eager} className="part__back" />
        <Picture name={name} alt={alt} eager={eager} className="part__front" />
      </div>
    )
  }
  return <Picture name={name} alt={alt} eager={eager} className={`part ${className}`} />
}

/** "Mogoj Memory 8 GB" is "Memory 8 GB" in lists: the shop's own name on every line helps nobody. */
export const shortName = (product: Product) => product.name.replace(/^Mogoj /, '')
