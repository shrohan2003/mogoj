import type { Socket } from './products'

/**
 * Where everything sits on a mainboard, in millimetres from the rear top corner.
 * The drawings and the page both use these numbers, so a part always lands exactly in its slot.
 */
export type Point = readonly [x: number, y: number]
export interface Area { x: number; y: number; w: number; h: number }

export type Form = 'atx' | 'matx' | 'itx'
export type Department = 'think' | 'remember' | 'keep' | 'see' | 'cool' | 'feed' | 'talk' | 'hold'

/** A word printed on the board. x, y is the start of the baseline and `size` the font size, all in millimetres. */
export interface Sign { text: string; x: number; y: number; size: number; turn?: 90; middle?: true; track?: number }

export interface Layout {
  w: number
  h: number
  holes: readonly Point[]
  /** Centre of the processor. */
  socket: Point
  /** Middle line and upper end of every memory slot, the one next to the processor first. */
  dimms: readonly Point[]
  /** Centre of the drive (80 mm long, connector on the right). The first slot has a cooling plate. */
  m2: readonly Point[]
  /** Rear upper corner of the first pair of SATA sockets. */
  sata?: Point
  /** Middle line of the expansion slots and their length in lanes. They all start at SLOT_START. */
  slots: readonly { y: number; lanes: 1 | 16 }[]
  /** The plate over the chipset, which carries the brain. */
  plate: Area
  /** The part of the board you can touch for each department. */
  touch: Record<Department, Area>
  /** The gold line from each department to the brain. */
  nerves: Record<Department, readonly Point[]>
  /** The word of each department. "Think" stands on the processor itself, see THINK_SIGNS. */
  signs: Partial<Record<Department, readonly Sign[]>>
  /** Where the line leaves the brain: down to a text below the board, or right to a text beside it. The smallest board has no room for that, there it runs around the outside. */
  trunk: { down: readonly Point[]; right: readonly Point[] }
}

/** The word on the lid of every processor: its size, and how far it stands above the middle. */
export const THINK_SIGNS: Record<Socket, { size: number; up: number }> = {
  AM4: { size: 7.6, up: 2.24 },
  AM5: { size: 6.2, up: 2 },
  LGA1200: { size: 6.6, up: 1.8 },
  LGA1700: { size: 6.3, up: 2.6 },
  LGA1851: { size: 6.3, up: 2.6 },
}

/** Left end of the expansion slots. */
export const SLOT_START: Record<Form, number> = { atx: 38, matx: 38, itx: 26 }
export const DIMM_SLOT = { length: 142, width: 6.6 } as const

const PLATE: Area = { x: 160, y: 186, w: 64, h: 62 }

const upper = {
  socket: [117, 88] as Point,
  dimms: [[177, 10], [186.6, 10], [196.2, 10], [205.8, 10]] as readonly Point[],
}

const upperTouch = {
  think: { x: 90, y: 60, w: 56, h: 56 },
  remember: { x: 172, y: 8, w: 57, h: 146 },
  cool: { x: 60, y: 0, w: 96, h: 36 },
  feed: { x: 230, y: 34, w: 16, h: 110 },
  talk: { x: -4, y: 10, w: 40, h: 150 },
  keep: { x: 52, y: 142, w: 104, h: 34 },
}

const upperSigns = {
  remember: [{ text: 'REMEMBER', x: 215, y: 16, size: 14.6, turn: 90, track: 0.02 }] as Sign[],
  see: [{ text: 'SEE', x: 40, y: 208, size: 14.6, track: 0.03 }] as Sign[],
  talk: [{ text: 'TALK', x: 24.4, y: 56, size: 12.4, turn: 90, track: 0.03 }] as Sign[],
  feed: [{ text: 'FEED', x: 232.4, y: 36, size: 12, turn: 90, track: 0.03 }] as Sign[],
  cool: [{ text: 'COOL', x: 109, y: 15.41, size: 13.4, middle: true, track: 0.03 }] as Sign[],
}

const upperNerves = {
  think: [[139, 110], [152.6, 123.6], [152.6, 178.4], [160.2, 186], [168, 193.8]] as Point[],
  remember: [[191.4, 153], [191.4, 168], [198, 174.6], [198, 192]] as Point[],
  cool: [[150, 14], [157.8, 14], [167.4, 23.6], [167.4, 146.4], [157.6, 156.2], [157.6, 176], [172, 190.4]] as Point[],
  feed: [[236.8, 140], [236.8, 149], [226.4, 159.4], [226.4, 172], [208, 190.4]] as Point[],
  talk: [[28, 126], [28, 143], [34.4, 149.4], [34.4, 228.6], [40.4, 234.6], [168, 234.6]] as Point[],
  keep: [[118, 160], [138, 180], [146.4, 180], [151.6, 185.2], [151.6, 191], [164, 203.4]] as Point[],
  see: [[98, 201], [143.6, 201], [155.6, 213], [168, 213]] as Point[],
}

