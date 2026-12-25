import { Link } from 'react-router'
import { myPc } from '../lib/pc'
import { Sign } from './Sign'
import { DesktopSketch, LaptopSketch } from './Sketches'

/** The way into My PC. Once the PC is known, it becomes the way to everything that fits. */
export function AskPc({ className = '' }: { className?: string }) {
  const pc = myPc.use()
  if (pc) {
    return (
      <div className={`ask ${className}`}>
        <h2>Your PC</h2>
        <p><Sign pc={pc} />. It stays in this browser, we never see it.</p>
        <p className="ask__links"><Link className="pad" to="/shop?fits=1">See all that fits</Link><Link className="textlink" to="/my-pc">Change it</Link></p>
      </div>
    )
  }
  return (
    <div className={`ask ${className}`}>
      <h2>What is in your PC?</h2>
      <p>A few taps, and every page shows your own board and only the parts that go in.</p>
      <div className="ask__two">
        <Link to="/my-pc?is=desktop"><DesktopSketch /><b>Desktop</b></Link>
        <Link to="/my-pc?is=laptop"><LaptopSketch /><b>Laptop</b></Link>
      </div>
    </div>
  )
}
