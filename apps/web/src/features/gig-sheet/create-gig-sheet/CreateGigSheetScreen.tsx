'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { forgetDraft, recallDraft, rememberDraft } from '../data/draft'
import { useCreateGigSheet } from '../data/gig-sheet'
import {
  emptyForm,
  hasProblems,
  problemsOf,
  renamed,
  type FormProblems,
  type GigSheetForm,
} from '../model/gig-sheet-form'
import { CreateGigSheetView } from './CreateGigSheetView'

const NO_PROBLEMS: FormProblems = {
  gigDate: false,
  venue: false,
  city: false,
  contactPhone: false,
  firstBand: false,
}

// Where the person is sent to identify themselves, and where they come back
// to: here, with a mark that says they come back identified. Only with the mark
// is what they wrote used.
const COMING_BACK = '/hojas/nueva?identificado=1'

export function CreateGigSheetScreen() {
  const router = useRouter()
  const identified = useSearchParams().get('identificado') === '1'
  const create = useCreateGigSheet()
  const [form, setForm] = useState<GigSheetForm>(emptyForm)
  const [problems, setProblems] = useState(NO_PROBLEMS)
  const [failed, setFailed] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [failures, setFailures] = useState(0)
  const [bandsAdded, setBandsAdded] = useState(0)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  const dateRef = useRef<HTMLInputElement>(null)
  const venueRef = useRef<HTMLInputElement>(null)
  const cityRef = useRef<HTMLInputElement>(null)
  const contactPhoneRef = useRef<HTMLInputElement>(null)
  const bandRefs = useRef<(HTMLInputElement | null)[]>([])
  useFocusOnMount(titleRef)
  useFocusWhen(failedRef, failures)

  useEffect(() => {
    if (attempts === 0) return
    const firstWithProblem = () => {
      if (problems.gigDate) return dateRef
      if (problems.venue) return venueRef
      if (problems.city) return cityRef
      if (problems.contactPhone) return contactPhoneRef
      return { current: bandRefs.current[0] ?? null }
    }
    firstWithProblem().current?.focus()
    // Only when the person tries again: the problems are read as they were then.
  }, [attempts])

  useEffect(() => {
    if (bandsAdded === 0) return
    bandRefs.current[bandRefs.current.length - 1]?.focus()
  }, [bandsAdded])

  // The browser may keep the screen, hidden, and show it again for the next
  // gig: it has to arrive as the first time. The counts go back too, or their
  // effects would move the focus away from the title.
  function startOver() {
    setForm(emptyForm())
    setProblems(NO_PROBLEMS)
    setAttempts(0)
    setFailures(0)
    setBandsAdded(0)
  }

  async function send(written: GigSheetForm, afterIdentifying: boolean) {
    if (create.isPending) return
    setFailed(false)
    const outcome = await create.mutateAsync(written)
    if (outcome.kind === 'created') {
      startOver()
      router.replace(`/hojas/${outcome.link}`)
      return
    }
    // Asked to identify once, and it did not take: no more trips.
    if (outcome.kind === 'not-signed-in' && !afterIdentifying) {
      rememberDraft(written)
      router.push(`/sign-in?volver=${encodeURIComponent(COMING_BACK)}`)
      return
    }
    setFailed(true)
    setFailures((count) => count + 1)
  }

  // Back from identifying, the action the person had asked for is repeated
  // with what they had written. The screen may be one the browser kept while
  // the person identified themselves, which does not mount again: this runs
  // every time it comes to the front, and the saved form is used only once.
  // Without the mark, what was saved belongs to an identification that was
  // never finished, and it is deleted instead of sent.
  useEffect(() => {
    const saved = recallDraft()
    if (saved === null) return
    forgetDraft()
    if (!identified) return
    setForm(saved)
    void send(saved, true)
  }, [identified])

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
          bands: renamed(current.bands, position, name),
        }))
      }}
      onAddBand={() => {
        setForm((current) => ({ ...current, bands: [...current.bands, ''] }))
        setBandsAdded((count) => count + 1)
      }}
      onCreate={createSheet}
      onGo={(href) => {
        router.push(href)
      }}
      problems={problems}
      waiting={create.isPending}
      failed={failed}
      titleRef={titleRef}
      failedRef={failedRef}
      dateRef={dateRef}
      venueRef={venueRef}
      cityRef={cityRef}
      contactPhoneRef={contactPhoneRef}
      bandRefs={bandRefs}
    />
  )
}
