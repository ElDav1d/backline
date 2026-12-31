import { useMutation, useQuery } from '@tanstack/react-query'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import { NotSignedIn, retryRead } from '@/shared/identify/not-signed-in'
import { signOut } from '@/shared/api/sign-out'

// PROTOTYPE (#563). The account of whoever organizes or rents, and the three
// ways of entering with it.
export type Account = components['schemas']['AccountResponse']
export type GigList = components['schemas']['GigSheetListResponse']
type Registration = components['schemas']['Registration']
type Entry = components['schemas']['Entry']
type GoogleEntry = components['schemas']['GoogleEntry']
type ErrorBody = components['schemas']['ErrorResponse']

// Whoever asks has a session, opened with a code, and no account.
export class NoAccount extends Error {}

async function readAccount(): Promise<Account> {
  const answer = await fetch(`${API_BASE}/prototype/account`)
  if (answer.status === 401) throw new NotSignedIn()
  if (answer.status === 404) throw new NoAccount()
  if (!answer.ok) throw new Error('The account could not be read')
  return (await answer.json()) as Account
}

function retryAccount(failures: number, error: Error): boolean {
  if (error instanceof NoAccount) return false
  return retryRead(failures, error)
}

export function useAccount() {
  return useQuery({
    queryKey: ['prototype-account'],
    queryFn: readAccount,
    retry: retryAccount,
  })
}

async function readGigs(): Promise<GigList> {
  const answer = await fetch(`${API_BASE}/gig-sheets`)
  if (!answer.ok) throw new Error('The gigs could not be read')
  return (await answer.json()) as GigList
}

// The gigs of whoever organizes, only asked for once the account says so.
export function useOrganizerGigs(asked: boolean) {
  return useQuery({
    queryKey: ['prototype-gigs'],
    queryFn: readGigs,
    enabled: asked,
    retry: retryRead,
  })
}

export type EnterOutcome<Reason extends string> =
  { ok: true } | { ok: false; reason: Reason | 'unreachable' }

async function codeOf(answer: Response): Promise<string | null> {
  try {
    return ((await answer.json()) as ErrorBody).code
  } catch {
    return null
  }
}

async function post(
  path: string,
  body: object,
  reasons: readonly string[],
): Promise<EnterOutcome<string>> {
  let answer: Response
  try {
    answer = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    return { ok: false, reason: 'unreachable' }
  }
  if (answer.ok) return { ok: true }
  const code = await codeOf(answer)
  const reason = reasons.find((known) => known === code)
  return { ok: false, reason: reason ?? 'unreachable' }
}

type RegisterReason = 'account_exists' | 'password_too_short' | 'zone_missing'

export function useRegister() {
  return useMutation({
    mutationFn: (body: Registration) =>
      post('/prototype/accounts', body, [
        'account_exists',
        'password_too_short',
        'zone_missing',
      ]) as Promise<EnterOutcome<RegisterReason>>,
  })
}

export function useEnter() {
  return useMutation({
    mutationFn: (body: Entry) =>
      post('/prototype/account-session', body, [
        'wrong_email_or_password',
      ]) as Promise<EnterOutcome<'wrong_email_or_password'>>,
  })
}

export function useEnterWithGoogle() {
  return useMutation({
    mutationFn: (body: GoogleEntry) =>
      post('/prototype/google-session', body, ['zone_missing']) as Promise<
        EnterOutcome<'zone_missing'>
      >,
  })
}

export function useSignOut() {
  return useMutation({ mutationFn: signOut })
}
