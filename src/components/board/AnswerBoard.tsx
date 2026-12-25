import { departmentOf, type DepartmentId } from '../../data/departments'
import { good } from '../../lib/fit'
import type { Machine } from '../../lib/machine'
import { SYMPTOMS, type Advice, type Symptom } from '../../lib/upgrade'
import { WireRight } from '../Wire'
import { BoardView } from './BoardView'
import { boardOf, freePlaces, layoutOf, putIn, sample } from './onBoard'

/** Where on the board each problem sits. */
const PLACE: Record<Symptom, DepartmentId> = { slow: 'keep', tabs: 'remember', games: 'see', video: 'think', hot: 'cool', full: 'keep' }

/** The board beside the answer: the first part is already in its place, and the current runs into the first step. */
export function AnswerBoard({ it, first, pc, known }: { it: Symptom | null; first?: Advice; pc: Machine; known: boolean }) {
  const board = known ? boardOf(pc) : pc.shape === 'laptop' ? { ...boardOf(pc), memory: 'DDR4' as const, slots: [8, 0] } : boardOf(null)
  const product = first?.fit && good(first.fit) ? first.product : undefined
  const lit = product ? departmentOf(product.kind).id : it && PLACE[it]
  // Without My PC the answer is a general one, and so is the board.
  const parts = !known ? (lit ? sample(lit, board.surface, board.socket) : []) : product ? putIn(product, pc) : []
  return (
    <div className="upgrade__board">
      <BoardView
        {...board} frame way="right" label="" lit={lit} parts={parts} free={known ? freePlaces(pc) : []}
        spark={SYMPTOMS.findIndex(({ id }) => id === it) + 1}
      />
      <WireRight className="upgrade__wire" layout={layoutOf(board.surface)} lit={!!it} />
    </div>
  )
}
