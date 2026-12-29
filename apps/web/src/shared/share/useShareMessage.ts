import { useState } from 'react'
import type { MessageToSend } from './message-to-send'
import { shareOrCopy } from './share-or-copy'

// Shares the message, and says whether the one on the screen was copied: if it
// changes, as when the deal is read again, the new one was not.
export function useShareMessage(message: MessageToSend | null) {
  const [copiedText, setCopiedText] = useState<string | null>(null)

  async function share() {
    if (message === null) return
    const { text } = message
    const done = await shareOrCopy({ text }, text)
    if (done) setCopiedText(text)
    else setCopiedText(null)
  }

  const copied = message !== null && message.text === copiedText
  return { copied, share }
}