export const LAYOUTS: Record<Form, Layout> = {
  atx: {
    w: 243.84,
    h: 304.8,
    holes: [[33.02, 6.35], [165.1, 6.35], [237.49, 6.35], [10.16, 163.83], [165.1, 163.83], [237.49, 163.83], [10.16, 288.29], [165.1, 288.29], [237.49, 288.29]],
    ...upper,
    m2: [[99, 158.5], [97, 248.4]],
    sata: [229.4, 184],
    slots: [{ y: 187.4, lanes: 16 }, { y: 228.1, lanes: 1 }, { y: 268.7, lanes: 16 }, { y: 289, lanes: 1 }],
    plate: PLATE,
    signs: { ...upperSigns, keep: [{ text: 'KEEP', x: 63.6, y: 163.5, size: 14.4, track: 0.03 }], hold: [{ text: 'HOLD', x: 184, y: 287.6, size: 12.6, track: 0.03 }] },
    touch: { ...upperTouch, see: { x: 34, y: 178, w: 112, h: 36 }, hold: { x: 180, y: 262, w: 63, h: 42 } },
    nerves: { ...upperNerves, hold: [[233.6, 284.4], [213, 263.8], [213, 242]] },
    trunk: { down: [[176, 240], [176, 304.8]], right: [[204, 240], [204, 252], [210, 258], [243.84, 258]] },
  },
  matx: {
    w: 243.84,
    h: 243.84,
    holes: [[33.02, 6.35], [165.1, 6.35], [237.49, 6.35], [10.16, 163.83], [165.1, 163.83], [237.49, 163.83], [10.16, 209.55], [165.1, 229.87], [237.49, 229.87]],
    ...upper,
    dimms: [[181, 10], [196.2, 10]],
    m2: [[99, 158.5]],
    sata: [229.4, 176],
    slots: [{ y: 187.4, lanes: 16 }, { y: 228.1, lanes: 1 }],
    plate: { x: 172, y: 182, w: 50, h: 38 },
    signs: { ...upperSigns, keep: [{ text: 'KEEP', x: 101.4, y: 162.4, size: 11.4 }], hold: [{ text: 'HOLD', x: 186, y: 236.6, size: 10.5, track: 0.03 }] },
    touch: { ...upperTouch, see: { x: 34, y: 178, w: 112, h: 36 }, hold: { x: 180, y: 218, w: 63, h: 25 } },
    nerves: {
      ...upperNerves,
      think: [[139, 110], [152.6, 123.6], [152.6, 176], [168, 191.4], [178, 191.4]],
      remember: [[188.6, 153], [188.6, 166], [197, 174.4], [197, 190]],
      cool: [[150, 14], [157.8, 14], [167.4, 23.6], [167.4, 146.4], [157.6, 156.2], [157.6, 172.6], [171, 186], [178, 186]],
      feed: [[236.8, 140], [236.8, 149], [226.4, 159.4], [226.4, 172], [212, 186.4]],
      keep: [[118, 160], [138, 180], [146.4, 180], [163, 196.6], [178, 196.6]],
      see: [[98, 201], [178, 201]],
      talk: [[28, 126], [28, 143], [34.4, 149.4], [34.4, 214.6], [38.4, 218.6], [150, 218.6], [160, 208.6], [178, 208.6]],
      hold: [[233.6, 226], [225, 217.4], [225, 211], [216, 211]],
    },
    trunk: { down: [[178, 214], [178, 243.84]], right: [[216, 206], [243.84, 206]] },
  },
  itx: {
    w: 170,
    h: 170,
    holes: [[6.35, 6.35], [163.83, 6.35], [6.35, 161.29], [163.83, 161.29]],
    socket: [82, 62],
    dimms: [[139, 9], [148.6, 9]],
    m2: [[88, 128]],
    sata: [155.4, 116],
    slots: [{ y: 156.6, lanes: 16 }],
    plate: { x: 4, y: 121, w: 36, h: 27 },
    signs: {
      remember: [{ text: 'REMEMBER', x: 126.4, y: 24, size: 9.4, turn: 90, track: 0.02 }], see: [{ text: 'SEE', x: 26, y: 168.2, size: 8.8, track: 0.03 }], keep: [{ text: 'KEEP', x: 91.4, y: 131.8, size: 11 }],
      talk: [{ text: 'TALK', x: 21.2, y: 41, size: 7.8, turn: 90, track: 0.03 }], feed: [{ text: 'FEED', x: 158.4, y: 16, size: 9.4, turn: 90, track: 0.03 }], hold: [{ text: 'HOLD', x: 124, y: 168, size: 8.8, track: 0.03 }],
      cool: [{ text: 'COOL', x: 76, y: 12.18, size: 10.4, middle: true, track: 0.03 }],
    },
    touch: {
      think: { x: 54, y: 30, w: 56, h: 56 }, remember: { x: 124, y: 8, w: 30, h: 144 }, cool: { x: 40, y: 0, w: 66, h: 26 }, feed: { x: 154, y: 12, w: 18, h: 98 },
      talk: { x: -4, y: 10, w: 34, h: 110 }, keep: { x: 42, y: 114, w: 90, h: 30 }, see: { x: 22, y: 148, w: 96, h: 24 }, hold: { x: 120, y: 153, w: 49, h: 16 },
    },
    nerves: {
      think: [[66, 84], [52, 98], [52, 106], [34, 124]], remember: [[143.8, 136], [143.8, 141], [138.8, 146], [30, 146]], keep: [[56, 129], [34, 129]], see: [[30, 157], [30, 142]],
      cool: [[54, 8], [47.6, 8], [38, 17.6], [38, 111], [28, 121], [28, 126]], feed: [[161.6, 104], [161.6, 109.6], [157.6, 113.6], [46, 113.6], [34, 125.6]], talk: [[22, 100], [22, 128]],
      hold: [[160.4, 157.9], [152.9, 150.4], [38, 150.4], [33, 145.4]],
    },
    trunk: { down: [[18, 143], [18, 170]], right: [[18, 143], [18, 174], [24, 180], [170, 180]] },
  },
}

