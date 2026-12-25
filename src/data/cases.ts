import type { Area, Form, Point } from './layouts'

/** The inside of a case in millimetres, seen from the open side: rear wall on the left, front on the right. */
export interface CaseLayout {
  w: number
  h: number
  /** Rear top corner of the mainboard. */
  board: Point
  /** The biggest board that goes in. */
  form: Form
  power: Point
  disk: Point
  ssd: Point
  /** Fans, seen from the side: 25 x 120. The first one is at the rear. */
  fans: readonly Point[]
  /** From the bracket to the front fans. */
  cardLimit: number
  /** From the board to the side panel. */
  coolerLimit: number
  /** Place for a radiator with two fans behind the front. */
  radiator?: Area
}

export const CASES: Record<'l' | 'm' | 's', CaseLayout> = {
  l: { w: 430, h: 450, board: [13, 32], form: 'atx', power: [7, 355], disk: [262, 384], ssd: [296, 236], fans: [[4, 48], [396, 10], [396, 132], [396, 254]], cardLimit: 360, coolerLimit: 170, radiator: { x: 366, y: 14, w: 27, h: 277 } },
  m: { w: 370, h: 384, board: [13, 28], form: 'matx', power: [7, 290], disk: [204, 318], ssd: [262, 176], fans: [[4, 42], [337, 12], [337, 134]], cardLimit: 310, coolerLimit: 160 },
  s: { w: 318, h: 300, board: [13, 22], form: 'itx', power: [7, 207], disk: [158, 236], ssd: [196, 34], fans: [[4, 30], [287, 40]], cardLimit: 255, coolerLimit: 72 },
}
