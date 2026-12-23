'use client'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { isWithoutSignal } from '@/shared/data-cache/without-signal'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import {
  DealNotAllowed,
  useDeal,
  useMarkOutcome,
  useReconfirm,
} from '../data/deal'
import {
  emptyOutcomeForm,
  outcomeProblemsOf,
  outcomeToSendOf,
  reasonsToggledOf,
  type OutcomeForm,
  type OutcomeProblems,
} from '../model/deal-outcome'
import {
  dealPageShownOf,
  mustIdentifyFor,
  timesSeenOf,
} from '../model/deal-page'
import { dealReadShownOf } from '../model/deal-read'
import { DealView } from './DealView'

// The page of the deal, where each of its two parties sees in what point it is.
export function DealScreen() {
  const { deal } = useParams<{ deal: string }>()
  const router = useRouter()
  const read = useDeal(Number(deal))
  const reconfirm = useReconfirm(Number(deal))
  const [failures, setFailures] = useState(0)
  const [reconfirmFailed, setReconfirmFailed] = useState(false)
  const markOutcome = useMarkOutcome(Number(deal))
  const [outcomeForm, setOutcomeForm] = useState<OutcomeForm>(emptyOutcomeForm)
  const [outcomeProblems, setOutcomeProblems] =
    useState<OutcomeProblems | null>(null)
  const [markFailed, setMarkFailed] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const reconfirmFailedRef = useRef<HTMLDivElement>(null)
  const searchParams = useSearchParams()
  useFocusOnMount(titleRef)
  useFocusWhen(reconfirmFailedRef, failures)
  // Whoever is not allowed to read it may only lack a session: they identify
  // themselves and come back. Back with one and still refused, they are not a
  // party, and it is not tried again.
  const refused = read.error instanceof DealNotAllowed
  const mustIdentify = mustIdentifyFor(
    refused,
    searchParams.has('identificado'),
  )
  useEffect(() => {
    if (!mustIdentify) return
    const back = `/tratos/${deal}?identificado`
    router.replace(`/sign-in?volver=${encodeURIComponent(back)}`)
  }, [mustIdentify, router, deal])
  // Without signal, the deal the device kept shows with its date; with none
  // kept, it says it could not load.
  const readShown = dealReadShownOf(
    read,
    isWithoutSignal(read),
    mustIdentify,
    refused,
  )

  async function reconfirmIt() {
    if (reconfirm.isPending) return
    setReconfirmFailed(false)
    const outcome = await reconfirm.mutateAsync(timesSeenOf(read.data))
    if (outcome.kind === 'done') return
    setReconfirmFailed(true)
    setFailures((turn) => turn + 1)
  }

  async function markIt() {
    if (markOutcome.isPending) return
    const found = outcomeProblemsOf(outcomeForm)
    setOutcomeProblems(found)
    setMarkFailed(false)
    if (found !== null) return
    const outcome = await markOutcome.mutateAsync(outcomeToSendOf(outcomeForm))
    if (outcome.kind === 'done') return
    setMarkFailed(true)
    setFailures((turn) => turn + 1)
  }

  return (
    <DealView
      deal={dealPageShownOf(read.data)}
      failed={readShown.failed}
      lastUpdated={readShown.lastUpdated}
      onTryAgain={() => void read.refetch()}
      onGo={(href) => {
        router.push(href)
      }}
      reconfirming={reconfirm.isPending}
      reconfirmFailed={reconfirmFailed}
      onReconfirm={() => void reconfirmIt()}
      outcomeForm={outcomeForm}
      outcomeProblems={outcomeProblems}
      marking={markOutcome.isPending}
      markFailed={markFailed}
      onChoose={(choice) => {
        setOutcomeForm({ ...outcomeForm, choice })
      }}
      onReasonChange={(reason, checked) => {
        const reasons = reasonsToggledOf(outcomeForm.reasons, reason, checked)
        setOutcomeForm({ ...outcomeForm, reasons })
      }}
      onNoteChange={(note) => {
        setOutcomeForm({ ...outcomeForm, note })
      }}
      onMark={() => void markIt()}
      titleRef={titleRef}
      reconfirmFailedRef={reconfirmFailedRef}
    />
  )
}
