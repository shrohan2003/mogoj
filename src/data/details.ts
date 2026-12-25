import { CASES } from './cases'
import { LAYOUTS, type Point } from './layouts'
import type { Board, Case, Cooler, Cpu, Drive, Fan, Gpu, Product, Psu, Ram, Talk, Tool } from './products'

/** A place on a drawing that is worth a closer look. */
export interface Detail {
  /** Millimetres from the corner of the part. */
  at: Point
  /** The dot stands next to the place, so that it does not hide it. */
  beside?: 'below' | 'left' | 'right'
  title: string
  text: string
}

const CONTACTS = { DIMM: { DDR4: 288, DDR5: 288 }, 'SO-DIMM': { DDR4: 260, DDR5: 262 } } as const

function ofRam({ form, memory, size, sticks, cl, volts }: Ram): Detail[] {
  const contacts = CONTACTS[form][memory]
  const other = memory === 'DDR4' ? 'DDR5' : 'DDR4'
  if (form === 'SO-DIMM') {
    return [
      { at: [memory === 'DDR4' ? 38.4 : 33.2, 30], beside: 'below', title: 'The notch', text: `On ${other} it sits in another place. The wrong stick stops here, and no force in the world helps.` },
      { at: [memory === 'DDR4' ? 59.2 : 60.6, 20], title: 'Memory chips', text: size > 8 ? 'Four here and four on the back, 2 GB in each.' : 'Four of them, 2 GB in each.' },
      { at: [69.6, 10], beside: 'right', title: 'Cut-out for the spring', text: 'Push the stick in at an angle, then press it flat. A small spring on each side holds it here.' },
      { at: [9, 30], beside: 'below', title: `${contacts} gold contacts`, text: `A desktop stick has 288 and is twice as long. The two never swap places.` },
    ]
  }
  const notch: Detail = memory === 'DDR4'
    ? { at: [72.3, 31.2], beside: 'below', title: 'The notch', text: '72 mm from the left end. On DDR5 it sits 4 mm further left, so the wrong stick never goes in.' }
    : { at: [68.1, 31.2], beside: 'below', title: 'The notch', text: '68 mm from the left end. On DDR4 it sits 4 mm further right, so the wrong stick never goes in.' }
  const clip: Detail = { at: [133.3, 15.2], beside: 'right', title: 'Cut-out for the clip', text: 'Press the stick straight down until the clips of the slot snap in here. You can hear it.' }
  const gold: Detail = { at: [20, 31.2], beside: 'below', title: '288 gold contacts', text: '144 on each side. Hold the stick at its edges and leave the gold alone.' }
  if (sticks === 2 || volts > 1.2) {
    return [
      gold,
      { at: [94, 5.6], title: 'A jacket of aluminium', text: 'It takes the heat from the chips under it. The stick is not quicker because of it, but it stays cooler.' },
      notch,
      { at: [81, 21.6], beside: 'right', title: `CL${cl}`, text: `After ${cl} beats the first answer comes. It runs like this at ${volts} volts: switch on the memory profile in the BIOS once.` },
      clip,
    ]
  }
  return [
    gold,
    { at: [size === 8 ? 36.6 : 34, 22.4], beside: 'below', title: size === 8 ? 'Four memory chips' : 'Eight memory chips', text: `2 GB in each of them. Together that is ${size} GB.` },
    notch,
    memory === 'DDR4'
      ? { at: [77.6, 13.4], beside: 'below', title: 'A tiny name card', text: 'This chip tells the board how fast the stick can go. You never have to set anything.' }
      : { at: [73.4, 18.6], beside: 'below', title: 'Its own power station', text: 'DDR5 makes its voltage here, on the stick. DDR4 still gets it ready made from the board.' },
    clip,
  ]
}

