import { useState } from 'react'
import { Link } from 'react-router'
import { AddButton } from '../components/AddButton'
import { AnswerBoard } from '../components/board/AnswerBoard'
import { MiniBoard } from '../components/board/MiniBoard'
import { layoutOf, surfaceOf } from '../components/board/onBoard'
import { FitSign } from '../components/Fit'
import { PartRow } from '../components/PartRow'
import { Sign } from '../components/Sign'
import { Bus } from '../components/Wire'
import type { Millimetres } from '../components/Picture'
import { EMPTY_DESKTOP, EMPTY_LAPTOP, type Machine } from '../lib/machine'
import { myPc } from '../lib/pc'
import { advise, isSymptom, SYMPTOMS, type Advice, type Symptom } from '../lib/upgrade'
import { useUrlState } from '../lib/useUrlState'
import { whole } from '../lib/whole'

interface State { it: Symptom | null }
const read = (params: URLSearchParams): State => { const it = params.get('it'); return { it: isSymptom(it) ? it : null } }
const write = ({ it }: State) => new URLSearchParams(it ? { it } : {})

export function Upgrade() {
  const [{ it }, set] = useUrlState(read, write)
  const saved = myPc.use()
  const [shape, setShape] = useState<Machine['shape']>('desktop')
  const pc = saved ?? (shape === 'laptop' ? EMPTY_LAPTOP : EMPTY_DESKTOP)
  const answer = it && advise(it, pc)
  const board = layoutOf(surfaceOf(pc))

  return (
    <div className="page upgrade" style={{ '--bw': board.w, '--bh': board.h } as Millimetres}>
      <div className="upgrade__ask">
        <h1>What should I upgrade?</h1>
        <p className="lead">Tell us what annoys you. You get one first step, one second step, and the truth when buying nothing is better.</p>
        <fieldset className="symptoms">
          <legend className="hidden">What annoys you about your PC?</legend>
          {SYMPTOMS.map(({ id, name }) => (
            <label key={id}><input type="radio" className="hidden" name="it" checked={it === id} onChange={() => set({ it: id })} /><span className="hole" /><span>{name}</span></label>
          ))}
        </fieldset>
        {saved ? <p className="upgrade__pc upgrade__pc--known"><MiniBoard pc={saved} /><span>The answer is for your PC: <Sign pc={saved} />. <Link to="/my-pc">Change it</Link></span></p> : (
          <div className="upgrade__pc">
            <fieldset className="upgrade__shape">
              <legend className="hidden">Desktop or laptop?</legend>
              {(['desktop', 'laptop'] as const).map((value) => <label key={value}><input type="radio" className="hidden" name="shape" checked={shape === value} onChange={() => setShape(value)} /><span className="hole" />{value === 'desktop' ? 'Desktop' : 'Laptop'}</label>)}
            </fieldset>
            <p className="quiet">This is a general answer. <Link to="/my-pc">Tell us your PC</Link> and it becomes exact.</p>
          </div>
        )}
      </div>

      <AnswerBoard it={it} first={answer?.first} pc={pc} known={!!saved} />

      <div className="upgrade__answer" aria-live="polite">
        {answer ? (
          <div key={it + shape + String(!!saved)} className="steps">
            <Bus />
            <Step advice={answer.first} label="First" />
            <Step advice={answer.second} label="Then" />
            <div className="steps__honest"><h2>What we would tell a friend</h2><p>{whole(answer.honest)}</p></div>
          </div>
        ) : (
          <div className="upgrade__empty"><h2>Pick one of the six</h2><p>The answer appears here: a first step, a second step, and the part that fits.</p></div>
        )}
      </div>
    </div>
  )
}

function Step({ advice: { title, why, how, product, fit }, label }: { advice: Advice; label: string }) {
  return (
    <section className="step">
      <p className="step__label wide">{label}</p>
      <h2>{whole(title)}</h2>
      <p>{whole(why)}</p>
      {how && <ol>{how.map((line) => <li key={line}>{whole(line)}</li>)}</ol>}
      {product ? (
        <PartRow product={product} action={<AddButton product={product} />}>{fit && <p className="step__fit"><FitSign state={fit.state} /> <span className="quiet">{whole(fit.why)}</span></p>}</PartRow>
      ) : <p className="step__free">Costs nothing</p>}
    </section>
  )
}
