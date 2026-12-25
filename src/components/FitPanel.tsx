import { Link } from 'react-router'
import { departmentOf } from '../data/departments'
import type { Product } from '../data/products'
import { fit, good } from '../lib/fit'
import { sign } from '../lib/machine'
import { myPc } from '../lib/pc'
import { whole } from '../lib/whole'
import { BoardView } from './board/BoardView'
import { boardOf, putIn } from './board/onBoard'
import { FitSign } from './Fit'
import { NotchView } from './NotchView'
import { Sign } from './Sign'

/** The answer for this PC: the part in its place on the visitor's own board, or the reason why it has none. */
export function FitPanel({ product }: { product: Product }) {
  const pc = myPc.use()
  if (!pc) {
    return (
      <div className="fitpanel fitpanel--open">
        <p><b>Does it fit your PC?</b> Tell us what you have. It takes a minute.</p>
        <Link className="pad pad--line" to="/my-pc">What is in your PC?</Link>
      </div>
    )
  }
  const result = fit(product, pc)
  const wrongNotch = product.kind === 'ram' && pc.memory && product.memory !== pc.memory && (product.form === 'SO-DIMM') === (pc.shape === 'laptop') && pc.slots.length > 0
  return (
    <div className={`fitpanel fitpanel--${result.state}`}>
      <div className="fitpanel__board">
        <BoardView {...boardOf(pc)} lit={departmentOf(product.kind).id} parts={good(result) ? putIn(product, pc) : []} label={`Your board: ${sign(pc)}`} />
      </div>
      <div className="fitpanel__text">
        <p className="fitpanel__sign"><FitSign state={result.state} /></p>
        <p>{whole(result.why)}</p>
        {result.notes.length > 0 && <ul>{result.notes.map((note) => <li key={note}>{note}</li>)}</ul>}
        <p className="narrow quiet">Your PC: <Sign pc={pc} />. <Link to="/my-pc">{result.state === 'ask' ? 'Answer it' : 'Change'}</Link></p>
      </div>
      {wrongNotch && <NotchView ram={product} slot={pc.memory!} />}
    </div>
  )
}
