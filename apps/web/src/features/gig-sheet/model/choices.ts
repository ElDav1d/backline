export type Choice = 'accepts_shared' | 'brings_own'

export interface PieceOfTheSheet {
  id: number
  provided_by: 'band' | 'venue' | null
  band: number | null
  decisions: readonly {
    band: number
    decision: Choice
    declared_by: string
    declared_role: string | null
    declared_at: string | null
  }[]
}

// The pieces a band answers about: all but the ones it provides itself.
export function piecesToAnswer<Piece extends PieceOfTheSheet>(
  pieces: readonly Piece[],
  band: number,
): Piece[] {
  return pieces.filter(
    (piece) => !(piece.provided_by === 'band' && piece.band === band),
  )
}

// What the band said last about a piece, who said it and when. Nothing when
// it has not said anything.
export function saidBy(piece: PieceOfTheSheet, band: number) {
  return piece.decisions.find((decision) => decision.band === band)
}

// The pieces whose answer is not what the sheet already says, so that saving
// only sends what changed.
export function changes(
  pieces: readonly PieceOfTheSheet[],
  band: number,
  chosen: Record<number, Choice>,
): { piece: number; choice: Choice }[] {
  return pieces.flatMap((piece) => {
    const choice = chosen[piece.id]
    if (choice === undefined) return []
    if (choice === saidBy(piece, band)?.decision) return []
    return [{ piece: piece.id, choice }]
  })
}

// Whether the day of a decision is the day of `today`, in the clock of the
// device.
export function isSameDay(day: Date, today: Date): boolean {
  return (
    day.getFullYear() === today.getFullYear() &&
    day.getMonth() === today.getMonth() &&
    day.getDate() === today.getDate()
  )
}

// Who says it: the name they declared and, when it was kept, their role.
export function declaredAs(who: {
  declared_by: string
  declared_role: string | null
}): string {
  if (who.declared_role === null) return who.declared_by
  return `${who.declared_by}, ${who.declared_role}`
}
