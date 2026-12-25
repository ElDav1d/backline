'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { useSendReply } from '../data/reply'
import {
  emptyReplyForm,
  hasReplyProblems,
  replyProblemsOf,
  type ReplyForm,
  type ReplyProblems,
} from '../model/reply-form'
import { replyWantedShown, type RepliedWanted } from '../model/reply-wanted'
import { ReplyView } from './ReplyView'
import { ReplySentView } from './ReplySentView'

interface ReplyScreenProps {
  // The wanted that admits replies, as the web's server read it.
  wanted: RepliedWanted
}

// Replies to a wanted without identifying oneself. What is written stays in
// the form while it is sent, and if it cannot be, too.
export function ReplyScreen({ wanted }: ReplyScreenProps) {
  const router = useRouter()
  const { send, pending } = useSendReply(wanted.id)
  const [form, setForm] = useState<ReplyForm>(emptyReplyForm)
  // What is wrong, once the person has tried to send.
  const [problems, setProblems] = useState<ReplyProblems | null>(null)
  const [failures, setFailures] = useState(0)
  const [failed, setFailed] = useState(false)
  // The address of the reply, once the API took it.
  const [sentTo, setSentTo] = useState<string | null>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  const pieceRef = useRef<HTMLInputElement>(null)
  const specsRef = useRef<HTMLTextAreaElement>(null)
  const priceRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  // The title takes the focus when the screen opens, and again when the reply
  // is sent and the screen changes.
  useFocusOnMount(titleRef)
  useEffect(() => {
    if (sentTo !== null) titleRef.current?.focus()
  }, [sentTo])
  useFocusWhen(failedRef, failures)
  // With errors the focus goes to the first field that has one, each time the
  // person tries.
  useEffect(() => {
    if (problems === null || !hasReplyProblems(problems)) return
    if (problems.piece) pieceRef.current?.focus()
    else if (problems.specs) specsRef.current?.focus()
    else if (problems.price) priceRef.current?.focus()
    else emailRef.current?.focus()
  }, [problems])

  const shown = replyWantedShown(wanted)

  async function sendReply() {
    if (pending) return
    const found = replyProblemsOf(form)
    // A new object each time, so that the focus goes to the error each time.
    setProblems({ ...found })
    if (hasReplyProblems(found)) return
    setFailed(false)
    const outcome = await send(form)
    if (outcome.kind === 'sent') {
      setSentTo(form.email.trim())
      return
    }
    if (outcome.kind === 'closed') {
      // Its public page says why it no longer admits replies.
      router.push(shown.backHref)
      return
    }
    setFailed(true)
    setFailures((count) => count + 1)
  }

  if (sentTo !== null)
    return (
      <ReplySentView
        email={sentTo}
        backHref={shown.backHref}
        titleRef={titleRef}
      />
    )
  return (
    <ReplyView
      wanted={shown}
      form={form}
      problems={problems}
      waiting={pending}
      failed={failed}
      onPieceChange={(piece) => {
        setForm((current) => ({ ...current, piece }))
      }}
      onSpecsChange={(specs) => {
        setForm((current) => ({ ...current, specs }))
      }}
      onPriceChange={(price) => {
        setForm((current) => ({ ...current, price }))
      }}
      onEmailChange={(email) => {
        setForm((current) => ({ ...current, email }))
      }}
      onVouchedChange={(vouched) => {
        setForm((current) => ({ ...current, vouched }))
      }}
      onSend={() => void sendReply()}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
      failedRef={failedRef}
      pieceRef={pieceRef}
      specsRef={specsRef}
      priceRef={priceRef}
      emailRef={emailRef}
    />
  )
}
