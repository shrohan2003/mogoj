import { findProduct, ofKind, totalGb, type Product, type Ram } from '../data/products'
import { fit, good, type Fit } from './fit'
import { EMPTY_DESKTOP, ramOf, type Machine } from './machine'
import { number } from './specs'

export const SYMPTOMS = [
  { id: 'slow', name: 'It starts slowly' },
  { id: 'tabs', name: 'It hangs with many tabs' },
  { id: 'games', name: 'Games stutter' },
  { id: 'video', name: 'Video work takes ages' },
  { id: 'hot', name: 'It is loud and hot' },
  { id: 'full', name: 'It is full' },
] as const
export type Symptom = (typeof SYMPTOMS)[number]['id']
export const isSymptom = (value: string | null): value is Symptom => SYMPTOMS.some(({ id }) => id === value)

export interface Advice {
  title: string
  why: string
  /** What to do, one thing after the other. */
  how?: readonly string[]
  /** Nothing to buy when this is empty. */
  product?: Product
  fit?: Fit
}
export interface Answer { first: Advice; second: Advice; honest: string }

const buy = (title: string, why: string, product: Product, pc: Machine): Advice => ({ title, why, product, fit: fit(product, pc) })
const inStock = (product: Product) => product.stock > 0

/** GB of RAM after this product went in. Small sticks leave first. */
export function ramAfter(ram: Ram, pc: Machine) {
  const kept = pc.slots.filter((gb) => gb > 0).sort((a, b) => b - a).slice(0, Math.max(0, pc.slots.length - ram.sticks))
  return pc.soldered + kept.reduce((sum, gb) => sum + gb, 0) + totalGb(ram)
}

/** The cheapest RAM that fits and brings the PC to this size. Without a way there, the one that gets closest. */
function ramFor(pc: Machine, target: number): Ram | undefined {
  const options = ofKind('ram').filter((ram) => inStock(ram) && good(fit(ram, pc)) && ramAfter(ram, pc) > ramOf(pc))
  const enough = options.filter((ram) => ramAfter(ram, pc) >= target).sort((a, b) => a.price - b.price)
  return enough[0] ?? options.sort((a, b) => ramAfter(b, pc) - ramAfter(a, pc))[0]
}
const ramStep = (pc: Machine, target: number, why: string): Advice | undefined => {
  const ram = ramFor(pc, target)
  return ram && buy(`Bring it to ${ramAfter(ram, pc)} GB of RAM`, why, ram, pc)
}

/** The first of these products that goes in for sure. If none does, the first one where a single answer is missing. */
function firstThatFits(slugs: readonly string[], pc: Machine) {
  const products = slugs.flatMap((slug) => findProduct(slug) ?? []).filter(inStock)
  return products.find((product) => fit(product, pc).state === 'fits') ?? products.find((product) => good(fit(product, pc))) ?? products.find((product) => fit(product, pc).state === 'ask')
}

const SLEEPING_TABS: Advice = {
  title: 'Let sleeping tabs sleep',
  why: 'Every open tab holds on to its RAM, even if you have not looked at it since Monday.',
  how: ['Open the settings of your browser and look for “sleeping tabs” or “memory saver”.', 'Switch it on. Tabs you do not use give their RAM back and wake up when you click them.', 'Throw out browser extensions you no longer know.'],
}
const WHICH_RAM: Advice = {
  title: 'Find out which RAM you have',
  why: 'With 16 GB most people never think about tabs again. But DDR4 and DDR5 never go into the same slot, so look before you buy.',
  how: ['Press Ctrl + Shift + Esc, open “Performance” and click on “Memory”.', 'Look at the speed: up to 3,600 is DDR4, from 4,800 on it is DDR5.', 'Tell us in My PC, and this page shows the right stick.'],
}
const START_LIST: Advice = {
  title: 'Shorten the list of things that start along',
  why: 'Chat programs, updaters and game shops all want to start together with the PC. They stand in line, and you wait.',
  how: ['Press Ctrl + Shift + Esc and open the page “Startup”.', 'Switch off everything you do not need in the first minute. Nothing is deleted.', 'Restart and count the seconds.'],
}
const CLEAN = (pc: Machine): Advice => ({
  title: 'Clean the fan',
  why: 'Dust lies on the cooler like a blanket. The processor gets hot, the fan turns faster, and the PC gets louder and slower.',
  how: pc.shape === 'laptop'
    ? ['Switch it off and pull out the charger.', 'Blow short bursts of air into the slots at the side and at the bottom. A hand pump for balls works well.', 'Use it on a table, not on a bed. It breathes through its bottom.']
    : ['Switch it off, pull the plug and open the side panel.', 'Hold the fan still with one finger and brush the dust out of the fins, in Dhaka about every six months.', 'Look if a cable touches a fan. That is the loudest fault and the easiest one.'],
})
const PROXIES: Advice = {
  title: 'Edit with small copies of your clips',
  why: 'Your PC plays small copies while you cut, and takes the big files only for the final film. Nearly every video program can do it.',
  how: ['Mark your clips and choose “create proxies”.', 'Go and have tea while it works.', 'Cut the film. The export uses the originals by itself.'],
}
const LOWER_SHADOWS: Advice = {
  title: 'Turn down the shadows',
  why: 'Shadows and reflections cost the most and you miss them the least.',
  how: ['Set shadows to medium and switch reflections off.', 'Set a frame limit that equals your screen, mostly 60 or 144. An even picture feels quicker than a jumping one.', 'Close the browser while you play.'],
}
const THROW_OUT: Advice = {
  title: 'Throw out before you buy',
  why: 'Most full drives are full of things nobody will open again. A drive also gets slower when less than a tenth of it is free.',
  how: ['Empty the bin and look into the downloads folder. Sort it by size.', 'Look for old backups of your phone. They are often the biggest thing on the drive.', 'Remove games and programs you have not opened this year.'],
}

