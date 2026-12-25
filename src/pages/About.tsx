import { Link } from 'react-router'
import { Picture, sizeOf } from '../components/Picture'
import { PORTFOLIO } from '../data/site'
import { asset } from '../lib/asset'

const PHOTO = 'https://commons.wikimedia.org/wiki/File:16_GiB-DDR4-RAM-Riegel_RAM019FIX_Small_Crop_90_PCNT.png'

export const About = () => (
  <div className="page about">
    <div className="about__head">
      <h1>A shop that asks before it sells</h1>
      <p className="lead">Most people do not know what fits their PC. So they buy a stick of RAM, carry it home through the traffic, and it does not go in. Mogoj asks first, answers in plain words, and says no when the answer is no.</p>
    </div>

    <section className="about__scale">
      <h2>Drawn to scale, down to the notch</h2>
      <Measured />
      <p>Above is our drawing, seen from the front. Below is a photo of a real 16&nbsp;GB stick, seen from the back, so its notch sits on the other side of the middle. All parts here are drawn like this, from their true sizes in millimetres, and the page knows these numbers too. That is why a stick lands exactly in its slot, and why a long graphics card really does not go into the small case.</p>
    </section>

    <section className="about__rules">
      <h2>How it knows what fits</h2>
      <p>There is one set of rules, the same for My PC, the shop, the upgrade page and the builder. It compares sockets, RAM generations, slots, millimetres and watts, and every answer brings its reason along. All of it runs in your browser. What you tell us about your PC stays there.</p>
      <p><Link className="textlink" to="/my-pc">Try it with your PC</Link></p>
    </section>

    <div className="about__three">
      <section>
        <h2>What is real</h2>
        <p>The standards, the sizes, the speeds and the rules. If this shop says that a part goes into your PC, the same kind of part from a real shop goes in too.</p>
      </section>
      <section>
        <h2>What is not</h2>
        <p>The shop. Mogoj is a concept by <a href={PORTFOLIO} target="_blank" rel="noopener">Shanjidul Hasan Rohan</a>, a developer in Dhaka. The products carry our own names, the prices are close to what such parts cost here, and nothing is sold.</p>
      </section>
      <section>
        <h2>The name, and the letters</h2>
        <p><span lang="bn">মগজ</span>, say “mogoj”, is Bangla for brain. Everything on this site is set in Saira by Omnibus-Type, and the Bangla words in Anek Bangla by Ek Type. Both are free under the SIL Open Font License.</p>
        <p>The photo of the real stick is by <a href={PHOTO} target="_blank" rel="noopener">PantheraLeo1359531</a>, under <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener">CC BY 4.0</a>. We cut it out and removed the print on the chips.</p>
      </section>
    </div>
  </div>
)

const NOTCH = 72.25
/** Room around the stick for the lines, and between the drawing and the photo. */
const [LEFT, TOP, RIGHT, GAP, BOTTOM] = [1, 8, 10, 17, 13]

/** Two sticks with the lines of a technical drawing: ours from the front, and a real one from the back. */
function Measured() {
  const { w, h, margin } = sizeOf('dimm-ddr4-16')
  const [width, height] = [LEFT + w + RIGHT, TOP + 2 * h + GAP + BOTTOM]
  const second = TOP + h + GAP
  const place = (x: number, y: number, long: number) => ({ left: `${(x / width) * 100}%`, top: `${(y / height) * 100}%`, width: `${(long / width) * 100}%` })
  const back = w - NOTCH
  return (
    <figure className="measured" style={{ aspectRatio: `${width} / ${height}` }}>
      <div style={place(LEFT - margin, TOP - margin, w + 2 * margin)}><Picture name="dimm-ddr4-16" /></div>
      <img style={place(LEFT, second, w)} src={asset('/photos/dimm-back-940.avif')} srcSet={`${asset('/photos/dimm-back-940.avif')} 940w, ${asset('/photos/dimm-back-1880.avif')} 1880w`} sizes="(min-width: 1024px) 50vw, 88vw" width="1880" height="444" alt="Photo: the back of a green DDR4 stick with eight black chips" decoding="async" />
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="A stick of DDR4 RAM is 133.35 mm long and 31.25 mm high. Its notch sits 72.25 mm from the left end, seen from the front.">
        <path d={`M${LEFT} ${TOP - 1.4}V3.4M${LEFT + w} ${TOP - 1.4}V3.4M${LEFT} 5.4H${LEFT + w}M${LEFT + w + 1.4} ${TOP}h7M${LEFT + w + 1.4} ${TOP + h}h7M${LEFT + w + 6.4} ${TOP}v${h}M${LEFT} ${TOP + h + 1.4}v7M${LEFT + NOTCH} ${TOP + h + 1.4}v7M${LEFT} ${TOP + h + 6.4}h${NOTCH}M${LEFT} ${second + h + 1.4}v7M${LEFT + back} ${second + h + 1.4}v7M${LEFT} ${second + h + 6.4}h${back}`} />
        <path className="measured__ends" d={[
          [LEFT, 5.4, 1, 0], [LEFT + w, 5.4, -1, 0], [LEFT + w + 6.4, TOP, 0, 1], [LEFT + w + 6.4, TOP + h, 0, -1],
          [LEFT, TOP + h + 6.4, 1, 0], [LEFT + NOTCH, TOP + h + 6.4, -1, 0], [LEFT, second + h + 6.4, 1, 0], [LEFT + back, second + h + 6.4, -1, 0],
        ].map(([x = 0, y = 0, dx = 0, dy = 0]) => `M${x} ${y}L${x + 2.6 * dx - 0.7 * dy} ${y + 2.6 * dy - 0.7 * dx}L${x + 2.6 * dx + 0.7 * dy} ${y + 2.6 * dy + 0.7 * dx}Z`).join('')} />
        <text x={LEFT + w / 2} y="4.2">133.35 mm</text>
        <text x={LEFT + NOTCH / 2} y={TOP + h + 5.2}>72.25</text>
        <text x={LEFT + back / 2} y={second + h + 5.2}>61.10</text>
        <text transform={`translate(${LEFT + w + 5.2} ${TOP + h / 2}) rotate(-90)`}>31.25</text>
      </svg>
    </figure>
  )
}
