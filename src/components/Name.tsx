import type { Product } from '../data/products'

/** What belongs together in a name and must not be torn apart at the end of a line: "2 × 16 GB", "DDR4-3200", "NVMe 4.0". */
const PIECES = /((?:\d+ × )?\d+ (?:GB|TB|mm|g)\b|NVMe \d\.\d|M\.2 \w+|\S+-\S+)/

/** The name of a product in lists. The shop's own name on every line helps nobody, so it stays out unless asked for. */
export const Name = ({ of: { name }, full = false }: { of: Product; full?: boolean }) =>
  (full ? name : name.replace(/^Mogoj /, '')).split(PIECES).map((piece, i) => (i % 2 ? <span key={i} className="whole">{piece}</span> : piece))