/** The small one first: 500 GB hold the system and all programs. */
const SSD = ['ssd-500-gb', 'nvme-3-1-tb', 'ssd-1-tb', 'm2-sata-500-gb']
const ssdStep = (pc: Machine): Advice => {
  const drive = firstThatFits(SSD, pc) ?? findProduct('ssd-500-gb')!
  return buy('Put the system on an SSD', 'Your system lives on a hard disk. A small arm has to travel to every single file, and a PC opens thousands of them when it starts. An SSD has no arm. No other part changes so much for so little money.', drive, pc)
}

function slow(pc: Machine): Answer {
  if (pc.system === 'disk') {
    const first = ssdStep(pc)
    // In a laptop the SSD often takes the only place there is.
    return { first, second: START_LIST, honest: first.fit!.state === 'swap' ? 'Do not throw the old disk away. In a small USB case it still holds films and photos.' : 'Keep the hard disk. It is still good for films and photos.' }
  }
  if (pc.system) {
    const ram = ramOf(pc) > 0 && ramOf(pc) < 8 ? ramStep(pc, 8, `With ${ramOf(pc)} GB the system has to move things to the drive and back while it starts.`) : undefined
    return { first: START_LIST, second: ram ?? THROW_OUT, honest: 'You already have an SSD. A quicker one saves about a second at the start. Keep your money.' }
  }
  return {
    first: { title: 'Find out what drive you have', why: 'An old hard disk is the reason in most slow PCs. If you have an SSD already, buying another one does nothing.', how: ['Press Ctrl + Shift + Esc and open the page “Performance”.', 'Click on the first disk. It says SSD or HDD next to it.', 'Tell us in My PC, and this page knows more.'] },
    second: { ...ssdStep(pc), title: 'If it says HDD, take an SSD' },
    honest: 'If it says SSD, do not buy anything. Look at the programs that start along.',
  }
}

function tabs(pc: Machine): Answer {
  const now = ramOf(pc)
  const more = now < 16 ? ramStep(pc, 16, now ? `You have ${now} GB. The system alone takes about 4 of them, so little is left for the browser.` : 'Many tabs need many papers on the desk. 16 GB is a good size today.') : undefined
  if (more) return { first: more, second: SLEEPING_TABS, honest: 'Try the second step first. It is free and sometimes enough.' }
  if (now < 16 && !pc.memory && pc.slots.length) return { first: SLEEPING_TABS, second: WHICH_RAM, honest: 'Do the first step today. It is free and sometimes enough.' }
  if (now < 16) return { first: SLEEPING_TABS, second: THROW_OUT, honest: 'The RAM in your laptop is soldered. No part in any shop changes that, so do not pay anybody who says so.' }
  return { first: SLEEPING_TABS, second: pc.system === 'disk' ? ssdStep(pc) : START_LIST, honest: `You have ${now} GB. That is enough for more tabs than anybody can read. Do not buy RAM for this.` }
}

function games(pc: Machine): Answer {
  const ram = ramOf(pc) > 0 && ramOf(pc) < 16 ? ramStep(pc, 16, `New games want 16 GB and you have ${ramOf(pc)}. When it runs out, the picture stops for a moment.`) : undefined
  if (pc.shape === 'laptop') return { first: { ...LOWER_SHADOWS, how: ['Plug in the charger. On battery every laptop slows down.', ...LOWER_SHADOWS.how!.slice(0, 2)] }, second: ram ?? CLEAN(pc), honest: 'The graphics chip of a laptop is soldered. If games matter most to you, a desktop is the better next step.' }
  if (pc.graphics === 'card') {
    const card = firstThatFits(['see-12-gb', 'see-8-gb'], pc)
    if (ram) return { first: ram, second: LOWER_SHADOWS, honest: 'Do the second step today. It is free.' }
    return { first: LOWER_SHADOWS, second: card ? buy('A stronger graphics card', 'The card draws every single frame. When settings no longer help, this is the part that does.', card, pc) : CLEAN(pc), honest: 'If your card is less than three years old, the free step is mostly enough.' }
  }
  const strong = pc.watts !== null && pc.watts >= 550 ? ['see-12-gb', 'see-8-gb'] : ['see-8-gb', 'see-12-gb']
  const card = firstThatFits(strong, pc) ?? findProduct('see-8-gb')!
  return { first: buy('Give it a graphics card', 'Right now the processor draws the games on the side. A card of its own does nothing else all day.', card, pc), second: ram ?? LOWER_SHADOWS, honest: 'For old and simple games two equal RAM sticks already help, because the built-in graphics uses your RAM.' }
}

