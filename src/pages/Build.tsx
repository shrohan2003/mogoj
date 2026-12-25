import { useState } from 'react'
import { Link } from 'react-router'
import { CaseStage } from '../components/board/CaseView'
import { FitSign } from '../components/Fit'
import { LinkIcon, PrintIcon } from '../components/Icons'
import { Limits, PowerMeter } from '../components/Meters'
import type { Millimetres } from '../components/Picture'
import { Name } from '../components/Name'
import { ProductPicture, spaceOf } from '../components/ProductPicture'
import { departmentOf } from '../data/departments'
import { findProduct, type Product } from '../data/products'
import { add, bag, quantityOf } from '../lib/bag'
import { choose, conflicts, costOf, decode, encode, maxSets, missing, options, partsOf, STARTS, STEPS, type Build as BuildData, type Step } from '../lib/build'
import { keepPlace, walk } from '../lib/keys'
import { taka } from '../lib/money'
import { bringIntoView } from '../lib/motion'
import { useUrlState } from '../lib/useUrlState'
import { whole } from '../lib/whole'

interface State { build: BuildData }
const read = (params: URLSearchParams): State => ({ build: decode(params.get('parts') ?? '') })
const write = ({ build }: State) => { const parts = encode(build); return new URLSearchParams(parts ? { parts } : {}) }
export const STEP_NAMES: Record<Step, string> = { cpu: 'Processor', board: 'Mainboard', ram: 'RAM', drive: 'Storage', gpu: 'Graphics card', cooler: 'Cooler', psu: 'Power supply', case: 'Case' }
/** "Power supply" is "power supply" in the middle of a sentence, but RAM stays RAM. */
const inText = (steps: Step[]) => steps.map((step) => (step === 'ram' ? 'RAM' : STEP_NAMES[step].toLowerCase())).join(', ')

export function Build() {
  const [{ build }, set] = useUrlState(read, write)
  const [touched, setOpen] = useState<Step | null>()
  const [told, setTold] = useState<'' | 'bag' | 'no paste' | 'copied' | 'link'>('')
  const parts = partsOf(build)
  const chosen = STEPS.filter((step) => build[step])
  const lacking = missing(build)
  // Until somebody touches a row, the first missing part is open. A finished list, for example from a friend's link, stays closed.
  const open = touched === undefined ? (lacking[0] ?? null) : touched
  const wrong = conflicts(build)
  const total = costOf(build)
  const ready = chosen.length > 0 && !lacking.length && !wrong.length

  const pick = (step: Step, slug: string | undefined) => {
    const next = choose(build, step, slug)
    set({ build: next })
    setTold('')
    // The next thing that is still missing opens by itself.
    const following = slug ? (missing(next)[0] ?? null) : step
    setOpen(following)
    keepPlace(() => document.querySelector<HTMLElement>(`#step-${following ?? step} button`))
    if (following && following !== step) setTimeout(() => bringIntoView(document.getElementById(`step-${following}`), 'start'), 60)
  }
  const start = (code: string) => {
    set({ build: decode(code) })
    setOpen(code ? null : 'cpu')
    setTold('')
  }
  const toBag = () => {
    bag.set(chosen.reduce((lines, step) => add(lines, build[step]!, step === 'ram' ? (build.sets ?? 1) : 1), bag.get()))
    // Most coolers come without paste, and one notices that only at the workbench.
    setTold(parts.cooler && !parts.cooler.pasted && !quantityOf(bag.get(), 'paste') ? 'no paste' : 'bag')
  }
  const addPaste = () => {
    bag.set(add(bag.get(), 'paste'))
    setTold('bag')
  }
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setTold('copied')
    } catch {
      setTold('link')
    }
  }

  return (
    <div className="page build">
      <div className="build__intro">
        <h1>Build a PC</h1>
        <p className="lead">Eight choices. Each one leaves only what fits the others.</p>
        <div className="build__starts" role="group" aria-label="Start from">
          {STARTS.map(({ id, name, parts: code }) => <button key={id} type="button" aria-pressed={encode(build) === code} onClick={() => start(code)}><span className="hole" />{name}</button>)}
          <button type="button" aria-pressed={!chosen.length} onClick={() => start('')}><span className="hole" />From nothing</button>
        </div>
      </div>

      <div className="build__view">
        <div className="build__case"><CaseStage build={build} label={chosen.length ? `An open case with ${inText(chosen)}` : 'An open, empty case'} eager /></div>
        <div className="build__meters"><PowerMeter build={build} /><Limits parts={parts} /></div>
      </div>

      <div className="build__steps">
        {wrong.length > 0 && <div className="note build__wrong"><h2>These parts do not go together</h2><ul>{wrong.map(({ part, why }) => <li key={part.slug}><FitSign state="no"><Name of={part} /></FitSign> {whole(why)}</li>)}</ul></div>}
        <ol className="build__list">
          {STEPS.map((step) => <StepRow key={step} step={step} build={build} open={open === step} onOpen={() => setOpen(open === step ? null : step)} onPick={(slug) => pick(step, slug)} onSets={(sets) => set({ build: { ...build, sets } })} />)}
        </ol>
      </div>

      <div className="build__bar">
        <p className="build__total"><b>{taka(total)}</b><span aria-live="polite">{!chosen.length ? 'Nothing chosen yet' : lacking.length ? `Still missing: ${inText(lacking)}` : wrong.length ? 'Something does not fit' : 'Complete. Everything fits.'}</span></p>
        <button type="button" className="pad" disabled={!ready} onClick={toBag}>All into the bag</button>
        <div className="build__more">
          <button type="button" disabled={!chosen.length} onClick={share}><LinkIcon />Copy link</button>
          <button type="button" disabled={!chosen.length} onClick={() => window.print()}><PrintIcon />Print list</button>
        </div>
        <p className="build__told" role="status">
          {(told === 'bag' || told === 'no paste') && (
            <>
              All {chosen.length} are in your bag.{told === 'no paste' && ' This cooler comes without paste.'}
              <span className="build__next">
                {told === 'no paste' && <button type="button" className="linklike" onClick={addPaste}>Add a tube, {taka(findProduct('paste')!.price)}</button>}
                <Link className="linklike" to="/bag">Open the bag</Link>
              </span>
            </>
          )}
          {told === 'copied' && 'The link is copied. Whoever opens it sees this build.'}
          {told === 'link' && <>Copy this address: <span className="build__address">{window.location.href}</span></>}
        </p>
      </div>

      <PrintList build={build} total={total} />
    </div>
  )
}

