import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import { NotSignedIn } from '@/shared/identify/not-signed-in'
import type { GigForm, GigSheetForm } from '../model/gig-sheet-form'
import type { Choice } from '../model/choices'
import type { Identity } from '../model/identity'
import type { Who } from '../model/piece-form'
import { regenerateWantedPage } from '@/features/wanted-public'

type GigSheetResponse = components['schemas']['GigSheetResponse']
type ErrorBody = components['schemas']['ErrorResponse']

// What a gig sheet needs from the API to be shown.
export type GigSheet = Pick<
  GigSheetResponse,
  | 'link'
  | 'gig_date'
  | 'venue'
  | 'city'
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
  if (trimmed === '') return null
  return trimmed
}

// The band of a provider, when the provider is one.
function bandOf(who: Who): number | null {
  if (who.kind === 'band') return who.band
  return null
}

// Who the API is told provides a piece: no one when nobody does.
function providerKindOf(who: Who) {
  if (who.kind === 'nobody') return null
  return who.kind
}

// What is written of the night, for a new gig sheet and for a copy.
function gigBodyOf(form: GigForm) {
  return {
    gig_date: form.gigDate,
    venue: form.venue.trim(),
    city: form.city.trim(),
    address: orNothing(form.address),
    contact_name: orNothing(form.contactName),
    contact_phone: orNothing(form.contactPhone),
    soundcheck_time: orNothing(form.soundcheckTime),
    gig_time: orNothing(form.gigTime),
    end_time: orNothing(form.endTime),
  } satisfies components['schemas']['GigSheetCopy']
}

function bodyOf(form: GigSheetForm) {
  return {
    ...gigBodyOf(form),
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
  const client = useQueryClient()
  return useMutation({
    mutationFn: create,
    // The list of the gigs of whoever organizes has one more.
    onSuccess: async (outcome) => {
      if (outcome.kind !== 'created') return
      await client.invalidateQueries({ queryKey: GIG_SHEETS_KEY })
    },
  })
}

// What a row of the list of gigs needs of each gig sheet of whoever organizes.
export type GigList = components['schemas']['GigSheetListResponse']

const GIG_SHEETS_KEY = ['gig-sheets']

async function readList(): Promise<GigList> {
  const response = await fetch(`${API_BASE}/gig-sheets`)
  if (response.status === 401) throw new NotSignedIn()
  if (!response.ok) throw new Error('The gigs could not be read')
  return (await response.json()) as GigList
}

export function useGigSheets() {
  return useQuery({ queryKey: GIG_SHEETS_KEY, queryFn: readList })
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

export type CopyOutcome =
  { kind: 'copied'; link: string } | { kind: 'refused' } | { kind: 'failed' }

// The sheet once the API refused to copy it: it no longer gives the action,
// whatever it said when it was read.
function withoutTheCopy(sheet: GigSheet | undefined): GigSheet | undefined {
  if (sheet === undefined) return undefined
  return {
    ...sheet,
    actions: sheet.actions.filter((action) => action !== 'copy_gig_sheet'),
  }
}

// A new gig sheet with the bands and the pieces of the one of `link`, for the
// night that is written.
export function useCopyGigSheet(link: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (form: GigForm): Promise<CopyOutcome> => {
      try {
        const response = await fetch(`${API_BASE}/gig-sheets/${link}/copies`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(gigBodyOf(form)),
        })
        if (response.status === 403) return { kind: 'refused' }
        if (!response.ok) return { kind: 'failed' }
        const copied = (await response.json()) as GigSheetResponse
        return { kind: 'copied', link: copied.link }
      } catch {
        return { kind: 'failed' }
      }
    },
    onSuccess: async (outcome) => {
      if (outcome.kind === 'refused') {
        client.setQueryData<GigSheet>(gigSheetKey(link), withoutTheCopy)
      }
      if (outcome.kind !== 'copied') return
      // The list of the gigs of whoever organizes has one more.
      await client.invalidateQueries({ queryKey: GIG_SHEETS_KEY })
    },
  })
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
  method: 'POST' | 'PUT' | 'PATCH',
  body: object,
): Promise<{ sheet: GigSheetResponse; location: string | null } | null> {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!response.ok) return null
    return {
      sheet: (await response.json()) as GigSheetResponse,
      location: response.headers.get('Location'),
    }
  } catch {
    return null
  }
}

async function provide(
  link: string,
  piece: number,
  who: Who,
): Promise<GigSheetResponse | null> {
  const sent = await send(
    `/gig-sheets/${link}/pieces/${String(piece)}/provider`,
    'PUT',
    {
      provided_by: providerKindOf(who),
      band: bandOf(who),
    } satisfies components['schemas']['ProviderChoice'],
  )
  if (sent === null) return null
  // Saying who provides a piece closes the wanted that asks for it.
  regenerateThePageOf(sent.sheet, piece)
  return sent.sheet
}

