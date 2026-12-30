import { useMutation } from '@tanstack/react-query'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import { forgetWhatWasRead } from '@/shared/offline/forget-saved'

type ErrorBody = components['schemas']['ErrorResponse']

export type Outcome<Reason extends string> =
  | { ok: true }
  | { ok: false; reason: Reason | 'unreachable'; attemptsLeft: number | null }

async function post(path: string, body: object): Promise<Response | null> {
  try {
    return await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    return null
  }
}

async function bodyOf(response: Response): Promise<ErrorBody | null> {
  try {
    return (await response.json()) as ErrorBody
  } catch {
    return null
  }
}

// The tries left with a code, when the API says them.
function attemptsLeftOf(answer: ErrorBody | null): number | null {
  if (answer === null) return null
  return answer.attempts_left ?? null
}

async function ask(
  path: string,
  body: object,
  reasons: readonly string[],
): Promise<Outcome<string>> {
  const response = await post(path, body)
  if (response === null) {
    return { ok: false, reason: 'unreachable', attemptsLeft: null }
  }
  if (response.ok) return { ok: true }
  const answer = await bodyOf(response)
  const reason = reasons.find((known) => known === answer?.code)
  return {
    ok: false,
    reason: reason ?? 'unreachable',
    attemptsLeft: attemptsLeftOf(answer),
  }
}

// Opens a session. What the device had saved may be of another person, and it
// does not know whose it is: it is deleted always.
async function identify(
  path: string,
  body: object,
  reasons: readonly string[],
): Promise<Outcome<string>> {
  const outcome = await ask(path, body, reasons)
  if (outcome.ok) forgetWhatWasRead()
  return outcome
}

export function useStartSignIn() {
  return useMutation({
    mutationFn: (email: string) =>
      ask('/sign-in', { email }, []) as Promise<Outcome<never>>,
  })
}

type CodeReason =
  'wrong_code' | 'code_expired' | 'too_many_requests' | 'validation_failed'

export function useConfirmCode() {
  return useMutation({
    mutationFn: ({ email, code }: { email: string; code: string }) =>
      identify('/sign-in/code', { email, code }, [
        'wrong_code',
        'code_expired',
        'too_many_requests',
        'validation_failed',
      ]) as Promise<Outcome<CodeReason>>,
  })
}

export function useConfirmLink() {
  return useMutation({
    mutationFn: (token: string) =>
      identify('/sign-in/link', { token }, ['link_expired']) as Promise<
        Outcome<'link_expired'>
      >,
  })
}
