import type { Form } from './layouts'
import type { PictureName } from './pictures'

export type Socket = 'AM4' | 'AM5' | 'LGA1200' | 'LGA1700' | 'LGA1851'
export type Memory = 'DDR4' | 'DDR5'
export type Bus = 'NVMe' | 'SATA'
export type Generation = 3 | 4 | 5
/** What an M.2 slot understands. The two kinds of drive look alike. */
export interface M2Slot { bus: Bus | 'both'; gen: Generation }

interface Common {
  slug: string
  /** Short and never changed. The links to a whole build are made of these. */
  code: string
  name: string
  price: number
  stock: number
  /** Drawings: first the face, then other sides of the same part. */
  pictures: readonly [PictureName, ...PictureName[]]
  /** What it does for you, in one sentence. */
  line: string
  /** What to know before you buy it. */
  text: string
}
export interface Ram extends Common { kind: 'ram'; memory: Memory; form: 'DIMM' | 'SO-DIMM'; /** GB on one stick */ size: number; sticks: 1 | 2; speed: number; cl: number; volts: number }
export interface Drive extends Common { kind: 'drive'; shape: 'M.2' | '2.5 inch' | '3.5 inch'; bus: Bus; gen?: Generation; /** GB */ size: number; read: number; write: number }
export interface Cpu extends Common { kind: 'cpu'; socket: Socket; cores: number; threads: number; ghz: number; boost: number; /** Heat for the cooler, in watts */ tdp: number; /** The most it draws, in watts */ peak: number; /** Can show a picture without a graphics card */ graphics: boolean; memory: readonly Memory[] }
export interface Board extends Common { kind: 'board'; socket: Socket; memory: Memory; form: Form; dimms: 2 | 4; m2: readonly M2Slot[]; sata: number; x1: number; wifi: boolean }
export interface Gpu extends Common { kind: 'gpu'; length: number; thick: number; watts: number; plugs: 0 | 1 | 2; memory: number }
export interface Cooler extends Common { kind: 'cooler'; type: 'flat' | 'tower' | 'water'; height: number; watts: number; sockets: readonly Socket[]; /** For those whose feet fit only one pattern of holes. */ feet?: { by: 'pins' | 'screws'; apart: string }; /** New paste is on it already. */ pasted?: true }
export interface Fan extends Common { kind: 'fan'; size: 120 | 140; rpm: number }
export interface Paste extends Common { kind: 'paste'; grams: number }
export interface Psu extends Common { kind: 'psu'; watts: number; length: number; plugs: 0 | 1 | 2 | 4 }
export interface Case extends Common { kind: 'case'; form: Form; card: number; cooler: number; psu: number; radiator: boolean; size: readonly [w: number, h: number, d: number] }
export interface Talk extends Common { kind: 'talk'; plug: 'x1' | 'USB'; speed: string }
export interface Tool extends Common { kind: 'tool'; size: string }

export type Product = Ram | Drive | Cpu | Board | Gpu | Cooler | Fan | Paste | Psu | Case | Talk | Tool
export type Kind = Product['kind']

const ALL_SOCKETS: readonly Socket[] = ['AM4', 'AM5', 'LGA1200', 'LGA1700', 'LGA1851']

