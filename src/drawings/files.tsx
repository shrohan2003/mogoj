import type { ReactElement } from 'react'
import { CASES } from '../data/cases'
import { LAYOUTS } from '../data/layouts'
import { DimmSlot } from './kit/Hardware'
import { Board } from './parts/board/Board'
import { BoardSmall } from './parts/board/BoardSmall'
import { BrainPlate, DrivePlate } from './parts/board/Plates'
import { Socket, type SocketName } from './parts/board/Sockets'
import { CaseClosed, CaseFront, CaseInside, caseWidth, DiskSide } from './parts/Cases'
import { RadiatorEdge, Tower, TowerSide, Water } from './parts/Coolers'
import { BODIES, Cpu, CpuInSocket } from './parts/Cpu'
import { Dimm } from './parts/Dimm'
import { DriveScrew, HardDisk, M2Drive, Ssd25 } from './parts/Drives'
import { DriverSet, DriveScrews, Hub, NetCard, Paste, RadioCard, Strap, Ties } from './parts/Extras'
import { CaseFan, FanEdge } from './parts/Fan'
import { FlatCoolerPins, FlatCoolerScrews, FlatSidePins, FlatSideScrews } from './parts/FlatCoolers'
import { Graphics, type GraphicsProps } from './parts/Graphics'
import { CardTop, PowerPlug, PumpInCase, PumpTop, RadioTop, SataAngle, StickTop, TowerTop } from './parts/InBoard'
import { JacketDimm } from './parts/Jacket'
import { LaptopInside, SoDimmSlots, SolderedMemory } from './parts/Laptop'
import { DrivePlug, Plug } from './parts/Plugs'
import { PowerBack, PowerFan, PowerSide } from './parts/Power'
import { Lost } from './parts/Lost'
import { Rom, RomNear } from './parts/Rom'
import { SoDimm } from './parts/SoDimm'

export interface Drawing {
  name: string
  /** Size of the part itself in millimetres. */
  w: number
  h: number
  /** Room around it for shadows and parts that stick out. */
  margin: number
  /** For parts that land on the board: where their own 0, 0 lies inside the picture. */
  origin?: readonly [number, number]
  art: ReactElement
}

const SOCKETS: SocketName[] = ['AM4', 'AM5', 'LGA1200', 'LGA1700', 'LGA1851']
const CARDS: GraphicsProps[] = [{ length: 172, fans: 1, memory: '8 GB' }, { length: 242, fans: 2, memory: '12 GB' }, { length: 304, fans: 3, memory: '16 GB' }]
export const CARD_THICKNESS = [40, 44, 52]
const PROCESSORS: { name: string; socket: SocketName; lines: [string, string] }[] = [
  { name: 'cpu-am4-6', socket: 'AM4', lines: ['6 CORES', '3.6 GHz, AM4'] },
  { name: 'cpu-am4-8', socket: 'AM4', lines: ['8 CORES', '3.4 GHz, AM4'] },
  { name: 'cpu-am5-6', socket: 'AM5', lines: ['6 CORES', '3.8 GHz, AM5'] },
  { name: 'cpu-am5-8', socket: 'AM5', lines: ['8 CORES', '4.2 GHz, AM5'] },
  { name: 'cpu-1700-4', socket: 'LGA1700', lines: ['4 CORES', '3.3 GHz, LGA1700'] },
  { name: 'cpu-1700-6', socket: 'LGA1700', lines: ['6 CORES', '2.5 GHz, LGA1700'] },
  { name: 'cpu-1700-14', socket: 'LGA1700', lines: ['14 CORES', '3.5 GHz, LGA1700'] },
]
/** From the processor to the plugs of the radiator behind the front of the large case. */
const toRadiator = (form: 'atx' | 'matx' | 'itx') => {
  const { board, radiator } = CASES.l
  const { socket } = LAYOUTS[form]
  return { x: radiator!.x - board[0] - socket[0], y: radiator!.y + 8 - board[1] - socket[1] }
}
const centre = (w: number, h: number, art: ReactElement) => <g transform={`translate(${w / 2} ${h / 2})`}>{art}</g>
const id = (socket: SocketName) => socket.toLowerCase()

