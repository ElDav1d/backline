import { useMutation, useQuery } from '@tanstack/react-query'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import type { GigSheetForm } from '../model/gig-sheet-form'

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
  return useQuery({ queryKey: ['gig-sheet', link], queryFn: () => read(link) })
}
