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
} from './model/sign-in'
import { useFocusOnMount, useFocusWhen } from './useFocusWhen'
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
  return sentTo === null ? (
    <EmailStep
      from={from}
      onSent={(email) => {
        rememberCodeStep(email)
        setSentTo(email)
      }}
    />
  ) : (
    <CodeStep from={from} email={sentTo} returnTo={returnPathOf(returnTo)} />
  )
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

  return (
    <IdentifyEmailView
      back={
        from === null
          ? null
          : { href: from.path, name: texts.signIn.backToWhere }
      }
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

function CodeStep({
  from,
  email,
  returnTo,
}: {
  from: IdentifyScreenProps['from']
  email: string
  returnTo: string
}) {
  const router = useRouter()
  const confirm = useConfirmCode()
  const another = useStartSignIn()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [resent, setResent] = useState(false)
  const [failed, setFailed] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [failures, setFailures] = useState(0)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const codeRef = useRef<HTMLInputElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  useFocusOnMount(titleRef)
  useFocusWhen(codeRef, attempts)
  useFocusWhen(failedRef, failures)
  const slow = useSlowWait(confirm.isPending || another.isPending)

  async function enter() {
    if (confirm.isPending) return
    setResent(false)
    setFailed(false)
    setError(null)
    const outcome = await confirm.mutateAsync({ email, code })
    if (outcome.ok) {
      forgetCodeStep()
      router.replace(returnTo)
      return
    }
    if (outcome.reason === 'wrong_code') {
      setError(texts.signIn.code.wrong)
      setAttempts((count) => count + 1)
    } else if (
      outcome.reason === 'code_expired' ||
      outcome.reason === 'too_many_requests'
    ) {
      setError(texts.signIn.code.expired)
      setAttempts((count) => count + 1)
    } else {
      setFailed(true)
      setFailures((count) => count + 1)
    }
  }

  async function sendAnother() {
    if (another.isPending) return
    setResent(false)
    setFailed(false)
    setError(null)
    const outcome = await another.mutateAsync(email)
    if (!outcome.ok) {
      setFailed(true)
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
  return (
    <IdentifyCodeView
      back={{
        href: query === '' ? '/sign-in' : `/sign-in?${query}`,
        name: texts.signIn.title,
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
      slow={slow}
      resent={resent}
      failed={failed}
      titleRef={titleRef}
      codeRef={codeRef}
      failedRef={failedRef}
    />
  )
}
