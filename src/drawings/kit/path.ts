/** Geometry for the drawings. All lengths are millimetres. */
export type Point = readonly [x: number, y: number]

/** A hundredth of a millimetre is fine enough, and keeps the files small. */
export const mm = (value: number) => Math.round(value * 100) / 100

export const polyline = (points: readonly Point[]) => 'M' + points.map(([x, y]) => `${mm(x)} ${mm(y)}`).join('L')
export const polygon = (points: readonly Point[]) => polyline(points) + 'Z'
export const polylines = (lines: readonly (readonly Point[])[]) => lines.map(polyline).join('')

/** Many equal strokes in one path: pins, contacts, fins. */
export const strokesDown = (xs: readonly number[], y: number, length: number) => xs.map((x) => `M${mm(x)} ${mm(y)}v${mm(length)}`).join('')
export const strokesAcross = (ys: readonly number[], x: number, length: number) => ys.map((y) => `M${mm(x)} ${mm(y)}h${mm(length)}`).join('')

/** Dots drawn with round line ends: the shortest way to write hundreds of vias. */
export const dots = (points: readonly Point[]) => points.map(([x, y]) => `M${mm(x)} ${mm(y)}h.01`).join('')

export const range = (count: number, step = 1, from = 0) => Array.from({ length: Math.max(0, count) }, (_, i) => from + i * step)

export const grid = (columns: number, rows: number, stepX: number, stepY = stepX, x = 0, y = 0): Point[] =>
  range(rows).flatMap((row) => range(columns).map((column): Point => [x + column * stepX, y + row * stepY]))

/** A rectangle with one radius, or four: top left, top right, bottom right, bottom left. */
export function box(x: number, y: number, width: number, height: number, radius: number | readonly [number, number, number, number] = 0) {
  const [a, b, c, d] = typeof radius === 'number' ? [radius, radius, radius, radius] : radius
  const corner = (r: number, dx: number, dy: number) => (r ? `a${mm(r)} ${mm(r)} 0 0 1 ${mm(dx)} ${mm(dy)}` : '')
  return (
    `M${mm(x + a)} ${mm(y)}h${mm(width - a - b)}${corner(b, b, b)}v${mm(height - b - c)}${corner(c, -c, c)}` +
    `h${mm(-(width - c - d))}${corner(d, -d, -d)}v${mm(-(height - d - a))}${corner(a, a, -a)}Z`
  )
}

/** A rectangle with cut corners, the shape of most plastic and aluminium parts. */
export const cutBox = (x: number, y: number, w: number, h: number, c: number) =>
  `M${mm(x + c)} ${mm(y)}h${mm(w - 2 * c)}l${mm(c)} ${mm(c)}v${mm(h - 2 * c)}l${mm(-c)} ${mm(c)}h${mm(-(w - 2 * c))}l${mm(-c)} ${mm(-c)}v${mm(-(h - 2 * c))}Z`

export type Corner = readonly [x: number, y: number, radius?: number]

/** A closed outline, or an open line, with a soft bend at every point that has a radius. */
export function soft(points: readonly Corner[], open = false) {
  const last = points.length - 1
  const toward = ([x, y, r = 0]: Corner, [ox, oy]: Corner) => {
    const length = Math.hypot(ox - x, oy - y)
    const share = Math.min(r, length / 2) / length
    return `${mm(x + (ox - x) * share)} ${mm(y + (oy - y) * share)}`
  }
  const steps = points.map((point, i) => {
    const [x, y, r] = point
    const letter = i ? 'L' : 'M'
    if (!r || (open && (i === 0 || i === last))) return `${letter}${mm(x)} ${mm(y)}`
    return `${letter}${toward(point, points[i ? i - 1 : last]!)}Q${mm(x)} ${mm(y)} ${toward(point, points[i === last ? 0 : i + 1]!)}`
  })
  return steps.join('') + (open ? '' : 'Z')
}

export const circle = (x: number, y: number, r: number) => `M${mm(x - r)} ${mm(y)}a${mm(r)} ${mm(r)} 0 1 1 ${mm(2 * r)} 0a${mm(r)} ${mm(r)} 0 1 1 ${mm(-2 * r)} 0Z`

/** The same line, moved sideways by `distance`. Corners stay sharp, so a bundle keeps its spacing around every bend. */
export function beside(points: readonly Point[], distance: number): Point[] {
  const sides = points.slice(1).map((to, i) => {
    const from = points[i]!
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1
    const dx = (to[0] - from[0]) / length
    const dy = (to[1] - from[1]) / length
    return { x: from[0] - dy * distance, y: from[1] + dx * distance, dx, dy, length }
  })
  return points.map((_, i): Point => {
    const before = sides[i - 1]
    const after = sides[i]
    if (!before) return [after!.x, after!.y]
    if (!after) return [before.x + before.dx * before.length, before.y + before.dy * before.length]
    const turn = before.dx * after.dy - before.dy * after.dx
    if (Math.abs(turn) < 1e-6) return [after.x, after.y]
    const along = ((after.x - before.x) * after.dy - (after.y - before.y) * after.dx) / turn
    return [before.x + before.dx * along, before.y + before.dy * along]
  })
}

