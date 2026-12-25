import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { AskPc } from '../components/AskPc'
import { BoardView } from '../components/board/BoardView'
import { boardOf, freePlaces, layoutOf, ledsOf, putIn, sample, stick, surfaceOf, type Placed } from '../components/board/onBoard'
import { FitSign } from '../components/Fit'
import type { Millimetres } from '../components/Picture'
import { Name } from '../components/Name'
import { ProductPicture, spaceOf } from '../components/ProductPicture'
import { Bus, WireDown, WireRight } from '../components/Wire'
import { department, departmentOf, type DepartmentId } from '../data/departments'
import { findProduct, PRODUCTS, type Product } from '../data/products'
import { fit, good } from '../lib/fit'
import type { Machine } from '../lib/machine'
import { taka } from '../lib/money'
import { bringIntoView } from '../lib/motion'
import { myPc } from '../lib/pc'
import { useHydrated } from '../lib/persisted'
import { HomeBuild, HomeSymptoms, HomeWords } from './HomeSections'

export function Home() {
  return (
    <>
      <Hero />
      <HomeSymptoms />
      <HomeBuild />
      <HomeWords />
    </>
  )
}

function Hero() {
  const pc = myPc.use()
  const ready = useHydrated()
  const [id, setId] = useState<DepartmentId>('remember')
  const [spark, setSpark] = useState(0)
  const panel = useRef<HTMLDivElement>(null)

  const board = boardOf(pc)
  const layout = layoutOf(board.surface)

  // One spark after the page has settled shows that the board is alive.
  useEffect(() => {
    if (!ready) return
    const timer = setTimeout(() => setSpark((count) => count || 1), 900)
    return () => clearTimeout(timer)
  }, [ready])

  const pick = (next: DepartmentId) => {
    setId(next)
    setSpark((count) => count + 1)
    // On small screens the text stands below the board. Follow the current, but only as far as needed.
    setTimeout(() => bringIntoView(panel.current, 'nearest'), 420)
  }

  return (
    <section className="hero" style={{ '--bw': layout.w, '--bh': layout.h } as Millimetres}>
      <div className="hero__text">
        <h1>Computer parts that fit</h1>
        <p>{pc ? 'This is your board now. Free slots are lit.' : 'Touch a slot and see what goes in.'}</p>
      </div>
      <div className="hero__board">
        <BoardView
          {...board} jacket={!pc} free={pc ? freePlaces(pc) : []} leds={pc ? ledsOf(pc) : []}
          lit={id} way={700} frame spark={spark} parts={clickIn(id, pc)} onPick={pick} eager
          label={pc ? 'Your board from above. Every slot is a department of the shop.' : 'A mainboard from above. Every slot is a department of the shop.'}
        />
      </div>
      <WireDown layout={layout} />
      <div className="hero__side">
        <WireRight className="hero__right" layout={layout} />
        <div className="hero__panel" ref={panel} aria-live="polite"><Explain key={id} id={id} pc={pc} /></div>
      </div>
      <AskPc className="hero__ask" />
    </section>
  )
}

/** The part that goes in when a slot is touched. In your own PC new RAM goes into the slots that are still free. */
function clickIn(id: DepartmentId, pc: Machine | null): Placed[] {
  if (!pc) return sample(id, 'atx')
  const surface = surfaceOf(pc)
  if (id === 'remember') return pc.slots.flatMap((gb, i) => (gb ? [] : [stick(surface, i, pc.memory, true)]))
  // No free M.2 slot: then a drive with a cable goes in.
  if (id === 'keep' && (pc.m2 === 'none' || pc.m2?.taken)) return pc.shape === 'laptop' && !pc.bay ? [] : putIn(findProduct('ssd-500-gb')!, pc)
  return sample(id, surface, pc.socket)
}

const FIRST: Record<DepartmentId, readonly string[]> = {
  think: ['think-6-am4', 'think-6-am5', 'think-14-lga1700'],
  remember: ['memory-8-gb-ddr4-3200', 'memory-2x8-gb-ddr4-3200', 'memory-2x16-gb-ddr5-6000'],
  keep: ['ssd-500-gb', 'nvme-3-1-tb', 'hard-disk-2-tb'],
  see: ['see-8-gb', 'see-12-gb', 'see-16-gb'],
  cool: ['paste', 'cooler-flat', 'cooler-tower'],
  feed: ['power-450', 'power-550', 'power-750'],
  talk: ['usb-hub', 'network-card', 'wifi-card'],
  hold: ['m2-screws', 'screwdriver-set', 'case-medium'],
  connect: ['board-am4-micro-atx', 'board-am5-micro-atx', 'board-am5-mini-itx'],
}

function Explain({ id, pc }: { id: DepartmentId; pc: Machine | null }) {
  const { word, bangla, part, what } = department(id)
  const all = PRODUCTS.filter((product) => departmentOf(product.kind).id === id && product.stock > 0)
  const fitting = pc ? all.filter((product) => good(fit(product, pc))) : all
  const shown: Product[] = pc ? fitting.slice(0, 3) : FIRST[id].flatMap((slug) => all.find((product) => product.slug === slug) ?? [])
  return (
    <div className="explain">
      <Bus />
      <h2 className="node">{word} <span>{part}</span> <span lang="bn">{bangla}</span></h2>
      <p>{what}</p>
      <div className="explain__buy node">
        {fitting.length > 0 && <><Link className="pad" to={`/shop?for=${id}${pc ? '&fits=1' : ''}`}>{pc ? (fitting.length === 1 ? 'See the one that fits' : `See ${fitting.length} that fit`) : `See all ${all.length}`}</Link>
          {fitting.length > 1 && <span>from <b>{taka(Math.min(...fitting.map(({ price }) => price)))}</b></span>}</>}
        {!fitting.length && <Link className="pad pad--line" to={`/shop?for=${id}`}>Nothing fits. See why</Link>}
      </div>
      {shown.length > 0 && <Picks products={shown} pc={pc} />}
    </div>
  )
}

function Picks({ products, pc }: { products: readonly Product[]; pc: Machine | null }) {
  const widest = Math.max(...products.map((product) => spaceOf(product).w))
  const highest = Math.max(...products.map((product) => spaceOf(product).h))
  return (
    <ul className="picks" style={{ '--widest': widest, '--highest': highest } as Millimetres}>
      {products.map((product) => (
        <li key={product.slug} className="node">
          <Link to={`/products/${product.slug}`}>
            <ProductPicture product={product} />
            <span className="picks__text"><span><Name of={product} /></span> <b>{taka(product.price)}</b> {pc && <FitSign state={fit(product, pc).state} />}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
