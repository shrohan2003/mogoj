import { useState } from 'react'
import { Link } from 'react-router'
import { CaseStage } from '../components/board/CaseView'
import { Name } from '../components/Name'
import { Ring } from '../components/Node'
import { Picture } from '../components/Picture'
import { CupboardSketch, DeskSketch, NoteSketch } from '../components/Sketches'
import { costOf, decode, partsOf, STARTS } from '../lib/build'
import { taka } from '../lib/money'
import { SYMPTOMS } from '../lib/upgrade'

export const HomeSymptoms = () => (
  <section className="band annoy">
    <h2>What annoys you about your PC?</h2>
    <p className="quiet">Pick one. You get a first step, a second step, and the honest answer when buying nothing is better.</p>
    <ul className="annoy__list">
      {SYMPTOMS.map(({ id, name }) => <li key={id}><Link to={`/upgrade?it=${id}`}><Ring />{name}</Link></li>)}
    </ul>
  </section>
)

export function HomeBuild() {
  const [index, setIndex] = useState(2)
  const start = STARTS[index]!
  const build = decode(start.parts)
  const { cpu, ram, gpu, drive } = partsOf(build)
  return (
    <section className="band starts">
      <div className="starts__head">
        <h2>Or build a new one</h2>
        <p className="quiet">Eight choices. Each one leaves only what fits the others. Start from nothing, or from one of these.</p>
      </div>
      <div className="starts__case"><CaseStage key={start.id} build={build} label={`An open case with all parts for: ${start.name}`} /></div>
      <div className="starts__pick">
        <fieldset className="starts__list">
          <legend className="hidden">Start points</legend>
          {STARTS.map(({ id, name, text, parts }, i) => (
            <label key={id}>
              <input type="radio" name="start" className="hidden" checked={i === index} onChange={() => setIndex(i)} />
              <span className="hole" /><span><b>{name}</b> <em>{taka(costOf(decode(parts)))}</em><small>{text}</small></span>
            </label>
          ))}
        </fieldset>
        <p className="narrow starts__parts">{[cpu, ram, drive, gpu].flatMap((part, i) => (part ? [<span key={part.slug}>{i > 0 && ' + '}<Name of={part} /></span>] : []))}</p>
        <p className="starts__go"><Link className="pad" to={`/build?parts=${start.parts}`}>Open this build</Link><Link className="textlink" to="/build">Start from nothing</Link></p>
      </div>
    </section>
  )
}

/** Each thing in its true size next to the others, and what it is like at home. */
export const HomeWords = () => (
  <section className="band three">
    <h2>RAM, ROM, SSD: three words, one big mix-up</h2>
    <p className="quiet">Here they are, all at the same scale.</p>
    <ul>
      <li><Picture name="dimm-ddr4-16" className="three__part" /><DeskSketch /><h3>RAM is the desk</h3><p>You work on it. The bigger it is, the more lies open at once. Switch off, and it is empty.</p></li>
      <li><Picture name="m2-nvme3-1" className="three__part" /><CupboardSketch /><h3>The SSD is the cupboard</h3><p>Everything you keep stays in it, also without power. A hard disk is the same cupboard, only slower.</p></li>
      <li><Loupe /><NoteSketch /><h3>ROM is the note on the door</h3><p>It tells the PC how to wake up. It sits in one tiny chip on the board, and you never buy it.</p></li>
    </ul>
    <p>When a shop says “8/256&nbsp;GB, RAM and ROM”, the 256 is storage. <Link className="textlink" to="/words">All words, explained</Link></p>
  </section>
)

/** The chip in its true size, and the same chip through a loupe. */
const Loupe = () => (
  <span className="three__part loupe">
    <Picture name="rom" />
    <svg viewBox="0 0 218 134" width="218" height="134" aria-hidden="true"><path d="M12.2 53.2L124.5 6.1M12.2 80.8L124.5 127.9M3 67a15 15 0 1 0 30 0a15 15 0 1 0-30 0M84 67a66 66 0 1 0 132 0a66 66 0 1 0-132 0" /></svg>
    <Picture name="rom-near" />
    <small className="quiet">8 mm wide, so take the loupe.</small>
  </span>
)
