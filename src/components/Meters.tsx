import type { partsOf } from '../lib/build'
import { power, type Build } from '../lib/build'
import { POWER_SIZES } from '../lib/power'
import type { Millimetres } from './Picture'

const FULL = 800

/** What the parts draw, the reserve on top, and the sizes of power supplies that exist. */
export function PowerMeter({ build }: { build: Build }) {
  const { cpu, card, rest, sum, need, size } = power(build)
  const own = partsWatts(build)
  const known = cpu > 0 || card > 0
  const part = (watts: number) => ({ '--part': watts / FULL }) as Millimetres
  return (
    <div className="meter">
      <h2>Power</h2>
      <p>{known ? <>Up to <b>{sum} W</b> under full load. With a reserve of 40% that is about <b>{need} W</b>{size ? <>. The right size is <b>{size} W</b>.</> : ', more than any power supply here gives.'}</> : 'Choose a processor, and we add it up.'}</p>
      <div className="meter__bar" role="img" aria-label={known ? `Processor ${cpu} watts, graphics card ${card}, everything else ${rest}, reserve ${need - sum}` : 'Nothing to add up yet'}>
        {known && <><i className="meter__cpu" style={part(cpu)} /><i className="meter__card" style={part(card)} /><i className="meter__rest" style={part(rest)} /><i className="meter__reserve" style={part(need - sum)} /></>}
        {POWER_SIZES.map((watts) => <span key={watts} className={`${watts === own ? 'is-own' : ''} ${watts === size && known ? 'is-right' : ''}`} style={{ '--at': watts / FULL } as Millimetres}>{watts}</span>)}
      </div>
      {known && <ul className="meter__key"><li><i className="meter__cpu" />Processor {cpu}</li>{card > 0 && <li><i className="meter__card" />Graphics {card}</li>}<li><i className="meter__rest" />Rest {rest}</li><li><i className="meter__reserve" />Reserve {need - sum}</li></ul>}
    </div>
  )
}
const partsWatts = (build: Build) => Number(/power-(\d+)/.exec(build.psu ?? '')?.[1] ?? 0)

/** Lengths and heights against the room in the case, as a technical drawing would show them. */
export function Limits({ parts: { gpu, cooler, psu, case: box } }: { parts: ReturnType<typeof partsOf> }) {
  if (!box) return null
  const rows = [
    gpu && { name: 'Graphics card', has: gpu.length, room: box.card },
    cooler && cooler.type !== 'water' && { name: 'Cooler', has: cooler.height, room: box.cooler },
    psu && { name: 'Power supply', has: psu.length, room: box.psu },
  ].filter((row) => !!row)
  if (!rows.length) return null
  return (
    <div className="limits">
      <h2>Room in the case</h2>
      <ul>
        {rows.map(({ name, has, room }) => (
          <li key={name}><span>{name}</span><span className="limits__line" style={{ '--part': Math.min(1, has / room) } as Millimetres}><i /></span><b className={has > room ? 'error' : ''}>{has} of {room} mm</b></li>
        ))}
      </ul>
    </div>
  )
}
