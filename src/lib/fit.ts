import type { Form } from '../data/layouts'
import type { Board, Case, Cooler, Cpu, Drive, Fan, Gpu, Product, Psu, Ram, Socket, Talk } from '../data/products'
import { freeSlots, memoryOf, plural, yours, type Machine } from './machine'
import { advisedSize, draw, feeds, SMALL_CPU, USUAL_CPU } from './power'

/**
 * fits: goes in. swap: goes in when an old part comes out first.
 * no: does not go in or does not work. ask: one more answer is needed.
 */
export type State = 'fits' | 'swap' | 'no' | 'ask'
export interface Fit {
  state: State
  /** One plain sentence. */
  why: string
  /** Good to know, but no reason against it. */
  notes: string[]
}

const say = (state: State) => (why: string, ...notes: (string | false | null | undefined)[]): Fit => ({ state, why, notes: notes.filter((note): note is string => !!note) })
const fits = say('fits')
const swap = say('swap')
const no = say('no')
const ask = say('ask')

export const good = (fit: Fit) => fit.state === 'fits' || fit.state === 'swap'
export const FORM_NAMES: Record<Form, string> = { atx: 'ATX', matx: 'micro-ATX', itx: 'mini-ITX' }
const FORM_HEIGHT: Record<Form, number> = { atx: 305, matx: 244, itx: 170 }

function fitRam(ram: Ram, pc: Machine): Fit {
  const laptop = pc.shape === 'laptop'
  if (ram.form === 'DIMM' && laptop) return no('This is a long stick for desktops. Laptops take the short ones, SO-DIMM.')
  if (ram.form === 'SO-DIMM' && !laptop) return no('This is a short laptop stick. Your desktop takes the long ones, DIMM.')
  if (!pc.slots.length) return no('The RAM in your laptop is soldered to the board. There is no slot for more.')
  if (!pc.memory) return ask(`Does your ${yours(pc)} take DDR4 or DDR5? The notch in the stick shows it.`)
  if (ram.memory !== pc.memory) return no(`This is ${ram.memory}. Your ${yours(pc)} takes ${pc.memory}. The notch sits in another place, it will not go in.`)
  if (ram.sticks > pc.slots.length) return no('This is a pair. Your laptop has one slot only.')

  const free = freeSlots(pc)
  const old = pc.slots.filter((gb) => gb > 0)
  const partner = ram.sticks === 1 && old.length === 1 && old[0] === ram.size
  const stays = free >= ram.sticks && old.length > 0
  const notes = [
    stays && 'Old and new sticks both run at the speed of the slower one.',
    partner && `With your ${ram.size} GB stick it makes a pair. The board reads both at once.`,
    ram.sticks === 1 && !old.length && pc.slots.length > 1 && 'One stick works alone. Two equal ones work as a pair and are quicker.',
  ]
  if (free >= ram.sticks) return fits(`${ram.memory} for a ${pc.memory} slot. ${free === pc.slots.length ? `${free === 1 ? 'Your slot is' : `All ${free} slots are`} free.` : `You have ${free} free.`}`, ...notes)
  const out = ram.sticks - free
  const full = free ? `You have ${free} free ${free === 1 ? 'slot' : 'slots'} and this is a pair.` : pc.slots.length === 1 ? 'Your slot is full.' : 'Your slots are full.'
  return swap(`${full} It fits when ${out === 1 ? 'one old stick comes' : `${out} old sticks come`} out.`, 'Take the smaller sticks out first.')
}