interface StepProps { step: Step; build: BuildData; open: boolean; onOpen: () => void; onPick: (slug: string | undefined) => void; onSets: (sets: 1 | 2) => void }

function StepRow({ step, build, open, onOpen, onPick, onSets }: StepProps) {
  const parts = partsOf(build)
  const part: Product | undefined = parts[step]
  const { word } = departmentOf(step)
  const spare = step === 'gpu' && !part && parts.cpu?.graphics
  return (
    <li className={`buildstep ${open ? 'is-open' : ''} ${part ? 'is-chosen' : ''}`} id={`step-${step}`}>
      <button type="button" className="buildstep__head" aria-expanded={open} onClick={onOpen}>
        <span className={`hole ${part ? 'is-on' : ''}`} />
        <span className="buildstep__name"><b className="wide">{word}</b> <span>{part ? <Name of={part} /> : STEP_NAMES[step]}{part?.kind === 'ram' && build.sets === 2 && ', two sets'}</span></span>
        <span className="buildstep__price">{part ? taka(part.price * (step === 'ram' ? (build.sets ?? 1) : 1)) : spare ? 'not needed' : 'choose'}</span>
      </button>
      {open && <Options step={step} build={build} onPick={onPick} onSets={onSets} />}
    </li>
  )
}

function Options({ step, build, onPick, onSets }: Pick<StepProps, 'step' | 'build' | 'onPick' | 'onSets'>) {
  const { fitting, others } = options(step, build)
  const { cpu, ram } = partsOf(build)
  const all = [...fitting, ...others].map(({ part }) => spaceOf(part))
  const scale = { '--pw': Math.max(...all.map(({ w }) => w)), '--ph': Math.max(...all.map(({ h }) => h)) } as Millimetres
  return (
    <div className="options" style={scale}>
      <fieldset onKeyDown={walk}>
        <legend className="hidden">{STEP_NAMES[step]}</legend>
        {step === 'gpu' && cpu?.graphics && (
          <label className="option"><input type="radio" className="hidden" name={step} checked={!build.gpu} onChange={() => onPick(undefined)} /><span className="hole" /><span className="option__picture" /><span><b>No graphics card</b><small>Your processor shows the picture by itself. Good for office, films and simple games.</small></span></label>
        )}
        {fitting.map(({ part, why }) => (
          <label key={part.slug} className={`option ${part.stock ? '' : 'is-out'}`}>
            <input type="radio" className="hidden" name={step} disabled={!part.stock} checked={build[step] === part.slug} onChange={() => onPick(part.slug)} onClick={() => build[step] === part.slug && onPick(part.slug)} />
            <span className="hole" /><span className="option__picture"><ProductPicture product={part} /></span>
            <span><b><Name of={part} /></b> <em>{taka(part.price)}</em><small>{part.stock ? whole(why) || part.line : 'Sold out'}</small></span>
          </label>
        ))}
      </fieldset>
      {step === 'ram' && ram && maxSets(build) === 2 && (
        <label className="switch"><input type="checkbox" className="hidden" checked={build.sets === 2} onChange={(event) => onSets(event.target.checked ? 2 : 1)} /><span className="jumper" /><span>Two sets, all four slots full</span></label>
      )}
      {!fitting.length && <p className="options__none">Nothing goes together with your other parts. Change one of them, the reasons are below.</p>}
      {others.length > 0 && (
        <details className="options__others" open={!fitting.length}>
          <summary>{others.length} {others.length === 1 ? 'does' : 'do'} not fit. See why</summary>
          <ul>{others.map(({ part, why }) => <li key={part.slug}><span className="option__picture"><ProductPicture product={part} /></span><span><b><Name of={part} /></b><small><FitSign state="no" /> {whole(why)}</small></span></li>)}</ul>
        </details>
      )}
      {build[step] && <button type="button" className="linklike options__out" onClick={() => onPick(undefined)}>Take it out again</button>}
    </div>
  )
}

/** Only for paper: the list without buttons and drawings. */
function PrintList({ build, total }: { build: BuildData; total: number }) {
  const parts = partsOf(build)
  return (
    <div className="printlist">
      <h2>Mogoj build</h2>
      <table>
        <tbody>
          {STEPS.flatMap((step) => { const part = parts[step]; const count = step === 'ram' ? (build.sets ?? 1) : 1; return part ? [<tr key={step}><th scope="row">{STEP_NAMES[step]}</th><td>{part.name}{count > 1 && ` (${count} sets)`}</td><td>{taka(part.price * count)}</td></tr>] : [] })}
          <tr><th scope="row">Together</th><td /><td>{taka(total)}</td></tr>
        </tbody>
      </table>
      <p>Concept prices. Mogoj is a demo store by Shanjidul Hasan Rohan, nothing is sold.</p>
    </div>
  )
}
