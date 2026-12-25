import type { Point } from './layouts'

/** The right half of the brain. One trace makes the whole sign: it comes in at the bottom, folds like a memory line and leaves again. */
const HALF: readonly Point[] = [
  [1, 4], [1, 1], [2, 0], [4.5, 0], [5.5, -1], [4.5, -2], [2, -2], [1, -3], [1, -7], [3, -9], [6.5, -9], [8.5, -7], [7.5, -6], [5, -6], [4, -5], [5, -4],
  [8, -4], [9, -3], [9, 1], [8, 2], [5, 2], [4, 3], [5, 4], [8, 4], [9, 5], [7, 7], [4, 7], [3, 8], [3, 11.4],
]

/** The sign is 18 wide and about 21 high, its middle is 0, 0. */
export const LOGO_POINTS: readonly Point[] = [...HALF.toReversed().map(([x, y]): Point => [-x, y]), [0, 5], ...HALF]
export const LOGO_PATH = 'M' + LOGO_POINTS.map((point) => point.join(' ')).join('L')
