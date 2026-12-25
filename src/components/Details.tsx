import { useLayoutEffect, useEffect, useRef, useState } from 'react'
import { detailsOf, type Detail, type Part } from '../data/details'
import { whole } from '../lib/whole'
import { sizeOf, type Millimetres } from './Picture'
import { ProductPicture, spaceOf } from './ProductPicture'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
/** Pixels between two parallel lines, and how far a corner is cut. */
const PITCH = 7
const CUT = 5
/** How many pixels a dot stands beside its place. */
const STEP = { below: [0, 9], left: [-9, 0], right: [9, 0] } as const
export const stepOf = ({ beside }: Detail) => (beside ? STEP[beside] : [0, 0] as const)

/**
 * The part, large, with a line from every interesting place to its explanation.
 * The lines are routed like traces: straight down into a channel, to the left side and down to their text.
 * The place on the right leaves the channel last and gets the first text, so no line ever crosses another.
 */
export function Details({ product }: { product: Part }) {
  const box = useRef<HTMLDivElement>(null)
  const [lines, setLines] = useState<{ w: number; h: number; d: string }>()
  const details = detailsOf(product)
  const { w, h } = spaceOf(product)
  const { margin } = sizeOf(product.pictures[0])
  // The front stick of a pair lies a little lower, and it is the one we point at.
  const [dx, dy] = product.kind === 'ram' && product.sticks === 2 ? [margin + 7, margin + 15] : [margin, margin]

  useIsoLayoutEffect(() => {
    const element = box.current
    if (!element) return
    const draw = () => {
      const area = element.getBoundingClientRect()
      const picture = element.querySelector('.details__picture > *')!.getBoundingClientRect()
      const mm = picture.width / w
      const texts = [...element.querySelectorAll('li')].map((row) => row.getBoundingClientRect().top - area.top + 13)
      if (!mm || !texts.length) return
      const last = details.length - 1
      const channel = picture.bottom - area.top + 8
      const d = details.map((detail, i) => {
        const [x, y] = detail.at
        const [right, below] = stepOf(detail)
        const px = picture.left - area.left + (x + dx) * mm + right
        const py = picture.top - area.top + (y + dy) * mm + below
        const across = channel + i * PITCH
        const down = 6 + i * PITCH
        const end = texts[last - i]!
        // A dot that already stands above its lane needs one small step to the side, all others two bends.
        const aside = Math.abs(px - down)
        const bend = aside < 2 * CUT ? `V${across}L${down} ${across + aside}` : `V${across - CUT}l${-CUT} ${CUT}H${down + CUT}l${-CUT} ${CUT}`
        return `M${px} ${py}${bend}V${end - CUT}l${CUT} ${CUT}H${6 + last * PITCH + 12}`
      }).join('')
      setLines({ w: area.width, h: area.height, d })
    }
    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(element)
    return () => observer.disconnect()
  }, [product])

  return (
    <div className="details" ref={box} style={{ '--w-mm': w, '--h-mm': h, '--lines': details.length } as Millimetres}>
      <div className="details__picture">
        <div>
          <ProductPicture product={product} alt={product.name} eager />
          {details.map(({ at: [x, y], beside, title }) => <i key={title} className={`details__dot ${beside ? `is-${beside}` : ''}`} style={{ '--x': x + dx, '--y': y + dy } as Millimetres} />)}
        </div>
      </div>
      {lines && <svg className="details__lines" width={lines.w} height={lines.h} aria-hidden="true"><path d={lines.d} /></svg>}
      <h2 className="hidden">A closer look</h2>
      <ul>
        {[...details].reverse().map(({ title, text }) => <li key={title}><h3>{whole(title)}</h3><p>{whole(text)}</p></li>)}
      </ul>
    </div>
  )
}
