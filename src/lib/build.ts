import type { Form } from '../data/layouts'
import { findByCode, findProduct, ofKind, type Board, type Case, type Cooler, type Cpu, type Drive, type Gpu, type Product, type Psu, type Ram } from '../data/products'
import { FORM_NAMES } from './fit'
import { plural } from './machine'
import { advisedSize, draw, withReserve } from './power'

export const STEPS = ['cpu', 'board', 'ram', 'drive', 'gpu', 'cooler', 'psu', 'case'] as const
export type Step = (typeof STEPS)[number]
/** One slug for each step. RAM can be taken twice when the board has four slots. */
export type Build = Partial<Record<Step, string>> & { sets?: 1 | 2 }
export const isStep = (kind: string): kind is Step => (STEPS as readonly string[]).includes(kind)

interface Parts { cpu?: Cpu; board?: Board; ram?: Ram; drive?: Drive; gpu?: Gpu; cooler?: Cooler; psu?: Psu; case?: Case }
export function partsOf(build: Build): Parts {
  const parts: Record<string, Product> = {}
  for (const step of STEPS) {
    const product = build[step] ? findProduct(build[step]) : undefined
    if (product?.kind === step) parts[step] = product
  }
  return parts as Parts
}
export const sticksOf = (build: Build) => (partsOf(build).ram?.sticks ?? 0) * (build.sets ?? 1)

export interface Check { ok: boolean; why: string }
const yes = (why = ''): Check => ({ ok: true, why })
const no = (why: string): Check => ({ ok: false, why })
const HEIGHT: Record<Form, number> = { atx: 305, matx: 244, itx: 170 }

/** Does this part go together with everything else that was chosen? The first reason against it is enough. */
export function check(part: Product, build: Build): Check {
  const { [part.kind as Step]: _own, ...rest } = partsOf(build)
  const all: Parts = { ...rest, [part.kind]: part }
  const { cpu, board, ram, drive, gpu, cooler, psu, case: box } = all
  const is = (...kinds: Step[]) => kinds.includes(part.kind as Step)
  const sticks = part.kind === 'ram' ? part.sticks : sticksOf(build)

  if (ram && is('ram') && ram.form === 'SO-DIMM') return no('A laptop stick. A desktop board takes the long ones.')
  if (cpu && board && is('cpu', 'board') && cpu.socket !== board.socket) return no(part.kind === 'cpu' ? `Needs socket ${cpu.socket}. Your board has ${board.socket}.` : `Has socket ${board.socket}. Your processor needs ${cpu.socket}.`)
  if (board && ram && is('board', 'ram') && board.memory !== ram.memory) return no(part.kind === 'ram' ? `This is ${ram.memory}. Your board takes ${board.memory}.` : `Takes ${board.memory}. You chose ${ram.memory}.`)
  if (cpu && ram && !board && is('cpu', 'ram') && !cpu.memory.includes(ram.memory)) return no(part.kind === 'ram' ? `This is ${ram.memory}. Boards for ${cpu.socket} take ${cpu.memory.join(' or ')}.` : `Works with ${cpu.memory.join(' or ')}. You chose ${ram.memory}.`)
  if (board && ram && is('board', 'ram') && sticks > board.dimms) return no(`${plural(sticks, 'stick')}, but the board has ${plural(board.dimms, 'slot')}.`)
  if (board && drive && is('board', 'drive') && drive.shape === 'M.2' && !board.m2.some(({ bus }) => bus === 'both' || bus === drive.bus)) return no(part.kind === 'drive' ? `The M.2 slots of your board speak NVMe only. This stick speaks ${drive.bus}.` : `Its M.2 slots speak NVMe only. Your stick speaks ${drive.bus}.`)
  if (board && box && is('board', 'case') && HEIGHT[board.form] > HEIGHT[box.form]) return no(part.kind === 'case' ? `Too small for your ${FORM_NAMES[board.form]} board.` : `${FORM_NAMES[board.form]} is too big for your case.`)

  const socket = board?.socket ?? cpu?.socket
  if (cooler && socket && is('cooler', 'cpu', 'board') && !cooler.sockets.includes(socket)) return no(part.kind === 'cooler' ? `Its ${cooler.feet?.by} do not match the holes of socket ${socket}.` : `Your cooler does not fit socket ${socket}.`)
  if (cooler && cpu && is('cooler', 'cpu') && cpu.tdp > cooler.watts) return no(part.kind === 'cooler' ? `Good for ${cooler.watts} watts. Your processor makes ${cpu.tdp}.` : `Makes ${cpu.tdp} watts of heat. Your cooler takes ${cooler.watts}.`)
  if (cooler && box && is('cooler', 'case')) {
    if (cooler.type === 'water' && !box.radiator) return no(part.kind === 'case' ? 'No place for the radiator of your water cooler.' : 'Your case has no place for its radiator.')
    if (cooler.type !== 'water' && cooler.height > box.cooler) return no(part.kind === 'cooler' ? `${cooler.height} mm high. Your case has room for ${box.cooler} mm.` : `Room for ${box.cooler} mm. Your cooler is ${cooler.height} mm high.`)
  }
  if (gpu && box && is('gpu', 'case') && gpu.length > box.card) return no(part.kind === 'gpu' ? `${gpu.length} mm long. Your case has room for ${box.card} mm.` : `Room for ${box.card} mm. Your graphics card is ${gpu.length} mm long.`)
  if (psu && box && is('psu', 'case') && psu.length > box.psu) return no(part.kind === 'psu' ? `${psu.length} mm deep. Your case has room for ${box.psu} mm.` : `Room for ${box.psu} mm. Your power supply is ${psu.length} mm deep.`)
  if (psu && gpu && is('psu', 'gpu') && gpu.plugs > psu.plugs) return no(part.kind === 'psu' ? `Has ${plural(psu.plugs, '8-pin plug')}. Your graphics card needs ${gpu.plugs}.` : `Needs ${plural(gpu.plugs, '8-pin plug')}. Your power supply has ${psu.plugs}.`)
  if (psu && (cpu || gpu) && is('psu', 'cpu', 'gpu')) {
    const need = withReserve(draw(cpu?.peak ?? 0, gpu?.watts ?? 0))
    if (psu.watts < need) return no(part.kind === 'psu' ? `Your parts want ${need} watts with a reserve.` : `With it you need ${need} watts. Your power supply gives ${psu.watts}.`)
  }
  return yes(note(part, all))
}

