/** Makes the finished .svg text small, so phones read the drawings quickly. Nothing visible changes. */

const round = (value: number) => Math.round(value * 1000) / 1000
const short = (value: number) => String(round(value)).replace(/^(-?)0\./, '$1.')

/** Numbers need no space between them when a minus sign or a second dot already parts them. */
const join = (values: readonly number[]) =>
  values.map(short).reduce((text, next, i, all) => text + (i && !next.startsWith('-') && !(next.startsWith('.') && all[i - 1]!.includes('.')) ? ' ' : '') + next, '')

const LENGTH: Record<string, number> = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 }

/** Path data in relative steps with as few letters as possible. */
export function shrinkPath(d: string) {
  const words = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? []
  let [x, y, startX, startY] = [0, 0, 0, 0]
  let out = ''
  let last = ''
  let letter = ''
  const write = (name: string, values: number[]) => {
    const text = join(values)
    // After a small "m" further pairs count as relative lines, so the "l" may go too.
    const same = (name === last && name !== 'm') || (name === 'l' && last === 'm')
    out += same ? (text.startsWith('-') ? text : ' ' + text) : name + text
    last = name
  }
  for (let i = 0; i < words.length; ) {
    if (/[a-zA-Z]/.test(words[i]!)) letter = words[i++]!
    const kind = letter.toLowerCase()
    const relative = letter === kind
    if (kind === 'z') {
      out += 'z'
      last = 'z'
      ;[x, y] = [startX, startY]
      continue
    }
    const v = words.slice(i, (i += LENGTH[kind]!)).map(Number)
    const [ox, oy] = relative ? [0, 0] : [x, y]
    const step = kind === 'h' ? [v[0]! - ox] : kind === 'v' ? [v[0]! - oy] : kind === 'a' ? [...v.slice(0, 5), v[5]! - ox, v[6]! - oy] : v.map((value, at) => value - (at % 2 ? oy : ox))
    const values = step.map(round)
    const [dx, dy] = kind === 'h' ? [values[0]!, 0] : kind === 'v' ? [0, values[0]!] : [values.at(-2)!, values.at(-1)!]
    if (kind === 'm') {
      write('m', values)
      letter = relative ? 'l' : 'L'
    } else if (kind === 'l' && !dy) {
      if (dx) write('h', [dx])
    } else if (kind === 'l' && !dx) write('v', [dy])
    else write(kind, values)
    ;[x, y] = [round(x + dx), round(y + dy)]
    if (kind === 'm') [startX, startY] = [x, y]
  }
  return out
}

/** A long path that is drawn several times (dark edge, line, shine) is written once and used again. */
function shareRepeats(svg: string) {
  const counts = new Map<string, number>()
  for (const [, d] of svg.matchAll(/ d="([^"]{90,})"/g)) counts.set(d!, (counts.get(d!) ?? 0) + 1)
  const names = new Map([...counts].filter(([, times]) => times > 1).map(([d], i) => [d, `r${i}`]))
  if (!names.size) return svg
  const shared = [...names].map(([d, id]) => `<path id="${id}" d="${d}"/>`).join('')
  const body = svg.replace(/<path([^>]*?) d="([^"]+)"([^>]*?)\/>/g, (all, before: string, d: string, after: string) => {
    const id = names.get(d)
    return id ? `<use href="#${id}"${before}${after}/>` : all
  })
  return body.replace(/(<svg[^>]*>)/, `$1<defs>${shared}</defs>`)
}

export function shrink(svg: string) {
  const used = svg.replace(/<(linearGradient|radialGradient|pattern) id="([\w-]+)".*?<\/\1>/g, (all, _tag, id: string) => (svg.includes(`url(#${id})`) ? all : ''))
  const plain = used
    .replace(/<(path|circle|stop|rect|use)\b([^>]*)><\/\1>/g, '<$1$2/>')
    .replace(/<g>(<\/g>)/g, '')
    .replace(/ d="([^"]*)"/g, (_, d: string) => ` d="${shrinkPath(d)}"`)
    .replaceAll('"0.', '".')
  return shareRepeats(plain)
}
