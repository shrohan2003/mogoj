import { page } from '../lib/page'

/** Everything that is not needed on the way from the home page to a product. */
export const PAGES = {
  'my-pc': page(() => import('./MyPc').then(({ MyPc }) => MyPc)),
  upgrade: page(() => import('./Upgrade').then(({ Upgrade }) => Upgrade)),
  build: page(() => import('./Build').then(({ Build }) => Build)),
  words: page(() => import('./Words').then(({ Words }) => Words)),
  wishlist: page(() => import('./Wishlist').then(({ Wishlist }) => Wishlist)),
  bag: page(() => import('./Bag').then(({ Bag }) => Bag)),
  checkout: page(() => import('./Checkout').then(({ Checkout }) => Checkout)),
  about: page(() => import('./About').then(({ About }) => About)),
}
export const isPage = (path: string): path is keyof typeof PAGES => Object.hasOwn(PAGES, path)
