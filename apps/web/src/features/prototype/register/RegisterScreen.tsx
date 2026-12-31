'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { useRegister } from '../data/account'
import {
  EMPTY_REGISTER_FORM,
  hasProblems,
  registerBodyOf,
  registerFailureOf,
  registerProblemsOf,
  registerRefusedOf,
  type RegisterForm,
  type RegisterProblems,
  type RegisterReason,
} from '../model/account-form'
import { PATHS } from '../model/paths'
import { RegisterView } from './RegisterView'

// PROTOTYPE (#563). Registering with an address and a password.
export function RegisterScreen() {
  const router = useRouter()
  const register = useRegister()
  const [form, setForm] = useState<RegisterForm>(EMPTY_REGISTER_FORM)
  const [problems, setProblems] = useState<RegisterProblems>({})
  const [reason, setReason] = useState<RegisterReason | null>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  useFocusOnMount(titleRef)

  async function send() {
    if (register.isPending) return
    const found = registerProblemsOf(form, true)
    setProblems(found)
    setReason(null)
    if (hasProblems(found) || form.role === null) return
    const outcome = await register.mutateAsync(registerBodyOf(form, form.role))
    if (!outcome.ok) {
      setProblems(registerRefusedOf(outcome.reason))
      setReason(outcome.reason)
      return
    }
    router.replace(PATHS.panel)
  }

  return (
    <RegisterView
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
      onPasswordChange={(password) => {
        setForm({ ...form, password })
      }}
      onZoneChange={(zone) => {
        setForm({ ...form, zone })
      }}
      problems={problems}
      failure={registerFailureOf(reason)}
      waiting={register.isPending}
      onSend={() => void send()}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
    />
  )
}
