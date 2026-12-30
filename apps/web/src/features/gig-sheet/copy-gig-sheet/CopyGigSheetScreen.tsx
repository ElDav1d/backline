'use client'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { isWithoutSignal } from '@/shared/data-cache/without-signal'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { mustIdentifyFor } from '@/shared/identify/must-identify'
import { useIdentifyAndReturn } from '@/shared/identify/useIdentifyAndReturn'
import { useCopyGigSheet, useGigSheet } from '../data/gig-sheet'
import {
  copyRefusedOf,
  copyTripEndedOf,
  copyUnavailableOf,
} from '../model/copy-shown'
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
// thing it asks for. Who may copy it is for the API to say: the sheet brings the
// action, or not.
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
  const here = `${back}/copiar`
  const withoutSignal = isWithoutSignal(read)
  // Whoever may not copy it may only lack a session: they identify themselves
  // and come back. Back with one and still refused, they do not organize it.
  const comesIdentified = useSearchParams().has('identificado')
  const mustIdentify = mustIdentifyFor(
    copyRefusedOf(read, withoutSignal),
    comesIdentified,
  )
  useIdentifyAndReturn(mustIdentify, `${here}?identificado`)
  // Once they may copy it the mark goes from the address, or a session that
  // runs out later would be taken for one refused again.
  const tripEnded = copyTripEndedOf(read, comesIdentified)
  useEffect(() => {
    if (tripEnded) router.replace(here)
  }, [tripEnded, router, here])
  // What was written does not wait for them.
  useEffect(() => {
    if (mustIdentify) startOver()
  }, [mustIdentify])

  // The browser may keep the screen, hidden, and show it again for the next
  // copy: it has to arrive as the first time.
  function startOver() {
    setForm(emptyGig())
    setProblems(NO_PROBLEMS)
    setFailed(false)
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
    // The sheet no longer gives the copy: they are sent to identify themselves.
    if (outcome.kind === 'refused') return
    setFailed(true)
    setFailures((count) => count + 1)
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
      unavailable={copyUnavailableOf(read, withoutSignal, comesIdentified)}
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
