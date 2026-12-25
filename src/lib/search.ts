import { departmentOf } from '../data/departments'
import { PRODUCTS, type Kind, type Product } from '../data/products'
import { specs, tags } from './specs'

/** What people really type, in English and Bangla. */
const ALSO: Record<Kind, string> = {
  ram: 'ram memory dimm stick মেমোরি র্যাম',
  drive: 'rom storage drive স্টোরেজ রম',
  cpu: 'processor cpu প্রসেসর',
  board: 'mainboard motherboard মাদারবোর্ড',
  gpu: 'graphics card gpu vga games gaming গ্রাফিক্স কার্ড জিপিইউ',
  cooler: 'cooler heatsink heat sink cooling কুলার',
  fan: 'fan cooling ফ্যান',
  paste: 'thermal paste grease cooling পেস্ট',
  psu: 'power supply psu পাওয়ার সাপ্লাই',
  case: 'case casing tower cabinet কেসিং কেস',
  talk: '',
  tool: 'tool tools টুল',
}
const ALSO_CALLED: Partial<Record<string, string>> = {
  'wifi-card': 'wireless internet ওয়াইফাই ইন্টারনেট',
  'network-card': 'lan ethernet cable internet ইন্টারনেট',
  'usb-hub': 'laptop ল্যাপটপ',
  'screwdriver-set': 'স্ক্রুড্রাইভার ড্রাইভার',
  'm2-screws': 'স্ক্রু',
  'cable-ties': 'zip',
  'anti-static-strap': 'esd wrist',
}
/** Words for some parts of a kind only: a search for an SSD must not bring hard disks, and one for Wi-Fi not the cable card. */
function ownWords(product: Product) {
  switch (product.kind) {
    case 'ram': return `${product.sticks === 2 ? 'kit dual channel' : ''} ${product.form === 'SO-DIMM' ? 'sodimm ল্যাপটপ' : 'ডেস্কটপ'}`
    case 'drive': return product.shape === '3.5 inch' ? 'hdd hard disk harddisk sata হার্ডডিস্ক হার্ড ডিস্ক' : 'ssd laptop এসএসডি ল্যাপটপ'
    case 'cpu': return `${product.cores} cores`
    case 'cooler': return product.sockets.join(' ')
    case 'fan': return `${product.size} mm`
    default: return ALSO_CALLED[product.slug] ?? ''
  }
}

/** One spelling for things that are written in many ways: "WiFi", "M.2", "2 TB", "2tb" and "২ টিবি", "7,200", "mini itx". */
const plain = (text: string) => text.toLowerCase().normalize('NFC')
  // An invisible sign that some keyboards put into র‍্যাম, and others do not.
  .replace(/\u200d/g, '')
  .replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - '০'.charCodeAt(0)))
  .replace(/জিবি/g, 'gb')
  .replace(/টিবি/g, 'tb')
  .replace(/\bm\.2\b/g, 'm2')
  .replace(/(\d),(?=\d)/g, '$1')
  .replace(/(\d)\.(?=\d)/g, '$1_')
  .replace(/[-.,]/g, ' ')
  .replace(/×/g, 'x')
  .replace(/(\d)\s+(gb|tb|mm|w)\b/g, '$1$2')
  .replace(/\bwi fi\b/g, 'wifi')
  .replace(/\s+/g, ' ').trim()

/**
 * Three texts for every part, each with more in it: what it is called, then also its numbers, then also what we write about it.
 * The first text that brings a result counts. So "case" finds the cases, and not every part that goes into one.
 */
const index = PRODUCTS.map((product) => {
  const { word, bangla } = departmentOf(product.kind)
  // Whoever types "graphics" wants a card, not a processor "with graphics".
  const called = [product.name, word, bangla, ALSO[product.kind], ownWords(product), ...tags(product).filter((tag) => tag !== 'With graphics')]
  const measured = [...called, ...tags(product), ...specs(product).map(([, value]) => value)]
  const texts = [called, measured, [...measured, product.line]].map((parts) => {
    const text = ` ${plain(parts.join(' '))}`
    // "2 x 8 GB" is also found as "2x8".
    return `${text} ${text.replace(/(\d) x (?=\d)/g, '$1x')}`
  })
  return { product, texts }
})

export function search(q: string): readonly Product[] {
  // In many shops here a cooler is a "CPU fan".
  const words = plain(q).replace(/\b(cpu|processor) (fan|cooler)\b/, 'cooler').split(' ')
  for (const level of [0, 1, 2]) {
    const found = index.filter(({ texts }) => words.every((word) => texts[level]!.includes(` ${word}`)))
    if (found.length) return found.map(({ product }) => product)
  }
  return []
}

/** Somebody looks for "ROM" and means storage. We answer the question and explain the word. */
export const asksForRom = (q: string) => plain(q).split(' ').some((word) => word === 'rom' || word === 'রম')
