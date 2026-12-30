'use client'

import { useParams, useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { useWhenIdentified } from '@/shared/data-cache/useWhenIdentified'
import { recallIdentity, rememberIdentity } from '../data/identity'
import { useGigSheet } from '../data/gig-sheet'
import {
  bandsToBelongTo,
  formOf,
  hasErrors,
  identityErrors,
  identityOf,
  type IdentityErrors,
  type IdentityForm,
} from '../model/identity'
import { WhoView } from './WhoView'

const NO_ERRORS: IdentityErrors = { name: false, band: false, role: false }

// Whoever opens the gig sheet says who they are before answering for their
// band: a name, a band and a role, with no email and no password. It is kept
// on the device, and nothing is sent until they answer.
export function WhoScreen() {
  const { link } = useParams<{ link: string }>()
  const router = useRouter()
  const read = useGigSheet(link)
  // What the person wrote: until then it is what they said the last time.
  const [written, setWritten] = useState<Partial<IdentityForm>>({})
  const [errors, setErrors] = useState(NO_ERRORS)
  const [attempts, setAttempts] = useState(0)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const bandRef = useRef<HTMLSelectElement>(null)
  const roleRef = useRef<HTMLInputElement>(null)
  useFocusOnMount(titleRef)
  // What was written may be of whoever used the browser before.
  useWhenIdentified(() => {
    setWritten({})
  })
  // The first field with an error takes the focus.
  const firstWithError = () => {
    if (errors.name) return nameRef
    if (errors.band) return bandRef
    return roleRef
  }
  useFocusWhen(firstWithError(), attempts)

  const form: IdentityForm = { ...formOf(recallIdentity(link)), ...written }

  function submit() {
    const found = identityErrors(form)
    setErrors(found)
    if (hasErrors(found)) {
      setAttempts((count) => count + 1)
      return
    }
    rememberIdentity(link, identityOf(form))
    router.push(`/hojas/${link}`)
  }

  return (
    <WhoView
      form={form}
      bands={bandsToBelongTo(read.data)}
      errors={errors}
      onNameChange={(name) => {
        setWritten((current) => ({ ...current, name }))
      }}
      onBandChange={(band) => {
        setWritten((current) => ({ ...current, band }))
      }}
      onRoleChange={(role) => {
        setWritten((current) => ({ ...current, role }))
      }}
      onSubmit={submit}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
      nameRef={nameRef}
      bandRef={bandRef}
      roleRef={roleRef}
    />
  )
}
