// PROTOTYPE (#563). The addresses of the prototype, and the ones of the
// product it leads to.
export const PATHS = {
  cover: '/portada',
  tour: '/prototipo',
  board: '/tablon',
  enter: '/entrar',
  google: '/entrar/google',
  register: '/registro',
  panel: '/panel',
  withCode: '/sign-in',
  gigs: '/',
  addGig: '/hojas/nueva',
} as const

// The address of the board with a search in it. What is not searched for is
// not in the address.
export function boardPathOf(city: string, piece: string): string {
  const search = new URLSearchParams()
  if (city.trim() !== '') search.set('ciudad', city.trim())
  if (piece.trim() !== '') search.set('pieza', piece.trim())
  const written = search.toString()
  if (written === '') return PATHS.board
  return `${PATHS.board}?${written}`
}

export function wantedPathOf(wanted: number): string {
  return `/se-busca/${String(wanted)}`
}

export function dealPathOf(deal: number): string {
  return `/tratos/${String(deal)}`
}

export function gigSheetPathOf(link: string): string {
  return `/hojas/${link}`
}

// What the address says is searched for: nothing, when it does not say.
export function searchedOf(value: string | null): string {
  if (value === null) return ''
  return value
}
