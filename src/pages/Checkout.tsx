import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { AddButton } from '../components/AddButton'
import { EmptySlot } from '../components/EmptySlot'
import { Name } from '../components/Name'
import { TemplateMessage } from '../components/TemplateMessage'
import { bag, DELIVERY, fill, totals, type Zone } from '../lib/bag'
import { taka } from '../lib/money'
import { validate, type CheckoutForm, type Errors } from '../lib/validate'

const EMPTY: CheckoutForm = { name: '', phone: '', email: '', address: '', area: '' }
const FIELDS: { key: keyof CheckoutForm; label: string; hint?: string; type?: string; autoComplete: string; inputMode?: 'tel' | 'email' }[] = [
  { key: 'name', label: 'Name', autoComplete: 'name' },
  { key: 'phone', label: 'Mobile number', hint: '01712 345678', type: 'tel', autoComplete: 'tel', inputMode: 'tel' },
  { key: 'email', label: 'Email, if you like', type: 'email', autoComplete: 'email', inputMode: 'email' },
  { key: 'address', label: 'House, road, area', autoComplete: 'street-address' },
  { key: 'area', label: 'City or district', autoComplete: 'address-level2' },
]

/** What is typed here lives only in this component. It is never saved and never sent. */
export function Checkout() {
  const lines = bag.use()
  const [form, setForm] = useState(EMPTY)
  const [zone, setZone] = useState<Zone>('dhaka')
  const [pay, setPay] = useState<'cash' | 'mobile'>('cash')
  const [errors, setErrors] = useState<Errors>({})
  const [done, setDone] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const full = fill(lines)
  const { subtotal, delivery, total } = totals(lines, zone)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const found = validate(form)
    setErrors(found)
    const first = FIELDS.find(({ key }) => found[key])
    if (first) formRef.current?.querySelector<HTMLInputElement>(`#${first.key}`)?.focus()
    else setDone(true)
  }

  if (!full.length) return <div className="page"><h1>Checkout</h1><EmptySlot text="There is nothing in your bag yet, so there is nothing to order." action={AddButton} /></div>
  return (
    <div className="page checkout">
      <h1>Checkout</h1>
      <form ref={formRef} noValidate onSubmit={submit}>
        <div className="checkout__fields">
          {FIELDS.map(({ key, label, hint, type = 'text', autoComplete, inputMode }) => (
            <div className="field" key={key}>
              <label htmlFor={key}>{label}</label>
              <input id={key} name={key} type={type} inputMode={inputMode} autoComplete={autoComplete} placeholder={hint} value={form[key]} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `${key}-error` : undefined}
                onChange={(event) => { setForm({ ...form, [key]: event.target.value }); if (errors[key]) setErrors({ ...errors, [key]: undefined }) }} />
              {errors[key] && <em id={`${key}-error`}>{errors[key]}</em>}
            </div>
          ))}
        </div>
        <fieldset className="choices">
          <legend>Where to?</legend>
          <div className="choices__list">
            {(Object.keys(DELIVERY) as Zone[]).map((id) => {
              const { name, time, price, freeFrom } = DELIVERY[id]
              return <label key={id} className="choice"><input type="radio" className="hidden" name="zone" checked={zone === id} onChange={() => setZone(id)} /><span className="hole" /><span className="choice__text"><b>{name}</b><small>{time}, {subtotal >= freeFrom ? 'free' : taka(price)}</small></span></label>
            })}
          </div>
        </fieldset>
        <fieldset className="choices">
          <legend>How do you pay?</legend>
          <div className="choices__list">
            <label className="choice"><input type="radio" className="hidden" name="pay" checked={pay === 'cash'} onChange={() => setPay('cash')} /><span className="hole" /><span className="choice__text"><b>Cash at the door</b><small>Open the parcel first, then pay.</small></span></label>
            <label className="choice"><input type="radio" className="hidden" name="pay" checked={pay === 'mobile'} onChange={() => setPay('mobile')} /><span className="hole" /><span className="choice__text"><b>With your phone at the door</b><small>No card numbers, not here and not anywhere on this site.</small></span></label>
          </div>
        </fieldset>
        <button type="submit" className="pad checkout__go">Place the order, {taka(total)}</button>
        <p className="quiet checkout__note">Demo store: nothing you type is saved or sent.</p>
      </form>
      <aside className="checkout__sum" aria-label="Your order">
        <h2>Your order</h2>
        <ul>{full.map(({ slug, product, quantity, total: sum }) => <li key={slug}><span>{quantity > 1 && `${quantity} × `}<Name of={product} /></span><b>{taka(sum)}</b></li>)}</ul>
        <dl>
          <div><dt>Parts</dt><dd>{taka(subtotal)}</dd></div>
          <div><dt>Delivery, {DELIVERY[zone].name}</dt><dd>{delivery ? taka(delivery) : 'free'}</dd></div>
          <div className="baggage__total"><dt>Together</dt><dd>{taka(total)}</dd></div>
        </dl>
        <Link className="textlink" to="/bag">Change the bag</Link>
      </aside>
      <TemplateMessage open={done} onClose={() => setDone(false)} />
    </div>
  )
}
