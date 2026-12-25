import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { BoardView } from '../components/board/BoardView'
import { freePlaces, surfaceOf } from '../components/board/onBoard'
import { Picture } from '../components/Picture'
import { DesktopSketch, LaptopSketch } from '../components/Sketches'
import type { Memory, Socket } from '../data/products'
import { answersOf, EXAMPLE_PC, machineOf, nextQuestion, questionsFor, type Answers, type Question } from '../lib/answers'
import { FORM_NAMES } from '../lib/fit'
import { keepPlace, walk } from '../lib/keys'
import { plural, ramOf, sign, type Machine } from '../lib/machine'
import { myPc, STICK_SIZES } from '../lib/pc'

const TITLES: Record<Question, string> = { shape: 'Kind', socket: 'Socket', memory: 'RAM', slots: 'RAM slots' }

export function MyPc() {
  const pc = myPc.use()
  const [draft, setDraft] = useState<Answers>({})
  const [open, setOpen] = useState<Question | null>(null)
  const [params] = useSearchParams()
  const answers = pc ? answersOf(pc) : draft
  const next = nextQuestion(answers)
  const question = open ?? next ?? null
  const shown = machineOf(answers, pc)
  const page = useRef<HTMLDivElement>(null)

  // The home page already asks the first question and hands the answer over in the address. Taken before the browser paints.
  const is = params.get('is')
  useLayoutEffect(() => {
    if (!myPc.get() && (is === 'desktop' || is === 'laptop')) setDraft({ shape: is })
  }, [is])

  // After an answer the keyboard goes on to the next question, or to what one can do with a complete PC.
  const goOn = () => keepPlace(() => page.current?.querySelector<HTMLElement>('[aria-live] input, .mine__go a'))

  const answer = (change: Answers) => {
    goOn()
    const now = { ...answers, ...change }
    // Another kind of PC has other slots, so the old answers no longer mean anything.
    if (change.shape && change.shape !== answers.shape) {
      myPc.set(null)
      setDraft({ shape: change.shape })
      return setOpen(null)
    }
    if (nextQuestion(now)) {
      myPc.set(null)
      setDraft(now)
    } else myPc.set(machineOf(now, pc))
    if (!('slots' in change) || !pc) setOpen(null)
  }
  const forget = () => {
    goOn()
    myPc.set(null)
    setDraft({})
    setOpen(null)
  }
  const takeExample = () => {
    goOn()
    myPc.set(EXAMPLE_PC)
  }

  return (
    <div ref={page} className="page mine">
      <h1>{pc ? 'Your PC' : 'What is in your PC?'}</h1>
      <p className="lead">{pc ? 'Every page now shows this board and says what goes in. It stays in this browser, we never see it.' : 'A few taps. Nothing to open, nothing to install.'}</p>

      <div className="mine__top">
        <div className={`mine__board mine__board--${surfaceOf(shown)}`}>
          <BoardView eager surface={surfaceOf(shown)} socket={shown.socket} memory={shown.memory} slots={answers.slots || pc ? shown.slots : shown.slots.map(() => 0)} free={pc ? freePlaces(pc) : []} leds={[!!answers.socket, !!shown.memory, !!pc?.graphics, !!pc?.system]} lit={question === 'memory' || question === 'slots' ? 'remember' : question === 'socket' ? 'think' : null} label={pc ? `Your board: ${sign(pc)}` : 'Your board. It fills up with your answers.'} />
        </div>
        <ul className="mine__answers">
          {questionsFor(answers).map((id, i, all) => (
            <li key={id}><button type="button" disabled={i > all.indexOf(next ?? id)} aria-expanded={question === id} onClick={() => setOpen(question === id && pc ? null : id)}><span>{TITLES[id]}</span><b>{tell(id, answers) ?? '?'}</b></button></li>
          ))}
          {pc && ramOf(pc) > 0 && <li className="mine__sum"><span>Together</span><b>{ramOf(pc)}&nbsp;GB of RAM</b></li>}
        </ul>
      </div>

      <div aria-live="polite">
        {question === 'shape' && <Shape value={answers.shape} onChange={(shape) => answer({ shape })} />}
        {question === 'socket' && <SocketQuestion value={answers.socket} onChange={(socket) => answer({ socket })} />}
        {question === 'memory' && <MemoryQuestion laptop={answers.shape === 'laptop'} value={answers.soldered ? 'soldered' : answers.memory} onChange={(memory) => answer(memory === 'soldered' ? { soldered: true, memory: null, slots: [] } : { memory, soldered: false, ...(answers.soldered ? { slots: undefined } : {}) })} />}
        {question === 'slots' && <SlotsQuestion key={answers.shape} laptop={answers.shape === 'laptop'} value={answers.slots} onChange={(slots) => answer({ slots })} />}
      </div>

      {!pc && !answers.shape && <p className="mine__example">Only looking around? <button type="button" className="linklike" onClick={takeExample}>Take our example PC</button>, a small one with a hard disk and one free slot.</p>}

      {pc && !question && (
        <>
          <p className="mine__go"><Link className="pad" to="/shop?fits=1">See what fits</Link><Link className="pad pad--line" to="/upgrade">What should I upgrade?</Link><button type="button" className="linklike" onClick={forget}>Forget this PC</button></p>
          <MoreExact pc={pc} />
        </>
      )}
    </div>
  )
}