// The public page of the latest wanted of a piece shows what the sheet says of
// it: it is generated again when that changes.
function regenerateThePageOf(sheet: GigSheetResponse, piece: number): void {
  const wanted = sheet.pieces.find((one) => one.id === piece)?.wanted
  if (wanted) regenerateWantedPage(wanted.id)
}

// The number of the piece the API says it added, at the end of its address.
function pieceOf(location: string | null): number | null {
  const id = Number(location?.split('/').at(-1))
  if (!Number.isInteger(id) || id <= 0) return null
  return id
}

export function useSaveNewPiece(link: string) {
  const client = useQueryClient()
  async function save(
    piece: PieceToSave,
    // The piece a failed try already added.
    alreadyAdded: number | null,
  ): Promise<SaveOutcome> {
    let pieceId = alreadyAdded
    if (pieceId === null) {
      const sent = await send(`/gig-sheets/${link}/pieces`, 'POST', {
        name: piece.name.trim(),
        specs: orNothing(piece.specs),
      } satisfies components['schemas']['PieceAddition'])
      if (sent === null) return { kind: 'failed', added: null }
      client.setQueryData(gigSheetKey(link), sent.sheet)
      pieceId = pieceOf(sent.location)
      if (pieceId === null) return { kind: 'failed', added: null }
    }
    if (piece.who.kind === 'nobody') return { kind: 'saved' }
    const provided = await provide(link, pieceId, piece.who)
    if (provided === null) return { kind: 'failed', added: pieceId }
    client.setQueryData(gigSheetKey(link), provided)
    return { kind: 'saved' }
  }
  return useMutation({
    mutationFn: (attempt: { piece: PieceToSave; added: number | null }) =>
      save(attempt.piece, attempt.added),
  })
}

// A piece the sheet has: what it is called and what is known of it, and who
// provides it only if that changed: the API refuses it to whoever has only the
// link while the piece is asked for, and saying it again changes nothing.
export function useSaveChangedPiece(link: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (attempt: {
      piece: number
      change: PieceToSave
      whoChanged: boolean
    }): Promise<SaveOutcome> => {
      const changed = await send(
        `/gig-sheets/${link}/pieces/${String(attempt.piece)}`,
        'PATCH',
        {
          name: attempt.change.name.trim(),
          specs: orNothing(attempt.change.specs),
        } satisfies components['schemas']['PieceChange'],
      )
      if (changed === null) return { kind: 'failed', added: null }
      client.setQueryData(gigSheetKey(link), changed.sheet)
      if (!attempt.whoChanged) {
        // Its specs are the ones the public page of its wanted shows. Saying
        // who provides it generates the page again on its own.
        regenerateThePageOf(changed.sheet, attempt.piece)
        return { kind: 'saved' }
      }
      const sheet = await provide(link, attempt.piece, attempt.change.who)
      if (sheet === null) return { kind: 'failed', added: null }
      client.setQueryData(gigSheetKey(link), sheet)
      return { kind: 'saved' }
    },
  })
}

export type ChoicesOutcome = { kind: 'saved' } | { kind: 'failed' }

// What a band says about its pieces, one answer at a time, with who says it.
// Each one the API keeps leaves the sheet up to date, so a failed try that
// repeats sends only what is left.
export function useSaveChoices(link: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (attempt: {
      band: number
      by: Identity
      answers: { piece: number; choice: Choice }[]
    }): Promise<ChoicesOutcome> => {
      for (const { piece, choice } of attempt.answers) {
        const said = await send(
          `/gig-sheets/${link}/pieces/${String(piece)}/decisions/${String(attempt.band)}`,
          'PUT',
          {
            decision: choice,
            declared_by: attempt.by.name,
            declared_role: attempt.by.role,
          } satisfies components['schemas']['BandDecisionBody'],
        )
        if (said === null) return { kind: 'failed' }
        client.setQueryData(gigSheetKey(link), said.sheet)
      }
      return { kind: 'saved' }
    },
  })
}

export type PublishOutcome = { kind: 'published' } | { kind: 'failed' }

export interface WantedToPublish {
  // The end of the last day that admits replies, as an instant.
  deadline: string
  planB: { kind: 'provides'; who: Who } | { kind: 'other'; playedWith: string }
}

function planBBody(planB: WantedToPublish['planB']) {
  if (planB.kind === 'other') {
    return { played_with: planB.playedWith.trim() }
  }
  const { who } = planB
  return {
    provided_by: who.kind === 'band' ? ('band' as const) : ('venue' as const),
    band: bandOf(who),
  }
}

// Asks in public for a piece, with its deadline and its plan B. No price: it is
// whoever replies who puts it.
export function usePublishWanted(link: string, piece: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (wanted: WantedToPublish): Promise<PublishOutcome> => {
      try {
        const response = await fetch(
          `${API_BASE}/gig-sheets/${link}/pieces/${String(piece)}/wanted`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              deadline: wanted.deadline,
              plan_b: planBBody(wanted.planB),
            } satisfies components['schemas']['WantedPublication']),
          },
        )
        if (!response.ok) return { kind: 'failed' }
        const published =
          (await response.json()) as components['schemas']['WantedResponse']
        regenerateWantedPage(published.id)
      } catch {
        return { kind: 'failed' }
      }
      await client.invalidateQueries({ queryKey: gigSheetKey(link) })
      return { kind: 'published' }
    },
  })
}

