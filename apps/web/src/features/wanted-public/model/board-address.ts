// The address of the board of a city, written in any way: the board takes
// whoever opens it to the only one it has.
export function boardAddress(city: string): string {
  return `/tablon/${encodeURIComponent(city)}`
}
