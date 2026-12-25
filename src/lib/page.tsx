import { use, type ComponentType } from 'react'

/** While a page is on its way, a light runs along the line of the header, see layout.css. */
const light = (on: boolean) => document.documentElement.toggleAttribute('data-busy', on)

/**
 * A page in a file of its own, fetched when somebody goes there, or a little earlier, see main.tsx.
 * React.lazy would send an empty page to the prerendered HTML. So a page can be made `ready` first:
 * the prerender script does it for all of them, the browser for the one it starts on.
 */
export function page(load: () => Promise<ComponentType>) {
  let Loaded: ComponentType | undefined
  let loading: Promise<void> | undefined
  let arriving: Promise<void> | undefined

  const ready = () => (loading ??= load().then(
    (component) => { Loaded = component },
    (error) => { loading = undefined; throw error },
  ))
  // The file can fail to come: no connection for a moment, or a newer version of the shop is online.
  // Then the browser loads the whole page as usual, and until then the old one stays.
  const arrive = async () => {
    light(true)
    await ready().catch(() => { window.location.reload(); return new Promise(() => {}) })
    light(false)
  }
  const Page = () => {
    if (!Loaded) use((arriving ??= arrive()))
    return Loaded ? <Loaded /> : null
  }
  return Object.assign(Page, { ready })
}
