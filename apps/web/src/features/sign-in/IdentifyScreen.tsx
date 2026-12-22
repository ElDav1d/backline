'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { texts } from '@/shared/texts/es'
import {
  forgetCodeStep,
  recallCodeStep,
  rememberCodeStep,
} from './data/code-step'
import { useConfirmCode, useStartSignIn } from './data/sign-in'
import { rememberWhereToReturn } from './data/where-to-return'
import {
  CODE_LENGTH,
  looksLikeEmail,
  onlyDigits,
  returnPathOf,
  whatWasBeingDone,
} from './model/sign-in'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { useSlowWait } from './useSlowWait'
import { IdentifyCodeView } from './views/IdentifyCodeView'
import { IdentifyEmailView } from './views/IdentifyEmailView'

interface IdentifyScreenProps {
  // Where the person was, if they come from a task: its address.
  from: { path: string } | null
}

export function IdentifyScreen({ from }: IdentifyScreenProps) {
  const [sentTo, setSentTo] = useState<string | null>(recallCodeStep)
  const returnTo = from?.path ?? null
  const step = () => {
    if (sentTo === null)
      return (
        <EmailStep
          from={from}
          onSent={(email) => {
            rememberCodeStep(email)
            setSentTo(email)
          }}
        />
      )
    return (
      <CodeStep
        from={from}
        email={sentTo}
        returnTo={returnPathOf(returnTo)}
        onBackToEmail={() => {
          forgetCodeStep()
          setSentTo(null)
        }}
      />
    )
  }
  return step()
}

function EmailStep({
  from,
  onSent,
}: {
  from: IdentifyScreenProps['from']
  onSent: (email: string) => void
}) {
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
    if (from !== null) rememberWhereToReturn(returnPathOf(from.path))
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

function wrongCodeMessage(attemptsLeft: number) {
  if (attemptsLeft === 0) return texts.signIn.code.expired
  return texts.signIn.code.wrong(attemptsLeft)
}

function CodeStep({
  from,
  email,
  returnTo,
  onBackToEmail,
}: {
  from: IdentifyScreenProps['from']
  email: string
  returnTo: string
  onBackToEmail: () => void
}) {
  const router = useRouter()
  const confirm = useConfirmCode()
  const another = useStartSignIn()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [resent, setResent] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  const [locked, setLocked] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [failures, setFailures] = useState(0)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const codeRef = useRef<HTMLInputElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  useFocusOnMount(titleRef)
  useFocusWhen(codeRef, attempts)
  useFocusWhen(failedRef, failures)
  useFocusWhen(titleRef, locked)
  const slow = useSlowWait(confirm.isPending || another.isPending)

  async function enter() {
    if (confirm.isPending) return
    setResent(false)
    setError(null)
    setFailed(null)
    const outcome = await confirm.mutateAsync({ email, code })
    if (outcome.ok) {
      forgetCodeStep()
      router.replace(returnTo)
      return
    }
    if (outcome.reason === 'wrong_code' && outcome.attemptsLeft !== null) {
      setError(wrongCodeMessage(outcome.attemptsLeft))
      setAttempts((count) => count + 1)
    } else if (outcome.reason === 'code_expired') {
      setError(texts.signIn.code.expired)
      setAttempts((count) => count + 1)
    } else if (outcome.reason === 'validation_failed') {
      setError(texts.signIn.code.incomplete)
      setAttempts((count) => count + 1)
    } else if (outcome.reason === 'too_many_requests') {
      setLocked((count) => count + 1)
    } else {
      setFailed(texts.signIn.code.enterFailed)
      setFailures((count) => count + 1)
    }
  }

  async function sendAnother() {
    if (another.isPending) return
    setResent(false)
    setError(null)
    setFailed(null)
    const outcome = await another.mutateAsync(email)
    if (!outcome.ok) {
      setFailed(texts.signIn.code.sendAnotherFailed)
      setFailures((count) => count + 1)
      return
    }
    setCode('')
    setResent(true)
  }

  const askAgain = new URLSearchParams()
  if (from !== null) {
    askAgain.set('volver', from.path)
  }
  const query = askAgain.toString()
  const backHref = () => {
    if (query === '') return '/sign-in'
    return `/sign-in?${query}`
  }
  return (
    <IdentifyCodeView
      back={{
        href: backHref(),
        name: texts.signIn.title,
        onGo: onBackToEmail,
      }}
      email={email}
      code={code}
      onCodeChange={(typed) => {
        setCode(onlyDigits(typed).slice(0, CODE_LENGTH))
      }}
      onEnter={() => void enter()}
      onSendAnother={() => void sendAnother()}
      error={error}
      waiting={confirm.isPending}
      sendingAnother={another.isPending}
      slow={slow}
      resent={resent}
      failed={failed}
      locked={locked > 0}
      titleRef={titleRef}
      codeRef={codeRef}
      failedRef={failedRef}
    />
  )
}
