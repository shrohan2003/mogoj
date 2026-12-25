/** Line drawings in the manner of a silkscreen: white outlines, corners cut at 45 degrees, gold where current flows. */
const Sketch = ({ w, h, white, gold }: { w: number; h: number; white: string; gold?: string }) => (
  <svg className="sketch" viewBox={`0 0 ${w} ${h}`} width={w} height={h} fill="none" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path stroke="currentColor" d={white} />
    {gold && <path className="sketch__gold" d={gold} />}
  </svg>
)

export const DesktopSketch = () => (
  <Sketch w={96} h={64}
    white="M4 8l3-3h52l3 3v34l-3 3H7l-3-3zM8 9h50v32H8zM27 45v8M39 45v8M20 56l3-3h20l3 3zM70 6l2-2h18l2 2v52l-2 2H72l-2-2zM74 9h14M74 13.5h14M75 56h12M78 47.5a3 3 0 1 0 6 0a3 3 0 1 0-6 0"
    gold="M81 46v2M74 20h14M74 23.5h14M74 27h14M74 30.5h14" />
)
export const LaptopSketch = () => (
  <Sketch w={96} h={64}
    white="M17 43V9l3-3h56l3 3v34M22 11h52v28H22zM4 47h88v4l-4 5H8l-4-5zM39 47l2 3h14l2-3"
    gold="M46.6 8.5h2.8" />
)
/** The desk: only as long as the lamp is on. */
export const DeskSketch = () => (
  <Sketch w={120} h={84}
    white="M6 46h108v5H6zM14 51v29M106 51v29M20 51v29M100 51v29M14 66h6M100 66h6M40 46l-3-9 21-6 5 15M44 38.5l10-3M45.5 42l11-3.2M62 46v-8h17v8M66 42h9M84 46V20l-9-9M75 11l-12 5 6 8z"
    gold="M60 21l-5 4M63.500 25.500l-3 4.500M56.500 16.500l-6 1" />
)
/** The cupboard: everything stays in it, also in the dark. */
export const CupboardSketch = () => (
  <Sketch w={120} h={84}
    white="M20 4h80v72H20zM60 4v72M24 76v4M96 76v4M24 8h32v64H24zM64 8h32v64H64zM30 28h20M30 48h20M33 28v-9h4v9M37 28V17h4v11M41 28v-8h4v8M32 48v-8h16v8M32 44h16M34 72V60h12v12M70 28h20M70 48h20M72 28v-6h16v6M74 48l3-12h5l2 12M88 48V36"
    gold="M53 40v5M67 40v5" />
)
/** The note on the inside of the door: it is there before you are awake, and nobody writes on it. */
export const NoteSketch = () => (
  <Sketch w={120} h={84}
    white="M34 4h52v76H34zM30 80h60M39 9h42v71M39 9v71M46 17h28v34H46zM50 23h14M50 28h20M50 33h17M50 38h20M50 43h11M73 62a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0"
    gold="M58.500 17a1.500 1.500 0 1 0 3 0a1.500 1.500 0 1 0-3 0" />
)
