import { Suspense, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router'
import { PORTFOLIO } from '../data/site'
import { bag, countOf } from '../lib/bag'
import { repeatEarlyTap } from '../lib/earlyTap'
import { sign } from '../lib/machine'
import { myPc } from '../lib/pc'
import { useHydrated } from '../lib/persisted'
import { pageMeta } from '../meta'
import { MiniBoard } from './board/MiniBoard'
import { Dialog } from './Dialog'
import { BagIcon, LogoMark, MenuIcon } from './Icons'
import { ModeButton } from './ModeButton'

const TOOLS = [
  { to: '/shop', name: 'Shop', text: 'All parts, at true scale' },
  { to: '/upgrade', name: 'Upgrade', text: 'What helps my slow PC?' },
  { to: '/build', name: 'Build', text: 'A new PC, part by part' },
  { to: '/words', name: 'Words', text: 'RAM, ROM, SSD in plain words' },
]
const MORE = [
  { to: '/my-pc', name: 'My PC', text: 'What is inside mine?' },
  { to: '/wishlist', name: 'Wishlist', text: 'Saved for later' },
  { to: '/about', name: 'About', text: 'Why this shop exists' },
  { to: '/contact', name: 'Contact', text: 'Talk to the maker' },
]

function Rail() {
  const pc = myPc.use()
  const count = countOf(bag.use())
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])

  return (
    <header className="rail">
      <div className="rail__in">
        <Link className="brand" to="/"><LogoMark /><span className="brand__name wide">Mogoj</span> <span lang="bn">মগজ</span> <span className="hidden">home</span></Link>
        <nav className="nav" aria-label="Main">
          {TOOLS.map(({ to, name }) => <NavLink key={to} to={to}>{name}</NavLink>)}
          <NavLink to="/about">About</NavLink>
        </nav>
        <Link className="mypc" to="/my-pc" aria-label={pc ? `My PC: ${sign(pc)}. Change it.` : 'What is in your PC?'}>
          {pc ? <MiniBoard pc={pc} /> : <i className="led is-asking" />}<span>{pc ? sign(pc) : 'What is in your PC?'}</span>
        </Link>
        <ModeButton />
        <Link className="icon" to="/bag" aria-label={count ? `Bag, ${count} ${count === 1 ? 'thing' : 'things'}` : 'Bag, empty'}><BagIcon />{count > 0 && <b>{count}</b>}</Link>
        <button type="button" className="icon icon--menu" aria-label="Menu" aria-haspopup="dialog" onClick={() => setOpen(true)}><MenuIcon /></button>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title="Menu" className="dialog--menu">
        <h2 className="menu__title">Menu</h2>
        <ul className="menu">
          {[...TOOLS, ...MORE].map(({ to, name, text }) => <li key={to}><Link to={to} onClick={() => setOpen(false)}><b>{name}</b><small>{text}</small></Link></li>)}
        </ul>
      </Dialog>
    </header>
  )
}

const Footer = () => (
  <footer className="footer">
    <div className="footer__in">
      <p>Mogoj is a concept shop. Nothing is sold or sent here, and all prices are concept prices.</p>
      <nav aria-label="More">{[...TOOLS, ...MORE].map(({ to, name }) => <Link key={to} to={to}>{name}</Link>)}</nav>
      <small><a href={PORTFOLIO} target="_blank" rel="noopener">Demo store, designed and built by Shanjidul Hasan Rohan</a></small>
    </div>
  </footer>
)

export function Layout() {
  const { pathname, hash } = useLocation()
  const navigation = useNavigationType()
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  const ready = useHydrated()

  // From here on the page can answer, and what the visitor saved or asked for is on it, see index.html.
  useEffect(() => {
    if (!ready) return
    delete document.documentElement.dataset.wait
    repeatEarlyTap()
  }, [ready])

  useEffect(() => {
    document.title = pageMeta(pathname).title
    if (first.current) {
      first.current = false
      return
    }
    // Back and forward keep the browser's own scroll position.
    if (navigation !== 'POP') window.scrollTo(0, 0)
    // Only a new page moves the focus. A filter changes the address too, but must leave the visitor where they are.
    if (!hash) main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Rail />
      <main id="main" ref={main} tabIndex={-1}><Suspense><Outlet /></Suspense></main>
      <Footer />
    </>
  )
}
