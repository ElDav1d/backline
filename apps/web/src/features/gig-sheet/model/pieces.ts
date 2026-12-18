// The state of a piece of the gig sheet, from who provides it and what the
// bands said about it.
export type PieceStatus = 'uncovered' | 'covered' | 'travels'

export interface PieceFacts {
  // Whether a band of the lineup or the venue provides it.
  provided: boolean
  // Whether a band said it brings its own.
  someoneBringsOwn: boolean
}

// A piece somebody provides is covered. One nobody provides is covered too,
// in its own way, when a band brings its own: it travels. Anything else is
// uncovered.
export function statusOf({ provided, someoneBringsOwn }: PieceFacts) {
  if (provided) return 'covered' satisfies PieceStatus
  if (someoneBringsOwn) return 'travels' satisfies PieceStatus
  return 'uncovered' satisfies PieceStatus
}

export function countUncovered(statuses: PieceStatus[]): number {
  return statuses.filter((status) => status === 'uncovered').length
}
