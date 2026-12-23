import { texts } from '@/shared/texts/es'
import { bandNameOf } from './bands'
import {
  loadListOf,
  type LoadedPiece,
  type PieceOfTheList,
  type Way,
} from './load-list'

export interface LoadedRowShown {
  id: number
  name: string
  // How the piece reaches the band, already written for the screen.
  datum: string
}

// What the load list shows, already written for the screen.
export interface LoadListShown {
  // The band whose list it is, and the ones of the lineup.
  band: string
  bands: { value: string; label: string }[]
  carry: LoadedRowShown[]
  dontCarry: LoadedRowShown[]
  // The sentence that says nothing falls to the band, for when it has no row
  // to load; `null` when something is left unsolved and it would not be true.
  nothing: string | null
  // The sheet has no pieces at all.
  noPieces: boolean
}

type PieceOfTheListShown = PieceOfTheList & { name: string }

interface SheetOfTheList {
  bands: readonly { id: number; name: string }[]
  pieces: readonly PieceOfTheListShown[]
}

function datumOf(way: Way, sheet: SheetOfTheList): string {
  const t = texts.gigSheet.loadList
  switch (way.kind) {
    case 'provide':
      return t.provideForAll
    case 'bring-own':
      return t.bringOwn
    case 'venue':
      return t.providedByVenue
    case 'other-band':
      return t.providedBy(bandNameOf(sheet.bands, way.band))
  }
}

// What is said when the band has nothing to load. Said only when it is true:
// with pieces still uncovered, nothing is said.
function nothingOf(list: ReturnType<typeof loadListOf>): string | null {
  if (list.uncovered > 0) return null
  return texts.gigSheet.loadList.nothing
}

// What `band` loads and what it does not, written for the screen.
export function loadListShownOf(
  sheet: SheetOfTheList,
  band: number,
): LoadListShown {
  const list = loadListOf(sheet.pieces, band)
  const rows = (loaded: LoadedPiece<PieceOfTheListShown>[]) =>
    loaded.map(
      ({ piece, way }): LoadedRowShown => ({
        id: piece.id,
        name: piece.name,
        datum: datumOf(way, sheet),
      }),
    )
  return {
    band: String(band),
    bands: sheet.bands.map(({ id, name }) => ({
      value: String(id),
      label: name,
    })),
    carry: rows(list.carry),
    dontCarry: rows(list.dontCarry),
    nothing: nothingOf(list),
    noPieces: sheet.pieces.length === 0,
  }
}
