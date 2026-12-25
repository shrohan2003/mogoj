import type { KeyboardEvent } from 'react'

const WAYS: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }

/**
 * For questions where an answer leads straight on to the next one. A browser chooses a radio button as soon as an
 * arrow key reaches it, so nobody could walk past the second answer. Here the arrows only move, Space or Enter chooses.
 */
export function walk(event: KeyboardEvent<HTMLElement>) {
  const now = event.target
  if (!(now instanceof HTMLInputElement) || now.type !== 'radio') return
  const step = WAYS[event.key]
  if (step) {
    event.preventDefault()
    const all = [...event.currentTarget.querySelectorAll<HTMLInputElement>('input[type="radio"]:enabled')]
    all[(all.indexOf(now) + step + all.length) % all.length]?.focus()
  } else if (event.key === 'Enter') now.click()
}

/** Leads keyboard visitors on when the thing they just pressed disappears. For a finger or a mouse nothing changes. */
export function keepPlace(next: () => HTMLElement | null | undefined) {
  const now = document.activeElement
  if (now?.matches(':focus-visible')) setTimeout(() => now.isConnected || next()?.focus())
}
