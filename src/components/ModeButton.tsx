import { useState } from 'react'
import { setMode, useMode, warmUp } from '../lib/mode'

/** A slide switch, as it sits on real boards. Left is night, right is day. */
export function ModeButton() {
  const next = useMode() === 'night' ? 'day' : 'night'
  const [busy, setBusy] = useState(false)
  const press = async () => {
    if (busy) return
    setBusy(true)
    await setMode(next)
    setBusy(false)
  }
  return (
    <button type="button" className="slide" aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`} onPointerEnter={() => warmUp(next)} onClick={press}>
      <span className="slide__shell">
        <span className="slide__marks">
          <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M10.6 7.6A5 5 0 1 1 4.4 1.4a4 4 0 0 0 6.2 6.2z" fill="currentColor" /></svg>
          <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 3.6a2.4 2.4 0 1 0 .01 0zM6 0v1.6M6 10.4V12M0 6h1.6M10.4 6H12M1.8 1.8l1.1 1.1M9.1 9.1l1.1 1.1M10.2 1.8 9.1 2.9M2.9 9.1l-1.1 1.1" fill="currentColor" stroke="currentColor" strokeWidth="1.3" /></svg>
        </span>
        <span className="slide__knob" />
      </span>
    </button>
  )
}
