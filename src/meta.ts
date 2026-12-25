import { findProduct } from './data/products'

const NAME = 'Mogoj'
const PAGES: Record<string, [title: string, description: string]> = {
  '/': ['Mogoj, computer parts that fit', 'A concept shop for computer parts that starts with a drawing of your own mainboard. Tell it what is in your PC, and it shows what goes in, what does not, and why.'],
  '/shop': ['All parts', 'RAM, SSDs, processors, boards, graphics cards, coolers, power supplies and cases, all drawn at true scale. Filter by what fits your PC.'],
  '/my-pc': ['What is in your PC?', 'Three or four taps, with pictures and help. Then every page shows your board and only what goes in.'],
  '/upgrade': ['What should I upgrade?', 'It starts slowly, hangs or is loud? One first step, one second step, and the honest answer when buying nothing is better.'],
  '/build': ['Build a PC', 'Choose processor, board, RAM, storage, graphics card, cooler, power supply and case. Every choice leaves only what fits the others.'],
  '/words': ['RAM, ROM, SSD in plain words', 'The words that computer shops use, each in a few plain sentences with a drawing. RAM is the desk, the SSD is the cupboard.'],
  '/wishlist': ['Wishlist', 'Parts you saved for later.'],
  '/bag': ['Your bag', 'The parts in your bag, checked against each other and against your PC.'],
  '/checkout': ['Checkout', 'The checkout of a demo store. Nothing is sold, sent or saved.'],
  '/about': ['About', 'Why Mogoj asks before it sells, how the parts are drawn to scale, and what is real in this concept shop.'],
  '/contact': ['Contact', 'Mogoj is a concept shop. This is how to reach the person who made it.'],
}

export function pageMeta(path: string) {
  const product = path.startsWith('/products/') && findProduct(path.slice(10))
  const [title, description] = product ? [product.name.replace(/^Mogoj /, ''), `${product.line} ${product.text}`] : (PAGES[path] ?? ['Page not found', 'This page does not exist.'])
  return { title: path === '/' ? title : `${title} | ${NAME}`, description, image: '/look/share.jpg' }
}
