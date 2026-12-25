import { Link } from 'react-router'
import { Picture, sizeOf, type Millimetres } from '../components/Picture'
import { SearchField } from '../components/SearchField'
import { CupboardSketch, DeskSketch, NoteSketch } from '../components/Sketches'
import { WORDS, type Word } from '../data/words'
import { findWords } from '../lib/words'
import { useUrlState } from '../lib/useUrlState'
import { whole } from '../lib/whole'

const read = (params: URLSearchParams) => ({ q: (params.get('q') ?? '').slice(0, 40) })
const write = ({ q }: { q: string }) => new URLSearchParams(q.trim() ? { q: q.trim() } : {})

export function Words() {
  const [{ q }, set] = useUrlState(read, write)
  const found = findWords(q)
  return (
    <div className="page dictionary">
      <div className="dictionary__head">
        <h1>Words, in plain words</h1>
        <p className="lead">{WORDS.length} words that shops use as if everybody knew them.</p>
        <SearchField label="Search a word" placeholder="ROM, NVMe, CL16" value={q} onChange={(text) => set({ q: text })} />
        <p className="hidden" role="status">{found.length} words</p>
      </div>
      {found.length > 0 ? <dl className="dictionary__list">{found.map((word) => <Entry key={word.id} {...word} />)}</dl> : (
        <div className="empty">
          <h2>We do not know “{q.trim()}” either</h2>
          <p>Look at the letters on the part itself and try again, or read all words from the start.</p>
          <button type="button" className="pad" onClick={() => set({ q: '' })}>Show all words</button>
        </div>
      )}
    </div>
  )
}

const SKETCHES = { desk: DeskSketch, cupboard: CupboardSketch, note: NoteSketch }

function Entry({ id, word, long, text, picture, sketch, link }: Word) {
  const Sketch = sketch && SKETCHES[sketch]
  const size = picture && sizeOf(picture)
  return (
    <div className="entry" id={id}>
      <dt><span className="wide">{word}</span> <small>{long}</small></dt>
      <dd>
        <span className="entry__picture" style={size && ({ '--pw': size.w + 2 * size.margin, '--ph': size.h + 2 * size.margin } as Millimetres)}>{Sketch ? <Sketch /> : picture && <Picture name={picture} />}</span>
        <p>{whole(text)}{link && <> <Link to={link[1]}>{link[0]}</Link></>}</p>
      </dd>
    </div>
  )
}
