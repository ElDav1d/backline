'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { isWithoutSignal } from '@/shared/data-cache/without-signal'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { useDeal, useSetFinalTimes } from '../data/deal'
import {
  dealTimesFormShownOf,
  dealTimesModeOf,
  dealTimesProblemsOf,
  dealTimesShownOf,
  dealTimesToSendOf,
  fieldToFocusOf,
  reconfirmUntilErrorOf,
  reconfirmUntilOutOfRange,
  type DealTimesForm,
  type DealTimesProblems,
} from '../model/deal-times'
import { dealReadShownOf } from '../model/deal-read'
import { DealTimesView } from './DealTimesView'

// Whoever organizes sets the final times of the deal, or changes them. Once
// sent, it goes back to the deal.
export function DealTimesScreen() {
  const { deal } = useParams<{ deal: string }>()
  const router = useRouter()
  const read = useDeal(Number(deal))
  const setTimes = useSetFinalTimes(Number(deal))
  // What was written: until then, what the deal has.
  const [edited, setEdited] = useState<DealTimesForm | null>(null)
  const [problems, setProblems] = useState<DealTimesProblems | null>(null)
  const [failures, setFailures] = useState(0)
  const [failed, setFailed] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  const deliveryRef = useRef<HTMLInputElement>(null)
  const pickupRef = useRef<HTMLInputElement>(null)
  const reconfirmUntilRef = useRef<HTMLInputElement>(null)
  useFocusOnMount(titleRef)
  useFocusWhen(failedRef, failures)
  // With an error the focus goes to the first field that says one, each time
  // the person tries.
  useEffect(() => {
    const field = fieldToFocusOf(problems)
    if (field === 'delivery') deliveryRef.current?.focus()
    if (field === 'pickup') pickupRef.current?.focus()
    if (field === 'reconfirmUntil') reconfirmUntilRef.current?.focus()
  }, [problems])

  const facts = read.data
  const form = dealTimesFormShownOf(edited, facts)
  const readShown = dealReadShownOf(read, isWithoutSignal(read), false, false)

  async function send() {
    if (facts === undefined || setTimes.isPending) return
    const mode = dealTimesModeOf(facts)
    const found = dealTimesProblemsOf(form, facts, new Date())
    setProblems(found)
    setFailed(false)
    if (found !== null) return
    const outcome = await setTimes.mutateAsync(dealTimesToSendOf(form, mode))
    if (outcome.kind === 'done') {
      router.push(`/tratos/${deal}`)
      return
    }
    if (outcome.kind === 'out-of-range') {
      setProblems(reconfirmUntilOutOfRange())
      return
    }
    setFailed(true)
    setFailures((turn) => turn + 1)
  }

  return (
    <DealTimesView
      shown={dealTimesShownOf(facts)}
      loadFailed={readShown.failed}
      onTryAgain={() => void read.refetch()}
      form={form}
      problems={problems}
      reconfirmUntilError={reconfirmUntilErrorOf(facts, new Date())}
      waiting={setTimes.isPending}
      failed={failed}
      onFieldChange={(field, value) => {
        setEdited({ ...form, [field]: value })
      }}
      onSend={() => void send()}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
      failedRef={failedRef}
      deliveryRef={deliveryRef}
      pickupRef={pickupRef}
      reconfirmUntilRef={reconfirmUntilRef}
    />
  )
}
