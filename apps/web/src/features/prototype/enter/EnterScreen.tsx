'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { useEnter } from '../data/account'
import {
  enterBodyOf,
  enterFailureOf,
  enterProblemsOf,
  hasProblems,
  type EnterForm,
  type EnterProblems,
  type EnterReason,
} from '../model/account-form'
import { PATHS } from '../model/paths'
import { EnterView } from './EnterView'

// PROTOTYPE (#563). Entering with the address and the password of an account.
export function EnterScreen() {
  const router = useRouter()
  const enter = useEnter()
  const [form, setForm] = useState<EnterForm>({ email: '', password: '' })
  const [problems, setProblems] = useState<EnterProblems>({})
  const [reason, setReason] = useState<EnterReason | null>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  useFocusOnMount(titleRef)

  async function send() {
    if (enter.isPending) return
    const found = enterProblemsOf(form)
    setProblems(found)
    setReason(null)
    if (hasProblems(found)) return
    const outcome = await enter.mutateAsync(enterBodyOf(form))
    if (!outcome.ok) {
      setReason(outcome.reason)
      return
    }
    router.replace(PATHS.panel)
  }

  return (
    <EnterView
      form={form}
      onEmailChange={(email) => {
        setForm({ ...form, email })
      }}
      onPasswordChange={(password) => {
        setForm({ ...form, password })
      }}
      problems={problems}
      failure={enterFailureOf(reason)}
      waiting={enter.isPending}
      onSend={() => void send()}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
    />
  )
}
