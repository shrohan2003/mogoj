import { sign, type Machine } from '../lib/machine'

/** "AM4, DDR4, 1 slot free" inside a sentence. The last piece stays in one line. */
export function Sign({ pc }: { pc: Machine }) {
  const pieces = sign(pc).split(', ')
  return <>{pieces.slice(0, -1).map((piece) => `${piece}, `)}<span className="whole">{pieces.at(-1)}</span></>
}
