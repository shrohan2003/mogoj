import { box, range } from '../../drawings/kit/path'

const GAP = 2.6
/** Drilled holes in a row: here the finished board is broken out of the panel. */
const holes = (x: number, y: number, down: boolean) => range(6, 2, -5).map((step) => (down ? `M${x} ${y + step}h.01` : `M${x + step} ${y}h.01`)).join('')

/** The board still hangs in its production panel: a milled gap runs around it, and a few small tabs hold it. The current crosses at two of them. */
export function BoardFrame({ w, h, down, right }: { w: number; h: number; down: number; right: number | null }) {
  const above = [w * 0.24, w * 0.76]
  const below = [down, down > w / 2 ? w * 0.2 : w * 0.8]
  const left = [h * 0.72]
  const side = right === null ? [h * 0.2] : [right, h * 0.09]
  return (
    <svg className="board__frame" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <path className="frame__gap" fillRule="evenodd" d={box(-GAP, -GAP, w + 2 * GAP, h + 2 * GAP, 4) + box(0, 0, w, h, 1.6)} />
      <path className="frame__edge" d={box(-GAP, -GAP, w + 2 * GAP, h + 2 * GAP, 4)} />
      <path className="frame__tab" d={[...above.map((x) => box(x - 6, -GAP - 0.3, 12, GAP + 0.6)), ...below.map((x) => box(x - 6, h - 0.3, 12, GAP + 0.6)), ...left.map((y) => box(-GAP - 0.3, y - 6, GAP + 0.6, 12)), ...side.map((y) => box(w - 0.3, y - 6, GAP + 0.6, 12))].join('')} />
      <path className="frame__holes" d={[...above.map((x) => holes(x, -0.5, false)), ...below.map((x) => holes(x, h + 0.5, false)), ...left.map((y) => holes(-0.5, y, true)), ...side.map((y) => holes(w + 0.5, y, true))].join('')} />
    </svg>
  )
}
