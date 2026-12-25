import type { Memory, Socket } from '../data/products'
import { EMPTY_DESKTOP, EMPTY_LAPTOP, memoryOf, type Machine } from './machine'

/** What was answered so far. `undefined` is still open, `null` means "I do not know". */
export interface Answers {
  shape?: Machine['shape']
  socket?: Socket | null
  memory?: Memory | null
  soldered?: boolean
  slots?: readonly number[]
}
export type Question = 'shape' | 'socket' | 'memory' | 'slots'

/** The questions for this kind of PC, without those that another answer already settles. */
export function questionsFor({ shape, socket, soldered }: Answers): Question[] {
  if (!shape) return ['shape', 'memory', 'slots']
  if (shape === 'laptop') return soldered ? ['shape', 'memory'] : ['shape', 'memory', 'slots']
  return memoryOf(socket ?? null) ? ['shape', 'socket', 'slots'] : ['shape', 'socket', 'memory', 'slots']
}
export const nextQuestion = (answers: Answers) => questionsFor(answers).find((question) => answers[question] === undefined && !(question === 'memory' && answers.soldered))

export const answersOf = (pc: Machine): Answers => ({ shape: pc.shape, socket: pc.socket, memory: pc.memory, soldered: !pc.slots.length, slots: pc.slots })

/** Puts the answers into the PC and leaves everything else in it as it was. */
export function machineOf({ shape = 'desktop', socket = null, memory = null, soldered = false, slots }: Answers, before: Machine | null): Machine {
  const base = before?.shape === shape ? before : shape === 'laptop' ? EMPTY_LAPTOP : EMPTY_DESKTOP
  return { ...base, shape, socket: shape === 'laptop' ? null : socket, memory: memoryOf(socket) ?? memory, slots: soldered ? [] : (slots ?? base.slots), soldered: soldered ? base.soldered : 0 }
}

/** For visitors who only want to look around: a small PC as it stands in many homes. */
export const EXAMPLE_PC: Machine = {
  ...EMPTY_DESKTOP, socket: 'AM4', memory: 'DDR4', slots: [8, 0], system: 'disk', m2: { bus: null, gen: 3, taken: false },
  graphics: 'built-in', form: 'matx', watts: 450, cardRoom: 280, coolerRoom: 158,
}