/** The answer in a few words, for the list beside the board. */
function tell(id: Question, { shape, socket, memory, soldered, slots }: Answers) {
  if (id === 'shape') return shape && (shape === 'laptop' ? 'Laptop' : 'Desktop')
  if (id === 'socket') return socket === null ? 'Not sure' : socket
  if (id === 'memory') return soldered ? 'Soldered' : memory === null ? 'Not sure' : memory
  return slots && `${slots.length}, ${slots.filter((gb) => !gb).length} free`
}

interface Choice<T> { value: T; name: string; text?: ReactNode; picture?: ReactNode }

interface ChoicesProps<T> {
  legend: string
  name: string
  value: T | undefined
  onChange: (value: T) => void
  options: readonly Choice<T>[]
  className?: string
  /** An answer brings the next question at once. */
  leadsOn?: boolean
}

/** One question with pictures. Every answer is a hole that gets soldered. */
function Choices<T extends string | number | boolean | null>({ legend, name, value, onChange, options, className = '', leadsOn }: ChoicesProps<T>) {
  return (
    <fieldset className={`choices ${className}`} onKeyDown={leadsOn ? walk : undefined}>
      <legend>{legend}</legend>
      <div className="choices__list">
        {options.map((option) => (
          <label key={String(option.value)} className={option.picture ? 'choice choice--picture' : 'choice'}>
            <input type="radio" className="hidden" name={name} checked={value === option.value} onChange={() => onChange(option.value)} onClick={() => value === option.value && onChange(option.value)} />
            {option.picture}
            <span className="hole" />
            <span className="choice__text"><b>{option.name}</b>{option.text && <small>{option.text}</small>}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const Help = ({ title = 'How do I find that out?', children }: { title?: string; children: ReactNode }) => <details className="help"><summary>{title}</summary><div>{children}</div></details>

const Shape = ({ value, onChange }: { value: Machine['shape'] | undefined; onChange: (value: Machine['shape']) => void }) => (
  <Choices leadsOn legend="Desktop or laptop?" name="shape" value={value} onChange={onChange} className="choices--two" options={[
    { value: 'desktop', name: 'Desktop', text: 'A case and a screen of its own', picture: <DesktopSketch /> },
    { value: 'laptop', name: 'Laptop', text: 'All in one, with a battery', picture: <LaptopSketch /> },
  ]} />
)

const SOCKETS: { value: Socket; look: string; years: string }[] = [
  { value: 'AM4', look: 'Holes, square', years: 'Since 2017' },
  { value: 'AM5', look: 'Pins, square', years: 'Since 2022' },
  { value: 'LGA1200', look: 'Pins, square', years: '2020 to 2021' },
  { value: 'LGA1700', look: 'Pins, longer', years: 'Since late 2021' },
  { value: 'LGA1851', look: 'Pins, longer', years: 'Since late 2024' },
]
const SocketQuestion = ({ value, onChange }: { value: Socket | null | undefined; onChange: (value: Socket | null) => void }) => (
  <>
    <Choices leadsOn legend="Which socket does the processor sit in?" name="socket" value={value} onChange={onChange} className="choices--sockets" options={[
      ...SOCKETS.map(({ value: socket, look, years }) => ({ value: socket as Socket | null, name: socket, text: <>{look}<br />{years}</>, picture: <Picture name={`socket-${socket.toLowerCase() as Lowercase<Socket>}`} /> })),
      { value: null, name: 'I do not know', text: 'That is fine. RAM and drives work without it.' },
    ]} />
    <Help>
      <ol>
        <li>Look at the box or the bill of your board. The socket is part of nearly every name.</li>
        <li>Or open the side of the case. The name stands on the board, next to the processor.</li>
        <li>Or remember when you bought it, and compare with the years above.</li>
      </ol>
      <p>Older than 2017? Then the slots are most likely DDR3, and we have no RAM and no processor for them. An SSD with a cable, a power supply or a fan still fits. <Link to="/shop?for=keep&only=2.5%20inch">See the SSDs</Link></p>
    </Help>
  </>
)

function MemoryQuestion({ laptop, value, onChange }: { laptop: boolean; value: Memory | 'soldered' | null | undefined; onChange: (value: Memory | 'soldered' | null) => void }) {
  return (
    <>
      <Choices leadsOn legend="Which RAM is in it?" name="memory" value={value} onChange={onChange} className="choices--two" options={[
        { value: 'DDR4', name: 'DDR4', text: 'Runs at 2,133 to 3,600', picture: <Picture name={laptop ? 'so-ddr4-16' : 'dimm-ddr4-16'} /> },
        { value: 'DDR5', name: 'DDR5', text: 'Runs at 4,800 and more', picture: <Picture name={laptop ? 'so-ddr5-16' : 'dimm-ddr5-16'} /> },
        ...(laptop ? [{ value: 'soldered' as const, name: 'It is soldered', text: 'No slot, as in many thin laptops' }] : []),
        { value: null, name: 'I do not know' },
      ]} />
      <Help>
        <ol>
          <li>Press Ctrl + Shift + Esc and open the page “Performance”.</li>
          <li>Click on “Memory”. On the right stands the speed: up to 3,600 is DDR4, from 4,800 on it is DDR5.</li>
          <li>The line “Slots used” is there too. You need it for the next question.</li>
        </ol>
        <p>With the stick in your hand: look where the notch sits. In DDR4 and DDR5 it is in another place.</p>
      </Help>
    </>
  )
}

function SlotsQuestion({ laptop, value, onChange }: { laptop: boolean; value: readonly number[] | undefined; onChange: (value: readonly number[]) => void }) {
  const [slots, setSlots] = useState<readonly number[]>(value ?? [0, 0])
  const resize = (count: number) => setSlots(Array.from({ length: count }, (_, i) => slots[i] ?? 0))
  const counts = laptop ? [1, 2] : [2, 4]
  return (
    <div className="slots">
      <Choices legend="How many RAM slots, and what is in them?" name="count" value={slots.length} onChange={resize} className="choices--inline" options={counts.map((count) => ({ value: count, name: plural(count, 'slot') }))} />
      {slots.map((gb, slot) => (
        <fieldset key={slot} className="slots__row">
          <legend>Slot {slot + 1}{!laptop && slot === 0 && <small> next to the processor</small>}</legend>
          <div>
            {[0, ...STICK_SIZES].map((size) => (
              <label key={size}><input type="radio" className="hidden" name={`slot${slot}`} checked={gb === size} onChange={() => setSlots(slots.map((old, i) => (i === slot ? size : old)))} /><span className="tile">{size || 'Empty'}</span></label>
            ))}
          </div>
        </fieldset>
      ))}
      <p className="slots__sum">{slots.some(Boolean) ? `Together ${slots.reduce((sum, gb) => sum + gb, 0)}\u00a0GB` : 'Tap how many GB are in each slot.'}</p>
      <button type="button" className="pad" disabled={!slots.some(Boolean)} onClick={() => onChange(slots)}>This is right</button>
      <Help>
        <ol>
          <li>Press Ctrl + Shift + Esc, open “Performance”, click on “Memory”.</li>
          <li>“Slots used: 1 of 2” means two slots, and one is free.</li>
          <li>Two sticks are mostly equal. 16&nbsp;GB in two slots are 8 and 8.</li>
        </ol>
      </Help>
    </div>
  )
}

/** Nobody has to answer these. Each one makes the shop a little more exact. */
function MoreExact({ pc }: { pc: Machine }) {
  const set = (change: Partial<Machine>) => myPc.set({ ...pc, ...change })
  const laptop = pc.shape === 'laptop'
  const stick = typeof pc.m2 === 'object' ? pc.m2 : null
  const m2 = pc.m2 === 'none' ? 'none' : stick && (stick.taken ? 'taken' : 'free')
  const number = (key: 'watts' | 'cardRoom' | 'coolerRoom', label: string, hint: string, max: number) => (
    <div className="field"><label htmlFor={key}>{label}</label>
      <input id={key} type="number" inputMode="numeric" min={0} max={max} defaultValue={pc[key] ?? ''} placeholder={hint} onChange={(event) => { const value = Number(event.target.value); set({ [key]: value > 0 && value <= max ? value : null }) }} />
    </div>
  )
  return (
    <section className="exact">
      <h2>Do you know more?</h2>
      <p className="quiet">You can leave all of this open. Every answer makes the shop more exact.</p>
      {pc.slots.length === 0 && <Choices legend="How much RAM is soldered in?" name="soldered" value={pc.soldered} onChange={(soldered) => set({ soldered })} className="choices--inline" options={[4, 8, 16, 32].map((gb) => ({ value: gb, name: `${gb} GB` }))} />}
      <Choices legend="Where does your system live?" name="system" value={pc.system} onChange={(system) => set({ system })} className="choices--inline" options={[{ value: 'disk', name: 'Hard disk' }, { value: 'sata', name: 'SSD with a cable' }, { value: 'nvme', name: 'SSD stick' }, { value: null, name: 'Not sure' }]} />
      <Choices legend="Is there an M.2 slot for a stick drive?" name="m2" value={m2} className="choices--inline" options={[{ value: 'free', name: 'Yes, free' }, { value: 'taken', name: 'Yes, taken' }, { value: 'none', name: 'No' }, { value: null, name: 'Not sure' }]}
        onChange={(value) => set({ m2: value === null ? null : value === 'none' ? 'none' : { bus: null, gen: null, ...stick, taken: value === 'taken' } })} />
      {stick && <Choices legend="Which sticks does the slot take?" name="bus" value={stick.bus} onChange={(bus) => set({ m2: { ...stick, bus } })} className="choices--inline" options={[{ value: 'NVMe', name: 'NVMe' }, { value: 'both', name: 'NVMe and SATA' }, { value: 'SATA', name: 'SATA only' }, { value: null, name: 'Not sure' }]} />}
      {laptop && <Choices legend="Is there a place for a 2.5 inch drive?" name="bay" value={pc.bay} onChange={(bay) => set({ bay })} className="choices--inline" options={[{ value: true, name: 'Yes' }, { value: false, name: 'No' }, { value: null, name: 'Not sure' }]} />}
      {!laptop && (
        <>
          <Choices legend="Is there a graphics card in it?" name="graphics" value={pc.graphics} onChange={(graphics) => set({ graphics })} className="choices--inline" options={[{ value: 'card', name: 'Yes' }, { value: 'built-in', name: 'No, the screen hangs on the board' }, { value: null, name: 'Not sure' }]} />
          <Choices legend="How big is the board?" name="form" value={pc.form} onChange={(form) => set({ form })} className="choices--inline" options={[{ value: 'atx', name: `${FORM_NAMES.atx}, 305 mm long` }, { value: 'matx', name: `${FORM_NAMES.matx}, 244 mm` }, { value: 'itx', name: `${FORM_NAMES.itx}, 170 mm` }, { value: null, name: 'Not sure' }]} />
          <div className="exact__numbers">
            {number('watts', 'Power supply, in watts', 'It stands on its sticker', 2000)}
            {number('cardRoom', 'Room for a graphics card, in mm', 'From the back to the front fan', 500)}
            {number('coolerRoom', 'Room for a cooler, in mm', 'From the processor to the side panel', 250)}
          </div>
        </>
      )}
    </section>
  )
}