function ofDrive({ shape, bus, gen, size }: Drive): Detail[] {
  if (shape === 'M.2') {
    const screw: Detail = { at: [0, 11], beside: 'left', title: 'Half a hole', text: 'One tiny screw holds the stick down here. It is the one everybody loses.' }
    const flash: Detail = { at: [38.6, 14.8], title: 'Flash under the sticker', text: `Your files live in these chips, also without power.${bus === 'SATA' ? '' : ' The sticker helps to spread the heat, so leave it on.'}` }
    if (bus === 'SATA') {
      return [
        screw,
        flash,
        { at: [55, 17.2], beside: 'below', title: 'The librarian', text: 'This chip decides where every file goes, and it never forgets the place.' },
        { at: [80, 5.4], beside: 'right', title: 'Two notches', text: 'The sign of a SATA stick. It fits into most M.2 slots, but not every slot understands it.' },
      ]
    }
    return [
      screw,
      gen === 4 ? { at: [30, 17], title: 'A plate of aluminium', text: 'Quick drives get warm. The plate spreads the heat, and a slot with its own heat sink helps too.' } : flash,
      { at: [80, 17.1], beside: 'right', title: 'One notch', text: 'The sign of an NVMe stick. It talks straight to the processor and does not take the long way over a SATA cable.' },
    ]
  }
  if (shape === '2.5 inch') {
    return [
      { at: [2.9, 91.4], beside: 'below', title: 'Holes for small screws', text: 'Four on the back, four more at the sides. In a laptop it often just slides into a frame.' },
      { at: [20, 100], beside: 'below', title: 'The short comb: data', text: 'Seven contacts. A thin flat cable brings them to the board.' },
      { at: [42, 100], beside: 'below', title: 'The long comb: power', text: '15 contacts, fed by the power supply.' },
      { at: [69.8, 52], beside: 'right', title: '7 mm thin', text: 'There is no moving part inside. You can shake it and it does not care.' },
    ]
  }
  return [
    { at: [28, 147], beside: 'below', title: 'Data and power', text: 'The same two combs as on an SSD. This disk also needs 12 volts, so it never runs in a laptop.' },
    { at: [39, 104.6], beside: 'left', title: 'The breathing hole', text: 'The arm flies over the plate on a film of air that is thinner than a hair. Never put tape on this hole.' },
    { at: [91.8, 51], title: 'Here the plate turns', text: 'You see its edge through the lid. 7,200 times a minute, that is the hum you hear.' },
    { at: [76.4, 107], title: 'Here the arm turns', text: `It swings to every single file. With ${size / 1000} TB of small files that takes its time, and that is why an SSD wins.` },
  ]
}

const UNDER: Record<Cpu['socket'], [string, string]> = {
  AM4: ['1,331 pins below', 'Thin as needles. Hold the processor at its edges and never press it into the socket: it drops in by itself.'],
  AM5: ['1,718 flat pads below', 'The pins stand in the socket now. Never touch them, a bent one costs the whole board.'],
  LGA1200: ['1,200 flat pads below', 'The number is the name of the socket. The pins stand in the socket: do not touch them.'],
  LGA1700: ['1,700 flat pads below', 'The number is the name of the socket. The pins stand in the socket: do not touch them.'],
  LGA1851: ['1,851 flat pads below', 'The number is the name of the socket. The pins stand in the socket: do not touch them.'],
}
function ofCpu({ socket, cores, tdp }: Cpu): Detail[] {
  const flat = socket.startsWith('LGA')
  const [title, text] = UNDER[socket]
  return [
    { at: [1.8, flat ? 45 : 40], beside: 'below', title: 'The golden corner', text: 'The socket has the same triangle. Corner on corner, let it sink in, close the lever.' },
    { at: flat ? [7.6, 24.4] : [9.4, 21.6], title: `${cores} cores`, text: `${cores} workers in one house. A film export keeps all of them busy, a text only one.` },
    { at: [30, flat ? 33 : 32], title: 'The metal lid', text: `Up to ${tdp} watts of heat go through it into the cooler. A pea of paste belongs right in the middle.` },
    { at: flat ? [37.5, 14] : [40, 20], beside: 'right', title, text },
  ]
}

const ofGpu = ({ length, plugs, watts }: Gpu): Detail[] => [
  { at: [0.4, 60], title: 'The metal bracket', text: 'It is screwed to the case and carries the weight. The plugs for your screens sit behind it.' },
  { at: [85, 119.2], beside: 'below', title: 'The gold edge', text: `It goes into the long slot, which gives 75 watts. ${plugs ? `This card wants up to ${watts}.` : 'That is all this card needs.'}` },
  ...(plugs ? [{ at: [length - (plugs === 1 ? 37 : 47.5), 3.4] as Point, title: plugs === 1 ? 'One 8-pin plug' : 'Two 8-pin plugs', text: `${plugs === 1 ? 'A' : 'Each'} cable from the power supply brings up to 150 watts more. Without ${plugs === 1 ? 'it' : 'both'} the screen stays black.` }] : []),
  { at: [length, 60], beside: 'right' as const, title: `${length} mm to here`, text: 'Measure your case from the metal at the back to the first thing in the way.' },
]

