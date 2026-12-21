import { useState } from 'react'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import { priceOf, type ReplyForm } from '../model/reply-form'

export type SendOutcome =
  | { kind: 'sent' }
  // The wanted no longer admits replies: it was closed or ran out meanwhile.
  | { kind: 'closed' }
  | { kind: 'failed' }

// What the API says when a wanted no longer admits replies.
async function isClosed(response: Response): Promise<boolean> {
  if (response.status !== 403) return false
  const { code } = (await response.json().catch(() => ({}))) as {
    code?: unknown
  }
  return (
    code === 'wanted_closed_by_deal' ||
    code === 'wanted_expired' ||
    code === 'wanted_closed_by_organizer'
  )
}

// Sends the reply of whoever has no session. The page has no cache of data
// either: nothing of it is read again.
export function useSendReply(wanted: number) {
  const [pending, setPending] = useState(false)
  async function send(form: ReplyForm): Promise<SendOutcome> {
    setPending(true)
    try {
      const response = await fetch(
        `${API_BASE}/wanted/${String(wanted)}/replies`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: form.email.trim(),
            piece: form.piece.trim(),
            specs: form.specs.trim(),
            price: priceOf(form.price) ?? '',
            vouched: form.vouched,
          } satisfies components['schemas']['ReplyBody']),
        },
      )
      if (response.ok) return { kind: 'sent' }
      return (await isClosed(response))
        ? { kind: 'closed' }
        : { kind: 'failed' }
    } catch {
      return { kind: 'failed' }
    } finally {
      setPending(false)
    }
  }
  return { send, pending }
}
