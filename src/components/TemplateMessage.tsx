import { Link } from 'react-router'
import { LOGO_PATH } from '../data/logo'
import { PORTFOLIO_CONTACT } from '../data/site'
import { Dialog } from './Dialog'

/** The last button of the checkout ends here: nothing is sent, and the page says so. */
export function TemplateMessage({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="This is a demo" className="dialog--message">
      <div className="template">
        <svg className="template__drawing" viewBox="0 0 320 92" aria-hidden="true">
          <path className="template__wires" d="M0 38h84l10 8h34M0 42h82.5l10 8h35.5M0 46h81l10 8h37M320 38h-84l-10 8h-34M320 42h-82.5l-10 8h-35.5M320 46h-81l-10 8h-37" />
          <path className="template__plate" d="M128 14l8-8h48l8 8v64l-8 8h-48l-8-8z" />
          <path className="template__logo" d={LOGO_PATH} transform="translate(160 43) scale(2.5)" />
        </svg>
        <h2>This is just a template. You can have one made for your company.</h2>
        <p>Nothing was ordered, sent or saved. The parts are still in your bag, and what you typed is gone when you leave this page.</p>
        <div className="template__links">
          <a className="pad" href={PORTFOLIO_CONTACT} target="_blank" rel="noopener">Talk to the maker</a>
          <Link className="textlink" to="/shop" onClick={onClose}>Go on looking around</Link>
        </div>
      </div>
    </Dialog>
  )
}
