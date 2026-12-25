import type { Sign } from '../../data/layouts'
import { BANGLA, CUTS } from './glyphs'
import { transform } from './path'

export interface Place {
  /** Quarter turns: 90 reads from top to bottom, -90 from bottom to top. */
  turn?: 0 | 90 | 180 | -90
  anchor?: 'start' | 'middle' | 'end'
  /** Extra space between letters, in parts of the size. */
  track?: number
}

const TURNS = { 0: [1, 0], 90: [0, 1], 180: [-1, 0], [-90]: [0, -1] } as const

const shift = (width: number, anchor: Place['anchor']) => (anchor === 'middle' ? -width / 2 : anchor === 'end' ? -width : 0)

export function textWidth(text: string, size: number, cut: keyof typeof CUTS = 'text', track = 0) {
  const font = CUTS[cut]
  const letters = [...text]
  const units = letters.reduce((sum, letter, i) => sum + (letter === ' ' ? font.space : (font.width[letter] ?? 0)) + (font.kern[letter + letters[i + 1]] ?? 0) + track * 1000, -track * 1000)
  return (units / 1000) * size
}

/** Real letters (Saira) as one filled path. x, y is the start of the baseline, size the font size. */
export function letters(text: string, x: number, y: number, size: number, cut: keyof typeof CUTS = 'text', { turn = 0, anchor = 'start', track = 0 }: Place = {}) {
  const font = CUTS[cut]
  const [cos, sin] = TURNS[turn]
  const scale = size / 1000
  let pen = shift(textWidth(text, size, cut, track), anchor)
  const signs = [...text]
  return signs
    .map((letter, i) => {
      const shape = letter === ' ' ? '' : (font.shape[letter] ?? '')
      const path = shape && transform(shape, [scale * cos, scale * sin, -scale * sin, scale * cos, x + pen * cos, y + pen * sin])
      pen += ((letter === ' ' ? font.space : (font.width[letter] ?? 0)) + (font.kern[letter + signs[i + 1]] ?? 0)) * scale + track * size
      return path
    })
    .join('')
}

/** A word of the board, from the list that the page uses too. */
export const sign = ({ text, x, y, size, turn, middle, track = 0 }: Sign) => letters(text, x, y, size, 'wide', { turn: turn ?? 0, anchor: middle ? 'middle' : 'start', track })

/**
 * The lettering of silkscreens and laser marks: one stroke, corners cut at 45 degrees like the traces.
 * Each sign sits on a field 4 wide and 6 high.
 */
const STROKES: Record<string, string> = {
  A: 'M0 6V1.4L1.4 0H2.6L4 1.4V6M0 3.6H4', B: 'M0 3H3L4 2V1L3 0H0V6H3L4 5V4L3 3', C: 'M4 1L3 0H1L0 1V5L1 6H3L4 5', D: 'M0 0H2.6L4 1.4V4.6L2.6 6H0V0',
  E: 'M4 0H0V6H4M0 3H3', F: 'M4 0H0V6M0 3H3', G: 'M4 1L3 0H1L0 1V5L1 6H3L4 5V3.2H2.2', H: 'M0 0V6M4 0V6M0 3H4', I: 'M2 0V6', J: 'M4 0V5L3 6H1L0 5',
  K: 'M0 0V6M4 0L0 4M1.4 2.8L4 6', L: 'M0 0V6H4', M: 'M0 6V0L2 2.4L4 0V6', N: 'M0 6V0L4 6V0', O: 'M1 0H3L4 1V5L3 6H1L0 5V1L1 0', P: 'M0 6V0H3L4 1V2.4L3 3.4H0',
  Q: 'M1 0H3L4 1V5L3 6H1L0 5V1L1 0M2.4 4.2L4.2 6.2', R: 'M0 6V0H3L4 1V2.4L3 3.4H0M2 3.4L4 6', S: 'M4 1L3 0H1L0 1V2L1 3H3L4 4V5L3 6H1L0 5', T: 'M0 0H4M2 0V6',
  U: 'M0 0V5L1 6H3L4 5V0', V: 'M0 0V3L2 6L4 3V0', W: 'M0 0V6L2 3.6L4 6V0', X: 'M0 0L4 6M4 0L0 6', Y: 'M0 0L2 2.8L4 0M2 2.8V6', Z: 'M0 0H4L0 6H4',
  0: 'M1 0H3L4 1V5L3 6H1L0 5V1L1 0M1.2 4.4L2.8 1.6', 1: 'M.8 1.2L2 0V6', 2: 'M0 1L1 0H3L4 1V2.4L0 6H4', 3: 'M0 1L1 0H3L4 1V2L3 3H1.6M3 3L4 4V5L3 6H1L0 5', 4: 'M3 6V0L0 4.2H4',
  5: 'M4 0H0V2.6H3L4 3.6V5L3 6H1L0 5', 6: 'M4 1L3 0H1L0 1V5L1 6H3L4 5V3.6L3 2.6H0', 7: 'M0 0H4L1.6 6', 8: 'M1 0H3L4 1V2L3 3H1L0 4V5L1 6H3L4 5V4L3 3M1 3L0 2V1L1 0', 9: 'M0 5L1 6H3L4 5V1L3 0H1L0 1V2.4L1 3.4H4',
  '-': 'M.6 3H3.4', ',': 'M2 5.4V6L1.4 7.2', _: 'M0 6.6H4', '/': 'M0 6L4 0', '+': 'M2 1.4V4.6M.4 3H3.6', '.': 'M1.6 6H2', ':': 'M1.8 1.8H2.2M1.8 4.6H2.2', '=': 'M.5 2H3.5M.5 4H3.5', '>': 'M.6 1L3.4 3L.6 5', '×': 'M.6 1.4L3.4 4.4M3.4 1.4L.6 4.4',
}

/** x, y is the top left corner of the first sign, height the height of a capital. */
export function strokes(text: string, x: number, y: number, height: number, { turn = 0, anchor = 'start', track = 0 }: Place = {}) {
  const [cos, sin] = TURNS[turn]
  const scale = height / 6
  const step = (6 + track * 6) * scale
  const start = shift([...text].length * step - 2 * scale, anchor)
  return [...text.toUpperCase()]
    .map((sign, i) => {
      const pen = start + i * step
      return STROKES[sign] ? transform(STROKES[sign], [scale * cos, scale * sin, -scale * sin, scale * cos, x + pen * cos, y + pen * sin]) : ''
    })
    .join('')
}

/** A Bangla word as one filled path. x, y is the start of the baseline. */
export function bangla(word: string, x: number, y: number, size: number, anchor: Place['anchor'] = 'start') {
  const { width, shape } = BANGLA[word]!
  const scale = size / 1000
  return transform(shape, [scale, 0, 0, scale, x + shift(width * scale, anchor), y])
}
