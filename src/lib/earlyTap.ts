declare global {
  interface Window {
    /** Both are set by the script in index.html. */
    keepTap?: (event: MouseEvent) => void
    earlyTap?: HTMLElement | null
  }
}

/**
 * On a slow phone the page can be seen a moment before its script is awake. index.html keeps the last
 * tap from that moment, and here it is repeated, as soon as the page can answer.
 */
export function repeatEarlyTap() {
  if (!window.keepTap) return
  document.removeEventListener('click', window.keepTap, true)
  document.documentElement.removeAttribute('data-busy')
  window.earlyTap?.click()
  window.keepTap = undefined
}
