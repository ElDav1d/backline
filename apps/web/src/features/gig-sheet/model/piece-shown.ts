import { texts } from '@/shared/texts/es'
import { NOBODY, selectedWho } from './piece-form'

interface PieceOfTheScreen {
  provided_by: 'band' | 'venue' | null
  band: number | null
  actions: readonly string[]
  wanted: { deal_closed: boolean } | null
}

// What the screen of a piece shows of a piece the sheet already has.
export interface PieceShown {
  // What the selector says for nobody providing it: whoever rents it, once its
  // deal is closed.
  nobody: string
  // Whether it offers to look for the piece outside the lineup: not once its
  // deal is closed, nor when somebody already provides it.
  searchOffered: boolean
}

export function pieceShownOf(piece: PieceOfTheScreen): PieceShown {
  const t = texts.gigSheet.piece
  const rented = piece.wanted?.deal_closed === true
  const nobodyProvides = selectedWho(piece.provided_by, piece.band) === NOBODY
  const mayPublishWanted = piece.actions.includes('publish_wanted')
  const nobody = () => {
    if (rented) return t.rented
    return t.nobody
  }
  const searchOffered = () => {
    if (rented) return false
    if (!nobodyProvides) return false
    return mayPublishWanted
  }
  return { nobody: nobody(), searchOffered: searchOffered() }
}
