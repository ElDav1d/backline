// What is written in the form of a piece, new or already saved.
export interface PieceForm {
  name: string
  specs: string
}

// What the selector holds: nothing, `venue`, or `band:` and the number of the
// band.

export const NOBODY = ''
export const VENUE = 'venue'

export function emptyPieceForm(): PieceForm {
  return { name: '', specs: '' }
}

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
