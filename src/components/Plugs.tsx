import type { PictureName } from '../data/pictures'
import type { Psu } from '../data/products'
import { Picture } from './Picture'

const COUNT: Record<Psu['plugs'], string> = { 0: 'none', 1: 'one', 2: 'two', 4: 'four' }

/** The plugs of a power supply from the front, all at the same scale, so that one can hold the real one beside them. */
export function Plugs({ psu }: { psu: Psu }) {
  const plugs: { name: PictureName; title: string; text: string }[] = [
    { name: 'plug-board', title: '24 pins: the board', text: 'The widest one. Four pins come off, for very old boards.' },
    { name: 'plug-cpu', title: '4 + 4 pins: the processor', text: 'Goes in at the top of the board. Some boards take only half of it.' },
    { name: 'plug-card', title: '6 + 2 pins: the graphics card', text: `This power supply has ${COUNT[psu.plugs]}. It looks like the plug for the processor, but its 12 volts sit on the other side. Never swap the two.` },
    { name: 'plug-sata', title: 'Flat, with a corner: the drives', text: 'For an SSD or a hard disk with a cable. The corner shows which way round.' },
  ]
  return (
    <section className="plugs">
      <h2>Which plug goes where</h2>
      <ul>{plugs.map(({ name, title, text }) => <li key={name}><Picture name={name} /><div><h3>{title}</h3><p>{text}</p></div></li>)}</ul>
    </section>
  )
}
