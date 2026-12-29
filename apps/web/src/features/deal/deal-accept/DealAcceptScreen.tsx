'use client'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { useAcceptDeal, useDealLink } from '../data/deal'
import {
  acceptProblemsOf,
  dealOfLink,
  goneOfLink,
  hasAcceptProblems,
  wantedOfLink,
  type AcceptForm,
  type AcceptProblems,
} from '../model/deal-shown'
import { DealAcceptView } from './DealAcceptView'

// What whoever was chosen opens from the email «Te han elegido»: opening it
// proves their address, and they accept the deal here or say they cannot
// bring the piece.
export function DealAcceptScreen() {
  const { deal } = useParams<{ deal: string }>()
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const read = useDealLink(Number(deal), token)
  const accept = useAcceptDeal(Number(deal), wantedOfLink(read.data))
  const [form, setForm] = useState<AcceptForm>({ name: '', phone: '' })
  const [problems, setProblems] = useState<AcceptProblems | null>(null)
  const [failures, setFailures] = useState(0)
  const [failed, setFailed] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const phoneRef = useRef<HTMLInputElement>(null)
  useFocusOnMount(titleRef)
  useFocusWhen(failedRef, failures)
  // With errors the focus goes to the first field that has one, each time.
  useEffect(() => {
    if (problems === null || !hasAcceptProblems(problems)) return
    if (problems.name) nameRef.current?.focus()
    else phoneRef.current?.focus()
  }, [problems])

  const ofDeal = `/tratos/${deal}`

  async function acceptIt() {
    if (accept.isPending) return
    setFailed(false)
    const found = acceptProblemsOf(form)
    // A new object each time, so that the focus goes to the error each time.
    setProblems({ ...found })
    if (hasAcceptProblems(found)) return
    const outcome = await accept.mutateAsync({
      name: form.name.trim(),
      phone: form.phone.trim(),
    })
    if (outcome.kind === 'done') {
      // The page of the closed deal is not drawn here: it is the deal's own.
      router.replace(ofDeal)
      return
    }
    setFailed(true)
    setFailures((turn) => turn + 1)
  }

  const declineHref = `${ofDeal}/no-puedo?token=${encodeURIComponent(token)}`
  return (
    <DealAcceptView
      deal={dealOfLink(read.data)}
      gone={goneOfLink(read.data)}
      loadFailed={read.isError}
      onTryAgain={read.tryAgain}
      form={form}
      problems={problems}
      waiting={accept.isPending}
      failed={failed}
      onNameChange={(name) => {
        setForm((written) => ({ ...written, name }))
      }}
      onPhoneChange={(phone) => {
        setForm((written) => ({ ...written, phone }))
      }}
      onAccept={() => void acceptIt()}
      declineHref={declineHref}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
      failedRef={failedRef}
      nameRef={nameRef}
      phoneRef={phoneRef}
    />
  )
}