function fitDrive(drive: Drive, pc: Machine): Fit {
  const laptop = pc.shape === 'laptop'
  if (drive.shape === '3.5 inch') return laptop ? no('This disk is 26 mm thick and needs 12 volts. A laptop has neither the room nor the plug.') : fits('Goes into any desktop with a free SATA plug.', pc.form === 'itx' && 'Small cases sometimes have no place for a big disk. Look first.')
  if (drive.shape === '2.5 inch') {
    if (!laptop) return fits('Goes into any desktop with a free SATA plug.', 'You need a SATA cable. Many boards bring two along.')
    // A hard disk in a laptop always sits in that place, whatever was answered.
    const bay = pc.system === 'disk' ? true : pc.bay
    if (bay === false) return no('Your laptop has no place for a 2.5 inch drive.')
    if (bay === null) return ask('Does your laptop have a place for a 2.5 inch drive? Many thin ones do not.')
    return pc.system === 'disk' || pc.system === 'sata' ? swap('Takes the place of your old drive. Same size, same plug.', 'Copy your files before you change it.') : fits('Goes into the free 2.5 inch place of your laptop.')
  }
  const { m2 } = pc
  if (m2 === 'none') return no(`Your ${yours(pc)} has no M.2 slot. A 2.5 inch SSD does the job.`)
  if (!m2) return ask(`Does your ${yours(pc)} have an M.2 slot? It is 22 mm wide, with one tiny screw at the end.`)
  if (m2.bus && m2.bus !== 'both' && m2.bus !== drive.bus) return no(`Your M.2 slot speaks ${m2.bus} only. This stick speaks ${drive.bus}. It goes in, but the PC does not see it.`)
  if (!m2.bus && drive.bus === 'SATA') return ask(`Does your M.2 slot take SATA sticks? Most take NVMe only, and then the PC does not see this one. The manual of your ${yours(pc)} says it.`)
  const notes = [
    drive.gen && m2.gen && drive.gen > m2.gen && `Works at the speed of your slot: about ${SLOT_SPEED[m2.gen]} MB/s instead of ${SLOT_SPEED[drive.gen]}.`,
    !m2.bus && !m2.gen && 'Look into the manual if your slot takes NVMe. Nearly all do.',
  ]
  return m2.taken ? swap('Your M.2 slot is taken. This one goes in when the old one comes out.', 'Copy your files first.', ...notes) : fits(`${drive.bus} for a free M.2 slot.`, ...notes)
}
export const SLOT_SPEED = { 3: '3,500', 4: '7,000', 5: '14,000' } as const

function fitCpu(cpu: Cpu, pc: Machine): Fit {
  if (pc.shape === 'laptop') return no('In a laptop the processor is soldered. It stays for life.')
  if (!pc.socket) return ask('Which socket does your board have? The name is printed next to the processor.')
  if (cpu.socket !== pc.socket) return no(`This processor needs socket ${cpu.socket}. Your board has ${pc.socket}. ${contacts(cpu.socket, pc.socket)}`)
  if (pc.memory && !cpu.memory.includes(pc.memory)) return no(`This processor works with ${cpu.memory.join(' or ')} only. Your board has ${pc.memory}.`)
  return swap(`Socket ${cpu.socket} on both sides. It takes the place of your old processor.`, 'Update the BIOS of your board first. An old one does not know newer processors.', !cpu.graphics && pc.graphics === 'built-in' && 'It cannot show a picture by itself. You need a graphics card with it.')
}
const contacts = (mine: Socket, theirs: Socket) =>
  mine === 'AM4' ? 'Its pins find no holes there.' : theirs === 'AM4' ? 'That socket has holes for pins, and this one has flat pads.' : 'The size and the contacts are different.'

function fitBoard(board: Board, pc: Machine): Fit {
  if (pc.shape === 'laptop') return no('A laptop has a board of its own shape. No other one goes in.')
  if (!pc.socket) return ask('Which socket does your processor have? The new board needs the same.')
  if (board.socket !== pc.socket) return no(`Your processor has socket ${pc.socket}. This board takes ${board.socket}.`)
  const memory = pc.memory ?? memoryOf(pc.socket)
  if (memory && board.memory !== memory) return no(`The socket is right, but this board takes ${board.memory} and your RAM is ${memory}.`)
  if (!memory) return ask(`Is your RAM ${board.memory}? This board takes nothing else.`)
  const taller = pc.form && FORM_HEIGHT[board.form] > FORM_HEIGHT[pc.form]
  return swap('Takes your processor and your RAM. The old board comes out.', taller && `It is ${FORM_HEIGHT[board.form] - FORM_HEIGHT[pc.form!]} mm longer than your board now. Measure your case first.`)
}

function fitGpu(card: Gpu, pc: Machine): Fit {
  if (pc.shape === 'laptop') return no('A laptop has no slot for a graphics card.')
  if (pc.cardRoom !== null && card.length > pc.cardRoom) return no(`This card is ${card.length} mm long. Your case has room for ${pc.cardRoom} mm.`)
  const size = advisedSize(draw(USUAL_CPU, card.watts))
  // A card without a plug is fed by the slot and never asks for a bigger power supply.
  if (pc.watts !== null && card.plugs > 0 && !feeds(pc.watts, card.watts, USUAL_CPU)) {
    if (!feeds(pc.watts, card.watts, SMALL_CPU)) return no(`This card wants a power supply of ${size} watts. Yours gives ${pc.watts}.`)
    return ask(`How strong is your processor? Beside a small one with 65 watts your ${pc.watts} watts are enough. Beside a stronger one this card wants ${size}.`)
  }
  const checks = [pc.cardRoom === null && `Measure first: the card is ${card.length} mm long.`, pc.watts === null && card.plugs > 0 && `It wants a power supply of ${size} watts with ${card.plugs === 1 ? 'one 8-pin plug' : 'two 8-pin plugs'}.`]
  if (pc.graphics === 'card') return swap('Goes into the long slot when your old card comes out.', ...checks)
  return fits(card.plugs ? 'Goes into the long slot of your board.' : 'Goes into the long slot. The slot also feeds it, no cable needed.', ...checks)
}

