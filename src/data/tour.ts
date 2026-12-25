import type { DepartmentId } from './departments'
import { LAYOUTS } from './layouts'
import type { Board } from './products'

/** One stop on the way over a board: a word that is printed on it, and what sits there. */
export interface Stop { id: DepartmentId; title: string; text: string }

/** What there is to see on this board, in the order in which you build a PC. */
export function tourOf({ form, socket, memory, dimms, m2, sata, wifi }: Board): Stop[] {
  return [
    { id: 'think', title: `Socket ${socket}`, text: `Only a processor with “${socket}” in its name goes in. The small golden triangle on both shows which way round.` },
    { id: 'cool', title: 'A heat sink', text: 'Under it sit the parts that feed the processor. They get hot, so it stays on. The fan of your cooler has its plug close by.' },
    { id: 'remember', title: `${dimms} slots for ${memory}`, text: dimms === 4 ? 'With two sticks, take the second and the fourth slot, counted from the processor.' : 'With two equal sticks both slots work as a pair.' },
    { id: 'keep', title: `${m2.length === 1 ? 'A place' : 'Two places'} for a stick drive`, text: `It slides in from the left, and one screw holds it. Drives with a cable go to the ${sata} SATA plugs at the right edge.` },
    { id: 'see', title: 'The long slot', text: `For the graphics card. It also gives the card up to 75 watts.${form === 'atx' ? ' There are two of them: take the upper one.' : ''}` },
    { id: 'talk', title: 'The back of your PC', text: `Screen, USB, network and sound plug in here.${wifi ? ' Wi-Fi is on the board too.' : ''} With a graphics card, the screen goes into the card and not into the board.` },
    { id: 'feed', title: 'Two plugs for power', text: 'The wide one is for the board, the small one at the top is for the processor. Forget the small one and the screen stays black.' },
    { id: 'hold', title: `${LAYOUTS[form].holes.length} holes for screws`, text: 'Under every hole the case needs a golden post, and nowhere else. A post in the wrong place can kill the board.' },
    { id: 'connect', title: 'The brain, and a real ROM', text: 'Under the plate sits the chipset, which passes the messages on. The tiny chip marked “BIOS” wakes the PC up. It is a real ROM.' },
  ]
}
