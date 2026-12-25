import type { CSSProperties } from 'react'
import { PICTURES, type PictureName } from '../data/pictures'
import { asset } from '../lib/asset'

/** Lengths that stand in millimetres in the CSS: `--mm` says how many pixels one millimetre gets. */
export type Millimetres = CSSProperties & Partial<Record<`--${string}`, string | number>>

export function sizeOf(name: PictureName) {
  const [w = 0, h = 0, margin = 0, ox, oy] = PICTURES[name] as readonly number[]
  return { w, h, margin, ox: ox ?? margin + w / 2, oy: oy ?? margin + h / 2 }
}

interface Props {
  name: PictureName
  alt?: string
  /** The first picture of a page is loaded at once, all others when they come near the screen. */
  eager?: boolean
  className?: string
  style?: Millimetres
}

/** A drawing in its true size. Both modes have their own file, CSS shows the right one, and the other one is never loaded. */
export function Picture({ name, alt = '', eager = false, className = '', style }: Props) {
  const { w, h, margin } = sizeOf(name)
  const size = { width: Math.round((w + 2 * margin) * 10) / 10, height: Math.round((h + 2 * margin) * 10) / 10 }
  return (
    <span className={`picture ${className}`} style={{ '--w': size.width, '--h': size.height, '--m': margin, ...style } as Millimetres}>
      <img className="only-night" src={asset(`/parts/${name}-night.svg`)} alt={alt} width={size.width} height={size.height} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" draggable={false} />
      <img className="only-day" src={asset(`/parts/${name}-day.svg`)} alt={alt} width={size.width} height={size.height} loading="lazy" decoding="async" draggable={false} />
    </span>
  )
}