function fitCooler(cooler: Cooler, pc: Machine): Fit {
  if (pc.shape === 'laptop') return no('A laptop has a cooler of its own, made for its shape.')
  if (!pc.socket) return ask('Which socket does your board have? The holes around it decide.')
  if (!cooler.sockets.includes(pc.socket)) return no(`Its ${cooler.feet?.by} stand ${cooler.feet?.apart} apart. The holes of an ${pc.socket} board are ${HOLES[pc.socket]} apart.`)
  if (pc.coolerRoom !== null && cooler.type !== 'water' && cooler.height > pc.coolerRoom) return no(`This cooler is ${cooler.height} mm high. Your case has room for ${pc.coolerRoom} mm.`)
  if (cooler.type === 'water') return ask('It fits your socket. Is there room for the radiator, 277 × 120 mm, in your case?')
  return swap(`Fits the holes around socket ${pc.socket}. The old cooler comes off.`, pc.coolerRoom === null && cooler.type === 'tower' && 'It is 155 mm high. Measure from the processor to the side panel first.', cooler.pasted ? 'Wipe off the old paste. The new one is already on this cooler.' : 'Wipe off the old paste and use new one.')
}
const HOLES: Record<Socket, string> = { AM4: '54 × 90 mm', AM5: '54 × 90 mm', LGA1200: '75 × 75 mm', LGA1700: '78 × 78 mm', LGA1851: '78 × 78 mm' }

const fitFan = (fan: Fan, pc: Machine): Fit =>
  pc.shape === 'laptop' ? no('Laptops have very thin fans of their own. Clean yours, that often helps.') : fits(`Goes into any case with a place for ${fan.size} mm.`, 'It needs a free fan plug with four pins on the board.')

function fitPsu(psu: Psu, pc: Machine): Fit {
  if (pc.shape === 'laptop') return no('A laptop is fed by its own charger.')
  if (pc.form === 'itx') return ask(`It is ${psu.length} mm deep. Small cases often take a smaller kind. Measure yours first.`)
  return swap('Standard ATX size. The old one comes out.', `It is ${psu.length} mm deep.`)
}

function fitCase(box: Case, pc: Machine): Fit {
  if (pc.shape === 'laptop') return no('A laptop is its own case.')
  if (!pc.form) return ask('How big is your board? A case must be made for it.')
  if (FORM_HEIGHT[pc.form] > FORM_HEIGHT[box.form]) return no(`Your board is ${FORM_NAMES[pc.form]}, ${FORM_HEIGHT[pc.form]} mm long. This case takes boards up to ${FORM_HEIGHT[box.form]} mm.`)
  return swap(`Takes your ${FORM_NAMES[pc.form]} board.`, 'Everything moves over, so plan two hours.')
}

function fitTalk(talk: Talk, pc: Machine): Fit {
  if (talk.plug === 'USB') return fits(`Works on every ${pc.shape} with a USB plug.`)
  if (pc.shape === 'laptop') return no('A laptop has no slot for cards. A USB hub with a network plug would be the way.')
  if (pc.form === 'itx' && pc.graphics === 'card') return no('A mini-ITX board has one slot, and your graphics card sits in it.')
  return fits('Goes into any free slot of your board, short or long.')
}

/** Does this product go into this PC? The answer always comes with a reason a beginner understands. */
export function fit(product: Product, pc: Machine): Fit {
  switch (product.kind) {
    case 'ram': return fitRam(product, pc)
    case 'drive': return fitDrive(product, pc)
    case 'cpu': return fitCpu(product, pc)
    case 'board': return fitBoard(product, pc)
    case 'gpu': return fitGpu(product, pc)
    case 'cooler': return fitCooler(product, pc)
    case 'fan': return fitFan(product, pc)
    case 'psu': return fitPsu(product, pc)
    case 'case': return fitCase(product, pc)
    case 'talk': return fitTalk(product, pc)
    case 'paste': return fits(pc.shape === 'laptop' ? 'Good for every processor, also in a laptop.' : 'Good for every processor and cooler.')
    case 'tool':
      return product.slug === 'm2-screws' && pc.m2 === 'none' ? no(`Your ${yours(pc)} has no M.2 slot, so there is nothing to screw down.`) : fits('Works for every PC.')
  }
}

export const slotsText = (pc: Machine) => (pc.slots.length ? `${plural(pc.slots.length, 'RAM slot')}, ${freeSlots(pc)} free` : `${pc.soldered || 'Some'} GB soldered`)
