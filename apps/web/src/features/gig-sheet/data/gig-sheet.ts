import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import type { GigSheetForm } from '../model/gig-sheet-form'
import type { Who } from '../model/piece-form'

type GigSheetResponse = components['schemas']['GigSheetResponse']
type ErrorBody = components['schemas']['ErrorResponse']

// What a gig sheet needs from the API to be shown.
export type GigSheet = Pick<
  GigSheetResponse,
  | 'link'
  | 'gig_date'
  | 'venue'
  | 'address'
  | 'contact_name'
  | 'contact_phone'
  | 'soundcheck_time'
  | 'gig_time'
  | 'end_time'
  | 'bands'
  | 'pieces'
  | 'actions'
>

export type CreateOutcome =
  | { kind: 'created'; link: string }
  | { kind: 'not-signed-in' }
  | { kind: 'failed' }

// What is left blank is not sent: the API takes it as not written.
function orNothing(written: string): string | null {
  const trimmed = written.trim()
  return trimmed === '' ? null : trimmed
}

function bodyOf(form: GigSheetForm) {
  return {
    gig_date: form.gigDate,
    venue: form.venue.trim(),
    address: orNothing(form.address),
    contact_name: orNothing(form.contactName),
    contact_phone: orNothing(form.contactPhone),
    soundcheck_time: orNothing(form.soundcheckTime),
    gig_time: orNothing(form.gigTime),
    end_time: orNothing(form.endTime),
    bands: form.bands.map((band) => band.trim()).filter((band) => band !== ''),
  } satisfies components['schemas']['GigSheetCreation']
}

async function create(form: GigSheetForm): Promise<CreateOutcome> {
  let response: Response
  try {
    response = await fetch(`${API_BASE}/gig-sheets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bodyOf(form)),
    })
  } catch {
    return { kind: 'failed' }
  }
  if (response.ok) {
    const created = (await response.json()) as GigSheetResponse
    return { kind: 'created', link: created.link }
  }
  // The API says it with the status, and the code names it.
  if (response.status === 401) {
    const body = (await response.json().catch(() => null)) as ErrorBody | null
    if (body?.code === 'not_signed_in') return { kind: 'not-signed-in' }
  }
  return { kind: 'failed' }
}

export function useCreateGigSheet() {
  return useMutation({ mutationFn: create })
}

async function read(link: string): Promise<GigSheet> {
  const response = await fetch(`${API_BASE}/gig-sheets/${link}`)
  if (!response.ok) throw new Error('The gig sheet could not be read')
  return (await response.json()) as GigSheetResponse
}

export function useGigSheet(link: string) {
  return useQuery({ queryKey: gigSheetKey(link), queryFn: () => read(link) })
}

function gigSheetKey(link: string) {
  return ['gig-sheet', link]
}

export interface PieceToSave {
  name: string
  specs: string
  who: Who
}

export type SaveOutcome =
  | { kind: 'saved' }
  // The piece may be on the sheet already, and then only who provides it is
  // left to say: `added` is its place.
  | { kind: 'failed'; added: number | null }

async function send(
  path: string,
  method: 'POST' | 'PUT',
  body: object,
): Promise<GigSheetResponse | null> {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    return response.ok ? ((await response.json()) as GigSheetResponse) : null
  } catch {
    return null
  }
}

async function provide(
  link: string,
  piece: number,
  who: Who,
): Promise<GigSheetResponse | null> {
  if (who.kind === 'nobody') return null
  return send(`/gig-sheets/${link}/pieces/${String(piece)}/provider`, 'PUT', {
    provided_by: who.kind,
    band: who.kind === 'band' ? who.band : null,
  } satisfies components['schemas']['ProviderChoice'])
}

export function useSaveNewPiece(link: string) {
  const client = useQueryClient()
  async function save(
    piece: PieceToSave,
    // The pieces that were on the sheet, and the one a failed try added.
    before: number[],
    alreadyAdded: number | null,
  ): Promise<SaveOutcome> {
    let pieceId = alreadyAdded
    if (pieceId === null) {
      const sheet = await send(`/gig-sheets/${link}/pieces`, 'POST', {
        name: piece.name.trim(),
        specs: orNothing(piece.specs),
      } satisfies components['schemas']['PieceAddition'])
      if (sheet === null) return { kind: 'failed', added: null }
      client.setQueryData(gigSheetKey(link), sheet)
      // The API does not say which piece it created: it is the newest of the
      // new ones that has the name that was written. Someone else may have
      // added another one meanwhile.
      const name = piece.name.trim()
      const mine = sheet.pieces.filter(
        (one) => !before.includes(one.id) && one.name === name,
      )
      pieceId = mine.length === 0 ? null : Math.max(...mine.map(({ id }) => id))
      if (pieceId === null) return { kind: 'failed', added: null }
    }
    if (piece.who.kind === 'nobody') return { kind: 'saved' }
    const provided = await provide(link, pieceId, piece.who)
    if (provided === null) return { kind: 'failed', added: pieceId }
    client.setQueryData(gigSheetKey(link), provided)
    return { kind: 'saved' }
  }
  return useMutation({
    mutationFn: (attempt: {
      piece: PieceToSave
      before: number[]
      added: number | null
    }) => save(attempt.piece, attempt.before, attempt.added),
  })
}

export function useSaveWhoProvides(link: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (attempt: {
      piece: number
      who: Who
    }): Promise<SaveOutcome> => {
      const sheet = await provide(link, attempt.piece, attempt.who)
      if (sheet === null) return { kind: 'failed', added: null }
      client.setQueryData(gigSheetKey(link), sheet)
      return { kind: 'saved' }
    },
  })
}
