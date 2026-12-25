import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { App } from './App'
import type { PictureName } from './data/pictures'
import { findProduct, PRODUCTS } from './data/products'
import { SITE_URL } from './data/site'
import { asset } from './lib/asset'
import { pageMeta } from './meta'
import { PAGES } from './pages'

export const siteUrl = SITE_URL
export const routes = [
  '/', '/shop', '/my-pc', '/upgrade', '/build', '/words', '/wishlist', '/bag', '/checkout', '/about', '/contact', '/404',
  ...PRODUCTS.map(({ slug }) => `/products/${slug}`),
]

await Promise.all(Object.values(PAGES).map(({ ready }) => ready()))

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** The big drawing at the top of a page. The browser should know about it before it has read the styles. */
const firstPicture = (path: string): PictureName | undefined =>
  path === '/' || path === '/my-pc' ? 'base-atx' : path === '/build' ? 'case-l-inside' : findProduct(path.replace('/products/', ''))?.pictures[0]

export function render(path: string) {
  const html = renderToString(
    <StrictMode>
      <StaticRouter basename={import.meta.env.BASE_URL} location={import.meta.env.BASE_URL + path.slice(1)}><App /></StaticRouter>
    </StrictMode>,
  )
  const { title, description, image } = pageMeta(path)
  const url = SITE_URL + (path === '/' ? '/' : path)
  const picture = firstPicture(path)
  const head = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    path === '/404' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`,
    ...(picture ? [`<link rel="preload" as="image" type="image/svg+xml" fetchpriority="high" href="${asset(`/parts/${picture}-night.svg`)}">`] : []),
    `<meta property="og:title" content="${escape(title)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:image" content="${SITE_URL}${image}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:type" content="website">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  ].join('\n    ')
  return { html, head }
}
