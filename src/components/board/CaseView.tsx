import { CASES } from '../../data/cases'
import type { Drive } from '../../data/products'
import { partsOf, sticksOf, type Build } from '../../lib/build'
import { Picture, sizeOf, type Millimetres } from '../Picture'
import { BoardView, OnBoard } from './BoardView'
import { coolerOn, layoutOf, type Placed } from './onBoard'
import type { Point } from '../../data/layouts'
import type { PictureName } from '../../data/pictures'

const SIZES = { atx: 'l', matx: 'm', itx: 's' } as const

/** Two sticks belong into the second and the fourth slot, counted from the processor. */
const places = (count: number, slots: number) => Array.from({ length: slots }, (_, i) => (count >= slots || (count === 1 ? i === 1 : slots === 4 ? i % 2 === 1 : true)))

/** An open case from the side, with the chosen parts in their places. Everything has the same scale. */
export function CaseView({ build, label, eager, className = '' }: { build: Build; label: string; eager?: boolean; className?: string }) {
  const { cpu, board, ram, drive, gpu, cooler, psu, case: box } = partsOf(build)
  const water = cooler?.type === 'water'
  // No case yet: one that takes the board. Only the large one has a place for a radiator.
  const size = SIZES[box?.form ?? (water ? 'atx' : board?.form) ?? 'atx']
  const inside = CASES[size]
  const name = `case-${size}-inside` as const
  const { w, h } = sizeOf(name)
  const layout = board && layoutOf(board.form)
  const stick = drive?.shape === 'M.2'

  const parts: Placed[] = layout ? [
    ...(drive && stick ? [{ name: drivePicture(drive), at: layout.m2.at(-1)!, enter: 'left' } as Placed] : []),
    ...(cooler && !(water && inside.radiator) ? [coolerOn(cooler, layout.socket)] : []),
    ...(gpu ? [{ name: gpu.pictures[1]!, at: [0, layout.slots[0]!.y], enter: 'above' } as Placed] : []),
  ] : []

  return (
    <div className={`case ${className}`} style={{ '--w': w, '--h': h } as Millimetres} role="img" aria-label={label}>
      <Picture name={name} eager={eager} className={`case__base ${box ? '' : 'is-ghost'}`} />
      {board && layout && (
        <div className="case__board" style={at(inside.board)}>
          <BoardView surface={board.form} socket={board.socket} memory={board.memory} chipIn={!!cpu} slots={places(sticksOf(build), board.dimms).map((full) => (full && ram ? ram.size : 0))} jacket parts={parts} label="" />
        </div>
      )}
      {inside.fans.map((place) => <Part key={place.join()} name="side-fan" at={place} />)}
      {water && inside.radiator && <Part name="side-radiator" at={[inside.radiator.x, inside.radiator.y]} />}
      {water && inside.radiator && board && layout && <OnBoard name={`case-pump-${board.form}`} at={[inside.board[0] + layout.socket[0], inside.board[1] + layout.socket[1]]} enter="above" />}
      {psu && <Part name={psu.pictures[2]!} at={inside.power} />}
      {drive && !stick && <Part name={drive.shape === '3.5 inch' ? 'side-disk' : drivePicture(drive)} at={drive.shape === '3.5 inch' ? inside.disk : inside.ssd} />}
    </div>
  )
}

/** The case on the floor beside a ruler. All sizes get the same room, so nothing on the page moves when another case comes. */
export const CaseStage = (props: Parameters<typeof CaseView>[0]) => (
  <div className="stage">
    <div className="stage__ruler" aria-hidden="true">{[10, 20, 30, 40].map((cm) => <span key={cm} style={{ '--at': cm * 10 } as Millimetres}>{cm}</span>)}<b>cm</b></div>
    <CaseView {...props} />
  </div>
)

const drivePicture = (drive: Drive) => drive.pictures[0]
const at = ([x, y]: Point) => ({ '--x': x, '--y': y }) as Millimetres
const Part = ({ name, at: [x, y] }: { name: PictureName; at: Point }) => <Picture name={name} className="on-board enter-above" style={at([x - sizeOf(name).margin, y - sizeOf(name).margin])} />
