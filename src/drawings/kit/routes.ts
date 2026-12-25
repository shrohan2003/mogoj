import { beside, polylines, range, type Point } from './path'

/** Board traces only run straight or at 45 degrees. These three connect two points that way. */
export function acrossRoute([x0, y0]: Point, [x1, y1]: Point, share = 0.5): Point[] {
  const slope = Math.min(Math.abs(y1 - y0), Math.abs(x1 - x0))
  const way = Math.sign(x1 - x0)
  const flat = (Math.abs(x1 - x0) - slope) * share
  return [[x0, y0], [x0 + way * flat, y0], [x0 + way * (flat + slope), y0 + Math.sign(y1 - y0) * slope], [x1, y1]]
}
export function downRoute([x0, y0]: Point, [x1, y1]: Point, share = 0.5): Point[] {
  return acrossRoute([y0, x0], [y1, x1], share).map(([y, x]): Point => [x, y])
}
/** First down (or up), then across, with a long slope between. */
export function kneeRoute([x0, y0]: Point, [x1, y1]: Point, slope: number): Point[] {
  const [sx, sy] = [Math.sign(x1 - x0), Math.sign(y1 - y0)]
  const s = Math.min(slope, Math.abs(x1 - x0), Math.abs(y1 - y0))
  return [[x0, y0], [x0, y1 - sy * s], [x0 + sx * s, y1], [x1, y1]]
}

/** Two lines side by side, as fast signals travel. */
export const pairs = (lines: readonly (readonly Point[])[], gap = 0.62) => lines.flatMap((line) => [beside(line, -gap / 2), beside(line, gap / 2)])

/** The gold line of a department: three wires. */
export const nerve = (points: readonly Point[], pitch = 1.5) => polylines(range(3).map((i) => beside(points, (i - 1) * pitch)))

export const fan = (count: number, from: (i: number) => Point, to: (i: number) => Point, route: (a: Point, b: Point, i: number) => Point[]) => range(count).map((i) => route(from(i), to(i), i))
