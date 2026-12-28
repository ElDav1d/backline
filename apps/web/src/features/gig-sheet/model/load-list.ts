import type { PlanBFacts } from './plan-b'

export interface PieceOfTheList {
  id: number
  provided_by: 'band' | 'venue' | null
  band: number | null
  decisions: readonly { band: number; decision: string }[]
  // Its wanted, if it was ever asked for.
  wanted: {
    deal_closed: boolean
    // Whether its plan B is what happens with the piece, as the API says.
    plan_b_enters: boolean
    plan_b: PlanBFacts | null
  } | null
}

// How a piece reaches the band that looks: it provides it for the whole
// lineup, it brings its own, another band provides it or the venue does.
export type Way =
  | { kind: 'provide' }
  | { kind: 'bring-own' }
  | { kind: 'other-band'; band: number }
  | { kind: 'venue' }

export interface LoadedPiece<Piece> {
  piece: Piece
  way: Way
}

export interface LoadList<Piece> {
  // What the band puts in the van.
  carry: LoadedPiece<Piece>[]
  // What another band or the venue provides, so that nobody loads it just in
  // case.
  dontCarry: LoadedPiece<Piece>[]
  // How many pieces nobody provides and no band brings: still to be solved,
  // so «nothing falls to the band» is not yet the whole truth.
  uncovered: number
}

// Whoever rents the piece brings it, once the deal is closed: no band loads
// it, whatever it said before.
function isRented(piece: PieceOfTheList): boolean {
  return piece.provided_by === null && piece.wanted?.deal_closed === true
}

interface Provider {
  provided_by: 'band' | 'venue' | null
  band: number | null
}

// Who brings the piece for the whole lineup: whoever provides it or, once the
// plan B of its wanted enters, the band or the venue the plan B says. A plan B
// that plays with something else brings nobody.
function providerOf(piece: PieceOfTheList): Provider {
  if (piece.provided_by !== null || piece.wanted === null) return piece
  const { plan_b_enters: enters, plan_b: planB } = piece.wanted
  if (!enters || planB === null) return piece
  return planB
}

function wayOf(piece: PieceOfTheList, band: number): Way | null {
  if (isRented(piece)) return null
  const provider = providerOf(piece)
  if (provider.provided_by === 'band' && provider.band === band) {
    return { kind: 'provide' }
  }
  const bringsOwn = piece.decisions.some(
    (said) => said.band === band && said.decision === 'brings_own',
  )
  if (bringsOwn) return { kind: 'bring-own' }
  if (provider.provided_by === 'venue') return { kind: 'venue' }
  if (provider.provided_by === 'band' && provider.band !== null) {
    return { kind: 'other-band', band: provider.band }
  }
  // Nobody provides it yet, and the band did not say it brings its own: it is
  // nobody's to load.
  return null
}

// Splits the pieces of the sheet in what `band` loads and what it does not.
export function loadListOf<Piece extends PieceOfTheList>(
  pieces: readonly Piece[],
  band: number,
): LoadList<Piece> {
  const list: LoadList<Piece> = { carry: [], dontCarry: [], uncovered: 0 }
  for (const piece of pieces) {
    if (
      providerOf(piece).provided_by === null &&
      !isRented(piece) &&
      !piece.decisions.some(({ decision }) => decision === 'brings_own')
    ) {
      list.uncovered += 1
    }
    const way = wayOf(piece, band)
    if (way === null) continue
    const loaded = { piece, way }
    if (way.kind === 'provide' || way.kind === 'bring-own') {
      list.carry.push(loaded)
    } else {
      list.dontCarry.push(loaded)
    }
  }
  return list
}
