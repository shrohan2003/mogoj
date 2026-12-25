import { Link } from 'react-router'
import { Ring } from '../components/Node'
import { PORTFOLIO, PORTFOLIO_CONTACT } from '../data/site'

const WAYS = [
  { to: '/upgrade', name: 'It is slow, loud or full', text: 'Six problems, each with a first step. Some cost nothing.' },
  { to: '/my-pc', name: 'I do not know what is in it', text: 'A few taps, with help for every question.' },
  { to: '/words', name: 'I do not understand the words', text: 'RAM, ROM and 24 others, explained like to a friend.' },
]

export const Contact = () => (
  <div className="page contact">
    <section>
      <h1>There is no counter here</h1>
      <p className="lead">Mogoj is a concept shop. It has no address, no phone and no opening hours, and we do not want to invent any. A real person made it: Shanjidul Hasan Rohan, a developer in Dhaka.</p>
      <p className="contact__links"><a className="pad" href={PORTFOLIO_CONTACT} target="_blank" rel="noopener">Write to the maker</a><a className="textlink" href={PORTFOLIO} target="_blank" rel="noopener">See more work</a></p>
    </section>
    <section>
      <h2>A question about your PC?</h2>
      <ul className="contact__ways">
        {WAYS.map(({ to, name, text }) => <li key={to}><Ring /><Link to={to}>{name}</Link><p>{text}</p></li>)}
      </ul>
    </section>
  </div>
)
