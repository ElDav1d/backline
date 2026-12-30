'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { texts } from '@/shared/texts/es'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { forgetWhatWasHalfDone } from '@/shared/offline/forget-saved'
import { useStartSignIn } from '../data/sign-in'
import { rememberWhereToReturn } from '../data/where-to-return'
import {
  looksLikeEmail,
  returnPathOf,
  whatWasBeingDone,
} from '../model/sign-in'
import { useSlowWait } from '../views/useSlowWait'
import { IdentifyEmailView } from './IdentifyEmailView'

export function EmailStepScreen({
  from,
  onSent,
}: {
  from: { path: string } | null
  onSent: (email: string) => void
}) {
  const router = useRouter()
  const start = useStartSignIn()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [failures, setFailures] = useState(0)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  useFocusOnMount(titleRef)
  useFocusWhen(emailRef, attempts)
  useFocusWhen(failedRef, failures)
  const slow = useSlowWait(start.isPending)

  async function send() {
    if (start.isPending) return
    const address = email.trim()
    setFailed(false)
    if (!looksLikeEmail(address)) {
      setError(texts.signIn.emailError)
      setAttempts((count) => count + 1)
      return
    }
    setError(null)
    const outcome = await start.mutateAsync(address)
    if (!outcome.ok) {
      setFailed(true)
      setFailures((count) => count + 1)
      return
    }
    if (from === null) forgetWhatWasHalfDone()
    else rememberWhereToReturn(returnPathOf(from.path))
    onSent(address)
  }

  const doingNow = () => {
    if (from === null) return null
    return whatWasBeingDone(from.path)
  }
  const doing = doingNow()
  const backTo = () => {
    if (from === null || doing === null) return null
    return { href: '/hojas/nueva', name: texts.signIn.backTo.createSheet }
  }
  return (
    <IdentifyEmailView
      back={backTo()}
      email={email}
      onEmailChange={setEmail}
      onSend={() => void send()}
      onGo={(href) => {
        router.push(href)
      }}
      error={error}
      waiting={start.isPending}
      slow={slow}
      failed={failed}
      titleRef={titleRef}
      emailRef={emailRef}
      failedRef={failedRef}
    />
  )
}
