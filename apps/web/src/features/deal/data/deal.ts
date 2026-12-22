import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'

type DealResponse = components['schemas']['DealResponse']
type DealGoneBody = components['schemas']['DealGoneBody']

// What opening the link of the "you have been chosen" email gives: the deal,
// once it signed its replier in; why it is gone, with what may still be read
// of it; or nothing to show.
export type DealLinkRead =
  | { kind: 'open'; deal: DealResponse }
  | {
      kind: 'gone'
      code: 'deal_choice_withdrawn' | 'deal_expired' | 'deal_declined'
      gone: DealGoneBody
    }
  | { kind: 'closed-link' }

function linkKey(deal: number, token: string) {
  return ['deal-link', deal, token]
}

async function openLink(deal: number, token: string): Promise<DealLinkRead> {
  const response = await fetch(`${API_BASE}/deals/${String(deal)}/link`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  })
  if (response.ok) {
    return { kind: 'open', deal: (await response.json()) as DealResponse }
  }
  if (response.status === 403) {
    const body =
      (await response.json()) as components['schemas']['ErrorResponse']
    if (
      body.deal_gone != null &&
      (body.code === 'deal_choice_withdrawn' ||
        body.code === 'deal_expired' ||
        body.code === 'deal_declined')
    ) {
      return { kind: 'gone', code: body.code, gone: body.deal_gone }
    }
  }
  if (response.status === 400 || response.status === 404) {
    return { kind: 'closed-link' }
  }
  throw new Error('The link of the deal could not be opened')
}

// Opens the link of the email: it signs whoever was chosen in, while the deal
// waits for them.
export function useDealLink(deal: number, token: string) {
  return useQuery({
    queryKey: linkKey(deal, token),
    queryFn: () => openLink(deal, token),
    // It changes when the other party acts: it is opened again each time.
    staleTime: 0,
  })
}

export type DealActionOutcome = { kind: 'done' } | { kind: 'failed' }

async function post(
  deal: number,
  path: string,
  body?: unknown,
): Promise<DealActionOutcome> {
  try {
    const response = await fetch(`${API_BASE}/deals/${String(deal)}/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body ?? {}),
    })
    if (!response.ok) return { kind: 'failed' }
  } catch {
    return { kind: 'failed' }
  }
  return { kind: 'done' }
}

// Accepts the deal with whom to call: it closes it.
export function useAcceptDeal(deal: number) {
  return useMutation({
    mutationFn: (whomToCall: { name: string; phone: string }) =>
      post(deal, 'acceptance', whomToCall),
  })
}

// Says that whoever was chosen cannot bring the piece: whoever organizes is
// told.
export function useDeclineDeal(deal: number, token: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (): Promise<DealActionOutcome> => {
      const outcome = await post(deal, 'decline')
      if (outcome.kind === 'done') {
        await client.invalidateQueries({ queryKey: linkKey(deal, token) })
      }
      return outcome
    },
  })
}
