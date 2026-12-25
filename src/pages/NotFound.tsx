import { Fragment } from 'react'
import { Link } from 'react-router'
import { Picture } from '../components/Picture'
import { DEPARTMENTS } from '../data/departments'

export function NotFound() {
  return (
    <div className="page lost">
      <div>
        <h1>This trace leads nowhere</h1>
        <p className="lead">The page you wanted is not on this board. Maybe the link is old, maybe a letter fell out.</p>
        <p className="lost__links"><Link className="pad" to="/shop">To the shop</Link><Link className="textlink" to="/">Back to the board</Link></p>
        <p className="lost__slots">Or straight to {DEPARTMENTS.map(({ id, word }, i) => <Fragment key={id}>{i ? ', ' : ''}<Link className="textlink" to={`/shop?for=${id}`}>{word}</Link></Fragment>)}.</p>
      </div>
      <Picture name="lost" className="lost__drawing" eager />
    </div>
  )
}
