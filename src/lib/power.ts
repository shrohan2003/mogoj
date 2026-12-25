/** What the board, RAM, drives and fans draw together under load, in watts. */
export const REST = 60
/** A power supply should never run at its limit. */
export const RESERVE = 1.4
/** Sizes we sell. */
export const POWER_SIZES = [450, 550, 750] as const
/** What processors draw under load. Nobody knows which one is inside, so we count with a small and with a usual one. */
export const SMALL_CPU = 88
export const USUAL_CPU = 120

export const draw = (cpu: number, card: number) => cpu + card + REST
/** With the reserve, in full tens. */
export const withReserve = (watts: number) => Math.ceil((watts * RESERVE) / 10) * 10
/** The next size that exists. */
export const advisedSize = (watts: number) => POWER_SIZES.find((size) => size >= withReserve(watts)) ?? null
/** Is this power supply enough for a graphics card beside such a processor? */
export const feeds = (watts: number, card: number, cpu: number) => watts >= withReserve(draw(cpu, card))