export type EditOutcome = { kind: 'edited' } | { kind: 'failed' }

export interface WantedChanges {
  // Each one is `null` when it stays as it was.
  deadline: string | null
  planB: WantedToPublish['planB'] | null
}

// What is sent: only what changes.
function editBody(
  changes: WantedChanges,
): components['schemas']['WantedDeadlineEdit'] {
  if (changes.planB === null) return { deadline: changes.deadline }
  return { deadline: changes.deadline, plan_b: planBBody(changes.planB) }
}

// Changes the deadline, the plan B or both, in one call: the API saves both or
// none.
export function useEditWanted(link: string, wanted: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (changes: WantedChanges): Promise<EditOutcome> => {
      try {
        const response = await fetch(
          `${API_BASE}/gig-sheets/${link}/wanted/${String(wanted)}/deadline`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(editBody(changes)),
          },
        )
        if (!response.ok) return { kind: 'failed' }
      } catch {
        return { kind: 'failed' }
      }
      regenerateWantedPage(wanted)
      await client.invalidateQueries({ queryKey: gigSheetKey(link) })
      return { kind: 'edited' }
    },
  })
}

// What was replied to a wanted, for whoever organizes to read it and to know
// whom closing it tells.
export function useReplies(link: string, wanted: number | null) {
  return useQuery({
    queryKey: ['replies', link, wanted],
    enabled: wanted !== null,
    queryFn: async () => {
      const response = await fetch(
        `${API_BASE}/gig-sheets/${link}/wanted/${String(wanted)}/replies`,
      )
      if (!response.ok) throw new Error('The replies could not be read')
      return (await response.json()) as components['schemas']['RepliesResponse']
    },
  })
}

export type CoverOutcome = { kind: 'covered' } | { kind: 'failed' }

// Says who provides a piece that is asked for: the API closes its wanted and
// tells whoever replied, in one go.
export function useCoverPiece(link: string, piece: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (who: Who): Promise<CoverOutcome> => {
      const sheet = await provide(link, piece, who)
      if (sheet === null) return { kind: 'failed' }
      client.setQueryData(gigSheetKey(link), sheet)
      return { kind: 'covered' }
    },
  })
}

export type CloseOutcome = { kind: 'closed' } | { kind: 'failed' }

// Closes a wanted without choosing a reply: the API tells whoever replied.
export function useCloseWanted(link: string, wanted: number | null) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (): Promise<CloseOutcome> => {
      try {
        const response = await fetch(
          `${API_BASE}/gig-sheets/${link}/wanted/${String(wanted)}/closure`,
          { method: 'POST' },
        )
        if (!response.ok) return { kind: 'failed' }
      } catch {
        return { kind: 'failed' }
      }
      if (wanted !== null) regenerateWantedPage(wanted)
      await client.invalidateQueries({ queryKey: gigSheetKey(link) })
      return { kind: 'closed' }
    },
  })
}

// The address whoever organizes is signed in with: the deal is registered in
// their name.
export function useSessionEmail() {
  return useQuery({
    queryKey: ['session'],
    queryFn: async () => {
      const response = await fetch(`${API_BASE}/session`)
      if (!response.ok) throw new Error('The session could not be read')
      return (
        (await response.json()) as components['schemas']['SessionResponse']
      ).email
    },
  })
}

export type ChoiceOutcome = { kind: 'done' } | { kind: 'failed' }

async function changeChoice(
  link: string,
  wanted: number,
  init: RequestInit,
): Promise<ChoiceOutcome> {
  try {
    const response = await fetch(
      `${API_BASE}/gig-sheets/${link}/wanted/${String(wanted)}/choice`,
      init,
    )
    if (!response.ok) return { kind: 'failed' }
  } catch {
    return { kind: 'failed' }
  }
  return { kind: 'done' }
}

// Chooses a reply, which also accepts the deal for whoever organizes: the API
// sends it to whoever replied, and tells whoever was chosen before.
export function useChooseReply(link: string, wanted: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (reply: number): Promise<ChoiceOutcome> => {
      const outcome = await changeChoice(link, wanted, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reply }),
      })
      if (outcome.kind === 'done') {
        await client.invalidateQueries({ queryKey: ['replies', link, wanted] })
        await client.invalidateQueries({ queryKey: gigSheetKey(link) })
      }
      return outcome
    },
  })
}

// Withdraws the choice before whoever was chosen accepts it: the API tells
// them.
export function useWithdrawChoice(link: string, wanted: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (): Promise<ChoiceOutcome> => {
      const outcome = await changeChoice(link, wanted, { method: 'DELETE' })
      if (outcome.kind === 'done') {
        await client.invalidateQueries({ queryKey: ['replies', link, wanted] })
        await client.invalidateQueries({ queryKey: gigSheetKey(link) })
      }
      return outcome
    },
  })
}