/** Pictures of the parts as they are sold. */
const SHOP: Drawing[] = [
  { name: 'dimm-ddr4-8', w: 133.35, h: 31.25, margin: 5, art: <Dimm generation="DDR4" chips={4} label={{ size: '8 GB', speed: 'DDR4-3200', timing: 'CL22 · 1.2 V · 288 contacts' }} /> },
  { name: 'dimm-ddr4-16', w: 133.35, h: 31.25, margin: 5, art: <Dimm generation="DDR4" chips={8} label={{ size: '16 GB', speed: 'DDR4-3200', timing: 'CL22 · 1.2 V · 288 contacts' }} /> },
  { name: 'dimm-ddr5-16', w: 133.35, h: 31.25, margin: 5, art: <Dimm generation="DDR5" chips={8} label={{ size: '16 GB', speed: 'DDR5-5600', timing: 'CL46 · 1.1 V · 288 contacts' }} /> },
  { name: 'jacket-ddr4-8', w: 133.35, h: 31.25, margin: 5, art: <JacketDimm generation="DDR4" size="8 GB" speed="DDR4-3200 CL16" /> },
  { name: 'jacket-ddr4-16', w: 133.35, h: 31.25, margin: 5, art: <JacketDimm generation="DDR4" size="16 GB" speed="DDR4-3200 CL16" /> },
  { name: 'jacket-ddr5-16', w: 133.35, h: 31.25, margin: 5, art: <JacketDimm generation="DDR5" size="16 GB" speed="DDR5-6000 CL30" /> },
  { name: 'jacket-ddr5-32', w: 133.35, h: 31.25, margin: 5, art: <JacketDimm generation="DDR5" size="32 GB" speed="DDR5-6000 CL30" /> },
  { name: 'so-ddr4-8', w: 69.6, h: 30, margin: 4, art: <SoDimm generation="DDR4" size="8 GB" speed="DDR4-3200" /> },
  { name: 'so-ddr4-16', w: 69.6, h: 30, margin: 4, art: <SoDimm generation="DDR4" size="16 GB" speed="DDR4-3200" /> },
  { name: 'so-ddr5-16', w: 69.6, h: 30, margin: 4, art: <SoDimm generation="DDR5" size="16 GB" speed="DDR5-5600" /> },
  { name: 'm2-nvme3-1', w: 80, h: 22, margin: 4, art: <M2Drive bus="NVMe" size="1 TB" line="NVMe 3.0" /> },
  { name: 'm2-nvme4-1', w: 80, h: 22, margin: 4, art: <M2Drive bus="NVMe" size="1 TB" line="NVMe 4.0" spreader /> },
  { name: 'm2-nvme4-2', w: 80, h: 22, margin: 4, art: <M2Drive bus="NVMe" size="2 TB" line="NVMe 4.0" spreader /> },
  { name: 'm2-sata-500', w: 80, h: 22, margin: 4, art: <M2Drive bus="SATA" size="500 GB" line="M.2 SATA" /> },
  { name: 'ssd-500', w: 69.85, h: 100, margin: 6, art: <Ssd25 size="500 GB" /> },
  { name: 'ssd-1', w: 69.85, h: 100, margin: 6, art: <Ssd25 size="1 TB" /> },
  { name: 'hdd-2', w: 101.6, h: 147, margin: 8, art: <HardDisk size="2 TB" /> },
  { name: 'hdd-4', w: 101.6, h: 147, margin: 8, art: <HardDisk size="4 TB" /> },
  ...PROCESSORS.map(({ name, socket, lines }, i): Drawing => ({ name, w: BODIES[socket].w, h: BODIES[socket].h, margin: 3, art: centre(BODIES[socket].w, BODIES[socket].h, <Cpu socket={socket} lines={lines} seed={i + 3} />) })),
  ...CARDS.map((card): Drawing => ({ name: `gpu-${card.fans}`, w: card.length, h: 120, margin: 13, art: <Graphics {...card} /> })),
  { name: 'tower', w: 125, h: 155, margin: 8, art: <Tower /> },
  { name: 'tower-side', w: 76, h: 155, margin: 8, art: <TowerSide /> },
  { name: 'flat', w: 95, h: 95, margin: 8, art: <g transform="translate(47.5 47.5)"><FlatCoolerPins /></g> },
  { name: 'flat-side', w: 95, h: 60, margin: 8, art: <FlatSidePins /> },
  { name: 'flat-am', w: 102, h: 104, margin: 8, art: <g transform="translate(51 52)"><FlatCoolerScrews /></g> },
  { name: 'flat-am-side', w: 95, h: 67, margin: 8, art: <FlatSideScrews /> },
  { name: 'water', w: 300, h: 201, margin: 10, art: <Water /> },
  { name: 'fan-120', w: 120, h: 120, margin: 8, art: <CaseFan size={120} /> },
  { name: 'fan-140', w: 140, h: 140, margin: 8, art: <CaseFan size={140} blades={11} /> },
  { name: 'fan-120-side', w: 25, h: 120, margin: 8, art: <FanEdge size={120} /> },
  { name: 'fan-140-side', w: 25, h: 140, margin: 8, art: <FanEdge size={140} /> },
  { name: 'paste', w: 102, h: 21, margin: 6, art: <Paste /> },
  ...([[450, 125], [550, 140], [750, 160]] as const).flatMap(([watts, depth]): Drawing[] => [
    { name: `psu-${watts}`, w: 150, h: depth, margin: 8, art: <PowerFan watts={watts} depth={depth} /> },
    { name: `psu-${watts}-side`, w: depth, h: 86, margin: 6, art: <PowerSide watts={watts} depth={depth} /> },
  ]),
  { name: 'plug-board', w: 52.1, h: 12.7, margin: 2, art: <Plug name="board" /> },
  { name: 'plug-cpu', w: 18.5, h: 12.7, margin: 2, art: <Plug name="cpu" /> },
  { name: 'plug-card', w: 18.5, h: 12.7, margin: 2, art: <Plug name="card" /> },
  { name: 'plug-sata', w: 24.6, h: 5.4, margin: 2, art: <DrivePlug /> },
  { name: 'psu-back', w: 150, h: 86, margin: 8, art: <PowerBack /> },
  ...(['l', 'm', 's'] as const).flatMap((size): Drawing[] => [
    { name: `case-${size}`, w: CASES[size].w, h: CASES[size].h + 12, margin: 14, art: <CaseClosed size={size} /> },
    { name: `case-${size}-front`, w: caseWidth(size), h: CASES[size].h + 12, margin: 14, art: <CaseFront size={size} /> },
    { name: `case-${size}-inside`, w: CASES[size].w, h: CASES[size].h + 12, margin: 14, art: <CaseInside size={size} /> },
  ]),
  { name: 'wifi', w: 135, h: 162, margin: 6, art: <RadioCard /> },
  { name: 'net', w: 78, h: 102, margin: 14, art: <NetCard /> },
  { name: 'hub', w: 112, h: 54, margin: 30, art: <Hub /> },
  { name: 'driver-set', w: 150, h: 78, margin: 8, art: <DriverSet /> },
  { name: 'strap', w: 184, h: 60, margin: 6, art: <Strap /> },
  { name: 'ties', w: 160, h: 60, margin: 6, art: <Ties /> },
  { name: 'm2-screws', w: 28, h: 6.4, margin: 1, art: <DriveScrews /> },
  { name: 'lost', w: 162, h: 62, margin: 5, art: <Lost /> },
  { name: 'rom', w: 7.9, h: 5.3, margin: 1, art: <Rom /> },
  { name: 'rom-near', w: 16, h: 16, margin: 0, art: <RomNear /> },
]