function ofCooler({ type, height, feet }: Cooler): Detail[] {
  if (type === 'flat') {
    return [
      feet?.by === 'screws'
        ? { at: [24, 103.2], beside: 'below', title: 'Four screws with springs', text: `They stand ${feet.apart} apart. Some boards have two plastic bars in this place. Take those off first and keep the metal plate behind the board.` }
        : { at: [8.5, 91], beside: 'below', title: 'Four push pins', text: `They stand ${feet?.apart} apart. Press them in crosswise, first one corner, then the one across.` },
      { at: [60, 74], title: 'The fan', text: 'It blows the air down through the fins, and a little of it cools the board around the processor too.' },
      { at: feet?.by === 'screws' ? [101.8, 52] : [94.6, 47.5], beside: 'right', title: `Only ${height} mm high`, text: 'It fits under every side panel, also in the small case.' },
    ]
  }
  if (type === 'tower') {
    return [
      { at: [15.4, 128], title: 'Four copper pipes', text: 'A little water inside turns to steam at the bottom and back to water at the top. That carries heat better than solid copper.' },
      { at: [36, 88], title: 'A 120 mm fan', text: 'Big fans turn slowly, and slow fans are quiet.' },
      { at: [61, 155], beside: 'below', title: 'The copper foot', text: 'It sits on the processor. Peel off the film first, most people forget it once.' },
      { at: [122.4, 60], title: 'A wire clip', text: 'Pull it off and the fan comes away. Cleaning takes two minutes.' },
    ]
  }
  return [
    { at: [7, 60], title: 'The radiator', text: 'Two fans push air through it. It is 277 mm long and 27 mm thick, plus 25 mm for the fans.' },
    { at: [140, 199], beside: 'below', title: 'The pump', text: 'It sits on the processor and keeps the water moving. You hear it only at night.' },
    { at: [283, 92], title: 'Two hoses', text: 'One brings cold water, one takes warm water away. They are closed for good, nothing to fill up.' },
  ]
}

const ofFan = ({ size, rpm }: Fan): Detail[] => [
  { at: [7.5, size - 4.8], beside: 'below', title: `Holes ${size === 120 ? '105' : '124.5'} mm apart`, text: `That is what makes it a ${size} mm fan. Look at your case, the number is often printed next to the holes.` },
  { at: [size * 0.42, size * 0.8], title: `Up to ${rpm.toLocaleString('en-IN')} turns a minute`, text: 'The board slows it down when there is little to do.' },
  { at: [size * 0.8, size * 0.6], title: 'Air comes in here', text: 'It leaves on the other side, where the struts are. In front it blows in, at the back it blows out.' },
]

const ofPsu = ({ watts, length, plugs }: Psu): Detail[] => [
  { at: [44, length - 10.6], title: `${watts} watts`, text: 'This is the most it can give, not what it takes. A quiet evening of browsing needs about 60.' },
  { at: [75, length / 2 + 46], title: 'It breathes here', text: 'Most cases have a filter in the floor below it. Pull it out twice a year and wash it.' },
  { at: [101, length], beside: 'below', title: `${length} mm deep`, text: `The cables start here, with ${plugs === 1 ? 'one plug' : `${plugs === 2 ? 'two' : 'four'} plugs`} for graphics cards. Leave them a hand of room.` },
]

function ofCase({ form, card, cooler }: Case): Detail[] {
  const inside = CASES[form === 'atx' ? 'l' : form === 'matx' ? 'm' : 's']
  const { holes, slots, socket } = LAYOUTS[form]
  const [bx, by] = inside.board
  // The lowest hole in the middle row, and beside it a way down that is free of the lettering.
  const [hx, hy] = holes[{ atx: 7, matx: 7, itx: 3 }[form]]!
  const free = { atx: 160, matx: 152, itx: 138 }[form]
  return [
    { at: [0, by + slots[0]!.y + (form === 'itx' ? 6 : 24)], beside: 'left', title: 'Covers at the back', text: 'Take one off for every card you put in. Keep it, you may want it back.' },
    { at: [bx + hx, by + hy + 2], beside: 'below', title: 'Golden posts', text: 'The board stands on them and never touches the metal behind it. One screw for each.' },
    { at: [free, by + socket[1]], title: `${cooler} mm for the cooler`, text: 'From the processor to the side panel. A cooler that is higher keeps the panel open.' },
    { at: [inside.w, inside.h * 0.5], beside: 'right', title: 'Air comes in here', text: `The front is full of small holes. From the back to the fans behind it a graphics card has ${card} mm.` },
  ]
}

