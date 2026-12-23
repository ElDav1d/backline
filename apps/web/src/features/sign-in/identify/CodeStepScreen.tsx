'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { texts } from '@/shared/texts/es'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { forgetCodeStep } from '../data/code-step'
import { useConfirmCode, useStartSignIn } from '../data/sign-in'
import {
  CODE_LENGTH,
  codeStepIsLocked,
  onlyDigits,
  wrongCodeMessage,
} from '../model/sign-in'
import { useSlowWait } from '../views/useSlowWait'
import { IdentifyCodeView } from './IdentifyCodeView'

export function CodeStepScreen({
  from,
  email,
  returnTo,
  onBackToEmail,
}: {
  from: { path: string } | null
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
      locked={codeStepIsLocked(locked)}
      titleRef={titleRef}
      codeRef={codeRef}
      failedRef={failedRef}
    />
  )
}
