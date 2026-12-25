import { WORDS } from '../data/words'

const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9ঀ-৿ ]/g, '')

/** The word itself comes first, then words that start like the search, then those that only mention it. */
export function findWords(q: string) {
  const wanted = plain(q).trim()
  if (!wanted) return WORDS
  // "CL16" is a CL with a number, "DDR4-3200" a DDR4 with a speed.
  const short = wanted.replace(/^(cl|ddr[45]|tdp)\s?\d+.*$/, '$1')
  const rank = ({ word, long, text }: (typeof WORDS)[number]) => {
    const names = [plain(word), plain(long)]
    if (names[0] === wanted || names[0] === short) return 0
    if (names.some((name) => name.startsWith(wanted) || name.startsWith(short))) return 1
    if (names.some((name) => name.includes(wanted) || name.includes(short))) return 2
    return plain(text).includes(wanted) ? 3 : 4
  }
  return WORDS.map((word) => ({ word, at: rank(word) })).filter(({ at }) => at < 4).sort((a, b) => a.at - b.at).map(({ word }) => word)
}