/** Boards without sockets and memory slots, and everything that is laid on them. */
const BOARD: Drawing[] = [
  { name: 'base-atx', w: 243.84, h: 304.8, margin: 6, art: <><Board form="atx" /><BrainPlate {...LAYOUTS.atx.plate} /><DrivePlate x={LAYOUTS.atx.m2[0]![0]} y={LAYOUTS.atx.m2[0]![1]} /></> },
  { name: 'base-matx', w: 243.84, h: 243.84, margin: 6, art: <><Board form="matx" /><BrainPlate {...LAYOUTS.matx.plate} /></> },
  { name: 'base-itx', w: 170, h: 170, margin: 6, art: <><BoardSmall /><BrainPlate {...LAYOUTS.itx.plate} /></> },
  { name: 'base-laptop', w: 340, h: 232, margin: 8, art: <LaptopInside /> },
  ...SOCKETS.map((name): Drawing => ({ name: `socket-${id(name)}`, w: 96, h: 100, margin: 0, origin: [48, 50], art: centre(96, 100, <Socket name={name} />) })),
  ...SOCKETS.map((socket, i): Drawing => ({ name: `chip-${id(socket)}`, w: 42, h: 47, margin: 0, origin: [21, 23.5], art: centre(42, 47, <CpuInSocket socket={socket} lines={['MOGOJ', socket]} seed={i + 20} />) })),
  ...(['DDR4', 'DDR5'] as const).flatMap((generation): Drawing[] => [
    { name: `slot-${generation.toLowerCase()}`, w: 12, h: 156, margin: 0, origin: [5, 7], art: <g transform="translate(5 7)"><DimmSlot x={0} y={0} generation={generation} /></g> },
    { name: `stick-${generation.toLowerCase()}`, w: 18, h: 146, margin: 0, origin: [6, 1], art: <g transform="translate(6 1)"><StickTop line={`MOGOJ ${generation}`} /></g> },
    { name: `slots-so-${generation.toLowerCase()}`, w: 84, h: 82, margin: 0, art: <g transform="translate(-15 -26)"><SoDimmSlots generation={generation} /></g> },
  ]),
  { name: 'stick-bare', w: 14, h: 146, margin: 0, origin: [5, 1], art: <g transform="translate(5 1)"><StickTop jacket={false} line="" /></g> },
  { name: 'slots-soldered', w: 84, h: 82, margin: 0, art: <g transform="translate(-15 -26)"><SolderedMemory /></g> },
  { name: 'top-tower', w: 92, h: 132, margin: 0, origin: [45, 62], art: <g transform="translate(45 62)"><TowerTop /></g> },
  { name: 'top-flat', w: 104, h: 104, margin: 0, origin: [51, 51], art: <g transform="translate(51 51)"><FlatCoolerPins /></g> },
  { name: 'top-flat-am', w: 108, h: 112, margin: 0, origin: [53, 55], art: <g transform="translate(53 55)"><FlatCoolerScrews /></g> },
  { name: 'top-pump', w: 104, h: 140, margin: 0, origin: [38, 98], art: <g transform="translate(38 98)"><PumpTop /></g> },
  ...CARDS.map(({ length, fans }): Drawing => ({ name: `top-gpu-${fans}`, w: length + 12, h: CARD_THICKNESS[fans - 1]! + 20, margin: 0, origin: [4, 9], art: <g transform="translate(4 9)"><CardTop length={length} thick={CARD_THICKNESS[fans - 1]!} fans={fans} /></g> })),
  { name: 'top-radio', w: 90, h: 30, margin: 0, origin: [12, 10], art: <g transform="translate(12 10)"><RadioTop /></g> },
  { name: 'top-plug', w: 46, h: 62, margin: 0, origin: [2, 3], art: <g transform="translate(2 3)"><PowerPlug /></g> },
  { name: 'top-sata', w: 19, h: 20, margin: 0, origin: [-7, 2], art: <g transform="translate(-7 2)"><SataAngle /></g> },
  { name: 'top-screw', w: 8, h: 8, margin: 0, origin: [4, 4], art: <g transform="translate(4 -7)"><DriveScrew /></g> },
  { name: 'side-fan', w: 25, h: 120, margin: 3, art: <FanEdge size={120} /> },
  ...(['atx', 'matx', 'itx'] as const).map((form): Drawing => {
    const to = toRadiator(form)
    return { name: `case-pump-${form}`, w: to.x + 44, h: 54 - to.y, margin: 0, origin: [38, 12 - to.y], art: <g transform={`translate(38 ${12 - to.y})`}><PumpInCase {...to} /></g> }
  }),
  { name: 'side-radiator', w: 27, h: 277, margin: 3, art: <RadiatorEdge /> },
  { name: 'side-disk', w: 147, h: 26, margin: 5, art: <DiskSide /> },
]

export const DRAWINGS: Drawing[] = [...SHOP, ...BOARD]