/** A laptop, lying on its face with the bottom cover taken off. The hinge is at the top, the battery below. */
export const LAPTOP: Layout = {
  w: 340,
  h: 232,
  holes: [[8, 8], [170, 7], [332, 8], [8, 134], [332, 134], [8, 224], [170, 225], [332, 224]],
  socket: [146, 58],
  /** Rear left corner of the two SO-DIMM modules. */
  dimms: [[20, 30], [20, 70]],
  m2: [[144, 116]],
  slots: [],
  plate: { x: 196, y: 84, w: 42, h: 42 },
  signs: {
    think: [{ text: 'THINK', x: 146, y: 60.4, size: 12, middle: true }], keep: [{ text: 'KEEP', x: 109, y: 121.6, size: 13, track: 0.03 }], see: [{ text: 'SEE', x: 190, y: 40, size: 11, track: 0.03 }],
    talk: [{ text: 'TALK', x: 252, y: 104, size: 8.6, track: 0.02 }], cool: [{ text: 'COOL', x: 290, y: 52.4, size: 7, middle: true }], feed: [{ text: 'FEED', x: 25, y: 180, size: 27, track: 0.02 }],
    hold: [{ text: 'HOLD', x: 278, y: 182, size: 19, middle: true, track: 0.02 }],
    remember: [{ text: 'REMEMBER', x: 17, y: 124.6, size: 11.8, track: 0.02 }],
  },
  touch: {
    think: { x: 116, y: 30, w: 60, h: 54 }, remember: { x: 14, y: 26, w: 84, h: 104 }, keep: { x: 100, y: 98, w: 88, h: 36 }, see: { x: 180, y: 14, w: 54, h: 44 },
    cool: { x: 250, y: 12, w: 78, h: 76 }, talk: { x: 244, y: 92, w: 56, h: 38 }, feed: { x: 12, y: 140, w: 196, h: 80 }, hold: { x: 224, y: 140, w: 106, h: 80 },
  },
  nerves: {
    think: [[158, 80], [172, 94], [204, 94]], remember: [[90, 64], [104, 64], [130, 90], [196, 90], [204, 98]], keep: [[180, 116], [190, 116], [204, 102]], see: [[207, 44], [207, 92]],
    cool: [[262, 80], [262, 84], [252, 94], [230, 94]], talk: [[250, 109], [228, 109]], feed: [[196, 146], [206, 136], [206, 116]], hold: [[238, 150], [238, 140], [226, 128], [226, 116]],
  },
  trunk: { down: [[216, 118], [216, 232]], right: [[230, 116], [230, 131], [235, 136], [340, 136]] },
}

export interface BayLayout { bay: Area; battery: Area }
export const LAPTOP_BAYS: BayLayout = { bay: { x: 228, y: 146, w: 100, h: 70 }, battery: { x: 14, y: 144, w: 192, h: 74 } }
