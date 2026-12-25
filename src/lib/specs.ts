import { totalGb, type M2Slot, type Product } from '../data/products'
import { FORM_NAMES } from './fit'

export type Spec = readonly [label: string, value: string]
const gb = (size: number) => (size >= 1000 ? `${size / 1000} TB` : `${size} GB`)
export const number = new Intl.NumberFormat('en-IN')
export const m2Text = ({ bus, gen }: M2Slot) => (bus === 'both' ? `NVMe ${gen}.0 or SATA` : bus === 'NVMe' ? `NVMe ${gen}.0` : 'SATA')

/** The true numbers of a part. The first three are the ones people compare, so cards show them. */
export function specs(product: Product): Spec[] {
  switch (product.kind) {
    case 'ram':
      return [
        ['Size', product.sticks === 2 ? `${gb(totalGb(product))}, 2 sticks` : gb(product.size)],
        ['Type', `${product.memory} ${product.form}`],
        ['Speed', `${number.format(product.speed)} MT/s, CL${product.cl}`],
        ['Voltage', `${product.volts} V`],
        ['Contacts', product.form === 'DIMM' ? '288' : product.memory === 'DDR4' ? '260' : '262'],
        ['Length', product.form === 'DIMM' ? '133.35 mm' : '69.6 mm'],
      ]
    case 'drive':
      return [
        ['Size', gb(product.size)],
        ['Reads', `${number.format(product.read)} MB/s`],
        ['Plug', product.shape === 'M.2' ? `M.2 slot, ${product.bus}${product.gen ? ` ${product.gen}.0` : ''}` : 'SATA'],
        ['Writes', `${number.format(product.write)} MB/s`],
        ['Measures', product.shape === 'M.2' ? '80 × 22 mm (2280)' : product.shape === '2.5 inch' ? '100 × 69.85 × 7 mm' : '147 × 101.6 × 26.1 mm'],
        ['Moving parts', product.shape === '3.5 inch' ? 'Yes, 7,200 turns a minute' : 'None'],
      ]
    case 'cpu':
      return [
        ['Socket', product.socket],
        ['Cores', `${product.cores}, ${product.threads} threads`],
        ['Own graphics', product.graphics ? 'Yes' : 'No'],
        ['Speed', `${product.ghz} to ${product.boost} GHz`],
        ['RAM', product.memory.join(' or ')],
        ['Heat (TDP)', `${product.tdp} W`],
        ['Draws up to', `${product.peak} W`],
        ['In the box', 'Processor only, no cooler'],
      ]
    case 'board':
      return [
        ['Socket', product.socket],
        ['RAM', `${product.memory}, ${product.dimms} slots`],
        ['Size', `${FORM_NAMES[product.form]}, ${product.form === 'atx' ? '305 × 244' : product.form === 'matx' ? '244 × 244' : '170 × 170'} mm`],
        ['M.2 slots', product.m2.map(m2Text).join(' and ')],
        ['SATA plugs', String(product.sata)],
        ['Small slots (x1)', String(product.x1)],
        ['Wi-Fi', product.wifi ? 'On the board' : 'Not on the board'],
      ]
    case 'gpu':
      return [
        ['Memory', gb(product.memory)],
        ['Length', `${product.length} mm`],
        ['Extra plugs', product.plugs ? `${product.plugs} × 8-pin` : 'None'],
        ['Thickness', `${product.thick} mm, ${product.thick > 41 ? 'three' : 'two'} slots`],
        ['Draws up to', `${product.watts} W`],
        ['Pictures out', '3 × DisplayPort, 1 × HDMI'],
      ]
    case 'cooler':
      return [
        ['Height', product.type === 'water' ? '52 mm on the processor' : `${product.height} mm`],
        ['For up to', `${product.watts} W`],
        ['Sockets', product.sockets.length > 3 ? 'All in this shop' : product.sockets.join(', ')],
        ...(product.feet ? [['Held by', `4 ${product.feet.by}, ${product.feet.apart} apart`] as const] : []),
        ...(product.type === 'water' ? [['Radiator', '277 × 120 × 27 mm'] as const] : []),
        ['Fan', product.type === 'flat' ? '92 mm' : product.type === 'water' ? '2 × 120 mm' : '120 mm'],
        ['Paste', product.pasted ? 'Already on it' : 'Not in the box'],
      ]
    case 'fan':
      return [['Size', `${product.size} × ${product.size} × 25 mm`], ['Turns', `up to ${number.format(product.rpm)} a minute`], ['Plug', '4 pins, speed set by the board'], ['Holes', product.size === 120 ? '105 mm apart' : '124.5 mm apart']]
    case 'paste':
      return [['Weight', `${product.grams} g`], ['Good for', '6 to 10 times'], ['Conducts electricity', 'No']]
    case 'psu':
      return [['Power', `${product.watts} W`], ['Depth', `${product.length} mm`], ['Graphics plugs', `${product.plugs} × 8-pin`], ['Size', `ATX, 150 × 86 × ${product.length} mm`], ['Eats', '200 to 240 V, 50 Hz']]
    case 'case':
      return [
        ['Boards up to', FORM_NAMES[product.form]],
        ['Graphics card', `up to ${product.card} mm`],
        ['Cooler', `up to ${product.cooler} mm`],
        ['Power supply', `up to ${product.psu} mm`],
        ['Measures', `${product.size.join(' × ')} mm`],
        ['240 mm radiator', product.radiator ? 'Yes, at the front' : 'No'],
      ]
    case 'talk':
      return [['Speed', product.speed], ['Plugs into', product.plug === 'USB' ? 'USB' : 'PCIe slot, x1 or longer']]
    case 'tool':
      return [['Size', product.size]]
  }
}

/** Words to filter by. Within one group they mean "or", between groups "and". */
export const TAG_GROUPS: Partial<Record<Product['kind'], readonly (readonly string[])[]>> = {
  ram: [['DDR4', 'DDR5'], ['Desktop', 'Laptop'], ['Single', 'Pair']],
  drive: [['M.2 NVMe', 'M.2 SATA', '2.5 inch', '3.5 inch']],
  cpu: [['AM4', 'AM5', 'LGA1700'], ['With graphics']],
  board: [['AM4', 'AM5', 'LGA1700'], ['DDR4', 'DDR5'], ['ATX', 'micro-ATX', 'mini-ITX']],
  cooler: [['Cooler', 'Fan', 'Paste']],
  case: [['Case', 'Tool']],
}
export function tags(product: Product): string[] {
  switch (product.kind) {
    case 'ram': return [product.memory, product.form === 'DIMM' ? 'Desktop' : 'Laptop', product.sticks === 2 ? 'Pair' : 'Single']
    case 'drive': return [product.shape === 'M.2' ? `M.2 ${product.bus}` : product.shape]
    case 'cpu': return [product.socket, ...(product.graphics ? ['With graphics'] : [])]
    case 'board': return [product.socket, product.memory, FORM_NAMES[product.form]]
    case 'cooler': return ['Cooler']
    case 'fan': return ['Fan']
    case 'paste': return ['Paste']
    case 'case': return ['Case']
    case 'tool': return ['Tool']
    default: return []
  }
}
