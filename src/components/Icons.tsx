import type { ReactNode } from 'react'
import { LOGO_PATH } from '../data/logo'

/** Every sign is drawn like a trace: one line, corners cut at 45 degrees. */
const Sign = ({ children, box = 24 }: { children: ReactNode; box?: number }) => (
  <svg viewBox={`0 0 ${box} ${box}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{children}</svg>
)
export const BagIcon = () => <Sign><path d="M5 8h14l1.4 1.4V19l-2 2H5.6l-2-2V9.4zM8.4 8V5.4l2-2.4h3.2l2 2.4V8" /></Sign>
export const MenuIcon = () => <Sign><path d="M3 6h11l2.5 2.5H21M3 12h18M3 18h7l2.5-2.5H21" /></Sign>
export const HeartIcon = ({ full = false }: { full?: boolean }) => <Sign><path d="M12 20.5 3.5 12V6.8L6.8 3.5h2.4L12 6.3l2.8-2.8h2.4l3.3 3.3V12z" fill={full ? 'currentColor' : 'none'} /></Sign>
export const SearchIcon = () => <Sign><path d="M7.8 4h5.4L17 7.8v5.4L13.2 17H7.8L4 13.2V7.8zM15.4 15.4 21 21" /></Sign>
export const TickIcon = () => <Sign><path d="M4 12.6 9.4 18 20 7.4" strokeWidth="3" /></Sign>
export const CrossIcon = () => <Sign><path d="M5.5 5.5l13 13m0-13-13 13" strokeWidth="3" /></Sign>
export const AskIcon = () => <Sign><path d="M7 8.4V6.8L9.8 4h4.4L17 6.8v2.4l-5 4v1.6M12 19.6v.1" strokeWidth="2.6" /></Sign>
export const SwapIcon = () => <Sign><path d="M4 9h13l-4-4M20 15H7l4 4" strokeWidth="2.6" /></Sign>
export const PrintIcon = () => <Sign><path d="M7 8V3h10v5M7 17H5l-2-2v-5l2-2h14l2 2v5l-2 2h-2M7 14h10v7H7z" /></Sign>
export const LinkIcon = () => <Sign><path d="M10 14 14 10M11 6.5 13.5 4H17l3 3v3.5L17.5 13M13 17.5 10.5 20H7l-3-3v-3.5L6.5 11" /></Sign>
export const ArrowIcon = () => <Sign><path d="M4 12h15M13 6l6 6-6 6" strokeWidth="2.4" /></Sign>

export const LogoMark = () => (
  <svg viewBox="-10.4 -10.4 20.8 23.4" aria-hidden="true">
    <path d={LOGO_PATH} fill="none" stroke="var(--brand, #dfb25a)" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M-4.3 11.4a1.3 1.3 0 1 1 2.6 0a1.3 1.3 0 1 1-2.6 0M1.7 11.4a1.3 1.3 0 1 1 2.6 0a1.3 1.3 0 1 1-2.6 0" fill="var(--brand, #dfb25a)" />
  </svg>
)
