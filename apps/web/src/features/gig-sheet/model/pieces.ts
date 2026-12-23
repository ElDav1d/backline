// The state of a piece of the gig sheet, from who provides it, what the bands
// said about it and whether it is asked for in public.
export type PieceStatus =
  'uncovered' | 'wanted' | 'unanswered' | 'covered' | 'travels'

export interface PieceFacts {
  // Whether a band of the lineup or the venue provides it.
  provided: boolean
  // Whether a band said it brings its own.
  someoneBringsOwn: boolean
  // Whether its wanted still admits replies.
  asked: boolean
  // Whether its wanted ran out and nobody replied.
  unanswered: boolean
  // Whether the deal of its wanted is closed: whoever rents it brings it.
  rented: boolean
}

// A piece somebody provides or whose deal is closed is covered. One nobody
// provides is asked for while
// its wanted admits replies. Else it is covered too, in its own way, when a
// band brings its own: it travels. Anything else is uncovered.
export function statusOf({
  provided,
  someoneBringsOwn,
  asked,
  unanswered,
  rented,
}: PieceFacts) {
  if (provided || rented) return 'covered' satisfies PieceStatus
  if (asked) return 'wanted' satisfies PieceStatus
  if (unanswered) return 'unanswered' satisfies PieceStatus
  if (someoneBringsOwn) return 'travels' satisfies PieceStatus
  return 'uncovered' satisfies PieceStatus
}

// What is asked for is still missing.
export function countUncovered(statuses: PieceStatus[]): number {
  return statuses.filter(
    (status) =>
      status === 'uncovered' || status === 'wanted' || status === 'unanswered',
  ).length
}

// Whether the wanted of a piece still admits replies, from the state the API
// gives it.
export function admitsReplies(state: string | undefined): boolean {
  return state === 'open' || state === 'replied' || state === 'chosen'
}

// Whether there is a wanted of the piece for whoever organizes to read: one
// that admits replies, or whose deadline passed with no deal.
export function hasAWantedToRead(state: string | undefined): boolean {
  return admitsReplies(state) || state === 'expired'
}

// Whether the deal of the wanted of a piece is closed: whoever rents it brings
// it, and nobody has to look for it anymore.
export function dealIsClosed(
  wanted: { deal_closed: boolean } | null | undefined,
): boolean {
  return wanted?.deal_closed === true
}
