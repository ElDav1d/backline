import { useState } from 'react'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import { priceOf, type ReplyForm } from '../model/reply-form'

export type SendOutcome = { kind: 'sent' } | { kind: 'failed' }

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
      return response.ok ? { kind: 'sent' } : { kind: 'failed' }
    } catch {
      return { kind: 'failed' }
    } finally {
      setPending(false)
    }
  }
  return { send, pending }
}