const ofTalk = ({ slug }: Talk): Detail[] =>
  slug === 'wifi-card' ? [
    { at: [46, 131], beside: 'below', title: 'Gold threads', text: 'The aerials screw on from outside, after the card sits in the case.' },
    { at: [11, 62], title: 'Two aerials', text: 'One upright, one to the side. Metal swallows Wi-Fi, so do not hide them behind the case.' },
    { at: [105, 151.6], beside: 'below', title: 'The short edge', text: 'It goes into any PCIe slot, a short or a long one.' },
  ] : slug === 'network-card' ? [
    { at: [-3, 47], beside: 'left', title: 'The network plug', text: 'The same plug as always, 2.5 times as quick as the old one. Your router must keep up.' },
    { at: [50, 91.6], beside: 'below', title: 'The short edge', text: 'It goes into any PCIe slot, a short or a long one.' },
    { at: [69.3, 45.2], beside: 'below', title: 'Another real ROM', text: 'The card keeps its own name in here. Every network card in the world has a different one.' },
  ] : [
    { at: [79.1, 16.6], beside: 'below', title: 'Four USB plugs', text: 'For mouse, keyboard, printer and stick. They share one line, so two quick drives wait for each other.' },
    { at: [65, 52.8], beside: 'below', title: 'One plug to the PC', text: 'It also brings the power for everything on the hub.' },
    { at: [96, 6.6], beside: 'below', title: 'A small light', text: 'On means that the PC has seen it.' },
  ]

const ofTool = ({ slug }: Tool): Detail[] =>
  slug === 'screwdriver-set' ? [
    { at: [12, 18], beside: 'left', title: 'The handle', text: 'Thick at the back for force, thin in front for speed.' },
    { at: [47, 53], beside: 'below', title: 'Gold rings: the ones you need', text: 'PH2 for the case, PH1 for drives, PH0 for the M.2 screw. The others are for the rest of the house.' },
    { at: [137, 18], beside: 'right', title: 'A magnetic tip', text: 'The screw hangs on and comes back up. It does no harm to an SSD.' },
  ] : slug === 'anti-static-strap' ? [
    { at: [30, 52.4], beside: 'below', title: 'A band with silver thread', text: 'It must touch your skin, not the sleeve.' },
    { at: [100, 36.6], beside: 'below', title: 'A cord that slows things down', text: 'A resistor of one million ohms lets the charge flow off gently.' },
    { at: [166, 36], beside: 'below', title: 'A clip', text: 'It bites into bare metal of the case. Paint does not count.' },
  ] : slug === 'cable-ties' ? [
    { at: [7, 35.8], beside: 'below', title: 'One way only', text: 'Pull it tight and it never comes back. Cut it with small scissors, away from the cables.' },
    { at: [120, 46.6], beside: 'below', title: 'Teeth', text: 'Cables behind the board, air in front of it. That alone makes a PC a little cooler.' },
  ] : [
    { at: [3, 5.6], beside: 'below', title: 'A cross for PH0', text: 'A bigger driver turns the cross into a circle. Take the smallest one in the set.' },
    { at: [18.5, 5.4], beside: 'below', title: 'M2 × 3 mm', text: 'Two millimetres thick, three long. Lay a white cloth under the board before you start.' },
    { at: [25.4, 6.2], beside: 'below', title: 'The post', text: 'It goes into the board first and lifts the end of the drive to the right height.' },
  ]

/** Everything but the boards. They explain themselves with the words that are printed on them, see tour.ts. */
export type Part = Exclude<Product, Board>

/** What an expert would point at, from left to right. */
export function detailsOf(product: Part): Detail[] {
  const list = ((): Detail[] => {
    switch (product.kind) {
      case 'ram': return ofRam(product)
      case 'drive': return ofDrive(product)
      case 'cpu': return ofCpu(product)
      case 'gpu': return ofGpu(product)
      case 'cooler': return ofCooler(product)
      case 'fan': return ofFan(product)
      case 'psu': return ofPsu(product)
      case 'case': return ofCase(product)
      case 'talk': return ofTalk(product)
      case 'tool': return ofTool(product)
      case 'paste': return [
        { at: [2, 13.6], beside: 'below', title: 'Put the cap back', text: 'Closed and cool it stays good for years.' },
        { at: [17, 18.6], beside: 'below', title: 'Grey and thick', text: 'It does not conduct electricity, so a small accident is no disaster.' },
        { at: [100, 20.8], beside: 'below', title: 'Press gently', text: 'A drop as big as a pea in the middle of the processor is enough. More only makes a mess.' },
      ]
    }
  })()
  return list.sort((a, b) => a.at[0] - b.at[0])
}
