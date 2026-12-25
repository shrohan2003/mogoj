import { useEffect, useRef, useState } from 'react'
import { department, type DepartmentId } from '../../data/departments'
import { LAYOUTS } from '../../data/layouts'
import type { Board } from '../../data/products'
import { tourOf } from '../../data/tour'
import { bringIntoView } from '../../lib/motion'
import { whole } from '../../lib/whole'
import type { Millimetres } from '../Picture'
import { Bus, WireDown, WireRight } from '../Wire'
import { BoardView } from './BoardView'
import { sample, type Placed } from './onBoard'

/** From this width of the window on the list stands beside the board. The same number is in product.css. */
const BESIDE = 1280
/** From the top of a row to the middle of its ring, in px. */
const RING = 22

/** A board explains itself: touch one of its words, the part clicks in, and the current runs through the brain to the line that tells about it. */
export function Tour({ board }: { board: Board }) {
  const layout = LAYOUTS[board.form]
  const [open, setOpen] = useState<DepartmentId>('think')
  const [spark, setSpark] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const ring = useRing(root, list, layout.w, open)
  const stops = tourOf(board)

  const pick = (id: DepartmentId) => {
    setOpen(id)
    setSpark((count) => count + 1)
    setTimeout(() => bringIntoView(list.current?.querySelector('.is-open'), 'nearest'), 420)
  }

  return (
    <div ref={root} className="tour" style={{ '--bw': layout.w, '--bh': layout.h } as Millimetres}>
      <BoardView
        surface={board.form} socket={board.socket} memory={board.memory} chipIn={open === 'think'}
        slots={open !== 'remember' ? [] : board.dimms === 4 ? [0, 8, 0, 8] : [8, 8]} jacket
        lit={open} way={BESIDE} spark={spark} parts={inPlace(open, board)} onPick={pick} eager
        label={`${board.name} from above. Touch a word to see what goes there.`}
      />
      <WireDown layout={layout} />
      <WireRight className="tour__right" layout={layout} end={ring} />
      <h2 className="hidden">What sits where</h2>
      <ul ref={list}>
        {stops.map(({ id, title, text }, i) => (
          <li key={id} className={`node ${id === open ? 'is-open' : ''}`}>
            {i === stops.length - 1 && <Bus lit={false} />}
            {id === open && <Bus />}
            <h3><button type="button" aria-expanded={id === open} aria-controls={`stop-${id}`} onClick={() => pick(id)}><b>{department(id).word}</b> <span>{title}</span></button></h3>
            <p id={`stop-${id}`} hidden={id !== open}>{whole(text)}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** How far down the open row stands, in mm of the board. Beside the board the line must end exactly there. */
function useRing(root: React.RefObject<HTMLDivElement | null>, list: React.RefObject<HTMLUListElement | null>, width: number, open: DepartmentId) {
  const [ring, setRing] = useState(9)
  useEffect(() => {
    if (!list.current || !('ResizeObserver' in window)) return
    const measure = () => {
      const row = list.current?.querySelector<HTMLElement>('.is-open')
      const mm = (root.current?.querySelector('.board')?.clientWidth ?? 0) / width
      if (row && mm) setRing((row.offsetTop + RING) / mm)
    }
    const watch = new ResizeObserver(measure)
    watch.observe(list.current)
    return () => watch.disconnect()
  }, [root, list, width, open])
  return ring
}

/** The processor and the RAM have places of their own. A drive with a cable shows where the SATA plugs are. */
function inPlace(id: DepartmentId, { form }: Board): Placed[] {
  if (id === 'keep') return [...sample(id, form), { name: 'top-sata', at: LAYOUTS[form].sata!, enter: 'right' }]
  return sample(id, form)
}
