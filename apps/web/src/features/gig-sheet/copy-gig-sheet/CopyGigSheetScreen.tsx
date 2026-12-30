'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { isWithoutSignal } from '@/shared/data-cache/without-signal'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { useCopyGigSheet, useGigSheet } from '../data/gig-sheet'
import {
  emptyGig,
  gigProblemsOf,
  hasGigProblems,
  type GigForm,
  type GigProblems,
} from '../model/gig-sheet-form'
import { sheetBackNameOf } from '../model/sheet-read'
import { CopyGigSheetView } from './CopyGigSheetView'

const NO_PROBLEMS: GigProblems = {
  gigDate: false,
  venue: false,
  city: false,
  contactPhone: false,
}

// Copies the gig sheet of the address for another night, which is the only
// thing it asks for. Who may copy it is for the API to say.
export function CopyGigSheetScreen() {
  const { link } = useParams<{ link: string }>()
  const router = useRouter()
  const read = useGigSheet(link)
  const copy = useCopyGigSheet(link)
  const [form, setForm] = useState<GigForm>(emptyGig)
  const [problems, setProblems] = useState(NO_PROBLEMS)
  const [failed, setFailed] = useState(false)
  const [failures, setFailures] = useState(0)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  const dateRef = useRef<HTMLInputElement>(null)
  const venueRef = useRef<HTMLInputElement>(null)
  const cityRef = useRef<HTMLInputElement>(null)
  const contactPhoneRef = useRef<HTMLInputElement>(null)
  useFocusOnMount(titleRef)
  useFocusWhen(failedRef, failures)
  // With errors the focus goes to the first field that has one, each time the
  // person tries.
  useEffect(() => {
    if (!hasGigProblems(problems)) return
    if (problems.gigDate) dateRef.current?.focus()
    else if (problems.venue) venueRef.current?.focus()
    else if (problems.city) cityRef.current?.focus()
    else contactPhoneRef.current?.focus()
  }, [problems])

  const back = `/hojas/${link}`

  // The browser may keep the screen, hidden, and show it again for the next
  // copy: it has to arrive as the first time.
  function startOver() {
    setForm(emptyGig())
    setProblems(NO_PROBLEMS)
    setFailures(0)
  }

  async function send() {
    if (copy.isPending) return
    const found = gigProblemsOf(form)
    setProblems(found)
    if (hasGigProblems(found)) return
    setFailed(false)
    const outcome = await copy.mutateAsync(form)
    if (outcome.kind === 'copied') {
      startOver()
      // Going back from the new sheet leads to the copied one, not here.
      router.replace(`/hojas/${outcome.link}`)
      return
    }
    setFailed(true)
    setFailures((count) => count + 1)
  }

  const unavailable = (): 'failed' | 'loading' | null => {
    if (read.data !== undefined) return null
    if (isWithoutSignal(read)) return 'failed'
    return 'loading'
  }

  return (
    <CopyGigSheetView
      back={{
        href: back,
        name: sheetBackNameOf(read.data),
        onGo: () => {
          router.push(back)
        },
      }}
      unavailable={unavailable()}
      form={form}
      onFieldChange={(field, value) => {
        setForm((current) => ({ ...current, [field]: value }))
      }}
      onCopy={() => void send()}
      onGo={(href) => {
        router.push(href)
      }}
      problems={problems}
      waiting={copy.isPending}
      failed={failed}
      titleRef={titleRef}
      failedRef={failedRef}
      dateRef={dateRef}
      venueRef={venueRef}
      cityRef={cityRef}
      contactPhoneRef={contactPhoneRef}
    />
  )
}
