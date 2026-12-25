import type { Kind } from './products'

/** Named by what the part does in the head. `connect` is the board itself, the plate with the brain. */
export type DepartmentId = 'think' | 'remember' | 'keep' | 'see' | 'cool' | 'feed' | 'talk' | 'hold' | 'connect'

export interface Department {
  id: DepartmentId
  word: string
  bangla: string
  /** What people ask for in a shop. */
  part: string
  /** Two or three plain sentences for somebody who has never opened a PC. */
  what: string
  kinds: readonly Kind[]
}

export const DEPARTMENTS: readonly Department[] = [
  {
    id: 'think', word: 'Think', bangla: 'ভাবে', part: 'Processor', kinds: ['cpu'],
    what: 'The processor does the thinking: every click, every sum. It sits in the square socket, and only one with the same socket name goes in.',
  },
  {
    id: 'remember', word: 'Remember', bangla: 'মনে রাখে', part: 'RAM', kinds: ['ram'],
    what: 'RAM is the desk. What you work on lies here. A bigger desk holds more tabs at once. Switch off, and it is empty.',
  },
  {
    id: 'keep', word: 'Keep', bangla: 'জমা রাখে', part: 'SSD and hard disk', kinds: ['drive'],
    what: 'The SSD is the cupboard. Photos, programs and the system stay here, also without power. Many shops call it ROM. It is not, but we know what you mean.',
  },
  {
    id: 'see', word: 'See', bangla: 'দেখায়', part: 'Graphics card', kinds: ['gpu'],
    what: 'The graphics card draws every picture on the screen. For office work the small one inside many processors is enough. Games and 3D want one of their own.',
  },
  {
    id: 'cool', word: 'Cool', bangla: 'ঠান্ডা রাখে', part: 'Coolers, fans, paste', kinds: ['cooler', 'fan', 'paste'],
    what: 'Thinking makes heat. The cooler takes it from the processor and a fan blows it out. If your PC is loud, clean the fan first. That costs nothing.',
  },
  {
    id: 'feed', word: 'Feed', bangla: 'শক্তি দেয়', part: 'Power supply', kinds: ['psu'],
    what: 'The power supply turns 220 volts from the wall into the 12, 5 and 3.3 volts that the parts can eat. The big plug on the right edge is its spoon.',
  },
  {
    id: 'talk', word: 'Talk', bangla: 'কথা বলে', part: 'Wi-Fi, network, USB', kinds: ['talk'],
    what: 'This is how the PC talks to everything outside: network, Wi-Fi, USB. If a voice is missing, a small card in a small slot adds it.',
  },
  {
    id: 'hold', word: 'Hold', bangla: 'ধরে রাখে', part: 'Cases and tools', kinds: ['case', 'tool'],
    what: 'The case holds everything, and a handful of screws holds the case. It decides how long a graphics card and how high a cooler may be.',
  },
  {
    id: 'connect', word: 'Connect', bangla: 'যুক্ত করে', part: 'Mainboard', kinds: ['board'],
    what: 'The mainboard. Every gold line you see ends here, and everything else plugs into it. It decides which processor and which RAM you can use.',
  },
]

export const department = (id: DepartmentId) => DEPARTMENTS.find((d) => d.id === id)!
export const departmentOf = (kind: Kind) => DEPARTMENTS.find((d) => d.kinds.includes(kind))!
