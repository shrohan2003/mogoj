/** Some people get dizzy from movement and have switched it off in their system. */
export const lessMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Scrolls only as far as needed, and without the ride for people who want less motion. */
export const bringIntoView = (element: Element | null | undefined, block: ScrollLogicalPosition) =>
  element?.scrollIntoView?.({ block, behavior: lessMotion() ? 'auto' : 'smooth' })
