'use client'

import { useParams, useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { useDeal, useSetFinalTimes } from '../data/deal'
import {
  dealTimesFormOf,
  dealTimesModeOf,
  dealTimesProblemsOf,
  dealTimesShownOf,
  dealTimesToSendOf,
  reconfirmUntilErrorOf,
  reconfirmUntilOutOfRange,
  type DealTimesForm,
  type DealTimesProblems,
} from '../model/deal-times'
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
  useFocusOnMount(titleRef)
  useFocusWhen(failedRef, failures)

  const facts = read.data
  const form = edited ?? dealTimesFormOf(facts)

  async function send() {
    if (facts === undefined || setTimes.isPending) return
    const mode = dealTimesModeOf(facts)
    const found = dealTimesProblemsOf(form, mode)
    setProblems(found)
    setFailed(false)
    if (found !== null) return
    const outcome = await setTimes.mutateAsync(dealTimesToSendOf(form, mode))
    if (outcome.kind === 'done') {
      router.push(`/tratos/${deal}`)
      return
    }
    if (outcome.kind === 'out-of-range') {
      setProblems(reconfirmUntilOutOfRange)
      return
    }
    setFailed(true)
    setFailures((turn) => turn + 1)
  }

  return (
    <DealTimesView
      shown={dealTimesShownOf(facts)}
      form={form}
      problems={problems}
      reconfirmUntilError={reconfirmUntilErrorOf(facts)}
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
    />
  )
}
