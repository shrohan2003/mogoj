import { useSyncExternalStore } from 'react'
import { lessMotion } from './motion'

/** Night is the default. A saved choice is applied before the first paint by the small script in index.html. */
export type Mode = 'night' | 'day'

export const MODE_KEY = 'mogoj-mode'
const BAR: Record<Mode, string> = { night: '#0a0c0b', day: '#edf1ea' }
const listeners = new Set<() => void>()

const read = (): Mode => (document.documentElement.dataset.mode === 'day' ? 'day' : 'night')

/** The drawings of the other mode are not loaded before somebody wants them. This fetches those on the screen, so the new board is complete when the wipe runs over it. */
export function warmUp(mode: Mode) {
  const near = [...document.querySelectorAll<HTMLImageElement>(`img.only-${mode}`)].filter((img) => {
    const box = img.parentElement?.getBoundingClientRect()
    return box && box.bottom > -100 && box.top < window.innerHeight + 100
  })
  return Promise.race([Promise.allSettled(near.map((img) => {
    img.loading = 'eager'
    return img.decode?.()
  })), new Promise((done) => setTimeout(done, 1200))])
}

export async function setMode(mode: Mode) {
  try {
    localStorage.setItem(MODE_KEY, mode)
  } catch {
    // Private browsing: the choice lasts for this visit.
  }
  const change = () => {
    document.documentElement.dataset.mode = mode
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[mode])
    listeners.forEach((listener) => listener())
  }
  if (!('startViewTransition' in document) || lessMotion()) return change()
  await warmUp(mode)
  document.startViewTransition(change)
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useMode = () => useSyncExternalStore(subscribe, read, (): Mode => 'night')
