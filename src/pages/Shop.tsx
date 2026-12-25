import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { BoardView } from '../components/board/BoardView'
import { MiniBoard } from '../components/board/MiniBoard'
import { boardOf } from '../components/board/onBoard'
import { SearchField } from '../components/SearchField'
import { Misfits, Tray } from '../components/Tray'
import { DEPARTMENTS, department, departmentOf, type DepartmentId } from '../data/departments'
import { nameOf, TRAYS } from '../data/trays'
import { plural, sign } from '../lib/machine'
import { myPc } from '../lib/pc'
import { asksForRom } from '../lib/search'
import { list, NO_FILTERS, openGroups, readFilters, SORTS, writeFilters, type Sort } from '../lib/shop'
import { useUrlState } from '../lib/useUrlState'

export function Shop() {
  const [filters, setFilters] = useUrlState(readFilters, writeFilters)
  const pc = myPc.use()
  const results = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLElement>(null)
  const { items, hidden } = list(filters, pc)
  const chosen = filters.department && department(filters.department)
  const groups = openGroups(filters, pc)
  // Every department with its trays. What does not go into My PC is collected below them.
  const sections = DEPARTMENTS.map((one) => {
    const all = items.filter(({ product }) => departmentOf(product.kind).id === one.id)
    const going = all.filter(({ fit }) => fit?.state !== 'no')
    return {
      ...one,
      misfits: all.filter((item) => !going.includes(item)),
      trays: TRAYS.filter((tray) => tray.for === one.id).map((tray) => {
        const own = going.filter(({ product }) => tray.has(product))
        return { tray, own, name: nameOf(tray, own.map(({ product }) => product)) }
      }).filter(({ own }) => own.length > 0),
    }
  }).filter(({ trays, misfits }) => trays.length + misfits.length > 0)

  // On a phone a word may stand outside the row. The chosen one comes to the middle, and so does the one the keyboard is on.
  const toMiddle = (word: HTMLElement | null | undefined) => {
    const row = words.current
    if (row && word) row.scrollLeft = word.offsetLeft - (row.clientWidth - word.offsetWidth) / 2
  }
  useEffect(() => toMiddle(words.current?.querySelector<HTMLElement>('[aria-pressed="true"]')), [filters.department])

  const go = (id: DepartmentId | null) => {
    setFilters({ department: id, tags: [] })
    if (results.current && results.current.getBoundingClientRect().top < 0) window.scrollTo({ top: results.current.offsetTop - 130 })
  }
  const toggle = (tag: string) => setFilters({ tags: filters.tags.includes(tag) ? filters.tags.filter((other) => other !== tag) : [...filters.tags, tag] })

  return (
    <div className="shop">
      <div className="shop__head">
        <h1>{chosen ? chosen.part : 'All parts'} <small aria-hidden="true">{items.length}</small></h1>
        <p className="hidden" role="status">{plural(items.length, 'part')}</p>
        <SearchField label="Search the shop" placeholder="16 GB, AM4, laptop" value={filters.q} onChange={(q) => setFilters({ q })} />
      </div>

      <nav ref={words} className="words" aria-label="Departments" onFocus={({ target }) => target.matches(':focus-visible') && toMiddle(target)}>
        <button type="button" aria-pressed={!chosen} onClick={() => go(null)}>All</button>
        {DEPARTMENTS.map(({ id, word, part }) => <button key={id} type="button" aria-pressed={filters.department === id} title={part} onClick={() => go(id)}>{word}</button>)}
      </nav>

      <aside className="shop__side">
        <div className="shop__map">
          <BoardView {...boardOf(pc)} jacket={!pc} lit={filters.department} onPick={(id) => go(filters.department === id ? null : id)} label="Choose a department on the board" />
        </div>
        <div className={`shop__filters ${pc ? 'is-known' : ''}`}>
          {pc ? (
            <label className="switch"><input type="checkbox" className="hidden" checked={filters.fits} onChange={(event) => setFilters({ fits: event.target.checked })} /><span className="jumper" /><MiniBoard pc={pc} /><span>Only what fits <small>{sign(pc)}</small></span></label>
          ) : (
            <p className="shop__tell"><Link to="/my-pc">Tell us your PC</Link> and we sort out what does not fit.</p>
          )}
          <label className="switch"><input type="checkbox" className="hidden" checked={filters.stock} onChange={(event) => setFilters({ stock: event.target.checked })} /><span className="jumper" /><span>In stock</span></label>
          <label className="sort"><span>Sort</span>
            <select value={filters.sort} onChange={(event) => setFilters({ sort: event.target.value as Sort })}>{Object.entries(SORTS).map(([id, name]) => <option key={id} value={id}>{id === 'fits' && !pc ? 'By kind' : name}</option>)}</select>
          </label>
          {groups.length > 0 && (
            <div className="tags" role="group" aria-label="Narrow it down">
              {groups.map((group) => <div key={group.join()}>{group.map((tag) => <button key={tag} type="button" className="tile" aria-pressed={filters.tags.includes(tag)} onClick={() => toggle(tag)}>{tag}</button>)}</div>)}
            </div>
          )}
        </div>
      </aside>

      <div className="shop__list" ref={results}>
        {asksForRom(filters.q) && <RomNote />}
        {hidden > 0 && <p className="shop__hidden">{hidden} more {hidden === 1 ? 'does' : 'do'} not fit your PC. <button type="button" className="linklike" onClick={() => setFilters({ fits: false })}>Show {hidden === 1 ? 'it' : 'them'} and why</button></p>}
        {sections.map(({ id, word, bangla, part, trays: own, misfits }, i) => (
          <section key={id} className="depart" aria-label={part}>
            <h2>{word} <span lang="bn">{bangla}</span> {own.length === 1 && <small>{own[0]!.name}</small>}</h2>
            {own.map(({ tray, own: inside, name }, j) => <Tray key={tray.id} tray={tray} items={inside} first={!i && !j} name={own.length > 1 ? name : undefined} />)}
            {misfits.length > 0 && <Misfits items={misfits} />}
          </section>
        ))}
        {!items.length && (
          <div className="empty">
            <h2>{filters.q ? `Nothing here for “${filters.q.trim()}”` : 'Nothing left with these filters'}</h2>
            <p>{filters.q ? 'Try a shorter word, a socket name like AM4, or a size like 16\u00a0GB.' : 'Take one jumper off, or start again.'}</p>
            <button type="button" className="pad" onClick={() => setFilters(NO_FILTERS)}>Show all parts</button>
          </div>
        )}
      </div>
    </div>
  )
}

const RomNote = () => (
  <aside className="note">
    <h2>You mean storage, and that is fine</h2>
    <p>Many shops write “ROM” for the space where your files stay. Its right name is storage: an SSD or a hard disk, and here they are. The real ROM is a tiny chip on the board that wakes the PC up. <Link to="/words?q=rom">More about it</Link></p>
  </aside>
)