/** Prices are concept prices in taka, close to what such parts cost in Dhaka in December 2026. */
export const PRODUCTS: readonly Product[] = [
  // Remember
  {
    kind: 'ram', slug: 'memory-8-gb-ddr4-3200', code: 'r1', name: 'Mogoj Memory 8 GB DDR4-3200', price: 7200, stock: 14, pictures: ['dimm-ddr4-8'],
    memory: 'DDR4', form: 'DIMM', size: 8, sticks: 1, speed: 3200, cl: 22, volts: 1.2,
    line: 'One stick for the free slot in an older PC.',
    text: 'The simplest cure for a PC that hangs with many tabs. If you already have one 8 GB stick, this makes it a pair and the board reads both at once.',
  },
  {
    kind: 'ram', slug: 'memory-16-gb-ddr4-3200', code: 'r2', name: 'Mogoj Memory 16 GB DDR4-3200', price: 13900, stock: 11, pictures: ['dimm-ddr4-16'],
    memory: 'DDR4', form: 'DIMM', size: 16, sticks: 1, speed: 3200, cl: 22, volts: 1.2,
    line: '16 GB in one slot, so there is room for more later.',
    text: 'Eight memory chips on the front, and no jacket. It runs at the normal 1.2 volts and needs no settings.',
  },
  {
    kind: 'ram', slug: 'memory-2x8-gb-ddr4-3200', code: 'r3', name: 'Mogoj Memory Pair 2 × 8 GB DDR4-3200', price: 15600, stock: 9, pictures: ['jacket-ddr4-8'],
    memory: 'DDR4', form: 'DIMM', size: 8, sticks: 2, speed: 3200, cl: 16, volts: 1.35,
    line: 'Two equal sticks that work as a pair.',
    text: 'Two equal sticks work side by side: the board reads both at the same time. That helps most when the processor draws the pictures too. For the full speed, switch on the memory profile in the BIOS once.',
  },
  {
    kind: 'ram', slug: 'memory-2x16-gb-ddr4-3200', code: 'r4', name: 'Mogoj Memory Pair 2 × 16 GB DDR4-3200', price: 31000, stock: 6, pictures: ['jacket-ddr4-16'],
    memory: 'DDR4', form: 'DIMM', size: 16, sticks: 2, speed: 3200, cl: 16, volts: 1.35,
    line: '32 GB for video, big photos and very many tabs.',
    text: 'For a DDR4 board that should stay useful for some more years. Put the two sticks into the second and fourth slot, counted from the processor.',
  },
  {
    kind: 'ram', slug: 'memory-16-gb-ddr5-5600', code: 'r5', name: 'Mogoj Memory 16 GB DDR5-5600', price: 30500, stock: 12, pictures: ['dimm-ddr5-16'],
    memory: 'DDR5', form: 'DIMM', size: 16, sticks: 1, speed: 5600, cl: 46, volts: 1.1,
    line: 'One stick of DDR5 for a new board.',
    text: 'DDR5 brings its own small power chip, the square one in the middle. The notch sits 4 mm further to the side than on DDR4, so it can never go into the wrong board.',
  },
  {
    kind: 'ram', slug: 'memory-2x16-gb-ddr5-6000', code: 'r6', name: 'Mogoj Memory Pair 2 × 16 GB DDR5-6000', price: 62500, stock: 7, pictures: ['jacket-ddr5-16'],
    memory: 'DDR5', form: 'DIMM', size: 16, sticks: 2, speed: 6000, cl: 30, volts: 1.35,
    line: '32 GB as a quick pair, the right size for most new PCs.',
    text: 'Two sticks with an aluminium jacket. Take the second and fourth slot if your board has four. Switch on the memory profile in the BIOS, otherwise they run at a slower basic speed.',
  },
  {
    kind: 'ram', slug: 'memory-2x32-gb-ddr5-6000', code: 'r7', name: 'Mogoj Memory Pair 2 × 32 GB DDR5-6000', price: 154000, stock: 2, pictures: ['jacket-ddr5-32'],
    memory: 'DDR5', form: 'DIMM', size: 32, sticks: 2, speed: 6000, cl: 30, volts: 1.35,
    line: '64 GB for people who edit 4K video every day.',
    text: 'Honest advice: if you do not know why you would need 64 GB, you do not need it. Take the 32 GB pair and keep the rest of the money.',
  },
  {
    kind: 'ram', slug: 'laptop-memory-8-gb-ddr4-3200', code: 'r8', name: 'Mogoj Laptop Memory 8 GB DDR4-3200', price: 7400, stock: 16, pictures: ['so-ddr4-8'],
    memory: 'DDR4', form: 'SO-DIMM', size: 8, sticks: 1, speed: 3200, cl: 22, volts: 1.2,
    line: 'The short stick for laptops with a free slot.',
    text: 'SO-DIMM is half as long as a desktop stick and has 260 contacts. Look first if your laptop has a slot at all. In many thin ones the RAM is soldered.',
  },
  {
    kind: 'ram', slug: 'laptop-memory-16-gb-ddr4-3200', code: 'r9', name: 'Mogoj Laptop Memory 16 GB DDR4-3200', price: 14200, stock: 8, pictures: ['so-ddr4-16'],
    memory: 'DDR4', form: 'SO-DIMM', size: 16, sticks: 1, speed: 3200, cl: 22, volts: 1.2,
    line: 'Makes a tired laptop useful again.',
    text: 'Unplug the battery first, then press the stick in at an angle and push it down until both metal arms click. It takes ten minutes and one small screwdriver.',
  },
  {
    kind: 'ram', slug: 'laptop-memory-16-gb-ddr5-5600', code: 'r10', name: 'Mogoj Laptop Memory 16 GB DDR5-5600', price: 32500, stock: 5, pictures: ['so-ddr5-16'],
    memory: 'DDR5', form: 'SO-DIMM', size: 16, sticks: 1, speed: 5600, cl: 46, volts: 1.1,
    line: 'For laptops from about 2022 on that take DDR5.',
    text: '262 contacts, two more than DDR4, and the notch sits 5 mm further to the side. A slower laptop simply runs it at its own speed.',
  },
  // Keep
  {
    kind: 'drive', slug: 'ssd-500-gb', code: 'd1', name: 'Mogoj Drive 500 GB SATA', price: 7600, stock: 18, pictures: ['ssd-500'],
    shape: '2.5 inch', bus: 'SATA', size: 500, read: 550, write: 500,
    line: 'The cheapest way to make an old PC quick.',
    text: 'It has the size of a laptop hard disk and the same two plugs, so it goes into nearly every desktop of the last 15 years and into every laptop with a place for a 2.5 inch drive. No moving parts, no noise.',
  },
  {
    kind: 'drive', slug: 'ssd-1-tb', code: 'd2', name: 'Mogoj Drive 1 TB SATA', price: 14400, stock: 13, pictures: ['ssd-1'],
    shape: '2.5 inch', bus: 'SATA', size: 1000, read: 550, write: 520,
    line: 'Room for the system, programs and some years of photos.',
    text: 'For a PC without an M.2 slot, or as a second drive next to one. A desktop needs a free SATA cable for it.',
  },
  {
    kind: 'drive', slug: 'm2-sata-500-gb', code: 'd3', name: 'Mogoj Stick Drive 500 GB M.2 SATA', price: 8300, stock: 4, pictures: ['m2-sata-500'],
    shape: 'M.2', bus: 'SATA', size: 500, read: 550, write: 500,
    line: 'For older laptops with an M.2 slot that speaks SATA only.',
    text: 'It looks like an NVMe stick but has two notches instead of one. Buy it only if the manual of your board or laptop says M.2 SATA. In most new boards it is not seen at all.',
  },
  {
    kind: 'drive', slug: 'nvme-3-1-tb', code: 'd4', name: 'Mogoj Stick Drive 1 TB NVMe 3.0', price: 18500, stock: 15, pictures: ['m2-nvme3-1'],
    shape: 'M.2', bus: 'NVMe', gen: 3, size: 1000, read: 3500, write: 3000,
    line: 'Six times as quick as a SATA SSD of the same size.',
    text: 'Goes flat onto the board, held by one very small screw. No cable. For normal work you will not notice the difference to the faster 4.0 drives.',
  },
  {
    kind: 'drive', slug: 'nvme-4-1-tb', code: 'd5', name: 'Mogoj Stick Drive 1 TB NVMe 4.0', price: 20900, stock: 10, pictures: ['m2-nvme4-1'],
    shape: 'M.2', bus: 'NVMe', gen: 4, size: 1000, read: 7000, write: 6000,
    line: 'For video files and big games on a newer board.',
    text: 'Copies a two hour film in a few seconds. In a 3.0 slot it also works, at half its speed. A plate of aluminium spreads the heat.',
  },
  {
    kind: 'drive', slug: 'nvme-4-2-tb', code: 'd6', name: 'Mogoj Stick Drive 2 TB NVMe 4.0', price: 41500, stock: 3, pictures: ['m2-nvme4-2'],
    shape: 'M.2', bus: 'NVMe', gen: 4, size: 2000, read: 7000, write: 6500,
    line: 'One stick for everything, for a long time.',
    text: 'If the budget is tight, a 1 TB stick for the system plus a hard disk for films costs less and holds more.',
  },
  {
    kind: 'drive', slug: 'hard-disk-2-tb', code: 'd7', name: 'Mogoj Disk 2 TB', price: 16500, stock: 9, pictures: ['hdd-2', 'side-disk'],
    shape: '3.5 inch', bus: 'SATA', size: 2000, read: 200, write: 200,
    line: 'A lot of room for films, photos and copies.',
    text: 'Inside, a plate turns 7,200 times a minute under a tiny arm. Good for keeping, slow for starting. Put the system on an SSD and only the big files here.',
  },
  {
    kind: 'drive', slug: 'hard-disk-4-tb', code: 'd8', name: 'Mogoj Disk 4 TB', price: 24500, stock: 5, pictures: ['hdd-4', 'side-disk'],
    shape: '3.5 inch', bus: 'SATA', size: 4000, read: 220, write: 220,
    line: 'About 800,000 phone photos of 5 MB.',
    text: 'The lowest price for each terabyte in the shop. One disk is not a backup: keep the files that matter in a second place too.',
  },
  // Think
  {
    kind: 'cpu', slug: 'think-6-am4', code: 'c1', name: 'Mogoj Think 6, AM4', price: 13900, stock: 7, pictures: ['cpu-am4-6'],
    socket: 'AM4', cores: 6, threads: 12, ghz: 3.6, boost: 4.4, tdp: 65, peak: 88, graphics: false, memory: ['DDR4'],
    line: 'A fresh head for an AM4 board you already own.',
    text: 'You keep your board and your DDR4 sticks. With all cores at work it does about twice as much as the first AM4 processors with four cores. It has no picture output of its own, so you need a graphics card.',
  },
  {
    kind: 'cpu', slug: 'think-8-am4', code: 'c2', name: 'Mogoj Think 8, AM4', price: 21900, stock: 4, pictures: ['cpu-am4-8'],
    socket: 'AM4', cores: 8, threads: 16, ghz: 3.8, boost: 4.6, tdp: 65, peak: 88, graphics: true, memory: ['DDR4'],
    line: 'Eight cores and its own small graphics, for AM4.',
    text: 'The biggest step we sell for an AM4 board. It shows a picture without a graphics card. Update the BIOS of the board before you change the processor.',
  },
  {
    kind: 'cpu', slug: 'think-6-am5', code: 'c3', name: 'Mogoj Think 6, AM5', price: 17900, stock: 8, pictures: ['cpu-am5-6'],
    socket: 'AM5', cores: 6, threads: 12, ghz: 3.8, boost: 5.1, tdp: 65, peak: 88, graphics: true, memory: ['DDR5'],
    line: 'The sensible start on the newest board.',
    text: 'Strong in games and cool at work. Its graphics are enough for a desktop and films, not for games. AM5 takes DDR5 only.',
  },
  {
    kind: 'cpu', slug: 'think-8-am5', code: 'c4', name: 'Mogoj Think 8, AM5', price: 26900, stock: 3, pictures: ['cpu-am5-8'],
    socket: 'AM5', cores: 8, threads: 16, ghz: 4.2, boost: 5.2, tdp: 120, peak: 162, graphics: true, memory: ['DDR5'],
    line: 'For video, code and games on the same day.',
    text: 'Makes up to 120 watts of heat, so give it the tower or the water cooler. The flat one is too small.',
  },
  {
    kind: 'cpu', slug: 'think-4-lga1700', code: 'c5', name: 'Mogoj Think 4, LGA1700', price: 12900, stock: 12, pictures: ['cpu-1700-4'],
    socket: 'LGA1700', cores: 4, threads: 8, ghz: 3.3, boost: 4.3, tdp: 60, peak: 89, graphics: true, memory: ['DDR4', 'DDR5'],
    line: 'Enough for study, office, shop and browser.',
    text: 'Four quick cores with their own graphics. For most desks in Dhaka this is all the processor you need. Put the saved money into RAM and an SSD.',
  },
  {
    kind: 'cpu', slug: 'think-6-lga1700', code: 'c6', name: 'Mogoj Think 6, LGA1700', price: 15900, stock: 6, pictures: ['cpu-1700-6'],
    socket: 'LGA1700', cores: 6, threads: 12, ghz: 2.5, boost: 4.4, tdp: 65, peak: 117, graphics: false, memory: ['DDR4', 'DDR5'],
    line: 'Good for games together with a graphics card.',
    text: 'It works with DDR4 or DDR5, that depends on the board you put it in. It cannot show a picture without a graphics card.',
  },
  {
    kind: 'cpu', slug: 'think-14-lga1700', code: 'c7', name: 'Mogoj Think 14, LGA1700', price: 26500, stock: 2, pictures: ['cpu-1700-14'],
    socket: 'LGA1700', cores: 14, threads: 20, ghz: 3.5, boost: 5.1, tdp: 125, peak: 181, graphics: true, memory: ['DDR4', 'DDR5'],
    line: 'Six big cores for you, eight small ones for the rest.',
    text: 'Made for video and other work that can be shared out. Under full load it draws 181 watts. Plan a tower or water cooler and a strong power supply.',
  },
  // Connect
  {
    kind: 'board', slug: 'board-am4-micro-atx', code: 'b1', name: 'Mogoj Board AM4, micro-ATX', price: 9800, stock: 6, pictures: ['base-matx'],
    socket: 'AM4', memory: 'DDR4', form: 'matx', dimms: 2, m2: [{ bus: 'both', gen: 3 }], sata: 4, x1: 1, wifi: false,
    line: 'A small, solid board for AM4 and DDR4.',
    text: 'Two RAM slots, one M.2 slot that takes NVMe and SATA sticks, and one big slot for a graphics card. Nothing you do not need.',
  },
  {
    kind: 'board', slug: 'board-am4-atx', code: 'b2', name: 'Mogoj Board AM4, ATX', price: 16500, stock: 4, pictures: ['base-atx'],
    socket: 'AM4', memory: 'DDR4', form: 'atx', dimms: 4, m2: [{ bus: 'NVMe', gen: 4 }, { bus: 'both', gen: 3 }], sata: 6, x1: 2, wifi: false,
    line: 'Four RAM slots and two M.2 slots for AM4.',
    text: 'This is the board on our front page. The upper M.2 slot lies under a heat sink and is the faster one.',
  },
  {
    kind: 'board', slug: 'board-am5-micro-atx', code: 'b3', name: 'Mogoj Board AM5, micro-ATX', price: 14500, stock: 7, pictures: ['base-matx'],
    socket: 'AM5', memory: 'DDR5', form: 'matx', dimms: 2, m2: [{ bus: 'NVMe', gen: 4 }], sata: 4, x1: 1, wifi: false,
    line: 'The cheapest way onto AM5.',
    text: 'AM5 is the newer socket, so the chance is good that a later processor goes into the same board. It takes DDR5 only. Your old DDR4 sticks cannot move over.',
  },
  {
    kind: 'board', slug: 'board-am5-atx', code: 'b4', name: 'Mogoj Board AM5, ATX', price: 29500, stock: 3, pictures: ['base-atx'],
    socket: 'AM5', memory: 'DDR5', form: 'atx', dimms: 4, m2: [{ bus: 'NVMe', gen: 5 }, { bus: 'NVMe', gen: 4 }], sata: 6, x1: 2, wifi: true,
    line: 'Room for everything, with Wi-Fi on the board.',
    text: 'The upper M.2 slot is ready for 5.0 drives with about 14,000 MB/s. Today a 4.0 drive is the better buy, and it fits here too.',
  },
  {
    kind: 'board', slug: 'board-lga1700-micro-atx-ddr4', code: 'b5', name: 'Mogoj Board LGA1700 DDR4, micro-ATX', price: 13500, stock: 8, pictures: ['base-matx'],
    socket: 'LGA1700', memory: 'DDR4', form: 'matx', dimms: 2, m2: [{ bus: 'both', gen: 4 }], sata: 4, x1: 1, wifi: false,
    line: 'A modern processor with the DDR4 sticks you have.',
    text: 'LGA1700 exists with DDR4 and with DDR5, never with both on one board. This is the DDR4 one. Read the name twice before you buy RAM.',
  },
  {
    kind: 'board', slug: 'board-lga1700-atx-ddr5', code: 'b6', name: 'Mogoj Board LGA1700 DDR5, ATX', price: 25900, stock: 3, pictures: ['base-atx'],
    socket: 'LGA1700', memory: 'DDR5', form: 'atx', dimms: 4, m2: [{ bus: 'NVMe', gen: 4 }, { bus: 'both', gen: 4 }], sata: 6, x1: 2, wifi: true,
    line: 'The big LGA1700 board, for DDR5.',
    text: 'Two quick M.2 slots, six SATA plugs and Wi-Fi. This is the DDR5 one. DDR4 sticks do not go in.',
  },
  {
    kind: 'board', slug: 'board-am5-mini-itx', code: 'b7', name: 'Mogoj Board AM5, mini-ITX', price: 31000, stock: 2, pictures: ['base-itx'],
    socket: 'AM5', memory: 'DDR5', form: 'itx', dimms: 2, m2: [{ bus: 'NVMe', gen: 4 }], sata: 2, x1: 0, wifi: true,
    line: 'A whole PC on 17 by 17 cm.',
    text: 'Small costs more, that is how it is with boards. There is one slot only, so a graphics card uses it up. That is why Wi-Fi is already on the board.',
  },
  // See
  {
    kind: 'gpu', slug: 'see-8-gb', code: 'g1', name: 'Mogoj See 8 GB, 172 mm', price: 44500, stock: 6, pictures: ['gpu-1', 'top-gpu-1'],
    length: 172, thick: 40, watts: 75, plugs: 0, memory: 8,
    line: 'A first real graphics card. Needs no extra cable.',
    text: 'It takes all of its 75 watts from the slot, so it works with small and old power supplies. Good for games in Full HD with medium settings.',
  },
  {
    kind: 'gpu', slug: 'see-12-gb', code: 'g2', name: 'Mogoj See 12 GB, 242 mm', price: 59500, stock: 5, pictures: ['gpu-2', 'top-gpu-2'],
    length: 242, thick: 44, watts: 170, plugs: 1, memory: 12,
    line: 'Full HD with everything switched on.',
    text: 'Two fans, one 8-pin plug, as long as an ATX board is wide. Measure your case before you order: from the metal at the back to the first thing in the way.',
  },
  {
    kind: 'gpu', slug: 'see-16-gb', code: 'g3', name: 'Mogoj See 16 GB, 304 mm', price: 124000, stock: 2, pictures: ['gpu-3', 'top-gpu-3'],
    length: 304, thick: 52, watts: 250, plugs: 2, memory: 16,
    line: 'For 1440p, for 3D work and for a big case.',
    text: 'More than 30 cm long, and it covers the room of three slots. It stands out over the edge of an ATX board. Needs two 8-pin plugs and a 750 watt power supply.',
  },
  // Cool
  {
    kind: 'cooler', slug: 'cooler-flat', code: 'k1', name: 'Mogoj Cooler Flat LGA', price: 1250, stock: 15, pictures: ['flat', 'flat-side'],
    type: 'flat', height: 47, watts: 95, sockets: ['LGA1700', 'LGA1851'], feet: { by: 'pins', apart: '78 × 78 mm' },
    line: 'The low one with four pins, for LGA boards.',
    text: 'The pins click into the board, no tools. They stand 78 mm apart, so it fits LGA1700 and LGA1851 and nothing else. Quiet enough beside a processor of 65 watts.',
  },
  {
    kind: 'cooler', slug: 'cooler-flat-am', code: 'k4', name: 'Mogoj Cooler Flat AM', price: 1450, stock: 11, pictures: ['flat-am', 'flat-am-side'],
    type: 'flat', height: 54, watts: 88, sockets: ['AM4', 'AM5'], feet: { by: 'screws', apart: '54 × 90 mm' }, pasted: true,
    line: 'The low one with four screws, for AM4 and AM5.',
    text: 'The screws go through the board into the metal plate behind it. The paste is already on the cooler, so do not touch its underside. Right for our processors with 65 watts.',
  },
  {
    kind: 'cooler', slug: 'cooler-tower', code: 'k2', name: 'Mogoj Cooler Tower 155', price: 3400, stock: 9, pictures: ['tower', 'tower-side'],
    type: 'tower', height: 155, watts: 180, sockets: ALL_SOCKETS,
    line: 'Four copper pipes, one slow fan, much less noise.',
    text: 'Comes with brackets for all sockets in this shop. It is 155 mm high, so look at the limit of your case. The fan can move up if your RAM is tall.',
  },
  {
    kind: 'cooler', slug: 'cooler-water-240', code: 'k3', name: 'Mogoj Cooler Water 240', price: 7900, stock: 3, pictures: ['water'],
    type: 'water', height: 52, watts: 250, sockets: ALL_SOCKETS,
    line: 'Carries the heat to the front of the case.',
    text: 'The pump sits on the processor, the radiator with two 120 mm fans in the case. It is filled for life. Only our large case has the place for it. For most people the tower is just as good and cheaper.',
  },
  {
    kind: 'fan', slug: 'fan-120', code: 'f1', name: 'Mogoj Fan 120', price: 950, stock: 24, pictures: ['fan-120', 'fan-120-side'], size: 120, rpm: 1500,
    line: 'Moves the warm air out of the case.',
    text: 'One at the front that blows in, one at the back that blows out. More than that rarely helps. The arrow on the frame shows where the air goes.',
  },
  {
    kind: 'fan', slug: 'fan-140', code: 'f2', name: 'Mogoj Fan 140', price: 1250, stock: 0, pictures: ['fan-140', 'fan-140-side'], size: 140, rpm: 1200,
    line: 'Bigger, slower and quieter than the 120.',
    text: 'It moves the same air with fewer turns. Check that your case has holes for 140 mm, they are 124.5 mm apart.',
  },
  {
    kind: 'paste', slug: 'paste', code: 't1', name: 'Mogoj Paste 4 g', price: 650, stock: 30, pictures: ['paste'], grams: 4,
    line: 'A pea of this between processor and cooler.',
    text: 'It fills the tiny gaps between two metal faces. After four or five years the old paste is dry: wipe it off, put a new pea in the middle, screw the cooler back on. Enough for six or more times.',
  },
  // Feed
  {
    kind: 'psu', slug: 'power-450', code: 'p1', name: 'Mogoj Power 450', price: 4300, stock: 10, pictures: ['psu-450', 'psu-back', 'psu-450-side'],
    watts: 450, length: 125, plugs: 1,
    line: 'Enough for any PC without a big graphics card.',
    text: 'A normal office PC draws less than 150 watts. This one has a reserve and one 8-pin plug for a card.',
  },
  {
    kind: 'psu', slug: 'power-550', code: 'p2', name: 'Mogoj Power 550', price: 5600, stock: 8, pictures: ['psu-550', 'psu-back', 'psu-550-side'],
    watts: 550, length: 140, plugs: 2,
    line: 'The right size for one middle graphics card.',
    text: 'A power supply wastes least when it gives about half of what it can. More watts than you need do not make a PC quicker, and they do not use more electricity either.',
  },
  {
    kind: 'psu', slug: 'power-750', code: 'p3', name: 'Mogoj Power 750', price: 10900, stock: 4, pictures: ['psu-750', 'psu-back', 'psu-750-side'],
    watts: 750, length: 160, plugs: 4,
    line: 'For the long card and a processor that works hard.',
    text: 'Four 8-pin plugs and a reserve for short peaks. It is 160 mm deep, so it does not go into our small case.',
  },
  // Hold
  {
    kind: 'case', slug: 'case-large', code: 'h1', name: 'Mogoj Case L', price: 8900, stock: 5, pictures: ['case-l', 'case-l-front'],
    form: 'atx', card: 360, cooler: 170, psu: 200, radiator: true, size: [215, 450, 430],
    line: 'Takes every board and every card in this shop.',
    text: 'Glass on one side, a metal net at the front for the air. Room for a 240 mm water cooler, two hard disks and your hands.',
  },
  {
    kind: 'case', slug: 'case-medium', code: 'h2', name: 'Mogoj Case M', price: 6200, stock: 9, pictures: ['case-m', 'case-m-front'],
    form: 'matx', card: 310, cooler: 160, psu: 180, radiator: false, size: [205, 384, 370],
    line: 'For micro-ATX boards and most graphics cards.',
    text: 'It still takes the longest card in this shop, with 6 mm to spare. A full ATX board is 61 mm too tall for it.',
  },
  {
    kind: 'case', slug: 'case-small', code: 'h3', name: 'Mogoj Case S', price: 9800, stock: 3, pictures: ['case-s', 'case-s-front'],
    form: 'itx', card: 255, cooler: 72, psu: 150, radiator: false, size: [176, 300, 318],
    line: 'A real PC that hides behind the screen.',
    text: 'For mini-ITX boards only. The tower cooler is 83 mm too high for it, take a flat one. Building in it takes patience and small fingers.',
  },
  {
    kind: 'tool', slug: 'screwdriver-set', code: 'x1', name: 'Mogoj Screwdriver Set', price: 1450, stock: 12, pictures: ['driver-set'], size: '16 bits, 1 handle',
    line: 'One handle and the 16 bits a PC needs.',
    text: 'PH2 for the case and the board, PH1 for drives, PH0 for the very small M.2 screw and for laptops. The tip is magnetic, so the screw comes back up with it.',
  },
  {
    kind: 'tool', slug: 'anti-static-strap', code: 'x2', name: 'Mogoj Anti-static Strap', price: 350, stock: 20, pictures: ['strap'], size: 'Stretches to 1.8 m',
    line: 'Leads the small spark into the case, not into the RAM.',
    text: 'Clip it to bare metal of the case. No strap at hand? Touch the metal case with your hand before you touch a part, and do not work on a carpet.',
  },
  {
    kind: 'tool', slug: 'cable-ties', code: 'x3', name: 'Mogoj Cable Ties, 6 pieces', price: 180, stock: 40, pictures: ['ties'], size: '150 × 5 mm',
    line: 'Six small ones, enough for one tidy PC.',
    text: 'Bind the cables behind the board plate. The air gets a free way, and at the next repair you find what you look for.',
  },
  {
    kind: 'tool', slug: 'm2-screws', code: 'x4', name: 'Mogoj M.2 Screws, 5 pieces with posts', price: 120, stock: 50, pictures: ['m2-screws'], size: 'M2 × 3 mm',
    line: 'The screw everybody loses.',
    text: 'It holds the stick drive down on the board, it is 3 mm long, and it is on the floor now. Five screws and five posts, so you can lose four more.',
  },
  // Talk
  {
    kind: 'talk', slug: 'wifi-card', code: 'w1', name: 'Mogoj Talk Wi-Fi Card', price: 3900, stock: 7, pictures: ['wifi', 'top-radio'], plug: 'x1', speed: 'Wi-Fi 6E, Bluetooth',
    line: 'Wi-Fi and Bluetooth for a desktop without them.',
    text: 'Goes into the small slot. The two aerials screw on at the back: turn one up and one to the side. If the PC stands next to the router, a cable is still better.',
  },
  {
    kind: 'talk', slug: 'network-card', code: 'w2', name: 'Mogoj Talk Network Card 2.5 Gbit', price: 2600, stock: 5, pictures: ['net'], plug: 'x1', speed: '2.5 Gbit/s',
    line: 'For a broken or slow network plug.',
    text: 'About 280 MB per second between two PCs at home. Your internet line does not get faster by it, only your own network.',
  },
  {
    kind: 'talk', slug: 'usb-hub', code: 'w3', name: 'Mogoj Talk USB Hub', price: 1900, stock: 11, pictures: ['hub'], plug: 'USB', speed: '5 Gbit/s, 4 plugs',
    line: 'Four plugs out of one, for any PC or laptop.',
    text: 'For mouse, keyboard, stick and printer. A big hard disk that takes its power from USB should go straight into the PC.',
  },
]

export const findProduct = (slug: string) => PRODUCTS.find((product) => product.slug === slug)
export const findByCode = (code: string) => PRODUCTS.find((product) => product.code === code)
export const ofKind = <K extends Kind>(kind: K) => PRODUCTS.filter((product): product is Extract<Product, { kind: K }> => product.kind === kind)
/** Memory of all sticks in the box together. */
export const totalGb = (ram: Ram) => ram.size * ram.sticks
