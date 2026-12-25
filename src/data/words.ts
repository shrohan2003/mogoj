import type { PictureName } from './pictures'

export interface Word {
  id: string
  word: string
  /** What the letters stand for, or what people say instead. */
  long: string
  text: string
  /** A drawing of the real thing, or one of the little sketches. */
  picture?: PictureName
  sketch?: 'desk' | 'cupboard' | 'note'
  /** Where it is in the shop. */
  link?: readonly [text: string, to: string]
}

export const WORDS: readonly Word[] = [
  { id: 'ram', word: 'RAM', long: 'Random access memory', sketch: 'desk', text: 'RAM is the desk. What you work on right now lies here. More RAM means a bigger desk, so more tabs and programs stay open at once. Switch the PC off and the desk is empty.', link: ['All RAM', '/shop?for=remember'] },
  { id: 'storage', word: 'Storage', long: 'SSD or hard disk', sketch: 'cupboard', text: 'Storage is the cupboard. Photos, films, programs and the system itself stay in it, also without power. When a shop writes “8/256 GB”, the 8 is the desk and the 256 is the cupboard.', link: ['All storage', '/shop?for=keep'] },
  { id: 'rom', word: 'ROM', long: 'Read only memory', sketch: 'note', text: 'ROM is the note on the cupboard door that says how to wake up. It sits in one small chip on the board, and nobody buys it. In many shops people say ROM and mean storage. We know what you mean.', link: ['You probably want storage', '/shop?for=keep'] },
  { id: 'ssd', word: 'SSD', long: 'Solid state drive', picture: 'ssd-500', text: 'A cupboard without a moving part. It finds every file at once, reads about 550 MB in a second with a cable and up to 7,000 as a stick. The best thing you can do for an old PC.', link: ['SSDs', '/shop?for=keep'] },
  { id: 'hdd', word: 'HDD', long: 'Hard disk drive', picture: 'hdd-2', text: 'A cupboard with a turning plate and a small arm that runs to every file. Slow, about 200 MB in a second, but a lot of room for little money. Good for films, not for the system.', link: ['Hard disks', '/shop?for=keep&only=3.5%20inch'] },
  { id: 'nvme', word: 'NVMe', long: 'The quick language of SSDs', picture: 'm2-nvme4-1', text: 'An SSD that talks straight to the processor. Version 3.0 reads about 3,500 MB in a second, 4.0 about 7,000. For writing letters you will not feel the difference, for cutting films you will.', link: ['NVMe sticks', '/shop?for=keep&only=M.2%20NVMe'] },
  { id: 'sata', word: 'SATA', long: 'The older language, with a cable', picture: 'ssd-1', text: 'The flat cable between a drive and the board. It ends at about 550 MB in a second. That is still three times as quick as a hard disk, and nearly every desktop of the last fifteen years has it.', link: ['SATA drives', '/shop?for=keep&only=2.5%20inch,M.2%20SATA,3.5%20inch'] },
  { id: 'm2', word: 'M.2', long: 'Say: M dot two', picture: 'm2-sata-500', text: 'Only the shape of a stick and its slot: 22 mm wide, mostly 80 mm long, so it is called 2280. An M.2 stick can speak NVMe or SATA. They look nearly the same, so read the name.', link: ['M.2 sticks', '/shop?for=keep&only=M.2%20NVMe,M.2%20SATA'] },
  { id: 'cpu', word: 'CPU', long: 'Processor', picture: 'cpu-am4-6', text: 'The part that thinks. It works through everything you click, some billion small steps in a second.', link: ['Processors', '/shop?for=think'] },
  { id: 'core', word: 'Core', long: 'A thinker inside the processor', picture: 'cpu-am5-8', text: 'A processor with six cores can do six things at the same time. Six are enough for most people. Video work likes eight and more.' },
  { id: 'socket', word: 'Socket', long: 'The seat of the processor', picture: 'socket-am4', text: 'The square place on the board. It has a name like AM4, AM5 or LGA1700. Only a processor with the same name goes in. An LGA number simply counts the contacts.', link: ['Boards', '/shop?for=connect'] },
  { id: 'gpu', word: 'GPU', long: 'Graphics card', picture: 'gpu-1', text: 'It draws the picture for your screen. Many processors have a small one inside that is enough for office and films. Games want a card of their own.', link: ['Graphics cards', '/shop?for=see'] },
  { id: 'psu', word: 'PSU', long: 'Power supply', picture: 'psu-450', text: 'The box with the fan and all the cables. It turns 220 volts into 12, 5 and 3.3. A cheap one without a name can take the whole PC with it when it dies, so do not save here.', link: ['Power supplies', '/shop?for=feed'] },
  { id: 'mainboard', word: 'Mainboard', long: 'Motherboard', picture: 'base-matx', text: 'The big board that everything plugs into. It decides which processor and which RAM you can use. ATX, micro-ATX and mini-ITX are its three sizes: 305, 244 and 170 mm long.', link: ['Boards', '/shop?for=connect'] },
  { id: 'ddr', word: 'DDR4, DDR5', long: 'Double data rate, 4th and 5th kind', picture: 'dimm-ddr5-16', text: 'Two generations of RAM. They look alike, but the notch sits in another place. Your board takes one of them, never both. DDR5 is quicker, and also dearer.', link: ['RAM', '/shop?for=remember'] },
  { id: 'dimm', word: 'DIMM', long: 'The long stick', picture: 'dimm-ddr4-16', text: 'RAM for desktops: 133 mm long, 288 contacts. When a shop only says RAM, it mostly means this one.', link: ['RAM for desktops', '/shop?for=remember&only=Desktop'] },
  { id: 'so-dimm', word: 'SO-DIMM', long: 'The short stick', picture: 'so-ddr4-8', text: 'RAM for laptops: only 70 mm long. In many thin laptops there is no stick at all, the RAM is soldered to the board and stays as it is.', link: ['RAM for laptops', '/shop?for=remember&only=Laptop'] },
  { id: 'dual-channel', word: 'Dual channel', long: 'Two equal sticks as a pair', picture: 'jacket-ddr4-8', text: 'With two equal sticks the board reads from both at once, like carrying with two hands. So 2 × 8 GB is quicker than 1 × 16 GB.', link: ['Pairs', '/shop?for=remember&only=Pair'] },
  { id: 'cl', word: 'CL', long: 'CAS latency', picture: 'jacket-ddr5-16', text: 'How many beats the RAM needs before the first answer comes. CL16 is quicker than CL22 at the same speed. In daily work nobody feels it. Buy more GB first.' },
  { id: 'mts', word: 'MT/s', long: 'The speed of RAM', picture: 'jacket-ddr4-16', text: 'Millions of transfers in a second. DDR4-3200 means 3,200 of them. Shops also write MHz and mean the same number. Different sticks together all run at the speed of the slowest.' },
  { id: 'tdp', word: 'TDP', long: 'Thermal design power', picture: 'tower-side', text: 'The heat, in watts, that the cooler has to carry away. A processor with 65 watts is happy under a small cooler, one with 125 wants a tower.', link: ['Coolers', '/shop?for=cool'] },
  { id: 'bios', word: 'BIOS', long: 'Also called UEFI', picture: 'rom-near', text: 'The small program in the real ROM. It wakes everything up and then hands over to the system. Press Del or F2 right after switching on and you are in it.' },
  { id: 'pcie', word: 'PCIe', long: 'The slots for cards', picture: 'top-gpu-1', text: 'The long slot is for the graphics card, the short ones are for Wi-Fi or network. A short card also works in a long slot, the other way round it does not fit.', link: ['Cards for the short slot', '/shop?for=talk'] },
  { id: 'paste', word: 'Thermal paste', long: 'Between processor and cooler', picture: 'paste', text: 'Two flat pieces of metal never touch everywhere. The paste fills the tiny gaps so that the heat can cross. It dries out after four or five years.', link: ['Paste', '/shop?for=cool&only=Paste'] },
  { id: 'watt', word: 'Watt', long: 'How much it eats', picture: 'psu-back', text: 'An office PC takes about 60 watts, a gaming PC 300 to 450. The number on a power supply is only the most it can give. More watts do not make a PC quicker.' },
  { id: 'gb-tb', word: 'GB and TB', long: 'Gigabyte and terabyte', picture: 'hdd-4', text: '1 TB is 1,000 GB. Two hours of film in Full HD take about 5 GB, 200 photos from a phone about 1. RAM is counted in GB, the cupboard in hundreds of GB or in TB.' },
]
