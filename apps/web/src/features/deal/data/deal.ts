import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import { NotAllowed } from '@/shared/identify/not-signed-in'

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
// waits for them. It is opened each time the screen opens, and neither its
// token nor what it gives is kept on the device: it is a mutation, which the
// data cache does not save.
export function useDealLink(deal: number, token: string) {
  const open = useMutation({ mutationFn: () => openLink(deal, token) })
  const { mutate } = open
  useEffect(() => {
    mutate()
  }, [mutate, deal, token])
  return {
    data: open.data,
    isError: open.isError,
    tryAgain: () => {
      mutate()
    },
  }
}

// The API does not let whoever asks read the deal: they have no session, or
// they are not one of its two parties.
export class DealNotAllowed extends NotAllowed {}

async function read(deal: number): Promise<DealResponse> {
  const response = await fetch(`${API_BASE}/deals/${String(deal)}`)
  if (response.status === 403) throw new DealNotAllowed()
  if (!response.ok) throw new Error('The deal could not be read')
  return (await response.json()) as DealResponse
}

// The deal, for whoever is one of its two parties.
export function useDeal(deal: number) {
  return useQuery({
    queryKey: ['deal', deal],
    queryFn: () => read(deal),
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
// told. The deal says so once its link is opened again.
export function useDeclineDeal(deal: number) {
  return useMutation({ mutationFn: () => post(deal, 'decline') })
}

// Reconfirms the final times whoever rents the piece has in front of them, as
// the API gives them: `17:00:00`. Done or not, the deal is read again: if they
// changed meanwhile, the page shows the new ones.
export function useReconfirm(deal: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (seen: { delivery_time: string; pickup_time: string }) =>
      post(deal, 'reconfirmation', seen),
    onSettled: async () => {
      await client.invalidateQueries({ queryKey: ['deal', deal] })
    },
  })
}

// Says whether the other party fulfilled the deal and, if it failed, why: the
// reasons of the closed list and, if they want, what happened. Done or not, the
// deal is read again: it tells what was marked.
export function useMarkOutcome(deal: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (marking: {
      outcome: string
      reasons: string[]
      note: string
    }) => post(deal, 'outcome', marking),
    onSettled: async () => {
      await client.invalidateQueries({ queryKey: ['deal', deal] })
    },
  })
}

// The two times as the fields of the system give them, `17:00`, and the last
// day to reconfirm as `2026-12-17`, only while the deal was never reconfirmed.
export interface FinalTimesSent {
  delivery_time: string
  pickup_time: string
  reconfirm_until?: string
}

export type FinalTimesOutcome =
  { kind: 'done' } | { kind: 'out-of-range' } | { kind: 'failed' }

async function setTimes(
  deal: number,
  times: FinalTimesSent,
): Promise<FinalTimesOutcome> {
  try {
    const response = await fetch(`${API_BASE}/deals/${String(deal)}/times`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(times),
    })
    if (response.ok) return { kind: 'done' }
    if (response.status === 422) {
      const body =
        (await response.json()) as components['schemas']['ErrorResponse']
      if (body.code === 'reconfirm_until_out_of_range') {
        return { kind: 'out-of-range' }
      }
    }
  } catch {
    return { kind: 'failed' }
  }
  return { kind: 'failed' }
}

// Sets the final times, for whoever organizes. Once done, the deal is read
// again, with them.
export function useSetFinalTimes(deal: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (times: FinalTimesSent) => setTimes(deal, times),
    onSuccess: async (outcome) => {
      if (outcome.kind === 'done') {
        await client.invalidateQueries({ queryKey: ['deal', deal] })
      }
    },
  })
}
