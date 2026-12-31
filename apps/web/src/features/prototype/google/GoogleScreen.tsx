'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { useEnterWithGoogle } from '../data/account'
import {
  EMPTY_REGISTER_FORM,
  googleBodyOf,
  googleFailureOf,
  hasProblems,
  registerProblemsOf,
  type RegisterForm,
  type RegisterProblems,
} from '../model/account-form'
import { PATHS } from '../model/paths'
import { GoogleView } from './GoogleView'

// PROTOTYPE (#563). SIMULATED: the entry with Google, without Google.
export function GoogleScreen() {
  const router = useRouter()
  const enter = useEnterWithGoogle()
  const [form, setForm] = useState<RegisterForm>(EMPTY_REGISTER_FORM)
  const [problems, setProblems] = useState<RegisterProblems>({})
  const [failed, setFailed] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  useFocusOnMount(titleRef)

  async function send() {
    if (enter.isPending) return
    const found = registerProblemsOf(form, false)
    setProblems(found)
    setFailed(false)
    if (hasProblems(found) || form.role === null) return
    const outcome = await enter.mutateAsync(googleBodyOf(form, form.role))
    if (!outcome.ok) {
      setFailed(true)
      return
    }
    router.replace(PATHS.panel)
  }

  return (
    <GoogleView
      form={form}
      onRoleChange={(role) => {
        setForm({ ...form, role })
      }}
      onNameChange={(name) => {
        setForm({ ...form, name })
      }}
      onEmailChange={(email) => {
        setForm({ ...form, email })
      }}
      onZoneChange={(zone) => {
        setForm({ ...form, zone })
      }}
      problems={problems}
      failure={googleFailureOf(failed)}
      waiting={enter.isPending}
      onSend={() => void send()}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
    />
  )
}
