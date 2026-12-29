'use client'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { isWithoutSignal } from '@/shared/data-cache/without-signal'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { NotAllowed } from '@/shared/identify/not-signed-in'
import { useIdentifyAndReturn } from '@/shared/identify/useIdentifyAndReturn'
import { useShareMessage } from '@/shared/share/useShareMessage'
import {
  useDeal,
  useMarkOutcome,
  useReconfirm,
  useSheetOfDeal,
} from '../data/deal'
import {
  emptyOutcomeForm,
  outcomeProblemsOf,
  outcomeToSendOf,
  problemsLeftOf,
  reasonsToggledOf,
  type OutcomeForm,
  type OutcomeProblems,
} from '../model/deal-outcome'
import {
  dealPageShownOf,
  markedTurnOf,
  markFailedShownOf,
  messageToSendOf,
  mustIdentifyFor,
  reconfirmedTurnOf,
  reconfirmFailureShownOf,
  sheetToReadOf,
  timesSeenOf,
  type ReconfirmFailure,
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
  const [reconfirmFailure, setReconfirmFailure] =
    useState<ReconfirmFailure | null>(null)
  const [reconfirms, setReconfirms] = useState(0)
  const markOutcome = useMarkOutcome(Number(deal))
  const [outcomeForm, setOutcomeForm] = useState<OutcomeForm>(emptyOutcomeForm)
  const [outcomeProblems, setOutcomeProblems] =
    useState<OutcomeProblems | null>(null)
  const [markFailed, setMarkFailed] = useState(false)
  const [marks, setMarks] = useState(0)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const reconfirmFailedRef = useRef<HTMLDivElement>(null)
  const reconfirmRef = useRef<HTMLButtonElement>(null)
  const markedRef = useRef<HTMLParagraphElement>(null)
  const labelRef = useRef<HTMLParagraphElement>(null)
  const searchParams = useSearchParams()
  useFocusOnMount(titleRef)
  useFocusWhen(reconfirmFailedRef, failures)
  const sheet = useSheetOfDeal(sheetToReadOf(read.data))
  const shown = dealPageShownOf(read.data, {
    sheet: sheet.data,
    now: new Date(),
    origin: window.location.origin,
  })
  const message = useShareMessage(messageToSendOf(shown))
  useFocusWhen(markedRef, markedTurnOf(shown, marks))
  useFocusWhen(labelRef, reconfirmedTurnOf(shown, reconfirms))
  // Whoever is not allowed to read it may only lack a session: they identify
  // themselves and come back. Back with one and still refused, they are not a
  // party, and it is not tried again.
  const refused = read.error instanceof NotAllowed
  const mustIdentify = mustIdentifyFor(
    refused,
    searchParams.has('identificado'),
  )
  useIdentifyAndReturn(mustIdentify, `/tratos/${deal}?identificado`)
  // Without signal, the deal the device kept shows with its date; with none
  // kept, it says it could not load.
  const readShown = dealReadShownOf(
    read,
    isWithoutSignal(read),
    mustIdentify,
    refused,
  )

  // Once the signal is back, the notice that said there was none leaves, and
  // nothing is sent. If the focus was on it, it goes to reconfirming.
  useEffect(() => {
    if (reconfirmFailure !== 'offline') return
    const onSignalBack = () => {
      if (document.activeElement === reconfirmFailedRef.current) {
        reconfirmRef.current?.focus()
      }
      setReconfirmFailure(null)
    }
    window.addEventListener('online', onSignalBack)
    return () => {
      window.removeEventListener('online', onSignalBack)
    }
  }, [reconfirmFailure])

  async function reconfirmIt() {
    if (reconfirm.isPending) return
    setReconfirmFailure(null)
    const outcome = await reconfirm.mutateAsync(timesSeenOf(read.data))
    // Done or not, the deal read again may say it is reconfirmed.
    setReconfirms((turn) => turn + 1)
    if (outcome.kind === 'done') return
    setReconfirmFailure(outcome.kind)
    setFailures((turn) => turn + 1)
  }

  async function markIt() {
    if (markOutcome.isPending) return
    const found = outcomeProblemsOf(outcomeForm)
    setOutcomeProblems(found)
    setMarkFailed(false)
    if (found !== null) return
    const outcome = await markOutcome.mutateAsync(outcomeToSendOf(outcomeForm))
    // Done or not, the deal read again may say it was marked.
    setMarks((turn) => turn + 1)
    if (outcome.kind === 'done') return
    setMarkFailed(true)
    setFailures((turn) => turn + 1)
  }

  return (
    <DealView
      deal={shown}
      failed={readShown.failed}
      lastUpdated={readShown.lastUpdated}
      onTryAgain={() => void read.refetch()}
      onGo={(href) => {
        router.push(href)
      }}
      reconfirming={reconfirm.isPending}
      reconfirmFailure={reconfirmFailureShownOf(reconfirmFailure, shown)}
      onReconfirm={() => void reconfirmIt()}
      outcomeForm={outcomeForm}
      outcomeProblems={outcomeProblems}
      marking={markOutcome.isPending}
      markFailed={markFailedShownOf(markFailed, shown)}
      onChoose={(choice) => {
        const form = { ...outcomeForm, choice }
        setOutcomeForm(form)
        setOutcomeProblems(problemsLeftOf(form, outcomeProblems))
      }}
      onReasonChange={(reason, checked) => {
        const reasons = reasonsToggledOf(outcomeForm.reasons, reason, checked)
        const form = { ...outcomeForm, reasons }
        setOutcomeForm(form)
        setOutcomeProblems(problemsLeftOf(form, outcomeProblems))
      }}
      onNoteChange={(note) => {
        setOutcomeForm({ ...outcomeForm, note })
      }}
      onMark={() => void markIt()}
      messageCopied={message.copied}
      onShareMessage={() => void message.share()}
      titleRef={titleRef}
      reconfirmFailedRef={reconfirmFailedRef}
      reconfirmRef={reconfirmRef}
      markedRef={markedRef}
      labelRef={labelRef}
    />
  )
}
