import type { Fit, State } from '../lib/fit'
import { whole } from '../lib/whole'
import { AskIcon, CrossIcon, SwapIcon, TickIcon } from './Icons'

export const FIT_WORDS: Record<State, string> = { fits: 'Fits', swap: 'Fits after a swap', no: 'Does not fit', ask: 'Check first' }
const ICONS: Record<State, () => React.ReactNode> = { fits: TickIcon, swap: SwapIcon, no: CrossIcon, ask: AskIcon }

/** The sign for "goes in" or "does not". It is always a drawing, a colour and a word together. */
export function FitSign({ state, children }: { state: State; children?: React.ReactNode }) {
  const Icon = ICONS[state]
  return <span className={`fit fit--${state}`}><Icon />{children ?? FIT_WORDS[state]}</span>
}

export const FitReason = ({ fit }: { fit: Fit }) => <><FitSign state={fit.state} /> <span>{whole(fit.why)}</span></>