function video(pc: Machine): Answer {
  const now = ramOf(pc)
  const ram = now < 32 ? ramStep(pc, 32, `Long 4K clips fill ${now ? `your ${now} GB` : 'the RAM'} quickly. With 32 GB the program can hold them all.`) : undefined
  const cpu = firstThatFits(['think-8-am5', 'think-14-lga1700', 'think-8-am4'].filter((slug) => { const part = findProduct(slug); return part?.kind === 'cpu' && part.socket === pc.socket }), pc)
  const head = cpu && buy('Take a processor with more cores', 'An export can be shared out. Eight cores finish it in about half the time of four.', cpu, pc)
  const drive = firstThatFits(['nvme-4-1-tb', 'ssd-1-tb'], pc)
  const quick = drive && buy('Keep the clips on a quick drive', 'While you cut, the program reads the big files again and again.', drive, pc)
  const steps = [...(now < 16 ? [ram, head] : [head, ram]), quick, PROXIES].filter((step) => !!step)
  return { first: steps[0]!, second: steps[1] ?? CLEAN(pc), honest: 'Before you buy: edit with small copies of your clips, “proxies”. It is free, and many people need nothing else.' }
}

function hot(pc: Machine): Answer {
  const paste = buy('New paste under the cooler', 'After four or five years the paste between processor and cooler is dry and no longer carries the heat. A pea of new paste is enough.', findProduct('paste')!, pc)
  const honest = pc.shape === 'laptop' ? 'If it still gets hot after that, a repair shop should look at the fan. They wear out.'
    : fit(findProduct('cooler-tower')!, pc).state === 'no' ? 'Still loud after that? Then a new flat cooler is the next step. The tower is too high for your case.'
    : `Still loud after that? Then the tower cooler is the next step${pc.coolerRoom === null ? ', if your case has 155 mm for it' : ''}. Not before.`
  return { first: { ...CLEAN(pc), title: 'Clean the fan first. That costs nothing.' }, second: paste, honest }
}

function full(pc: Machine): Answer {
  // Whoever still starts from a hard disk gets room and speed together. Everybody else needs room only.
  const list = pc.shape === 'laptop' ? ['nvme-3-1-tb', 'ssd-1-tb', 'nvme-4-2-tb'] : pc.system === 'disk' ? ['ssd-1-tb'] : ['hard-disk-2-tb']
  const drive = firstThatFits(list, pc)
  if (!drive) return { first: THROW_OUT, second: SLEEPING_TABS, honest: 'There is no free place for a drive in your laptop. A drive with a USB plug is the honest answer, and we do not sell one.' }
  const room = drive.kind === 'drive' ? number.format(drive.size) : ''
  const second = fit(drive, pc).state === 'swap'
    ? buy('A bigger drive', `It holds ${room} GB and takes the place of the old one, so copy everything first.`, drive, pc)
    : buy('A second drive', drive.slug === 'hard-disk-2-tb'
        ? 'Films and photos do not need a quick drive, they need room. Keep the system where it is.'
        : `It gives you ${room} GB more.${pc.system === 'disk' ? ' Move the system onto it, and the PC also starts quicker.' : ''}`, drive, pc)
  return { first: THROW_OUT, second, honest: 'Whatever you do: photos that matter belong in two places. A full drive is a good moment to start.' }
}

const ANSWERS: Record<Symptom, (pc: Machine) => Answer> = { slow, tabs, games, video, hot, full }
/** One first step, one second step, and what we would tell a friend. */
export const advise = (symptom: Symptom, pc: Machine) => ANSWERS[symptom](pc)

/** The first three parts that answer a complaint about this PC, for example for an empty bag. */
export function firstAid(pc: Machine | null) {
  const parts = SYMPTOMS.flatMap(({ id, name }) => {
    const { first, second } = advise(id, pc ?? EMPTY_DESKTOP)
    const { product, fit: found } = first.product ? first : second
    return product && found && found.state !== 'no' ? [{ when: `When ${name.charAt(0).toLowerCase()}${name.slice(1)}`, product, state: found.state }] : []
  })
  return parts.filter(({ product }, i) => parts.findIndex((other) => other.product === product) === i).slice(0, 3)
}
