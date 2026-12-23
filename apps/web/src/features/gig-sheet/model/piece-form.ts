import { texts } from '@/shared/texts/es'

// What is written in the form of a piece, new or already saved.
export interface PieceForm {
  name: string
  specs: string
}

// What the selector holds: nothing, `venue`, or `band:` and the number of the
// band.

export const NOBODY = ''
export const VENUE = 'venue'

// Only what piece it is must be said.
export function nameIsMissing(form: PieceForm): boolean {
  return form.name.trim() === ''
}

export function whoOfBand(band: number): string {
  return `band:${String(band)}`
}

// Who provides, as the API takes it.
export type Who =
  { kind: 'nobody' } | { kind: 'venue' } | { kind: 'band'; band: number }

export function whoOf(selected: string): Who {
  if (selected === VENUE) return { kind: 'venue' }
  if (selected.startsWith('band:')) {
    return { kind: 'band', band: Number(selected.slice('band:'.length)) }
  }
  return { kind: 'nobody' }
}

// What the selector holds for a piece the sheet already has.
export function selectedWho(
  providedBy: 'band' | 'venue' | null,
  band: number | null,
): string {
  if (providedBy === 'venue') return VENUE
  if (providedBy === 'band' && band !== null) return whoOfBand(band)
  return NOBODY
}

// What the form holds for a piece the sheet already has: nothing for a new
// one.
export function pieceFormOf(
  piece: { name: string; specs: string | null } | undefined,
): PieceForm {
  if (piece === undefined) return { name: '', specs: '' }
  return { name: piece.name, specs: piece.specs ?? '' }
}

interface SheetWithBands {
  bands: readonly { id: number; name: string }[]
}

// The bands of the lineup, for the selector of who provides: none while the
// sheet is not read.
export function bandOptionsOf(
  sheet: SheetWithBands | undefined,
): { value: string; label: string }[] {
  if (sheet === undefined) return []
  return sheet.bands.map((band) => ({
    value: whoOfBand(band.id),
    label: band.name,
  }))
}

// Who may provide the piece of a plan B: a band of the lineup or the venue.
export function planBWhoOptionsOf(
  sheet: SheetWithBands | undefined,
): { value: string; label: string }[] {
  return [
    ...bandOptionsOf(sheet),
    { value: VENUE, label: texts.gigSheet.piece.venue },
  ]
}