export const bundle = (spine: readonly Point[], count: number, pitch: number) => range(count).map((i) => beside(spine, (i - (count - 1) / 2) * pitch))

/**
 * A length-matching meander, the folds that memory traces really have: from `a` to `b`
 * with `turns` bumps to one side. All corners are cut at 45 degrees.
 */
export function meander(a: Point, b: Point, turns: number, height: number, share = 0.8): Point[] {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1])
  const [ux, uy] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length]
  const [vx, vy] = [-uy * Math.sign(height), ux * Math.sign(height)]
  const h = Math.abs(height)
  const step = (length * share) / turns
  const cut = Math.min(step * 0.14, h / 2)
  const at = (u: number, v: number): Point => [a[0] + ux * u + vx * v, a[1] + uy * u + vy * v]
  const points: Point[] = [a]
  range(turns, step, (length * (1 - share)) / 2).forEach((u) => {
    points.push(at(u, 0), at(u + cut, cut), at(u + cut, h - cut), at(u + 2 * cut, h), at(u + step / 2, h), at(u + step / 2 + cut, h - cut), at(u + step / 2 + cut, cut), at(u + step / 2 + 2 * cut, 0))
  })
  return [...points, b]
}

/**
 * Points in even rows as one line for each row. Drawn with `strokeDasharray={[dash, pitch - dash]}` every point
 * becomes a dash again, so a thousand pins need only a few letters. `lean` moves the rows against a skewed group.
 */
export function rows(points: readonly Point[], pitch: number, dash = 0.01, lean = 0) {
  const runs: { x: number; y: number; count: number }[] = []
  for (const [x, y] of points) {
    const run = runs.at(-1)
    if (run && run.y === y && Math.abs(run.x + run.count * pitch - x) < 0.01) run.count++
    else runs.push({ x, y, count: 1 })
  }
  return runs.map(({ x, y, count }) => `M${mm(x + lean * y)} ${mm(y)}h${mm((count - 1) * pitch + dash)}`).join('')
}

/** Repeatable "random" numbers, so that every build draws exactly the same picture. */
export function dice(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface Area { x: number; y: number; w: number; h: number }
export const inside = ([x, y]: Point, area: Area, margin = 0) => x > area.x - margin && x < area.x + area.w + margin && y > area.y - margin && y < area.y + area.h + margin

/** Points spread over an area with at least `gap` between them, leaving out other areas. */
export function scatter(area: Area, gap: number, tries: number, seed: number, free: readonly Area[] = [], margin = 0.6): Point[] {
  const roll = dice(seed)
  const found: Point[] = []
  range(tries).forEach(() => {
    const point: Point = [area.x + roll() * area.w, area.y + roll() * area.h]
    if (free.some((other) => inside(point, other, margin))) return
    if (found.every(([x, y]) => Math.hypot(x - point[0], y - point[1]) >= gap)) found.push(point)
  })
  return found
}

type Matrix = readonly [a: number, b: number, c: number, d: number, e: number, f: number]

/** Writes a path again with every point moved, scaled and turned. Understands M L H V Q C Z with absolute numbers. */
export function transform(path: string, [a, b, c, d, e, f]: Matrix) {
  const size = { M: 2, L: 2, Q: 4, C: 6 } as Record<string, number>
  let x = 0
  let y = 0
  let out = ''
  for (const [, command, rest] of path.matchAll(/([A-Z])([^A-Z]*)/g)) {
    const numbers = (rest!.match(/-?\d*\.?\d+/g) ?? []).map(Number)
    if (command === 'Z') {
      out += 'Z'
      continue
    }
    const flat = command === 'H' ? numbers.flatMap((v) => [v, y]) : command === 'V' ? numbers.flatMap((v) => [x, v]) : numbers
    const name = command === 'H' || command === 'V' ? 'L' : command!
    for (let i = 0; i < flat.length; i += size[name]!) {
      const part = flat.slice(i, i + size[name]!)
      x = part.at(-2)!
      y = part.at(-1)!
      const moved: number[] = []
      for (let j = 0; j < part.length; j += 2) moved.push(mm(a * part[j]! + c * part[j + 1]! + e), mm(b * part[j]! + d * part[j + 1]! + f))
      out += (name === 'M' && i > 0 ? 'L' : name) + moved.join(' ')
    }
  }
  return out
}
