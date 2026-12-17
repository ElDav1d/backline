'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { forgetDraft, recallDraft, rememberDraft } from './data/draft'
import { useCreateGigSheet } from './data/gig-sheet'
import {
  emptyForm,
  hasProblems,
  problemsOf,
  type FormProblems,
  type GigSheetForm,
} from './model/gig-sheet-form'
import { CreateGigSheetView } from './views/CreateGigSheetView'

const NO_PROBLEMS: FormProblems = {
  gigDate: false,
  venue: false,
  firstBand: false,
}

// Where the person is sent to identify themselves, and where they come back
// to: here, with what they wrote.
const HERE = '/hojas/nueva'

export function CreateGigSheetScreen() {
  const router = useRouter()
  const create = useCreateGigSheet()
  // What was written before identifying, if the person comes back from it.
  const [saved] = useState(recallDraft)
  const [form, setForm] = useState<GigSheetForm>(saved ?? emptyForm())
  const [problems, setProblems] = useState(NO_PROBLEMS)
  const [failed, setFailed] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [failures, setFailures] = useState(0)
  const [bandsAdded, setBandsAdded] = useState(0)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  const dateRef = useRef<HTMLInputElement>(null)
  const venueRef = useRef<HTMLInputElement>(null)
  const bandRefs = useRef<(HTMLInputElement | null)[]>([])
  const repeated = useRef(false)
  useFocusOnMount(titleRef)
  useFocusWhen(failedRef, failures)

  useEffect(() => {
    if (attempts === 0) return
    const first = problems.gigDate
      ? dateRef
      : problems.venue
        ? venueRef
        : { current: bandRefs.current[0] ?? null }
    first.current?.focus()
    // Only when the person tries again: the problems are read as they were then.
  }, [attempts])

  useEffect(() => {
    if (bandsAdded === 0) return
    bandRefs.current[bandRefs.current.length - 1]?.focus()
  }, [bandsAdded])

  async function send(written: GigSheetForm, afterIdentifying: boolean) {
    if (create.isPending) return
    setFailed(false)
    const outcome = await create.mutateAsync(written)
    if (outcome.kind === 'created') {
      router.replace(`/hojas/${outcome.link}`)
      return
    }
    // Asked to identify once, and it did not take: no more trips.
    if (outcome.kind === 'not-signed-in' && !afterIdentifying) {
      rememberDraft(written)
      router.push(`/sign-in?volver=${encodeURIComponent(HERE)}`)
      return
    }
    setFailed(true)
    setFailures((count) => count + 1)
  }

  // Back from identifying, the action the person had asked for is repeated
  // with what they had written.
  useEffect(() => {
    if (saved === null || repeated.current) return
    repeated.current = true
    forgetDraft()
    void send(saved, true)
    // Once, when the screen opens.
  }, [])

  function createSheet() {
    const found = problemsOf(form)
    setProblems(found)
    if (hasProblems(found)) {
      setAttempts((count) => count + 1)
      return
    }
    void send(form, false)
  }

  return (
    <CreateGigSheetView
      form={form}
      onFieldChange={(field, value) => {
        setForm((current) => ({ ...current, [field]: value }))
      }}
      onBandChange={(position, name) => {
        setForm((current) => ({
          ...current,
          bands: current.bands.map((band, at) =>
            at === position ? name : band,
          ),
        }))
      }}
      onAddBand={() => {
        setForm((current) => ({ ...current, bands: [...current.bands, ''] }))
        setBandsAdded((count) => count + 1)
      }}
      onCreate={createSheet}
      problems={problems}
      waiting={create.isPending}
      failed={failed}
      titleRef={titleRef}
      failedRef={failedRef}
      dateRef={dateRef}
      venueRef={venueRef}
      bandRefs={bandRefs}
    />
  )
}