/** A useful word about a part that fits. */
function note(part: Product, { cpu, board, gpu, cooler, psu, case: box }: Parts) {
  if (part.kind === 'drive' && part.gen && board) {
    const best = Math.max(...board.m2.filter(({ bus }) => bus !== 'SATA').map(({ gen }) => gen))
    return part.gen > best ? `Runs at half speed: the M.2 slot of your board is ${best}.0.` : ''
  }
  if (part.kind === 'gpu' && box) return `${box.card - part.length} mm to spare in your case.`
  if (part.kind === 'cooler' && box && cooler?.type !== 'water') return `${box.cooler - part.height} mm to spare in your case.`
  if (part.kind === 'psu' && (cpu || gpu) && psu) return psu.watts === advisedSize(draw(cpu?.peak ?? 0, gpu?.watts ?? 0)) ? 'The right size for your parts.' : 'More than you need.'
  if (part.kind === 'cpu') return part.graphics ? 'Shows a picture by itself.' : 'Needs a graphics card.'
  return ''
}

export interface Power { cpu: number; card: number; rest: number; sum: number; need: number; size: number | null }
export function power(build: Build): Power {
  const { cpu, gpu } = partsOf(build)
  const [head, card] = [cpu?.peak ?? 0, gpu?.watts ?? 0]
  const sum = draw(head, card)
  return { cpu: head, card, rest: sum - head - card, sum, need: withReserve(sum), size: advisedSize(sum) }
}

/** What still has to be chosen before the PC can start. */
export function missing(build: Build): Step[] {
  const { cpu } = partsOf(build)
  return STEPS.filter((step) => !build[step] && (step !== 'gpu' || (cpu ? !cpu.graphics : false)))
}

/** Parts that do not go together. Only a link that somebody changed by hand can bring them in. */
export const conflicts = (build: Build) =>
  Object.values(partsOf(build)).flatMap((part: Product) => {
    const { ok, why } = check(part, build)
    return ok ? [] : [{ part, why }]
  })

export const costOf = (build: Build) => STEPS.reduce((sum, step) => sum + (findProduct(build[step] ?? '')?.price ?? 0) * (step === 'ram' ? (build.sets ?? 1) : 1), 0)
export const maxSets = (build: Build): 1 | 2 => {
  const { board, ram } = partsOf(build)
  return ram && board && ram.sticks * 2 <= board.dimms && ram.stock >= 2 ? 2 : 1
}

/** A new part goes in. Only as much RAM stays as the board has slots for. */
export function choose(build: Build, step: Step, slug: string | undefined): Build {
  const next: Build = { ...build, [step]: slug }
  if (!slug) delete next[step]
  if (step === 'ram' || maxSets(next) === 1) delete next.sets
  return next
}

/** "c3-b3-r6x2": short enough for a chat message. */
export const encode = (build: Build) =>
  STEPS.flatMap((step) => {
    const code = findProduct(build[step] ?? '')?.code
    return code ? [step === 'ram' && build.sets === 2 ? `${code}x2` : code] : []
  }).join('-')

export function decode(text: string): Build {
  const build: Build = {}
  for (const word of text.split('-')) {
    const [code = '', times] = word.split('x')
    const product = findByCode(code)
    if (!product || !isStep(product.kind)) continue
    build[product.kind] = product.slug
    if (product.kind === 'ram' && times === '2') build.sets = 2
  }
  if (maxSets(build) === 1) delete build.sets
  return build
}

export const STARTS = [
  { id: 'study', name: 'Study and office', text: 'Browser, documents, online classes. Quiet, and no graphics card needed.', parts: 'c5-b5-r3-d1-k1-p1-h2' },
  { id: 'video', name: 'Video work', text: 'Many cores, 32 GB of RAM and a quick drive. DDR4, because it costs half as much as DDR5.', parts: 'c7-b5-r4-d5-g2-k2-p3-h2' },
  { id: 'games', name: 'Games', text: 'The largest share goes into the graphics card. A second stick of RAM can follow later.', parts: 'c3-b3-r5-d4-g2-k2-p1-h2' },
] as const

/** All parts for one step: first those that fit, then the others with the reason. */
export function options(step: Step, build: Build) {
  const all = ofKind(step).filter((part) => part.kind !== 'ram' || part.form === 'DIMM').map((part) => ({ part: part as Product, ...check(part, build) }))
  return { fitting: all.filter(({ ok }) => ok), others: all.filter(({ ok }) => !ok) }
}
