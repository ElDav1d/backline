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

async function read(deal: number): Promise<DealResponse> {
  const response = await fetch(`${API_BASE}/deals/${String(deal)}`)
  if (response.status === 403) throw new NotAllowed()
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

// `offline` is when there was no signal to ask: nothing was done.
export type DealActionOutcome =
  { kind: 'done' } | { kind: 'failed' } | { kind: 'offline' }

async function post(
  deal: number,
  path: string,
  body?: unknown,
): Promise<DealActionOutcome> {
  // It is asked even so, as the browser may be wrong. If the signal went only
  // midway, nobody knows whether it arrived: that is a failure. So is it if the
  // signal is already back: there is nothing to wait for.
  const withoutSignal = !window.navigator.onLine
  try {
    const response = await fetch(`${API_BASE}/deals/${String(deal)}/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body ?? {}),
    })
    if (!response.ok) return { kind: 'failed' }
  } catch {
    const stillWithout = withoutSignal && !window.navigator.onLine
    return { kind: stillWithout ? 'offline' : 'failed' }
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

async function cancel(deal: number): Promise<DealResponse | null> {
  try {
    const response = await fetch(
      `${API_BASE}/deals/${String(deal)}/cancellation`,
      { method: 'POST' },
    )
    if (!response.ok) return null
    return (await response.json()) as DealResponse
  } catch {
    return null
  }
}

// Cancels the deal, for either of its parties: the other one is told. Once
// done, the deal is the one it answers, already cancelled. If not, `null`, and
// the deal is read again: it may be cancelled already, by the other party or by
// an earlier try whose answer got lost.
export function useCancelDeal(deal: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => cancel(deal),
    onSuccess: (cancelled) => {
      if (cancelled === null) {
        void client.invalidateQueries({ queryKey: ['deal', deal] })
        return
      }
      client.setQueryData(['deal', deal], cancelled)
    },
  })
}

// Reconfirms the final times whoever rents the piece has in front of them, as
// the API gives them: `17:00:00`. Done or not, the deal is read again: if they
// changed meanwhile, the page shows the new ones. Only once done is that read
// waited for: without signal it would wait for the signal to come back.
export function useReconfirm(deal: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (seen: { delivery_time: string; pickup_time: string }) =>
      post(deal, 'reconfirmation', seen),
    onSuccess: async (outcome) => {
      const readAgain = client.invalidateQueries({ queryKey: ['deal', deal] })
      if (outcome.kind === 'done') await readAgain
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
